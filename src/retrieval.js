const { pool } = require('./db');

const FILTERS = ['goal', 'presentation', 'style', 'audience', 'product_category'];
const HARD = ['goal', 'presentation', 'style'];
const SOFT_POINTS = { audience: 2, product_category: 2 };

const PUBLIC_CARD_KEYS = ['template_id', 'name', 'summary', 'narrative_structure', 'applicability'];

function readFilters(query) {
  const filters = {};
  for (const dimension of FILTERS) {
    const raw = query[dimension];
    if (raw === undefined || raw === '') continue;
    if (Array.isArray(raw)) {
      const error = new Error('tag must be a single value');
      error.status = 400;
      error.body = { error: 'invalid_tag', dimension };
      throw error;
    }
    filters[dimension] = String(raw);
  }
  return filters;
}

function applicabilityFrom(tagRows) {
  const applicability = {
    goal: [],
    presentation: [],
    style: [],
    audience: [],
    product_category: [],
  };
  for (const tag of tagRows) {
    applicability[tag.dimension].push({ code: tag.code, label: tag.label_zh });
  }
  return applicability;
}

function toCard(template, tagRows) {
  const card = {
    template_id: template.template_id,
    name: template.name,
    summary: template.summary,
    narrative_structure: template.narrative_structure,
    applicability: applicabilityFrom(tagRows),
  };
  const keys = Object.keys(card);
  if (keys.length !== PUBLIC_CARD_KEYS.length || keys.some((key) => !PUBLIC_CARD_KEYS.includes(key))) {
    throw new Error('public card leaked a field');
  }
  return card;
}

function hardMisses(filters, tags) {
  const misses = [];
  for (const dimension of HARD) {
    if (!filters[dimension]) continue;
    const hit = tags.some((tag) => tag.dimension === dimension && tag.code === filters[dimension]);
    if (!hit) misses.push(dimension);
  }
  return misses;
}

function softScore(filters, tags) {
  let score = 0;
  for (const [dimension, points] of Object.entries(SOFT_POINTS)) {
    if (!filters[dimension]) continue;
    const hit = tags.some((tag) => tag.dimension === dimension && tag.code === filters[dimension]);
    if (hit) score += points;
  }
  return score;
}

function matchedTags(filters, tags) {
  return tags
    .filter((tag) => filters[tag.dimension] && filters[tag.dimension] === tag.code)
    .map((tag) => ({ dimension: tag.dimension, code: tag.code }));
}

async function assertKnownTags(filters) {
  for (const dimension of FILTERS) {
    if (!filters[dimension]) continue;
    const found = await pool.query(
      'SELECT 1 FROM tag_vocab WHERE dimension = $1 AND code = $2',
      [dimension, filters[dimension]]
    );
    if (found.rowCount === 0) {
      const error = new Error('unknown tag');
      error.status = 400;
      error.body = { error: 'unknown_tag', dimension, code: filters[dimension] };
      throw error;
    }
  }
}

async function tagsFor(templateIds) {
  if (templateIds.length === 0) return new Map();
  const result = await pool.query(
    `SELECT tt.template_id, tt.dimension, tt.code, v.label_zh
     FROM template_tags tt
     JOIN tag_vocab v ON v.dimension = tt.dimension AND v.code = tt.code
     WHERE tt.template_id = ANY($1::text[])
     ORDER BY tt.template_id, tt.dimension, tt.code`,
    [templateIds]
  );
  const grouped = new Map();
  for (const row of result.rows) {
    if (!grouped.has(row.template_id)) grouped.set(row.template_id, []);
    grouped.get(row.template_id).push(row);
  }
  return grouped;
}

async function searchTemplates(filters) {
  await assertKnownTags(filters);
  const result = await pool.query(
    `SELECT c.template_id, c.name, c.summary, c.narrative_structure,
        (
          CASE WHEN $1::text IS NOT NULL AND EXISTS (
            SELECT 1 FROM template_tags tt
            WHERE tt.template_id = c.template_id
              AND tt.dimension = 'audience' AND tt.code = $1
          ) THEN 2 ELSE 0 END
          +
          CASE WHEN $2::text IS NOT NULL AND EXISTS (
            SELECT 1 FROM template_tags tt
            WHERE tt.template_id = c.template_id
              AND tt.dimension = 'product_category' AND tt.code = $2
          ) THEN 2 ELSE 0 END
        ) AS score
     FROM public_template_cards c
     WHERE c.status = 'approved'
       AND ($3::text IS NULL OR EXISTS (
         SELECT 1 FROM template_tags tt
         WHERE tt.template_id = c.template_id AND tt.dimension = 'goal' AND tt.code = $3
       ))
       AND ($4::text IS NULL OR EXISTS (
         SELECT 1 FROM template_tags tt
         WHERE tt.template_id = c.template_id AND tt.dimension = 'presentation' AND tt.code = $4
       ))
       AND ($5::text IS NULL OR EXISTS (
         SELECT 1 FROM template_tags tt
         WHERE tt.template_id = c.template_id AND tt.dimension = 'style' AND tt.code = $5
       ))
     ORDER BY score DESC, c.template_id ASC`,
    [
      filters.audience || null,
      filters.product_category || null,
      filters.goal || null,
      filters.presentation || null,
      filters.style || null,
    ]
  );
  const grouped = await tagsFor(result.rows.map((row) => row.template_id));
  return result.rows.map((row) => toCard(row, grouped.get(row.template_id) || []));
}

async function getTemplate(templateId) {
  const result = await pool.query(
    `SELECT template_id, name, summary, narrative_structure
     FROM public_template_cards
     WHERE template_id = $1 AND status = 'approved'`,
    [templateId]
  );
  if (result.rowCount === 0) return null;
  const grouped = await tagsFor([templateId]);
  return toCard(result.rows[0], grouped.get(templateId) || []);
}

async function listTags() {
  const result = await pool.query(
    `SELECT dimension, code, label_zh
     FROM tag_vocab
     ORDER BY dimension, code`
  );
  return result.rows.map((row) => ({
    dimension: row.dimension,
    code: row.code,
    label: row.label_zh,
  }));
}

async function setStatus(templateId, status) {
  if (status !== 'draft' && status !== 'approved') {
    const error = new Error('invalid status');
    error.status = 400;
    error.body = { error: 'invalid_status' };
    throw error;
  }
  const result = await pool.query(
    `UPDATE story_templates
     SET status = $1
     WHERE template_id = $2
     RETURNING template_id, status`,
    [status, templateId]
  );
  return result.rows[0] || null;
}

async function trace(filters) {
  await assertKnownTags(filters);
  const result = await pool.query(
    `SELECT t.template_id, t.status, l.case_id
     FROM story_templates t
     LEFT JOIN case_template_links l ON l.template_id = t.template_id
     ORDER BY t.template_id ASC, l.case_id ASC`
  );
  const grouped = await tagsFor(result.rows.map((row) => row.template_id));
  const items = result.rows.map((row) => {
    const tags = grouped.get(row.template_id) || [];
    const misses = hardMisses(filters, tags);
    const score = softScore(filters, tags);
    const selected = row.status === 'approved' && misses.length === 0;
    const reasons = [];
    if (row.status !== 'approved') reasons.push('未审核，不进入用户检索');
    if (misses.length > 0) {
      for (const dimension of misses) {
        reasons.push(`硬条件 ${dimension}=${filters[dimension]} 未命中`);
      }
    }
    if (filters.audience) {
      const hit = tags.some((tag) => tag.dimension === 'audience' && tag.code === filters.audience);
      reasons.push(hit ? '受众加分 +2' : '受众未加分');
    }
    if (filters.product_category) {
      const hit = tags.some(
        (tag) => tag.dimension === 'product_category' && tag.code === filters.product_category
      );
      reasons.push(hit ? '商品类别加分 +2' : '商品类别未加分');
    }
    if (selected) reasons.push('已入选');
    return {
      case_id: row.case_id,
      template_id: row.template_id,
      status: row.status,
      matched_tags: matchedTags(filters, tags),
      score,
      selected,
      reasons,
    };
  });
  items.sort((a, b) => b.score - a.score || a.template_id.localeCompare(b.template_id));
  return { query: filters, items };
}

module.exports = {
  readFilters,
  searchTemplates,
  getTemplate,
  listTags,
  setStatus,
  trace,
};
