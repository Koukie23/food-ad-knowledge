const STEPS = [
  ['product', '商品'],
  ['brief', '选择'],
  ['template', '模板'],
  ['script', '脚本'],
  ['video', '视频'],
];

const TWEAKS = [
  ['shorter', '再短一点'],
  ['hide_price', '别提价格'],
  ['spoken', '更口语'],
  ['emphasize', '强调卖点'],
];

const ROLES = [
  ['front', '正面'],
  ['side', '侧面'],
  ['top', '俯视'],
];

const ELEMENTS = [
  ['product_closeup', '商品特写'],
  ['cta', '购买引导'],
  ['brand_logo', '品牌标识'],
];

let videoTimer = null;

const state = {
  tags: [],
  projects: [],
  project: null,
  step: 'product',
  candidates: [],
};

const home = document.querySelector('#home');
const steps = document.querySelector('#steps');
const workspace = document.querySelector('#workspace');
const notice = document.querySelector('#notice');

function showNotice(text) {
  notice.hidden = !text;
  notice.textContent = text || '';
}

async function api(path, options) {
  const response = await fetch(path, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || data.error || '请求失败');
    error.data = data;
    throw error;
  }
  return data;
}

function tagsOf(dimension) {
  return state.tags.filter((tag) => tag.dimension === dimension);
}

function unlocked(step) {
  const project = state.project;
  if (!project) return false;
  if (step === 'product') return true;
  if (step === 'brief') return Boolean(project.product);
  if (step === 'template') return Boolean(project.brief);
  if (step === 'script') return Boolean(project.template);
  return Boolean(project.check && project.check.ok);
}

function field(label, html) {
  return `<label>${label}${html}</label>`;
}

function selectBox(name, dimension, selected) {
  const options = tagsOf(dimension).map((tag) => {
    const mark = tag.code === selected ? ' selected' : '';
    return `<option value="${tag.code}"${mark}>${tag.label}</option>`;
  }).join('');
  return `<select name="${name}">${options}</select>`;
}

async function refreshHome() {
  state.projects = (await api('/api/projects')).projects;
  const rows = state.projects.map((item) => `
    <article class="row-item">
      <div>
        <span class="name">${item.name || '未命名商品'}</span>
        <span class="meta">${Object.fromEntries(STEPS)[item.stage] || item.stage}</span>
      </div>
      <button class="line" type="button" data-open="${item.project_id}">打开</button>
    </article>`).join('');
  home.hidden = false;
  home.innerHTML = `
    <section class="band">
      <div class="band-copy">
        <h2>继续之前的商品。</h2>
        <p>选一选就行。脚本会按你的选择写好，不用自己写。</p>
      </div>
      <div class="halftone" aria-hidden="true"></div>
    </section>
    <div class="ruled">${rows || '<p class="empty">还没有商品。</p>'}</div>`;
  steps.hidden = true;
  workspace.hidden = true;
}

function renderSteps() {
  steps.hidden = false;
  home.hidden = true;
  steps.innerHTML = STEPS.map(([id, label]) => {
    const active = id === state.step ? ' active' : '';
    return `<button type="button" class="${active}" data-step="${id}" ${unlocked(id) ? '' : 'disabled'}>${label}</button>`;
  }).join('');
}

function renderProduct() {
  const draft = state.productDraft;
  const product = state.project.product || {};
  const points = draft ? draft.selling_points : (product.selling_points || []).join('、');
  const images = (product.images && product.images.length) ? product.images : (state.project.images || []);
  const shots = ROLES.map(([role, label]) => {
    const image = images.find((item) => item.role === role);
    const preview = image
      ? `<img alt="${label}" src="/api/projects/${state.project.project_id}/images/${image.image_id}">`
      : '<div class="frame"><span>可以不传</span></div>';
    return `<div class="shot">${preview}<p>${label}</p>
      <input data-role="${role}" type="file" accept="image/jpeg,image/png,image/webp"></div>`;
  }).join('');
  workspace.innerHTML = `
    <h2>这是什么。</h2>
    <p>写下名称、价格和卖点。图片有就传。</p>
    <form id="product-form">
      ${field('名称', `<input name="name" type="text" required maxlength="80" value="${escapeAttr(draft ? draft.name : (product.name || ''))}">`)}
      ${field('价格（元）', `<input name="price_cny" required type="number" min="0" step="0.01" value="${draft ? draft.price_cny : (product.price_cny ?? '')}">`)}
      ${field('品牌', `<input name="brand_name" type="text" maxlength="80" placeholder="可以不填" value="${escapeAttr(draft ? draft.brand_name : (product.brand_name || ''))}">`)}
      ${field('卖点', `<input name="selling_points" type="text" required maxlength="200" placeholder="例如：便宜、够辣" value="${escapeAttr(points)}">`)}
      <div class="images">${shots}</div>
      <div class="actions"><button type="submit">下一步</button></div>
    </form>`;
}

function renderBrief() {
  const brief = state.project.brief || {};
  const checks = ELEMENTS.map(([code, label]) => {
    const checked = (brief.required_elements || ['product_closeup', 'cta']).includes(code) ? 'checked' : '';
    return `<label><input type="checkbox" name="required" value="${code}" ${checked}> ${label}</label>`;
  }).join('');
  workspace.innerHTML = `
    <h2>先做选择。</h2>
    <p>这四项决定剧情。点完就去看模板。</p>
    <form id="brief-form">
      ${field('广告目标', selectBox('advertising_goal', 'goal', brief.advertising_goal || 'performance'))}
      ${field('表现形式', selectBox('presentation', 'presentation', brief.presentation || 'story'))}
      ${field('剧情风格', selectBox('narrative_style', 'style', brief.narrative_style || 'twist'))}
      ${field('受众', selectBox('audience', 'audience', brief.audience || 'young_adult'))}
      <div class="checks">${checks}</div>
      <div class="actions"><button type="submit">看剧情</button></div>
    </form>`;
}

function scriptLines(project) {
  return String((project.script && project.script.body) || '').split('\n').filter(Boolean);
}

function storyBeats(project) {
  const timeline = project.script && project.script.timeline;
  if (!Array.isArray(timeline)) return [];
  return timeline.filter((item) => item && typeof item.visual === 'string' && item.visual.trim());
}

function renderTemplates() {
  const spoken = scriptLines(state.project).join('');
  const cards = state.candidates.map((card) => {
    const chosen = state.project.template && state.project.template.template_id === card.template_id;
    const beats = (card.narrative_structure || [])
      .map((beat) => `<li>${escapeText(beat.purpose)}</li>`).join('');
    const voice = chosen && spoken ? `<p>${escapeText(spoken)}</p>` : '';
    return `<article class="story">
      <h3>${escapeText(card.name)}</h3>
      <p>${escapeText(card.summary)}</p>
      <ol class="structure">${beats}</ol>
      ${voice}
      <div class="actions">
        <button class="ghost" type="button" id="regenerate-template">重新生成</button>
        <button type="button" id="next-template">下一步</button>
      </div>
    </article>`;
  }).join('');
  workspace.innerHTML = `
    <h2>这条剧情。</h2>
    <p>按你的选择配好了。不满意就重新生成，满意就去脚本。</p>
    <div class="ruled">${cards || '<p class="empty">没有已审核、又符合这些选项的剧情模板。</p>'}</div>`;
}

function renderScript() {
  const script = state.project.script || { body: '' };
  const beats = storyBeats(state.project);
  const lines = beats.length
    ? beats.map((beat) => `<p>${beat.start}–${beat.end}秒 ${escapeText(beat.visual)}</p>${beat.dialogue ? `<p>${escapeText(beat.dialogue)}</p>` : ''}`).join('')
    : String(script.body || '').split('\n').filter(Boolean).map((line) => `<p>${escapeText(line)}</p>`).join('');
  const tweaks = TWEAKS.map(([code, label]) =>
    `<button class="chip" type="button" data-tweak="${code}" aria-pressed="false">${label}</button>`
  ).join('');
  const check = state.project.check;
  const issues = check && Array.isArray(check.issues)
    ? check.issues.map((item) => `<p class="issue ${item.level}">${escapeText(item.message)}</p>`).join('')
    : '';
  workspace.innerHTML = `
    <h2>脚本好了。</h2>
    <p>不用改就继续。想改就点下面的改法，或者留一句建议。</p>
    <div class="sheet">${lines || '<p class="empty">还没有脚本。</p>'}</div>
    <div class="choices">${tweaks}</div>
    <form id="revise-form">
      ${field('建议，可空', '<input name="note" maxlength="200" placeholder="例如：结尾再轻一点">')}
      <div class="actions">
        <button class="ghost" type="submit">重新生成</button>
        <button type="button" id="accept-script">就这样，继续</button>
      </div>
    </form>
    ${issues}`;
}

function renderCheck() {
  const check = state.project.check;
  let result = '<p class="empty">还没跑过。</p>';
  if (check) {
    const issues = check.issues.map((item) =>
      `<p class="issue ${item.level}">${escapeText(item.message)}</p>`).join('');
    result = `<p>${check.ok ? '可以通过，视频入口已打开。' : '还有错误，先改再进入视频。'}</p>${issues}`;
  }
  workspace.innerHTML = `
    <h2>核对一遍。</h2>
    <p>脚本是按选项写的。有错误会停在这里，警告可以继续。</p>
    ${result}
    <div class="actions"><button type="button" id="run-check">开始校验</button></div>`;
}

function renderVideo() {
  const video = state.project.video;
  const status = video ? video.status : '';
  const busy = status === 'queued' || status === 'running' || (status === 'succeeded' && video && !video.ready);
  const labels = {
    queued: '排队中',
    running: '正在生成整条视频',
    succeeded: video && video.ready ? '成片好了，请下载' : '正在把成片存下来',
    failed: '这次没有生成成功',
    expired: '任务超时了',
    not_configured: '还没配置 MiniMax 密钥',
  };
  const note = video && video.message && status !== 'not_configured'
    ? video.message
    : '用最便宜的 MiniMax-H3-Lite，480P，一次生成整条竖屏。不会拆成镜头再拼。';
  const player = video && video.ready
    ? `<video class="player" controls src="/api/projects/${state.project.project_id}/video/file?job=${encodeURIComponent(video.job_id)}"></video>`
    : '';
  workspace.innerHTML = `
    <section class="band">
      <div class="band-copy">
        <h2>整条一次生成。</h2>
        <p>${escapeText(note)}</p>
        ${status && status !== 'not_configured' ? `<p class="status-line">${escapeText(labels[status] || status)}</p>` : ''}
        <div class="actions">
          <button type="button" id="request-video"${busy ? ' disabled' : ''}>${busy ? '生成中' : '提交生成'}</button>
          ${video && video.ready ? '<button type="button" class="ghost" id="download-video">下载视频</button>' : ''}
        </div>
      </div>
      <div class="halftone" aria-hidden="true"></div>
    </section>
    ${player}`;
}

function stopVideoPoll() {
  if (videoTimer) clearInterval(videoTimer);
  videoTimer = null;
}

function syncVideoPoll() {
  const video = state.project && state.project.video;
  const active = state.step === 'video' && video && (
    video.status === 'queued' || video.status === 'running' || (video.status === 'succeeded' && !video.ready)
  );
  if (!active) {
    stopVideoPoll();
    return;
  }
  if (videoTimer) return;
  videoTimer = setInterval(() => {
    refreshVideoJob().catch((error) => showNotice(error.message));
  }, 5000);
  refreshVideoJob().catch((error) => showNotice(error.message));
}

async function refreshVideoJob() {
  if (!state.project || state.step !== 'video') return;
  const projectId = state.project.project_id;
  state.project = await api(`/api/projects/${projectId}/video`);
  if (state.step === 'video') render();
}

function render() {
  if (!state.project) {
    refreshHome().catch((error) => showNotice(error.message));
    return;
  }
  renderSteps();
  workspace.hidden = false;
  if (state.step === 'creative' || state.step === 'check') state.step = 'script';
  if (state.step === 'product') renderProduct();
  if (state.step === 'brief') renderBrief();
  if (state.step === 'template') renderTemplates();
  if (state.step === 'script') renderScript();
  if (state.step === 'video') renderVideo();
  syncVideoPoll();
}

async function openProject(projectId) {
  state.project = await api(`/api/projects/${projectId}`);
  localStorage.setItem('food-ad-project', projectId);
  state.step = state.project.stage;
  if (state.step === 'creative' || state.step === 'check') state.step = 'script';
  if (state.step === 'video' && !(state.project.check && state.project.check.ok)) state.step = 'script';
  if (!unlocked(state.step)) state.step = 'product';
  if (state.step === 'template') {
    await loadCandidates();
    await ensureTemplate();
  }
  if (state.step === 'script' && !(state.project.script && state.project.script.status === 'confirmed')) {
    state.project = await api(`/api/projects/${projectId}/script/generate`, { method: 'POST' });
  }
  showNotice('');
  render();
}

async function loadCandidates() {
  const data = await api(`/api/projects/${state.project.project_id}/template-candidates`);
  state.candidates = data.templates;
}

async function ensureTemplate() {
  if (state.candidates.length !== 1) return;
  const templateId = state.candidates[0].template_id;
  const current = state.project.template && state.project.template.template_id;
  if (current === templateId && state.project.script && state.project.script.body) return;
  state.project = await api(`/api/projects/${state.project.project_id}/template`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ template_id: templateId }),
  });
}

function escapeText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(value) {
  return escapeText(value).replace(/"/g, '&quot;');
}

function formatWhen(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

async function showHistory() {
  stopVideoPoll();
  state.project = null;
  showNotice('');
  const videos = (await api('/api/projects/videos')).videos || [];
  const cards = videos.map((item) => `
    <article class="story">
      <h3>${escapeText(item.name || '未命名商品')}</h3>
      <p>${escapeText(formatWhen(item.created_at))}</p>
      <video class="player" controls preload="metadata" src="/api/projects/${item.project_id}/video/file?job=${encodeURIComponent(item.job_id)}"></video>
      <button type="button" class="ghost" data-download="${item.project_id}" data-job="${item.job_id}" data-name="${escapeAttr(item.name || '视频')}">下载视频</button>
    </article>`).join('');
  home.hidden = false;
  steps.hidden = true;
  workspace.hidden = true;
  home.innerHTML = `
    <h2>生成过的视频。</h2>
    <p>点开就能看。</p>
    <div class="ruled">${cards || '<p class="empty">还没有生成完成的视频。</p>'}</div>`;
}

function videoFilename(name) {
  const cleaned = String(name || '视频').replace(/[\\/:*?"<>|]/g, '').trim() || '视频';
  return `${cleaned}.mp4`;
}

async function saveVideoFile(projectId, jobId, name) {
  const filename = videoFilename(name);
  const url = `/api/projects/${projectId}/video/file?job=${encodeURIComponent(jobId)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('成片已经不在服务器上，需要重新生成后再下载。');
  const blob = await response.blob();
  if (window.showSaveFilePicker) {
    const handle = await window.showSaveFilePicker({
      suggestedName: filename,
      types: [{ description: 'MP4 视频', accept: { 'video/mp4': ['.mp4'] } }],
    });
    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
    return;
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

document.querySelector('#show-history').addEventListener('click', () => {
  showHistory().catch((error) => showNotice(error.message));
});

document.querySelector('#go-home').addEventListener('click', async () => {
  state.project = null;
  showNotice('');
  await refreshHome();
});

document.querySelector('#new-project').addEventListener('click', async () => {
  showNotice('');
  const project = await api('/api/projects', { method: 'POST' });
  state.project = project;
  state.step = 'product';
  localStorage.setItem('food-ad-project', project.project_id);
  render();
});

document.body.addEventListener('click', async (event) => {
  try {
  const open = event.target.closest('[data-open]');
  if (open) {
    await openProject(open.dataset.open);
    return;
  }
  const step = event.target.closest('[data-step]');
  if (step && unlocked(step.dataset.step)) {
    state.step = step.dataset.step;
    showNotice('');
    if (state.step === 'template') {
    await loadCandidates();
    await ensureTemplate();
  }
    render();
    return;
  }
  if (event.target.id === 'add-point' || event.target.closest('[data-remove-point]')) return;
  const chip = event.target.closest('[data-point], [data-tweak]');
  if (chip) {
    chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    return;
  }
  if (event.target.id === 'regenerate-template') {
    const timeline = (state.project.script && state.project.script.timeline) || [];
    const meta = timeline.find((item) => item.stage === 'variant');
    const current = meta ? Number(meta.text) : 0;
    const button = event.target;
    button.disabled = true;
    button.textContent = '正在重写';
    try {
      state.project = await api(`/api/projects/${state.project.project_id}/script/revise`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rewrite: true,
          variant: (Number.isInteger(current) ? current : 0) + 1,
          previous: state.project.script ? state.project.script.body : '',
        }),
      });
      showNotice(state.project.notice || '');
      render();
    } catch (error) {
      button.disabled = false;
      button.textContent = '重新生成';
      throw error;
    }
    return;
  }
  if (event.target.id === 'next-template') {
    state.step = 'script';
    showNotice('');
    render();
    return;
  }
  if (event.target.id === 'run-check' || event.target.id === 'accept-script') {
    state.project = await api(`/api/projects/${state.project.project_id}/check`, { method: 'POST' });
    state.step = state.project.check && state.project.check.ok ? 'video' : 'script';
    render();
    return;
  }
    const download = event.target.closest('#download-video, [data-download]');
    if (download) {
      const projectId = download.dataset.download || state.project.project_id;
      const jobId = download.dataset.job || (state.project.video && state.project.video.job_id);
      const name = download.dataset.name || (state.project.product && state.project.product.name);
      try {
        await saveVideoFile(projectId, jobId, name);
        showNotice('已保存到你选择的位置。');
      } catch (error) {
        if (error && error.name === 'AbortError') return;
        showNotice(error.message);
      }
      return;
    }
    if (event.target.id === 'request-video') {
      const button = event.target;
      button.disabled = true;
      button.textContent = '生成中';
      try {
        state.project = await api(`/api/projects/${state.project.project_id}/video`, { method: 'POST' });
        showNotice('');
        render();
      } catch (error) {
        showNotice(error.message);
        state.project = await api(`/api/projects/${state.project.project_id}`);
        render();
      }
    }
  } catch (error) {
    showNotice(error.message);
  }
});

document.body.addEventListener('change', async (event) => {
  const input = event.target.closest('input[type="file"][data-role]');
  if (!input || !input.files[0]) return;
  const form = document.querySelector('#product-form');
  const fields = form ? new FormData(form) : null;
  const data = new FormData();
  data.set('role', input.dataset.role);
  data.set('image', input.files[0]);
  try {
    state.project = await api(`/api/projects/${state.project.project_id}/images`, {
      method: 'POST',
      body: data,
    });
    if (fields) {
      state.productDraft = {
        name: String(fields.get('name') || ''),
        price_cny: String(fields.get('price_cny') || ''),
        brand_name: String(fields.get('brand_name') || ''),
        selling_points: String(fields.get('selling_points') || ''),
      };
    }
    render();
    state.productDraft = null;
  } catch (error) {
    showNotice(error.message);
  }
});

document.body.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  try {
    if (form.id === 'product-form') {
      const data = new FormData(form);
      const points = String(data.get('selling_points') || '')
        .split(/[、,，]/)
        .map((point) => point.trim())
        .filter(Boolean);
      if (!points.length) {
        showNotice('写一个卖点。');
        return;
      }
      if (points.length > 8 || points.some((point) => point.length > 40)) {
        showNotice('卖点最多八个，每个不超过四十个字。用顿号分开。');
        return;
      }
      state.project = await api(`/api/projects/${state.project.project_id}/product`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          price_cny: Number(data.get('price_cny')),
          brand_name: data.get('brand_name'),
          selling_points: points,
        }),
      });
      state.step = 'brief';
    }
    if (form.id === 'brief-form') {
      const data = new FormData(form);
      const required = [...form.querySelectorAll('[name="required"]:checked')].map((item) => item.value);
      state.project = await api(`/api/projects/${state.project.project_id}/brief`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          advertising_goal: data.get('advertising_goal'),
          presentation: data.get('presentation'),
          narrative_style: data.get('narrative_style'),
          audience: data.get('audience'),
          required_elements: required,
          other_requirements: '',
        }),
      });
      state.step = 'template';
      await loadCandidates();
      await ensureTemplate();
    }
    if (form.id === 'revise-form') {
      const tweaks = [...form.parentElement.querySelectorAll('[data-tweak][aria-pressed="true"]')]
        .map((button) => button.dataset.tweak);
      const body = {
        rewrite: true,
        note: form.note.value,
        previous: state.project.script ? state.project.script.body : '',
      };
      tweaks.forEach((code) => { body[code] = true; });
      state.project = await api(`/api/projects/${state.project.project_id}/script/revise`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      state.step = 'script';
    }
    showNotice((state.project && state.project.notice) || '');
    render();
  } catch (error) {
    showNotice(error.message);
  }
});

async function boot() {
  state.tags = (await api('/api/tags')).tags;
  const saved = localStorage.getItem('food-ad-project');
  if (saved) {
    try {
      await openProject(saved);
      return;
    } catch (_error) {
      localStorage.removeItem('food-ad-project');
    }
  }
  await refreshHome();
}

boot().catch((error) => showNotice(error.message));
