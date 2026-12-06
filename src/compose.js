const { makeBoard, videoDuration, spokenLength, beatSpeechLimit, timeBeats } = require('./storyboard');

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

function fitBeatLine(line, maxWords) {
  if (spokenLength(line) <= maxWords) return line;
  return '';
}

function composeLines(ctx, beats, options) {
  const point = ctx.points[0] || '';
  const variant = Number.isInteger(options.variant) ? Math.abs(options.variant) % 4 : 0;
  const hooks = ['先停住。', '先别动。', '先看着。', '先发生。'];
  return beats.map((beat) => {
    const maxWords = beatSpeechLimit(beat.end - beat.start);
    if (options.shorter === true && beat.stage !== 'cta') return '';
    let line = '';
    if (beat.stage === 'hook') line = options.spoken === true ? '你看。' : hooks[variant];
    if (beat.stage === 'development') line = `拿起${ctx.name}。`;
    if (beat.stage === 'reveal') line = point ? `因为${point}。` : '';
    if (beat.stage === 'cta') {
      line = ctx.hidePrice ? '记这一口。' : `记这一口，${ctx.price}块。`;
      if (options.emphasize === true && point) {
        const extra = `还是${point}。`;
        if (spokenLength(line + extra) <= maxWords) line += extra;
      }
      const note = typeof options.note === 'string' ? options.note.trim() : '';
      if (note) {
        const extra = /[。！？]$/.test(note) ? note : `${note}。`;
        if (spokenLength(line + extra) <= maxWords) line += extra;
      }
    }
    if (beat.stage === 'development' && spokenLength(line) > maxWords) line = '拿起来。';
    return fitBeatLine(line, maxWords);
  });
}

function composeScript(project, options = {}) {
  const ctx = storyContext(project, options);
  const duration = videoDuration();
  const templateBeats = beatsOf(project);
  const variant = Number.isInteger(options.variant) ? Math.abs(options.variant) % 4 : 0;
  const board = makeBoard({
    templateBeats,
    ctx,
    beatLines: composeLines(ctx, timeBeats(templateBeats.length ? templateBeats : [{ stage: 'hook', purpose: '先看见食物' }], duration), options),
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
