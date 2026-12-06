const { request } = require('./trustedHttps');
const { CLAIM_PATTERN, composeScript } = require('./compose');
const {
  makeBoard,
  speechBudget,
  spokenLength,
  videoDuration,
  timeBeats,
  beatSpeechLimit,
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
  const templateBeats = Array.isArray(project.template.narrative_structure)
    ? project.template.narrative_structure
    : [];
  if (!parsed.beats.length) {
    return { valid: false, reason: '没有按镜头返回台词。', body: '', timeline: [] };
  }
  const board = makeBoard({
    templateBeats,
    ctx: {
      name: product.name,
      brand: product.brand_name || '',
      audience: brief.audience,
      presentation: brief.presentation,
      elements: Array.isArray(brief.required_elements) ? brief.required_elements : [],
    },
    modelBeats: parsed.beats,
    duration,
    variant: Number.isInteger(options.variant) ? options.variant : 0,
    writer: 'deepseek',
  });
  if (!board.valid) return { valid: false, reason: board.reason, body: '', timeline: [] };
  if (hidePrice) {
    board.beats.forEach((beat) => {
      beat.dialogue = beat.dialogue.replace(/[¥￥]\s*\d+(?:\.\d+)?\s*元?/g, '').replace(/\d+\s*块/g, '');
    });
  }
  const missing = points.find((point) => point && !board.beats.some((beat) => beat.dialogue.includes(point)));
  const reveal = board.beats.find((beat) => beat.stage === 'reveal') || board.beats[board.beats.length - 1];
  if (missing && reveal) {
    const extra = `因为${missing}。`;
    if (spokenLength(reveal.dialogue + extra) <= beatSpeechLimit(reveal.end - reveal.start)) reveal.dialogue += extra;
  }
  const price = String(product.price_cny);
  const cta = board.beats.find((beat) => beat.stage === 'cta');
  if (!hidePrice && cta && price && !board.beats.some((beat) => beat.dialogue.includes(price))) {
    const extra = `${price}块。`;
    if (spokenLength(cta.dialogue + extra) <= beatSpeechLimit(cta.end - cta.start)) cta.dialogue += extra;
  }
  board.body = board.beats.map((beat) => beat.dialogue).filter(Boolean).join('\n');
  board.timeline = board.beats.map((beat) => ({
    stage: beat.stage,
    text: beat.dialogue || beat.visual,
    dialogue: beat.dialogue,
    visual: beat.visual,
    camera: beat.camera,
    start: beat.start,
    end: beat.end,
  })).concat(board.timeline.filter((item) => item.stage === 'variant' || item.stage === 'writer'));
  const picture = board.timeline.map((item) => `${item.visual || ''}${item.dialogue || ''}`).join('\n');
  if (proof && CLAIM_PATTERN.test(picture)) {
    throw fail(400, {
      error: 'fabricated_claim',
      message: '成分背书只保留你确认过的事实，这一版写了疗效或认证，已丢掉。',
    });
  }
  if (spokenLength(board.body) > budget.max) {
    return { valid: false, reason: `台词超过 ${budget.max} 个字。`, body: '', timeline: [] };
  }
  if (!board.body.trim()) {
    return { valid: false, reason: '这一版没有台词。', body: '', timeline: [] };
  }
  return { valid: true, body: board.body, timeline: board.timeline };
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
  const timed = timeBeats(beats.length ? beats : [{ stage: 'hook', purpose: '先看见食物' }], duration);
  const structure = timed.map((beat, index) => {
    const seconds = beat.end - beat.start;
    return `${index + 1}. ${beat.stage || 'beat'}（${beat.start}到${beat.end}秒，这镜台词最多 ${beatSpeechLimit(seconds)} 字）：${beat.purpose || ''}`;
  }).join('\n');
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
    `为一条 ${duration} 秒竖屏美食广告写分镜。每个镜头自己带台词，没有台词就填空字符串。`,
    `全部台词加起来不超过 ${cap} 字。每一镜也不能超过该镜标出的字数。给动作留时间，不要把这一镜的秒数说满。`,
    'visual 写这一镜看得见的动作：人物做什么、为什么做、商品什么时候出现。不要写空话。',
    'dialogue 只写这一镜要说的话，必须和 visual 是同一件事。不要把整段台词按句号拆给后面的镜头。',
    '不要把购买引导、商品特写、品牌标识、卖点是写进台词或画面。商品近景、把商品放到镜头前、包装上的品牌，写在 visual 里。',
    '只能使用列出的商品名称、品牌、价格和卖点。不要编造产地、认证、功效、医生或别的价格。',
    '禁止治疗、疗效、医学认证、医生背书、药到病除。',
    '只返回 JSON，不要解释：{"beats":[{"stage":"hook","visual":"这一镜的具体动作","camera":"景别","dialogue":"这一镜的台词"}]}',
    'beats 的数量、顺序、stage 必须和结构完全一致。',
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

async function askModel(content) {
  let response;
  try {
    response = await postChat({
      model: process.env.DEEPSEEK_MODEL || 'deepseek-flash',
      temperature: 0.9,
      thinking: { type: 'disabled' },
      messages: [
        { role: 'system', content: '你写美食广告的分镜。每个镜头自带台词。只使用用户给出的事实。' },
        { role: 'user', content },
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
  return text || '';
}

async function rewriteScript(project, options) {
  const first = finishScript(await askModel(promptFor(project, options)), project, options);
  const board = first.valid
    ? first
    : finishScript(await askModel(`${promptFor(project, options)}\n上一版没有通过：${first.reason}\n按结构顺序重写，不要改 stage 的顺序。`), project, options);
  if (board.valid) return { body: board.body, timeline: board.timeline };
  const local = composeScript(project, options);
  local.notice = '这一版分镜没有对上剧情结构，已改用本地写法。';
  return local;
}

module.exports = { configured, rewriteScript, finishScript, promptFor };
