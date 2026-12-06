const fs = require('fs');
const path = require('path');
const { request } = require('./trustedHttps');
const {
  STAGE_LABEL,
  videoDuration,
  makeBoard,
  storyBeats,
  label,
} = require('./storyboard');

const PROMPT_LIMIT = 7000;

function codePoints(text) {
  return Array.from(text);
}

const PROMPT_VERSION = 'v2.1';
const OPTIONAL_SECTIONS = new Set(['【视频生成目标】', '【商品一致性】', '【人物与场景】', '【拍摄要求】']);

function clipPrompt(lines) {
  const full = lines.join('\n');
  if (codePoints(full).length <= PROMPT_LIMIT) return { text: full, truncated: false, fits: true };
  const kept = [];
  let skipping = false;
  lines.forEach((line) => {
    if (OPTIONAL_SECTIONS.has(line)) {
      skipping = true;
      return;
    }
    if (line.startsWith('【')) skipping = false;
    if (!skipping) kept.push(line);
  });
  const text = kept.join('\n');
  if (codePoints(text).length <= PROMPT_LIMIT) return { text, truncated: true, fits: true };
  return { text: full, truncated: true, fits: false };
}

function configured() {
  return Boolean(process.env.MINIMAX_API_KEY && process.env.MINIMAX_API_KEY.trim());
}

const REGIONS = ['https://api.minimax.io', 'https://api.minimax.cn'];
let preferredRegion = null;

function apiRoot() {
  const configured = (process.env.MINIMAX_API_BASE || '').trim().replace(/\/$/, '');
  const base = configured || preferredRegion || REGIONS[0];
  return `${base}/v2`;
}

function settings() {
  const model = (process.env.MINIMAX_VIDEO_MODEL || 'MiniMax-H3-Lite').trim();
  const resolution = (process.env.MINIMAX_VIDEO_RESOLUTION || '480P').trim();
  const duration = videoDuration();
  return {
    model,
    resolution: resolution === '768P' ? '768P' : '480P',
    duration,
    ratio: '9:16',
  };
}

function promptBeats(project, duration) {
  const stored = storyBeats(project.script && project.script.timeline);
  if (stored.length) return stored;
  const templateBeats = project.template && Array.isArray(project.template.narrative_structure)
    ? project.template.narrative_structure
    : [];
  const product = project.product || {};
  const brief = project.brief || {};
  const raw = project.script && typeof project.script.body === 'string' ? project.script.body : '';
  const dialogue = raw.split('\n').map((line) => {
    const text = line.trim();
    if (/^(商品特写|购买引导|品牌标识停一下)/.test(text)) return '';
    return text.replace(/^(购买引导|商品特写|品牌标识)[。，,\s]*/, '');
  }).filter(Boolean).join('');
  return makeBoard({
    templateBeats,
    ctx: {
      name: product.name || '食物',
      brand: product.brand_name || '',
      audience: brief.audience,
      presentation: brief.presentation,
      elements: Array.isArray(brief.required_elements) ? brief.required_elements : [],
    },
    dialogue,
    duration,
    variant: 0,
    writer: 'fallback',
    keepSpeech: true,
  }).beats;
}

function buildPrompt(project) {
  const product = project.product || {};
  const brief = project.brief || {};
  const name = product.name || '食物';
  const duration = settings().duration;
  const beats = promptBeats(project, duration);
  const style = label('style', brief.narrative_style) || '剧情';
  const audience = label('audience', brief.audience) || '观众';
  const goal = brief.advertising_goal === 'brand'
    ? '让人记住这一口，台词里不要报价格。'
    : (brief.advertising_goal === 'performance' ? '让人从这件事里明白为什么现在买。' : '按当前广告目标收尾。');
  const opening = brief.presentation === 'brand_film'
    ? `生成一条 ${duration} 秒、9:16 竖屏的写实品牌短片。叙事方式是${style}。${name}和包装是主角，人物最多是一双手。用光影和质感讲，不要排成一段生活剧情。`
    : (brief.presentation === 'influencer'
      ? `生成一条 ${duration} 秒、9:16 竖屏的达人出镜短片。叙事方式是${style}，受众是${audience}。一个人在体验${name}，说话像平时聊天，不要站成广告主播。`
      : `生成一条 ${duration} 秒、9:16 竖屏的写实剧情广告。叙事方式是${style}，受众是${audience}。${goal}用生活情境把${name}引出来，不要全程面对镜头做商品介绍。`);
  const scene = brief.presentation === 'brand_film'
    ? `${name}放在干净的光线里。保持商品外观和包装一致。可以换景别和机位。所有镜头是同一支片子。`
    : (brief.presentation === 'influencer'
      ? `${audience}出镜体验${name}。保持同一个人的脸、衣服和商品外观。可以换景别。所有镜头是同一段体验。`
      : `${audience}和${name}处在一个匹配的日常场景里。保持人物身份、服装、商品外观和场景空间关系一致。可以按分镜切换景别、机位和场景。所有镜头属于同一个连续故事。`);
  const brand = product.brand_name ? `品牌名是「${product.brand_name}」。` : '没有单独提供品牌名，就保持包装上原有的标记。';
  const timeline = beats.map((beat) => {
    const title = STAGE_LABEL[beat.stage] || '下一镜';
    const spoken = beat.dialogue ? `这几秒说：「${beat.dialogue}」` : '这几秒不说话。';
    return `${beat.start}–${beat.end}秒：${title}。${beat.visual}${beat.camera}。${spoken}`;
  });
  const lines = [
    '【视频生成目标】',
    opening,
    '【商品一致性】',
    '若带了商品参考图，它们是同一个商品的不同视角。保持商品的形状、颜色、尺寸比例、包装材质、品牌标记和包装设计一致。不要复制参考图的背景、辅助标注和水印。不要改变商品包装，不要凭空添加新的品牌文字。不同镜头里必须是同一个商品。',
    brand,
    '【人物与场景】',
    scene,
    '【剧情时间轴】',
    ...timeline,
    '【口播与声音】',
    '仅朗读剧情时间轴中明确标记的台词。',
    '每句只在对应时间段说一次。',
    '没有台词的镜头保持自然环境音。',
    '不要朗读分镜、镜头和拍摄说明。',
    '人物开口时保持口型与台词同步。',
    '【拍摄要求】',
    brief.presentation === 'brand_film'
      ? '镜头跟着商品的质地和包装走，光线柔和，不要突然跳成另一条片子。'
      : '动作要具体，镜头之间连续。真实商业广告摄影，光线柔和，食物和包装清楚。商品近景必须发生在时间轴写出的那一段，不要突然跳成另一条广告。',
    '【禁止事项】',
    '不要把同一句台词再说一遍，不要中途重新开始，不要凭空增加时间轴里没有的人物，不要改变商品包装，不要生成无关字幕、花字、水印、贴纸或界面。不要朗读拍摄说明。结尾停在清楚的商品画面上，包装保持可见，不要提前淡出，也不要突然黑屏。',
  ];
  return clipPrompt(lines);
}

function imageDataUrl(filePath, mimeType) {
  const subtype = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpeg';
  return `data:image/${subtype};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

function failureMessage(data, fallback) {
  if (data.base_resp && data.base_resp.status_code === 1004) {
    return 'MiniMax 没有接受这把密钥。请到平台复制完整的 API Key。';
  }
  if (data.base_resp && data.base_resp.status_code && data.base_resp.status_msg) return data.base_resp.status_msg;
  if (data.error && (data.error.message || data.error.code)) return data.error.message || data.error.code;
  return fallback;
}

function invalidKey(response, data) {
  const message = failureMessage(data, '');
  return response.status === 401 && /invalid api key|2049/.test(message);
}

async function send(url, options) {
  try {
    return await request(url, {
      method: options.method,
      body: options.body,
      headers: {
        Authorization: `Bearer ${process.env.MINIMAX_API_KEY.trim()}`,
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
  } catch (_error) {
    const error = new Error('连不上 MiniMax。');
    error.status = 502;
    throw error;
  }
}

function readJson(response) {
  try {
    return response.body.length ? JSON.parse(response.body.toString('utf8')) : {};
  } catch (_error) {
    return {};
  }
}

async function minimax(url, options) {
  let response = await send(url, options);
  let data = readJson(response);
  if (invalidKey(response, data) && !process.env.MINIMAX_API_BASE) {
    const current = new URL(url).origin;
    const other = REGIONS.find((host) => host !== current);
    if (other) {
      const target = new URL(url);
      response = await send(`${other}${target.pathname}${target.search}`, options);
      data = readJson(response);
      if (!invalidKey(response, data)) preferredRegion = other;
    }
  } else if (!invalidKey(response, data) && !process.env.MINIMAX_API_BASE) {
    preferredRegion = new URL(url).origin;
  }
  const baseFailed = data.base_resp && data.base_resp.status_code && data.base_resp.status_code !== 0;
  if (!response.ok || baseFailed) {
    const error = new Error(invalidKey(response, data)
      ? '这把密钥和站点不匹配。国际站密钥对应 platform.minimax.io，国内站密钥对应 platform.minimaxi.com。'
      : failureMessage(data, 'MiniMax 没有接受这次请求。'));
    error.status = response.status;
    throw error;
  }
  return data;
}

async function createTask({ prompt, images, config }) {
  const content = [{ type: 'text', text: prompt }];
  images.forEach((image) => {
    content.push({
      type: 'image_url',
      image_url: { url: imageDataUrl(image.path, image.mimeType) },
      role: 'reference_image',
    });
  });
  const data = await minimax(`${apiRoot()}/video_generation`, {
    method: 'POST',
    body: JSON.stringify({
      model: config.model,
      content,
      resolution: config.resolution,
      duration: config.duration,
      ratio: config.ratio,
      generate_audio: true,
    }),
  });
  if (!data.task_id) throw new Error('MiniMax 没有返回任务编号。');
  return String(data.task_id);
}

async function queryTask(taskId) {
  const data = await minimax(`${apiRoot()}/query/video_generation/${encodeURIComponent(taskId)}`, { method: 'GET' });
  const task = data.task || data;
  const videoUrl = task.content && typeof task.content.url === 'string' ? task.content.url : '';
  const failure = task.error && (task.error.message || task.error.code);
  return {
    status: task.status || '',
    videoUrl,
    message: failure || failureMessage(data, ''),
  };
}

async function downloadVideo(videoUrl, dest) {
  const response = await request(videoUrl);
  if (!response.ok) throw new Error('成片下载失败。');
  const bytes = response.body;
  if (!bytes.length) throw new Error('成片是空文件。');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const temporary = `${dest}.part`;
  fs.writeFileSync(temporary, bytes);
  fs.renameSync(temporary, dest);
}

module.exports = {
  configured,
  settings,
  buildPrompt,
  PROMPT_VERSION,
  createTask,
  queryTask,
  downloadVideo,
};
