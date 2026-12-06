const STAGE_WEIGHT = { hook: 3, development: 5, reveal: 4, cta: 3 };

const STAGE_LABEL = {
  hook: '开场',
  development: '发展',
  reveal: '揭晓',
  cta: '收束',
};

const AUDIENCE = {
  college_student: '大学生',
  young_adult: '年轻人',
  general: '大家',
};

const PRESENTATION = {
  story: '剧情',
  brand_film: '品牌大片',
  influencer: '达人出镜',
};

const STYLE = {
  twist: '反转',
  taste_burst: '口感',
  sensory_hero: '质地',
  pain_solution: '解决麻烦',
  cinematic: '电影感',
  ingredient_proof: '可见的事实',
  suspense: '悬念揭秘',
};

function videoDuration() {
  const parsed = Number(process.env.MINIMAX_VIDEO_DURATION || 15);
  return Number.isInteger(parsed) ? Math.min(15, Math.max(4, parsed)) : 15;
}

function speechBudget(duration) {
  const seconds = Number.isInteger(duration) ? duration : videoDuration();
  return {
    target: Math.max(8, Math.round((seconds * 40) / 15)),
    min: Math.max(6, Math.round(seconds * 2)),
    max: Math.max(12, Math.round(seconds * 3)),
  };
}

function spokenLength(text) {
  return String(text || '').replace(/[^\u4e00-\u9fff0-9A-Za-z]/g, '').length;
}

function fitSpeech(text, max) {
  const source = String(text || '').replace(/\s+/g, '').trim();
  if (!source) return '';
  if (spokenLength(source) <= max) return source;
  const sentences = source.split(/(?<=[。！？])/).filter(Boolean);
  let kept = '';
  for (const sentence of sentences) {
    if (spokenLength(kept + sentence) > max) break;
    kept += sentence;
  }
  if (kept) return kept;
  let count = 0;
  let cut = '';
  for (const char of source) {
    if (/[\u4e00-\u9fff0-9A-Za-z]/.test(char) && count >= max) break;
    if (/[\u4e00-\u9fff0-9A-Za-z]/.test(char)) count += 1;
    cut += char;
  }
  return /[。！？]$/.test(cut) ? cut : `${cut}。`;
}

function timeBeats(beats, duration) {
  if (!beats.length) return [];
  const weights = beats.map((beat) => STAGE_WEIGHT[beat.stage] || 4);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let used = 0;
  return beats.map((beat, index) => {
    const start = used;
    const share = Math.max(1, Math.round((duration * weights[index]) / total));
    const end = index === beats.length - 1
      ? duration
      : Math.min(duration - (beats.length - index - 1), start + share);
    used = end;
    return { ...beat, start, end };
  });
}

function actorLine(ctx) {
  if (ctx.presentation === 'brand_film') return '食物和包装是主角，人物最多露出一双手';
  const who = ctx.audience === 'college_student'
    ? '一名大学生'
    : (ctx.audience === 'general' ? '一个人' : '一个年轻人');
  return `${who}在和${ctx.name}匹配的日常地方`;
}

function cameraFor(stage, elements) {
  const closeup = Array.isArray(elements) && elements.includes('product_closeup');
  if (stage === 'reveal') return closeup ? '自然过渡到商品近景，看清形状和包装' : '自然过渡到食物近景';
  if (stage === 'cta') return '商品稳定停在画面前部，包装清楚';
  if (stage === 'hook') return '中景，先看见正在发生的动作';
  return '镜头跟着手上的动作';
}

function visualFor(beat, ctx) {
  const purpose = String(beat.purpose || '').replace(/[。！？]$/, '');
  const actor = actorLine(ctx);
  if (beat.stage === 'hook') {
    return `${actor}。${purpose}。用一个看得见的动作演出来，先不要对着镜头介绍${ctx.name}。`;
  }
  if (beat.stage === 'development') {
    return `${actor}接着做下一件事：${purpose}。动作要和${ctx.name}有关，让人看懂为什么这么做。`;
  }
  if (beat.stage === 'reveal') {
    return `镜头靠近${ctx.name}。${purpose}。近景里的形状、颜色和包装必须和参考图是同一个商品。`;
  }
  const brand = ctx.brand ? `包装上的「${ctx.brand}」保持可见。` : '包装保持可见，不要新造品牌文字。';
  return `把${ctx.name}放到镜头前方。${purpose}。${brand}`;
}

function cleanDirection(text) {
  return String(text || '')
    .replace(/购买引导/g, '把商品放到镜头前')
    .replace(/商品特写/g, '商品近景')
    .replace(/品牌标识/g, '包装上的品牌')
    .replace(/卖点是/g, '')
    .replace(/[，,]{2,}/g, '，')
    .replace(/^[，,\s]+|[，,\s]+$/g, '')
    .trim();
}

function stripSpokenNotes(text) {
  return String(text || '')
    .replace(/购买引导|商品特写|品牌标识|卖点是|再记一次[：:]|这一下只讲|别的先不说|用这个动作带出来[：:]/g, '')
    .replace(/[，,]{2,}/g, '，')
    .replace(/^[，,。\s]+|[，,\s]+$/g, '')
    .trim();
}

function spreadDialogue(beats, dialogue) {
  const sentences = String(dialogue || '').split(/(?<=[。！？])/).map((item) => item.trim()).filter(Boolean);
  beats.forEach((beat) => {
    beat.dialogue = '';
  });
  if (!beats.length || !sentences.length) return;
  if (sentences.length < beats.length) {
    sentences.forEach((sentence, index) => {
      beats[index].dialogue = sentence;
    });
    return;
  }
  beats.forEach((beat, index) => {
    beat.dialogue = index === beats.length - 1
      ? sentences.slice(index).join('')
      : (sentences[index] || '');
  });
}

function makeBoard({ templateBeats, ctx, dialogue, modelBeats, duration, variant, writer, keepSpeech }) {
  const budget = speechBudget(duration);
  const cleaned = stripSpokenNotes(dialogue);
  const speech = keepSpeech ? cleaned : fitSpeech(cleaned, budget.max);
  const timed = timeBeats(templateBeats.length ? templateBeats : [{ stage: 'hook', purpose: '先看见食物' }], duration);
  const models = Array.isArray(modelBeats) ? modelBeats : [];
  const beats = timed.map((beat, index) => {
    const model = models[index] || {};
    const visual = cleanDirection(model.visual) || visualFor(beat, ctx);
    const camera = cleanDirection(model.camera) || cameraFor(beat.stage, ctx.elements);
    return {
      stage: beat.stage || 'development',
      purpose: beat.purpose || '',
      start: beat.start,
      end: beat.end,
      visual,
      camera,
      dialogue: '',
    };
  });
  spreadDialogue(beats, speech);
  const body = beats.map((beat) => beat.dialogue).filter(Boolean).join('\n');
  const timeline = beats.map((beat) => ({
    stage: beat.stage,
    text: beat.dialogue || beat.visual,
    dialogue: beat.dialogue,
    visual: beat.visual,
    camera: beat.camera,
    start: beat.start,
    end: beat.end,
  })).concat([
    { stage: 'variant', text: String(variant || 0) },
    { stage: 'writer', text: writer || 'local' },
  ]);
  return { body, timeline, beats };
}

function storyBeats(timeline) {
  if (!Array.isArray(timeline)) return [];
  return timeline.filter((item) => item && typeof item.visual === 'string' && item.visual.trim());
}

function label(group, code) {
  const table = { audience: AUDIENCE, presentation: PRESENTATION, style: STYLE };
  return (table[group] && table[group][code]) || '';
}

module.exports = {
  STAGE_LABEL,
  videoDuration,
  speechBudget,
  spokenLength,
  fitSpeech,
  timeBeats,
  visualFor,
  makeBoard,
  storyBeats,
  stripSpokenNotes,
  label,
};
