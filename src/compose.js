const { makeBoard, speechBudget, videoDuration, spokenLength, fitSpeech } = require('./storyboard');

const LABELS = {
  goal: { performance: '效果', brand: '品牌' },
  presentation: { story: '剧情', brand_film: '品牌大片', influencer: '达人出镜' },
  style: {
    twist: '反转',
    taste_burst: '口感',
    sensory_hero: '质地',
    pain_solution: '解决麻烦',
    cinematic: '电影感',
    ingredient_proof: '可见的事实',
    suspense: '揭晓',
  },
  audience: { college_student: '大学生', young_adult: '年轻人', general: '大家' },
};

const CLAIM_PATTERN = /治疗|疗效|医学认证|医生背书|药到病除/;

function label(group, code) {
  return (LABELS[group] && LABELS[group][code]) || '';
}

function beatsOf(project) {
  const beats = project.template && project.template.narrative_structure;
  return Array.isArray(beats) ? beats : [];
}

function styleCodes(project) {
  const styles = project.template && project.template.applicability && project.template.applicability.style;
  return Array.isArray(styles) ? styles.map((item) => item.code) : [];
}

function composeCreative(project) {
  const name = project.product.name;
  const points = project.product.selling_points.join('、');
  const brief = project.brief;
  const who = label('audience', brief.audience);
  const how = label('presentation', brief.presentation);
  const style = label('style', brief.narrative_style);
  const aim = brief.advertising_goal === 'brand' ? '让人记住这一口' : '给一个购买理由';
  return `${who}在一条${how}里看到${name}。用${style}把「${points}」演出来，最后${aim}。`;
}

function storyContext(project, options) {
  const product = project.product;
  const brief = project.brief;
  const hidePrice = options.hide_price === true || brief.advertising_goal === 'brand';
  return {
    name: product.name,
    brand: product.brand_name || '',
    audience: brief.audience,
    presentation: brief.presentation,
    points: product.selling_points,
    price: product.price_cny,
    hidePrice,
    elements: Array.isArray(brief.required_elements) ? brief.required_elements : [],
  };
}

function composeDialogue(ctx, options, budget) {
  const point = ctx.points.slice(0, 2).join('、');
  const close = ctx.hidePrice ? '就记这一口。' : `就记这一口，${ctx.price}块。`;
  const variant = Number.isInteger(options.variant) ? Math.abs(options.variant) % 4 : 0;
  const openings = [
    `先被眼前这件事停住，一时没动。再拿起${ctx.name}。就因为${point}。${close}`,
    `事情先发生，人还没开口。然后才碰到${ctx.name}。因为${point}。${close}`,
    `先别对着镜头介绍。拿起${ctx.name}。是因为${point}。${close}`,
    `这一下先看处境。随后${ctx.name}出现。就因为${point}。${close}`,
  ];
  let line = options.shorter ? `${ctx.name}，${point}。${ctx.hidePrice ? '' : `${ctx.price}块。`}` : openings[variant];
  if (options.spoken === true) line = `你看，${line}`;
  if (options.emphasize === true && point && spokenLength(`${line}还是${point}。`) <= budget.max) {
    line = `${line}还是${point}。`;
  }
  const note = typeof options.note === 'string' ? options.note.trim() : '';
  if (note) {
    const extra = /[。！？]$/.test(note) ? note : `${note}。`;
    if (spokenLength(line + extra) <= budget.max) line += extra;
  }
  const missing = ctx.points.find((item) => item && !line.includes(item));
  if (missing && spokenLength(`${line}因为${missing}。`) <= budget.max) line += `因为${missing}。`;
  return fitSpeech(line, options.shorter ? budget.min : budget.max);
}

function composeScript(project, options = {}) {
  const ctx = storyContext(project, options);
  const duration = videoDuration();
  const budget = speechBudget(duration);
  const dialogue = composeDialogue(ctx, options, budget);
  const variant = Number.isInteger(options.variant) ? Math.abs(options.variant) % 4 : 0;
  const board = makeBoard({
    templateBeats: beatsOf(project),
    ctx,
    dialogue,
    duration,
    variant,
    writer: 'local',
  });
  const picture = board.timeline.map((item) => `${item.visual || ''}${item.dialogue || ''}`).join('\n');
  if (styleCodes(project).includes('ingredient_proof') && CLAIM_PATTERN.test(picture)) {
    const error = new Error('claim');
    error.status = 400;
    error.body = { error: 'fabricated_claim', message: '成分背书不能写疗效、医学认证或医生背书。' };
    throw error;
  }
  return { body: board.body, timeline: board.timeline };
}

module.exports = { composeCreative, composeScript, CLAIM_PATTERN };
