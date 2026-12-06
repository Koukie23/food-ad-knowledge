const { request } = require('./trustedHttps');
const { CLAIM_PATTERN } = require('./compose');
const {
  makeBoard,
  speechBudget,
  spokenLength,
  videoDuration,
  label,
} = require('./storyboard');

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

function readModel(source) {
  const jsonStart = source.indexOf('{');
  const jsonEnd = source.lastIndexOf('}');
  if (jsonStart >= 0 && jsonEnd > jsonStart) {
    try {
      const parsed = JSON.parse(source.slice(jsonStart, jsonEnd + 1));
      const beats = Array.isArray(parsed.beats) ? parsed.beats : [];
      const dialogue = typeof parsed.dialogue === 'string' ? parsed.dialogue.trim() : '';
      const lines = Array.isArray(parsed.lines) ? parsed.lines.map(cleanLine).filter(Boolean) : [];
      return { beats, dialogue, lines };
    } catch (_error) {
      return { beats: [], dialogue: '', lines: [] };
    }
  }
  return {
    beats: [],
    dialogue: '',
    lines: source.split('\n').map(cleanLine).filter((line) => line && !line.startsWith('```')),
  };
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
  const duration = videoDuration();
  const budget = speechBudget(duration);
  const parsed = readModel(String(raw || '').trim());
  let dialogue = parsed.dialogue || parsed.lines.join('');
  if (!dialogue.trim()) {
    throw fail(502, { error: 'deepseek_empty', message: '这一版没有写出来，再试一次。' });
  }
  if (hidePrice) dialogue = dialogue.replace(/[¥￥]\s*\d+(?:\.\d+)?\s*元?/g, '').replace(/\d+\s*块/g, '');
  const missing = points.find((point) => point && !dialogue.includes(point));
  if (missing && spokenLength(`${dialogue}因为${missing}。`) <= budget.max) dialogue += `因为${missing}。`;
  const price = String(product.price_cny);
  if (!hidePrice && price && !dialogue.includes(price) && spokenLength(`${dialogue}${price}块。`) <= budget.max) {
    dialogue += `${price}块。`;
  }
  const templateBeats = Array.isArray(project.template.narrative_structure)
    ? project.template.narrative_structure
    : [];
  const board = makeBoard({
    templateBeats,
    ctx: {
      name: product.name,
      brand: product.brand_name || '',
      audience: brief.audience,
      presentation: brief.presentation,
      elements: Array.isArray(brief.required_elements) ? brief.required_elements : [],
    },
    dialogue,
    modelBeats: parsed.beats,
    duration,
    variant: Number.isInteger(options.variant) ? options.variant : 0,
    writer: 'deepseek',
  });
  const picture = board.timeline.map((item) => `${item.visual || ''}${item.dialogue || ''}`).join('\n');
  if (proof && CLAIM_PATTERN.test(picture)) {
    throw fail(400, {
      error: 'fabricated_claim',
      message: '成分背书只保留你确认过的事实，这一版写了疗效或认证，已丢掉。',
    });
  }
  if (!board.body.trim()) {
    throw fail(502, { error: 'deepseek_empty', message: '这一版没有写出来，再试一次。' });
  }
  return { body: board.body, timeline: board.timeline };
}

function promptFor(project, options) {
  const product = project.product;
  const brief = project.brief;
  const beats = Array.isArray(project.template.narrative_structure)
    ? project.template.narrative_structure
    : [];
  const duration = videoDuration();
  const budget = speechBudget(duration);
  const cap = options.shorter ? budget.min : budget.max;
  const structure = beats.map((beat, index) => `${index + 1}. ${beat.stage || 'beat'}：${beat.purpose || ''}`).join('\n');
  const hidePrice = options.hide_price === true || brief.advertising_goal === 'brand';
  const facts = [
    `商品名称：${product.name}`,
    product.brand_name ? `品牌：${product.brand_name}` : '品牌：没有提供',
    hidePrice ? '价格：不要出现在台词里' : `价格：${product.price_cny}块`,
    `卖点：${product.selling_points.join('、')}`,
    `受众：${label('audience', brief.audience) || '观众'}`,
    `表现形式：${label('presentation', brief.presentation) || '剧情'}`,
    `叙事：${label('style', brief.narrative_style) || '剧情'}`,
  ];
  const asks = [];
  if (options.shorter) asks.push(`台词再短一些，不超过 ${cap} 个字。`);
  if (options.spoken) asks.push('台词更口语，像这个受众平时说话。');
  if (options.emphasize) asks.push('卖点可以在台词里再说一次，总字数仍然不能超过上限。');
  if (options.note) asks.push(`用户的建议：${options.note}`);
  if (options.previous) asks.push(`上一版台词是：\n${options.previous}\n这一版换说法，不要把上一版整段再抄一遍。`);
  return [
    `为一条 ${duration} 秒竖屏美食剧情广告写分镜。台词和画面分开。`,
    `台词是一段连续的话，总长度不超过 ${cap} 个汉字或数字。给动作和停顿留时间，不要把 ${duration} 秒都说满。`,
    '每个分镜写具体动作：人物做什么、为什么做、什么时候让商品出现。不要写「先做开头的事」这种空话。',
    '不要把购买引导、商品特写、品牌标识、卖点是写进台词或画面。商品近景、把商品放到镜头前、包装上的品牌，写在 visual 里。',
    '只能使用列出的商品名称、品牌、价格和卖点。不要编造产地、认证、功效、医生或别的价格。',
    '禁止治疗、疗效、医学认证、医生背书、药到病除。',
    '只返回 JSON，不要解释：{"dialogue":"整段台词","beats":[{"stage":"hook","visual":"这一镜的具体动作","camera":"景别"}]}',
    'beats 的数量和顺序必须跟结构一致。stage 使用结构里的 stage。dialogue 不要拆进 JSON 以外的说明。',
    asks.join('\n'),
    '结构：',
    structure || '开场看见处境，中间碰到食物，然后给近景，最后把商品放到镜头前。',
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
        { role: 'system', content: '你写美食广告的台词和分镜。台词和画面分开。只使用用户给出的事实。' },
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
