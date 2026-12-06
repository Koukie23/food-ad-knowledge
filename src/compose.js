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

function composeScript(project, options = {}) {
  const product = project.product;
  const brief = project.brief;
  const name = product.name;
  const points = product.selling_points;
  const pointText = points.join('、');
  const who = label('audience', brief.audience);
  const beats = beatsOf(project);
  const spoken = options.spoken === true;
  const hidePrice = options.hide_price === true || brief.advertising_goal === 'brand';
  const shorter = options.shorter === true;
  const lines = [];

  const variant = Number.isInteger(options.variant) ? Math.abs(options.variant) % 4 : 0;
  const hook = (beats.find((beat) => beat.stage === 'hook') || {}).purpose || '食物先出现';
  const middle = beats.filter((beat) => beat.stage !== 'hook' && beat.stage !== 'cta');
  const openings = [
    `${spoken ? '你看，' : ''}${name}。${who}这边，${hook}。`,
    `先给${who}看${name}。${hook}。`,
    `${hook}。镜头里是${name}。`,
    `${who}还没开口，${name}已经在。${hook}。`,
  ];
  lines.push({ stage: 'hook', text: openings[variant] });

  if (!shorter) {
    const middles = [
      (beat) => `${beat.purpose}。卖点是${pointText}。`,
      (beat) => `这一下只讲${pointText}。${beat.purpose}。`,
      (beat) => `${name}的${pointText}，用这个动作带出来：${beat.purpose}。`,
      (beat) => `${beat.purpose}，别的先不说。`,
    ];
    middle.forEach((beat) => {
      lines.push({ stage: beat.stage || 'development', text: middles[variant](beat) });
    });
  } else if (points.length) {
    lines.push({ stage: 'development', text: `就看${pointText}。` });
  }

  const elements = Array.isArray(brief.required_elements) ? brief.required_elements : [];
  if (elements.includes('product_closeup')) lines.push({ stage: 'reveal', text: '商品特写。' });
  if (elements.includes('brand_logo') && product.brand_name) {
    lines.push({ stage: 'reveal', text: `品牌标识，${product.brand_name}。` });
  } else if (elements.includes('brand_logo')) {
    lines.push({ stage: 'reveal', text: '品牌标识停一下。' });
  }

  let close = hidePrice
    ? `记住${name}的${pointText}。`
    : `${name}，¥${product.price_cny}。因为${pointText}。`;
  if (elements.includes('cta')) close = `购买引导。${close}`;
  if (options.emphasize === true) close = `${close}再记一次：${pointText}。`;
  const note = typeof options.note === 'string' ? options.note.trim() : '';
  if (note) close = `${close}${note}。`;
  lines.push({ stage: 'cta', text: close });

  const body = lines.map((line) => line.text).join('\n');
  if (styleCodes(project).includes('ingredient_proof') && CLAIM_PATTERN.test(body)) {
    const error = new Error('claim');
    error.status = 400;
    error.body = { error: 'fabricated_claim', message: '成分背书不能写疗效、医学认证或医生背书。' };
    throw error;
  }
  return {
    body,
    timeline: lines.map((line) => ({ stage: line.stage, text: line.text }))
      .concat([{ stage: 'variant', text: String(variant) }]),
  };
}

module.exports = { composeCreative, composeScript, CLAIM_PATTERN };
