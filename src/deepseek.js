const { request } = require('./trustedHttps');
const { CLAIM_PATTERN } = require('./compose');

const ELEMENT_LINE = {
  product_closeup: '商品特写。',
  brand_logo: '品牌标识。',
  cta: '购买引导。',
};

function configured() {
  return Boolean(process.env.DEEPSEEK_API_KEY);
}

function cleanLine(line) {
  return String(line)
    .replace(/^[\s>*\-•\d.、]+/, '')
    .replace(/^["“]|["”]$/g, '')
    .trim();
}

function fail(status, body) {
  const error = new Error(body.error);
  error.status = status;
  error.body = body;
  return error;
}

function finishScript(raw, project, options) {
  const product = project.product;
  const brief = project.brief;
  const points = product.selling_points;
  const hidePrice = options.hide_price === true || brief.advertising_goal === 'brand';
  const styles = project.template
    && project.template.applicability
    && project.template.applicability.style;
  const proof = Array.isArray(styles) && styles.some((item) => item.code === 'ingredient_proof');
  const source = String(raw || '').trim();
  let lines = [];
  const jsonStart = source.indexOf('{');
  const jsonEnd = source.lastIndexOf('}');
  if (jsonStart >= 0 && jsonEnd > jsonStart) {
    try {
      const parsed = JSON.parse(source.slice(jsonStart, jsonEnd + 1));
      if (Array.isArray(parsed.lines)) lines = parsed.lines.map(cleanLine).filter(Boolean);
    } catch (_error) {
      lines = [];
    }
  }
  if (!lines.length) {
    lines = source.split('\n').map(cleanLine).filter((line) => line && !line.startsWith('```'));
  }
  lines = lines.slice(0, 8);
  if (!lines.length) {
    throw fail(502, { error: 'deepseek_empty', message: '这一版没有写出来，再试一次。' });
  }
  const bodySoFar = () => lines.join('\n');
  const missing = points.filter((point) => !bodySoFar().includes(point));
  if (missing.length) lines.push(`卖点是${missing.join('、')}。`);
  const elements = Array.isArray(brief.required_elements) ? brief.required_elements : [];
  elements.forEach((code) => {
    const label = ELEMENT_LINE[code];
    if (label && !bodySoFar().includes(label.replace('。', ''))) lines.push(label);
  });
  const price = `¥${product.price_cny}`;
  if (!hidePrice && !bodySoFar().includes(price)) lines.push(`${product.name}，${price}。`);
  if (hidePrice) lines = lines.filter((line) => !/[¥￥]\s*\d/.test(line));
  const body = lines.join('\n');
  if (proof && CLAIM_PATTERN.test(body)) {
    throw fail(400, {
      error: 'fabricated_claim',
      message: '成分背书只保留你确认过的事实，这一版写了疗效或认证，已丢掉。',
    });
  }
  const variant = Number.isInteger(options.variant) ? options.variant : 0;
  return {
    body,
    timeline: lines.map((text, index) => ({
      stage: index === 0 ? 'hook' : (index === lines.length - 1 ? 'cta' : 'development'),
      text,
    })).concat([{ stage: 'variant', text: String(variant) }, { stage: 'writer', text: 'deepseek' }]),
  };
}

function promptFor(project, options) {
  const product = project.product;
  const brief = project.brief;
  const beats = Array.isArray(project.template.narrative_structure)
    ? project.template.narrative_structure
    : [];
  const structure = beats.map((beat, index) => `${index + 1}. ${beat.stage || 'beat'}：${beat.purpose || ''}`).join('\n');
  const hidePrice = options.hide_price === true || brief.advertising_goal === 'brand';
  const facts = [
    `商品名称：${product.name}`,
    product.brand_name ? `品牌：${product.brand_name}` : '品牌：没有提供',
    hidePrice ? '价格：不要出现' : `价格：¥${product.price_cny}`,
    `卖点：${product.selling_points.join('、')}`,
  ];
  const elements = Array.isArray(brief.required_elements) ? brief.required_elements : [];
  const must = elements.map((code) => ELEMENT_LINE[code]).filter(Boolean);
  const asks = [];
  if (options.shorter) asks.push('比上一版更短，三到四句。');
  if (options.spoken) asks.push('更口语，像对着镜头说。');
  if (options.emphasize) asks.push('把卖点再说清楚一次。');
  if (options.note) asks.push(`用户的建议：${options.note}`);
  if (options.previous) asks.push(`上一版是：\n${options.previous}\n这一版换说法，不要复述上一版。`);
  return [
    '按下面的剧情结构重写一条竖屏美食广告口播。',
    '只能使用列出的商品名称、品牌、价格和卖点。不要编造产地、认证、功效、医生或别的价格。',
    '成分和事实只写用户已经确认的卖点，禁止治疗、疗效、医学认证、医生背书、药到病除。',
    '按结构的顺序写，一句一行，四到七行，不要编号，不要引号，不要解释。',
    must.length ? `这些词必须原样出现：${must.join('')}` : '',
    asks.join('\n'),
    '结构：',
    structure || '开场看见食物，中间吃到卖点，结尾给出购买理由。',
    '事实：',
    facts.join('\n'),
    `这是第 ${Number.isInteger(options.variant) ? options.variant : 1} 版。`,
  ].filter(Boolean).join('\n');
}

async function postChat(body) {
  const response = await request('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  let json = {};
  try {
    json = response.body.length ? JSON.parse(response.body.toString('utf8')) : {};
  } catch (_error) {
    json = {};
  }
  return { ok: response.ok, status: response.status, json };
}

async function rewriteScript(project, options) {
  let response;
  try {
    response = await postChat({
      model: process.env.DEEPSEEK_MODEL || 'deepseek-flash',
      temperature: 0.9,
      thinking: { type: 'disabled' },
      messages: [
        { role: 'system', content: '你写美食广告口播。只使用用户给出的事实。' },
        { role: 'user', content: promptFor(project, options) },
      ],
    });
  } catch (_error) {
    throw fail(502, { error: 'deepseek_failed', message: '连不上 DeepSeek，过一会儿再试。' });
  }
  if (response.status === 401 || response.status === 403) {
    throw fail(502, { error: 'deepseek_unauthorized', message: 'DeepSeek 没有接受这把密钥。' });
  }
  if (!response.ok) {
    throw fail(502, { error: 'deepseek_failed', message: '重写没有完成，过一会儿再试。' });
  }
  const text = response.json.choices && response.json.choices[0] && response.json.choices[0].message
    && response.json.choices[0].message.content;
  return finishScript(text, project, options);
}

module.exports = { configured, rewriteScript, finishScript, promptFor };
