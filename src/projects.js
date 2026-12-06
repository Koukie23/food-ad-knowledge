const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { pool } = require('./db');
const { httpError } = require('./httpError');
const { searchTemplates, getTemplate } = require('./retrieval');
const { runHarness, ELEMENT_LABELS } = require('./harness');
const { composeCreative, composeScript, CLAIM_PATTERN } = require('./compose');
const deepseek = require('./deepseek');
const { notConfigured } = require('./providers');
const minimax = require('./minimaxVideo');

const STAGES = ['product', 'brief', 'template', 'creative', 'script', 'check', 'video'];
const IMAGE_ROLES = ['front', 'side', 'top'];
const UPLOAD_ROOT = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));

function laterStage(current, next) {
  return STAGES.indexOf(next) > STAGES.indexOf(current) ? next : current;
}

function earlierStage(current, next) {
  return STAGES.indexOf(next) < STAGES.indexOf(current) ? next : current;
}

function cleanText(value, field, max) {
  if (typeof value !== 'string') throw httpError(400, { error: 'invalid_field', field });
  const text = value.trim();
  if (!text || text.length > max) throw httpError(400, { error: 'invalid_field', field });
  return text;
}

function optionalText(value, field, max) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') throw httpError(400, { error: 'invalid_field', field });
  const text = value.trim();
  if (text.length > max) throw httpError(400, { error: 'invalid_field', field });
  return text || null;
}

async function withTx(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function touch(client, projectId, stage) {
  await client.query(
    `UPDATE projects
     SET stage = $2, updated_at = now()
     WHERE project_id = $1`,
    [projectId, stage]
  );
}

async function requireProject(client, projectId) {
  const found = await client.query(
    'SELECT project_id, stage FROM projects WHERE project_id = $1',
    [projectId]
  );
  if (!found.rowCount) throw httpError(404, { error: 'not_found' });
  return found.rows[0];
}

async function assertTag(client, dimension, code) {
  const found = await client.query(
    'SELECT 1 FROM tag_vocab WHERE dimension = $1 AND code = $2',
    [dimension, code]
  );
  if (!found.rowCount) throw httpError(400, { error: 'unknown_tag', dimension, code });
}

function imagePath(projectId, storedName) {
  const full = path.resolve(UPLOAD_ROOT, projectId, storedName);
  const root = path.resolve(UPLOAD_ROOT, projectId);
  if (!full.startsWith(root + path.sep)) throw httpError(400, { error: 'invalid_image' });
  return full;
}

function mapImages(images) {
  return images.map((image) => ({
    image_id: image.image_id,
    role: image.role,
    original_name: image.original_name,
  }));
}

function mapProduct(row, images) {
  if (!row) return null;
  return {
    name: row.name,
    price_cny: Number(row.price_cny),
    selling_points: row.selling_points,
    brand_name: row.brand_name,
    images: mapImages(images),
  };
}

async function loadProject(projectId) {
  const project = await pool.query(
    'SELECT project_id, stage, created_at, updated_at FROM projects WHERE project_id = $1',
    [projectId]
  );
  if (!project.rowCount) return null;
  const [product, images, brief, choice, creative, script, check, video] = await Promise.all([
    pool.query('SELECT * FROM product_profiles WHERE project_id = $1', [projectId]),
    pool.query(
      'SELECT image_id, role, original_name FROM product_images WHERE project_id = $1 ORDER BY role',
      [projectId]
    ),
    pool.query('SELECT * FROM creative_briefs WHERE project_id = $1', [projectId]),
    pool.query('SELECT template_id FROM project_template_choices WHERE project_id = $1', [projectId]),
    pool.query('SELECT body, status FROM creative_drafts WHERE project_id = $1', [projectId]),
    pool.query('SELECT body, timeline, status FROM script_drafts WHERE project_id = $1', [projectId]),
    pool.query(
      `SELECT ok, issues, created_at FROM harness_runs
       WHERE project_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [projectId]
    ),
    pool.query(
      `SELECT job_id, status, detail, provider_task_id, created_at FROM video_jobs
       WHERE project_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [projectId]
    ),
  ]);
  const template = choice.rowCount ? await getTemplate(choice.rows[0].template_id) : null;
  const briefRow = brief.rows[0] || null;
  return {
    project_id: project.rows[0].project_id,
    stage: project.rows[0].stage,
    created_at: project.rows[0].created_at,
    updated_at: project.rows[0].updated_at,
    product: mapProduct(product.rows[0], images.rows),
    images: mapImages(images.rows),
    brief: briefRow ? {
      advertising_goal: briefRow.advertising_goal,
      presentation: briefRow.presentation,
      narrative_style: briefRow.narrative_style,
      audience: briefRow.audience,
      required_elements: briefRow.required_elements,
      other_requirements: briefRow.other_requirements,
    } : null,
    template,
    creative: creative.rows[0] || null,
    script: script.rows[0] || null,
    check: check.rows[0] || null,
    video: publicVideo(video.rows[0]),
  };
}

async function listVideos() {
  const result = await pool.query(
    `SELECT v.job_id, v.project_id, v.created_at, pp.name
     FROM video_jobs v
     LEFT JOIN product_profiles pp ON pp.project_id = v.project_id
     WHERE v.status = 'succeeded' AND v.detail->>'stored' = 'true'
     ORDER BY v.created_at DESC
     LIMIT 50`
  );
  return result.rows
    .filter((row) => fs.existsSync(videoFilePath(row.project_id, row.job_id)))
    .map((row) => ({
      job_id: row.job_id,
      project_id: row.project_id,
      name: row.name,
      created_at: row.created_at,
    }));
}

async function listProjects() {
  const result = await pool.query(
    `SELECT p.project_id, p.stage, p.updated_at, pp.name
     FROM projects p
     LEFT JOIN product_profiles pp ON pp.project_id = p.project_id
     ORDER BY p.updated_at DESC
     LIMIT 50`
  );
  return result.rows;
}

async function createProject() {
  const projectId = crypto.randomUUID();
  await pool.query(
    'INSERT INTO projects (project_id) VALUES ($1)',
    [projectId]
  );
  return loadProject(projectId);
}

async function saveProduct(projectId, body) {
  const name = cleanText(body.name, 'name', 80);
  const price = Number(body.price_cny);
  if (!Number.isFinite(price) || price < 0 || price > 999999) {
    throw httpError(400, { error: 'invalid_field', field: 'price_cny' });
  }
  if (!Array.isArray(body.selling_points) || body.selling_points.length < 1 || body.selling_points.length > 8) {
    throw httpError(400, { error: 'invalid_field', field: 'selling_points' });
  }
  const sellingPoints = body.selling_points.map((point, index) => {
    if (typeof point !== 'string' || !point.trim() || point.trim().length > 40) {
      throw httpError(400, { error: 'invalid_field', field: `selling_points.${index}` });
    }
    return point.trim();
  });
  const brandName = optionalText(body.brand_name, 'brand_name', 80);
  return withTx(async (client) => {
    const project = await requireProject(client, projectId);
    await client.query(
      `INSERT INTO product_profiles (project_id, name, price_cny, selling_points, brand_name)
       VALUES ($1, $2, $3, $4::jsonb, $5)
       ON CONFLICT (project_id) DO UPDATE
       SET name = EXCLUDED.name,
           price_cny = EXCLUDED.price_cny,
           selling_points = EXCLUDED.selling_points,
           brand_name = EXCLUDED.brand_name,
           updated_at = now()`,
      [projectId, name, price, JSON.stringify(sellingPoints), brandName]
    );
    await touch(client, projectId, laterStage(project.stage, 'brief'));
  }).then(() => loadProject(projectId));
}

async function saveImage(projectId, role, file) {
  if (!file) throw httpError(400, { error: 'missing_image' });
  if (!IMAGE_ROLES.includes(role)) {
    fs.unlink(file.path, () => {});
    throw httpError(400, { error: 'invalid_field', field: 'role' });
  }
  const allowed = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
  const ext = allowed[file.mimetype];
  if (!ext) {
    fs.unlink(file.path, () => {});
    throw httpError(400, { error: 'unsupported_image' });
  }
  const imageId = crypto.randomUUID();
  const storedName = `${imageId}${ext}`;
  const destDir = path.join(UPLOAD_ROOT, projectId);
  fs.mkdirSync(destDir, { recursive: true });
  const dest = path.join(destDir, storedName);
  fs.renameSync(file.path, dest);
  let previous = null;
  try {
    await withTx(async (client) => {
      await requireProject(client, projectId);
      const old = await client.query(
        'SELECT stored_name FROM product_images WHERE project_id = $1 AND role = $2',
        [projectId, role]
      );
      previous = old.rows[0] || null;
      await client.query(
        `INSERT INTO product_images (image_id, project_id, role, stored_name, original_name, mime_type)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (project_id, role) DO UPDATE
         SET image_id = EXCLUDED.image_id,
             stored_name = EXCLUDED.stored_name,
             original_name = EXCLUDED.original_name,
             mime_type = EXCLUDED.mime_type,
             created_at = now()`,
        [imageId, projectId, role, storedName, path.basename(file.originalname || 'image'), file.mimetype]
      );
      await client.query('UPDATE projects SET updated_at = now() WHERE project_id = $1', [projectId]);
    });
  } catch (error) {
    fs.unlink(dest, () => {});
    throw error;
  }
  if (previous) fs.unlink(imagePath(projectId, previous.stored_name), () => {});
  return loadProject(projectId);
}

async function readImage(projectId, imageId) {
  const result = await pool.query(
    `SELECT stored_name, mime_type, original_name
     FROM product_images WHERE project_id = $1 AND image_id = $2`,
    [projectId, imageId]
  );
  if (!result.rowCount) return null;
  const row = result.rows[0];
  return {
    path: imagePath(projectId, row.stored_name),
    mime_type: row.mime_type,
    original_name: row.original_name,
  };
}

async function saveBrief(projectId, body) {
  const goal = body.advertising_goal;
  const presentation = body.presentation;
  const style = body.narrative_style;
  const audience = body.audience;
  if (!Array.isArray(body.required_elements) || body.required_elements.length < 1) {
    throw httpError(400, { error: 'invalid_field', field: 'required_elements' });
  }
  const elements = [...new Set(body.required_elements)];
  for (const code of elements) {
    if (!ELEMENT_LABELS[code]) throw httpError(400, { error: 'invalid_field', field: 'required_elements' });
  }
  const other = body.other_requirements === undefined || body.other_requirements === null
    ? ''
    : body.other_requirements;
  if (typeof other !== 'string' || other.length > 500) {
    throw httpError(400, { error: 'invalid_field', field: 'other_requirements' });
  }
  return withTx(async (client) => {
    const project = await requireProject(client, projectId);
    const product = await client.query('SELECT 1 FROM product_profiles WHERE project_id = $1', [projectId]);
    if (!product.rowCount) throw httpError(409, { error: 'product_required' });
    await assertTag(client, 'goal', goal);
    await assertTag(client, 'presentation', presentation);
    await assertTag(client, 'style', style);
    await assertTag(client, 'audience', audience);
    const previous = await client.query(
      'SELECT advertising_goal, presentation, narrative_style, audience FROM creative_briefs WHERE project_id = $1',
      [projectId]
    );
    await client.query(
      `INSERT INTO creative_briefs (
         project_id, advertising_goal, presentation, narrative_style, audience, required_elements, other_requirements
       ) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
       ON CONFLICT (project_id) DO UPDATE
       SET advertising_goal = EXCLUDED.advertising_goal,
           presentation = EXCLUDED.presentation,
           narrative_style = EXCLUDED.narrative_style,
           audience = EXCLUDED.audience,
           required_elements = EXCLUDED.required_elements,
           other_requirements = EXCLUDED.other_requirements,
           updated_at = now()`,
      [projectId, goal, presentation, style, audience, JSON.stringify(elements), other.trim()]
    );
    const old = previous.rows[0];
    const changed = old && (
      old.advertising_goal !== goal
      || old.presentation !== presentation
      || old.narrative_style !== style
      || old.audience !== audience
    );
    let stage = laterStage(project.stage, 'template');
    if (changed) {
      await client.query('DELETE FROM project_template_choices WHERE project_id = $1', [projectId]);
      await client.query(
        `UPDATE creative_drafts SET status = 'draft', updated_at = now()
         WHERE project_id = $1 AND status = 'confirmed'`,
        [projectId]
      );
      await client.query(
        `UPDATE script_drafts SET status = 'draft', updated_at = now()
         WHERE project_id = $1 AND status = 'confirmed'`,
        [projectId]
      );
      stage = earlierStage(stage, 'template');
    }
    await touch(client, projectId, stage);
  }).then(() => loadProject(projectId));
}

async function candidateTemplates(projectId) {
  const project = await loadProject(projectId);
  if (!project) throw httpError(404, { error: 'not_found' });
  if (!project.brief) throw httpError(409, { error: 'brief_required' });
  const templates = await searchTemplates({
    goal: project.brief.advertising_goal,
    presentation: project.brief.presentation,
    style: project.brief.narrative_style,
    audience: project.brief.audience,
  });
  return { templates };
}

async function chooseTemplate(projectId, templateId) {
  if (typeof templateId !== 'string' || !templateId) {
    throw httpError(400, { error: 'invalid_field', field: 'template_id' });
  }
  const card = await getTemplate(templateId);
  if (!card) throw httpError(404, { error: 'not_found' });
  await withTx(async (client) => {
    const project = await requireProject(client, projectId);
    const brief = await client.query('SELECT 1 FROM creative_briefs WHERE project_id = $1', [projectId]);
    if (!brief.rowCount) throw httpError(409, { error: 'brief_required' });
    const previous = await client.query(
      'SELECT template_id FROM project_template_choices WHERE project_id = $1',
      [projectId]
    );
    await client.query(
      `INSERT INTO project_template_choices (project_id, template_id)
       VALUES ($1, $2)
       ON CONFLICT (project_id) DO UPDATE
       SET template_id = EXCLUDED.template_id, chosen_at = now()`,
      [projectId, templateId]
    );
    if (previous.rowCount && previous.rows[0].template_id !== templateId) {
      await client.query(
        `UPDATE creative_drafts SET status = 'draft', updated_at = now()
         WHERE project_id = $1 AND status = 'confirmed'`,
        [projectId]
      );
      await client.query(
        `UPDATE script_drafts SET status = 'draft', updated_at = now()
         WHERE project_id = $1 AND status = 'confirmed'`,
        [projectId]
      );
      await touch(client, projectId, 'creative');
      return;
    }
    await touch(client, projectId, laterStage(project.stage, 'creative'));
  });
  return writeSpoken(projectId, {});
}

async function saveDraft(projectId, kind, body) {
  const text = typeof body.body === 'string' ? body.body.trim() : '';
  if (text.length > 4000) throw httpError(400, { error: 'invalid_field', field: 'body' });
  const confirm = body.confirm === true;
  if (confirm && !text) throw httpError(400, { error: 'invalid_field', field: 'body' });
  const status = confirm ? 'confirmed' : (text ? 'draft' : 'empty');
  const nextStage = kind === 'creative' ? 'script' : 'check';
  let timeline = null;
  if (kind === 'script' && body.timeline !== undefined && body.timeline !== null) {
    if (!Array.isArray(body.timeline) || body.timeline.length > 12) {
      throw httpError(400, { error: 'invalid_field', field: 'timeline' });
    }
    timeline = body.timeline.map((item, index) => {
      if (!item || typeof item.stage !== 'string' || typeof item.text !== 'string') {
        throw httpError(400, { error: 'invalid_field', field: `timeline.${index}` });
      }
      const beat = {
        stage: item.stage.slice(0, 40),
        text: item.text.slice(0, 300),
      };
      ['dialogue', 'visual'].forEach((key) => {
        if (typeof item[key] === 'string') beat[key] = item[key].trim().slice(0, 300);
      });
      if (typeof item.camera === 'string') beat.camera = item.camera.trim().slice(0, 160);
      if (Number.isInteger(item.start)) beat.start = item.start;
      if (Number.isInteger(item.end)) beat.end = item.end;
      return beat;
    });
  }
  await withTx(async (client) => {
    const project = await requireProject(client, projectId);
    const choice = await client.query(
      'SELECT 1 FROM project_template_choices WHERE project_id = $1',
      [projectId]
    );
    if (!choice.rowCount) throw httpError(409, { error: 'template_required' });
    if (kind === 'script' && confirm) {
      const creative = await client.query(
        `SELECT status FROM creative_drafts WHERE project_id = $1`,
        [projectId]
      );
      if (!creative.rowCount || creative.rows[0].status !== 'confirmed') {
        throw httpError(409, { error: 'creative_required' });
      }
    }
    if (kind === 'creative') {
      await client.query(
        `INSERT INTO creative_drafts (project_id, body, status)
         VALUES ($1, $2, $3)
         ON CONFLICT (project_id) DO UPDATE
         SET body = EXCLUDED.body, status = EXCLUDED.status, updated_at = now()`,
        [projectId, text, status]
      );
    } else {
      await client.query(
        `INSERT INTO script_drafts (project_id, body, timeline, status)
         VALUES ($1, $2, $3::jsonb, $4)
         ON CONFLICT (project_id) DO UPDATE
         SET body = EXCLUDED.body, timeline = EXCLUDED.timeline, status = EXCLUDED.status, updated_at = now()`,
        [projectId, text, timeline ? JSON.stringify(timeline) : null, status]
      );
    }
    const stage = confirm ? laterStage(project.stage, nextStage) : project.stage;
    await touch(client, projectId, stage);
  });
  return loadProject(projectId);
}

function reviseOptions(body) {
  const source = body || {};
  const note = typeof source.note === 'string' ? source.note.trim() : '';
  if (note.length > 200) throw httpError(400, { error: 'invalid_field', field: 'note' });
  if (note && CLAIM_PATTERN.test(note)) {
    throw httpError(400, { error: 'fabricated_claim', message: '建议里不能写疗效、医学认证或医生背书。' });
  }
  return {
    shorter: source.shorter === true,
    hide_price: source.hide_price === true,
    spoken: source.spoken === true,
    emphasize: source.emphasize === true,
    note,
    variant: Number.isInteger(source.variant) ? source.variant : 0,
    rewrite: source.rewrite === true,
    previous: typeof source.previous === 'string' ? source.previous.slice(0, 2000) : '',
  };
}

async function writeSpoken(projectId, options) {
  const project = await loadProject(projectId);
  if (!project) throw httpError(404, { error: 'not_found' });
  if (!project.template || !project.product || !project.brief) {
    throw httpError(409, { error: 'template_required' });
  }
  const creative = composeCreative(project);
  const useModel = options.rewrite === true && deepseek.configured();
  const script = useModel
    ? await deepseek.rewriteScript(project, options)
    : composeScript(project, options);
  await saveDraft(projectId, 'creative', { body: creative, confirm: true });
  await saveDraft(projectId, 'script', { body: script.body, timeline: script.timeline, confirm: true });
  const saved = await loadProject(projectId);
  if (script.notice) saved.notice = script.notice;
  else if (options.rewrite === true && !useModel) {
    saved.notice = '还没配 DEEPSEEK_API_KEY，这一版仍是本地写法。';
  }
  return saved;
}

async function reviseScript(projectId, body) {
  return writeSpoken(projectId, reviseOptions(body));
}

async function checkProject(projectId) {
  const project = await loadProject(projectId);
  if (!project) throw httpError(404, { error: 'not_found' });
  const result = runHarness(project);
  await withTx(async (client) => {
    const row = await requireProject(client, projectId);
    await client.query(
      'INSERT INTO harness_runs (run_id, project_id, ok, issues) VALUES ($1, $2, $3, $4::jsonb)',
      [crypto.randomUUID(), projectId, result.ok, JSON.stringify(result.issues)]
    );
    const stage = result.ok ? laterStage(row.stage, 'video') : row.stage;
    await touch(client, projectId, stage);
  });
  return loadProject(projectId);
}

function publicVideo(row) {
  if (!row) return null;
  const detail = row.detail || {};
  return {
    job_id: row.job_id,
    status: row.status,
    message: detail.message || '',
    ready: row.status === 'succeeded' && Boolean(detail.stored),
    created_at: row.created_at,
  };
}

async function latestJob(projectId) {
  const result = await pool.query(
    `SELECT job_id, status, detail, provider_task_id FROM video_jobs
     WHERE project_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [projectId]
  );
  return result.rows[0] || null;
}

async function writeJob(jobId, projectId, status, detail, taskId) {
  await pool.query(
    `INSERT INTO video_jobs (job_id, project_id, provider, status, detail, provider_task_id)
     VALUES ($1, $2, 'minimax', $3, $4::jsonb, $5)`,
    [jobId, projectId, status, JSON.stringify(detail), taskId]
  );
  await pool.query('UPDATE projects SET updated_at = now() WHERE project_id = $1', [projectId]);
}

async function updateJob(jobId, status, detail) {
  await pool.query(
    `UPDATE video_jobs SET status = $2, detail = $3::jsonb, updated_at = now() WHERE job_id = $1`,
    [jobId, status, JSON.stringify(detail)]
  );
}

function videoFilePath(projectId, jobId) {
  return path.join(UPLOAD_ROOT, projectId, 'videos', `${jobId}.mp4`);
}

const saving = new Set();

async function refreshVideo(projectId) {
  const project = await loadProject(projectId);
  if (!project) throw httpError(404, { error: 'not_found' });
  const job = await latestJob(projectId);
  if (!job || !job.provider_task_id) return project;
  const detail = { ...(job.detail || {}) };
  const needsDownload = job.status === 'succeeded' && !detail.stored && detail.remote_url;
  const needsQuery = job.status === 'queued' || job.status === 'running';
  if (!needsQuery && !needsDownload) return project;
  if (!minimax.configured()) return project;
  if (saving.has(job.job_id)) return project;

  saving.add(job.job_id);
  try {
    if (needsQuery) {
      const remote = await minimax.queryTask(job.provider_task_id);
      const known = { queued: 'queued', running: 'running', succeeded: 'succeeded', failed: 'failed', cancelled: 'failed' };
      const status = known[remote.status] || job.status;
      if (remote.videoUrl) detail.remote_url = remote.videoUrl;
      if (status === 'failed') {
        detail.message = remote.message || (remote.status === 'cancelled' ? '任务已取消。' : 'MiniMax 没有生成成片。');
      } else if (status === 'running') {
        detail.message = '正在用 MiniMax-H3-Lite 生成整条视频。';
      } else if (status === 'queued') {
        detail.message = '已提交 MiniMax-H3-Lite，正在排队。';
      }
      if (status === 'succeeded' && !detail.remote_url && !detail.stored) {
        detail.message = 'MiniMax 没有返回成片地址。';
        await updateJob(job.job_id, 'failed', detail);
        job.status = 'failed';
      } else {
        await updateJob(job.job_id, status, detail);
        job.status = status;
      }
    }
    if (job.status === 'succeeded' && !detail.stored && detail.remote_url) {
      await minimax.downloadVideo(detail.remote_url, videoFilePath(projectId, job.job_id));
      detail.stored = true;
      delete detail.remote_url;
      detail.message = '成片已生成。请下载到自己的电脑，服务器重启后这里的文件会消失。';
      await updateJob(job.job_id, 'succeeded', detail);
    }
  } catch (error) {
    if (job.status === 'succeeded' && detail.remote_url && !detail.stored) {
      detail.message = '成片已生成，保存到本机失败。再打开这一步会重试。';
      await updateJob(job.job_id, 'succeeded', detail);
      return loadProject(projectId);
    }
    if (error.status === 401 || error.status === 403) {
      detail.message = error.message || 'MiniMax 拒绝了密钥。';
      await updateJob(job.job_id, 'failed', detail);
      return loadProject(projectId);
    }
    detail.message = '暂时查不到进度，会继续查。';
    await updateJob(job.job_id, job.status === 'succeeded' ? 'succeeded' : job.status, detail);
    return loadProject(projectId);
  } finally {
    saving.delete(job.job_id);
  }
  return loadProject(projectId);
}

async function readVideo(projectId, jobId) {
  let job = null;
  if (jobId) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(jobId)) return null;
    const result = await pool.query(
      `SELECT job_id, status, detail FROM video_jobs WHERE project_id = $1 AND job_id = $2`,
      [projectId, jobId]
    );
    job = result.rows[0] || null;
  } else {
    job = await latestJob(projectId);
  }
  if (!job || job.status !== 'succeeded' || !job.detail || !job.detail.stored) return null;
  const file = videoFilePath(projectId, job.job_id);
  if (!fs.existsSync(file)) return null;
  return file;
}

async function requestVideo(projectId) {
  const project = await loadProject(projectId);
  if (!project) throw httpError(404, { error: 'not_found' });
  if (!project.check || !project.check.ok) throw httpError(409, { error: 'check_required' });
  if (!minimax.configured()) throw notConfigured('video');
  const current = await latestJob(projectId);
  if (current && (current.status === 'queued' || current.status === 'running')) {
    throw httpError(409, { error: 'video_in_progress', message: '上一条还在生成，完成后再提交。' });
  }
  const script = project.script && project.script.body;
  if (!script || !String(script).trim()) throw httpError(409, { error: 'script_required' });
  const fresh = runHarness(project);
  if (!fresh.ok) {
    const blocking = fresh.issues.find((item) => item.level === 'error');
    throw httpError(409, {
      error: 'check_required',
      message: blocking ? blocking.message : '校验没通过，这次没有提交。',
    });
  }

  const config = minimax.settings();
  const prompt = minimax.buildPrompt(project);
  if (prompt.fits === false) {
    throw httpError(409, { error: 'prompt_too_long', message: '提示词放不下全部分镜和台词，这次没有提交。' });
  }
  const images = await pool.query(
    `SELECT role, stored_name, mime_type FROM product_images WHERE project_id = $1`,
    [projectId]
  );
  const order = { front: 0, side: 1, top: 2 };
  const files = images.rows
    .slice()
    .sort((a, b) => order[a.role] - order[b.role])
    .map((row) => ({
      path: imagePath(projectId, row.stored_name),
      mimeType: row.mime_type,
    }));
  const jobId = crypto.randomUUID();
  const detail = {
    message: '已提交 MiniMax-H3-Lite，480P，一次生成整条。',
    model: config.model,
    resolution: config.resolution,
    ratio: config.ratio,
    duration: config.duration,
    prompt_text: prompt.text,
    prompt_version: minimax.PROMPT_VERSION,
    prompt_truncated: prompt.truncated,
    storyboard_snapshot: project.script.timeline || [],
    image_count: files.length,
  };
  try {
    const taskId = await minimax.createTask({ prompt: prompt.text, images: files, config });
    await writeJob(jobId, projectId, 'queued', detail, taskId);
  } catch (error) {
    detail.message = error.message || 'MiniMax 没有接受这次请求。';
    await writeJob(jobId, projectId, 'failed', detail, null);
    throw httpError(502, { error: 'minimax_request_failed', message: detail.message });
  }
  return loadProject(projectId);
}

module.exports = {
  ELEMENT_LABELS,
  listProjects,
  listVideos,
  createProject,
  loadProject,
  saveProduct,
  saveImage,
  readImage,
  saveBrief,
  candidateTemplates,
  chooseTemplate,
  saveDraft,
  reviseScript,
  checkProject,
  requestVideo,
  refreshVideo,
  readVideo,
  notConfigured,
};
