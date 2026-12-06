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
  const source = String(text || '');
  let total = 0;
  const latin = source.match(/[A-Za-z]+/g) || [];
  latin.forEach((word) => {
    total += Math.max(1, Math.ceil(word.length / 3));
  });
  const rest = source.replace(/[A-Za-z]+/g, '');
  const chars = rest.match(/[\u4e00-\u9fff0-9]/g);
  return total + (chars ? chars.length : 0);
}

function beatSpeechLimit(seconds) {
  return Math.floor(Math.max(0, seconds) * 3);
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
  const total = weights.reduce((sum, weight) => sum + weight, 0) || beats.length;
  const raw = weights.map((weight) => (duration * weight) / total);
  const spans = raw.map((value) => Math.floor(value));
  let leftover = duration - spans.reduce((sum, value) => sum + value, 0);
  const order = raw.map((value, index) => ({ index, frac: value - spans[index] }))
    .sort((a, b) => b.frac - a.frac || a.index - b.index);
  for (let cursor = 0; leftover > 0 && cursor < order.length; cursor += 1) {
    spans[order[cursor].index] += 1;
    leftover -= 1;
  }
  let used = 0;
  return beats.map((beat, index) => {
    const start = used;
    const end = index === beats.length - 1 ? duration : Math.min(duration, used + spans[index]);
    used = end;
    return { ...beat, start, end: Math.max(start, end) };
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
  const hosts = beats.length > 1 ? beats.slice(0, -1) : beats;
  sentences.forEach((sentence, index) => {
    if (index < beats.length) {
      beats[index].dialogue = sentence;
      return;
    }
    const host = hosts.reduce((best, beat) => (
      spokenLength(beat.dialogue) < spokenLength(best.dialogue) ? beat : best
    ));
    host.dialogue += sentence;
  });
}

function alignModel(templateBeats, modelBeats) {
  if (!Array.isArray(modelBeats) || modelBeats.length !== templateBeats.length) return null;
  for (let index = 0; index < templateBeats.length; index += 1) {
    const model = modelBeats[index];
    const expected = templateBeats[index] && templateBeats[index].stage;
    if (!model || model.stage !== expected) return null;
    if (typeof model.visual !== 'string' || typeof model.camera !== 'string' || typeof model.dialogue !== 'string') {
      return null;
    }
  }
  return modelBeats;
}

function validateStoryboard(beats, templateBeats, duration) {
  const errors = [];
  const expectedBeats = Array.isArray(templateBeats) ? templateBeats : [];
  if (!Array.isArray(beats) || !beats.length) {
    return { ok: false, errors: [{ code: 'storyboard_empty', message: '还没有分镜。' }] };
  }
  if (expectedBeats.length && beats.length !== expectedBeats.length) {
    errors.push({ code: 'storyboard_count', message: '分镜数量和剧情结构不一致。' });
  }
  let cursor = 0;
  beats.forEach((beat, index) => {
    const expected = expectedBeats[index];
    const name = STAGE_LABEL[beat && beat.stage] || `第 ${index + 1} 镜`;
    if (!beat || typeof beat.stage !== 'string' || !beat.stage) {
      errors.push({ code: 'storyboard_stage', message: `${name}缺少阶段。` });
      return;
    }
    if (expected && expected.stage && beat.stage !== expected.stage) {
      errors.push({ code: 'storyboard_order', message: `${name}的阶段和剧情结构不一致。` });
    }
    if (typeof beat.visual !== 'string' || !beat.visual.trim()) {
      errors.push({ code: 'storyboard_visual', message: `${name}缺少画面动作。` });
    }
    if (typeof beat.camera !== 'string' || !beat.camera.trim()) {
      errors.push({ code: 'storyboard_camera', message: `${name}缺少景别。` });
    }
    if (typeof beat.dialogue !== 'string') {
      errors.push({ code: 'storyboard_dialogue', message: `${name}缺少台词字段。` });
    }
    const timed = Number.isInteger(beat.start) && Number.isInteger(beat.end)
      && beat.start === cursor && beat.end > beat.start && beat.end <= duration;
    if (!timed) {
      errors.push({ code: 'storyboard_time', message: `${name}的时间不连续。` });
    } else if (spokenLength(beat.dialogue || '') > beatSpeechLimit(beat.end - beat.start)) {
      const seconds = beat.end - beat.start;
      const length = spokenLength(beat.dialogue || '');
      errors.push({
        code: 'beat_speech_too_long',
        message: `${name}口播有 ${length} 个字，${seconds} 秒最多 ${beatSpeechLimit(seconds)} 个字。`,
      });
    }
    if (Number.isInteger(beat.end)) cursor = Math.max(cursor, beat.end);
  });
  if (cursor !== duration) {
    errors.push({ code: 'storyboard_duration', message: '分镜总时长和视频时长不一致。' });
  }
  return { ok: errors.length === 0, errors };
}

function makeBoard({ templateBeats, ctx, dialogue, beatLines, modelBeats, duration, variant, writer, keepSpeech }) {
  const sourceBeats = templateBeats.length ? templateBeats : [{ stage: 'hook', purpose: '先看见食物' }];
  const timed = timeBeats(sourceBeats, duration);
  const beats = timed.map((beat) => ({
    stage: beat.stage || 'development',
    purpose: beat.purpose || '',
    start: beat.start,
    end: beat.end,
    visual: visualFor(beat, ctx),
    camera: cameraFor(beat.stage, ctx.elements),
    dialogue: '',
  }));
  let valid = true;
  let reason = '';
  const aligned = alignModel(sourceBeats, modelBeats);
  if (Array.isArray(modelBeats) && modelBeats.length) {
    if (!aligned) {
      valid = false;
      reason = '分镜顺序或字段和剧情结构不一致。';
    } else {
      beats.forEach((beat, index) => {
        beat.visual = cleanDirection(aligned[index].visual) || beat.visual;
        beat.camera = cleanDirection(aligned[index].camera) || beat.camera;
        beat.dialogue = stripSpokenNotes(aligned[index].dialogue);
      });
    }
  } else if (Array.isArray(beatLines)) {
    beats.forEach((beat, index) => {
      beat.dialogue = beatLines[index] || '';
    });
  } else if (dialogue) {
    const budget = speechBudget(duration);
    const cleaned = stripSpokenNotes(dialogue);
    spreadDialogue(beats, keepSpeech ? cleaned : fitSpeech(cleaned, budget.max));
  }
  const checked = valid ? validateStoryboard(beats, sourceBeats, duration) : { ok: false, errors: [] };
  if (valid && !checked.ok) {
    valid = false;
    reason = checked.errors.map((item) => item.message).join('');
  }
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
  return { body, timeline, beats, valid, reason };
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
  beatSpeechLimit,
  fitSpeech,
  timeBeats,
  visualFor,
  makeBoard,
  validateStoryboard,
  storyBeats,
  stripSpokenNotes,
  label,
};
