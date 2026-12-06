const fs = require('fs');
const path = require('path');
const { request } = require('./trustedHttps');

const PROMPT_LIMIT = 7000;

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
  const parsed = Number(process.env.MINIMAX_VIDEO_DURATION || 15);
  const duration = Number.isInteger(parsed) ? Math.min(15, Math.max(4, parsed)) : 15;
  return {
    model,
    resolution: resolution === '768P' ? '768P' : '480P',
    duration,
    ratio: '9:16',
  };
}

function coreOf(sentence) {
  return sentence
    .replace(/卖点是|再记一次[：:]?/g, '')
    .replace(/[。！？!?，,、\s「」"“”¥￥]/g, '')
    .trim();
}

function spokenSentence(sentence) {
  const cleaned = sentence
    .replace(/购买引导|商品特写|品牌标识/g, '')
    .replace(/卖点是/g, '')
    .replace(/再记一次[：:]/g, '')
    .replace(/这一下只讲/g, '')
    .replace(/用这个动作带出来[：:]/g, '')
    .replace(/别的先不说[。！？]?/g, '')
    .replace(/[，,]{2,}/g, '，')
    .replace(/^[，,。！？\s]+|[，,\s]+$/g, '')
    .trim();
  if (!cleaned || /^[因为所以然后接着]+$/.test(cleaned)) return '';
  return /[。！？]$/.test(cleaned) ? cleaned : `${cleaned}。`;
}

function storyFromScript(project) {
  let text = project.script && typeof project.script.body === 'string' ? project.script.body.trim() : '';
  const notes = new Set();
  let brand = project.product && project.product.brand_name ? String(project.product.brand_name).trim() : '';
  text = text.replace(/品牌标识停一下[。．！!？?\s]*/g, () => {
    notes.add('logo');
    return '';
  });
  text = text.replace(/品牌标识[，,：:\s]*([^\n。！？]{1,20})[。．！!？?]?/g, (_, name) => {
    notes.add('logo');
    const cleaned = String(name || '').trim();
    if (cleaned) brand = cleaned;
    return '';
  });
  text = text.replace(/品牌标识[。．！!？?\s]*/g, () => {
    notes.add('logo');
    return '';
  });
  text = text.replace(/商品特写[。．！!？?\s]*/g, () => {
    notes.add('closeup');
    return '';
  });
  text = text.replace(/购买引导[。．！!？?\s]*/g, () => {
    notes.add('cta');
    return '';
  });
  const items = [];
  text.split(/\n|(?<=[。！？])/).map((part) => part.trim()).filter(Boolean).forEach((part) => {
    const spoken = spokenSentence(part);
    const core = coreOf(spoken);
    if (spoken && core) items.push({ text: spoken, core });
  });
  const drop = new Set();
  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const earlier = items[i];
      const later = items[j];
      if (earlier.core === later.core) {
        drop.add(j);
      } else if (later.core.includes(earlier.core) && earlier.core.length >= 2) {
        drop.add(i);
      } else if (earlier.core.includes(later.core) && later.core.length >= 2) {
        drop.add(j);
      }
    }
  }
  return {
    speech: items.filter((_, index) => !drop.has(index)).map((item) => item.text).join(''),
    notes,
    brand,
  };
}

function pictureNotes(story) {
  const lines = ['画面跟着这一段话往下演：先做开头的事，再说到中间，最后停在结尾那一句。不要切成几条互不相干的广告。'];
  if (story.notes.has('closeup')) lines.push('说到食物本身时给一个能看清的近景，近景还是这段故事里的那一口。');
  if (story.notes.has('cta')) lines.push('话说到最后，手把食物拿起来或递向镜头。这个动作接在最后一句上，不要再加一句新口播。');
  if (story.notes.has('logo')) {
    lines.push(story.brand
      ? `结尾能看见品牌名「${story.brand}」，停在包装或杯子上。`
      : '结尾能看见包装上的品牌，停一下。');
  }
  return lines;
}

function buildPrompt(project) {
  const name = project.product && project.product.name ? project.product.name : '';
  const duration = settings().duration;
  const story = storyFromScript(project);
  const speech = story.speech || (name ? `${name}。` : '');
  const lines = [
    `竖屏 9:16，大约 ${duration} 秒，一条完整的美食广告。`,
    '从头到尾是同一个场景、同一个人、同一段话。上一句说完就接着说下一句，事情也接着做。不要中途重新开场，不要把同一句话再说一遍。',
    '口播只念下面这一段，按顺序一次说完。不要加别的句子，也不要改成另一段剧情。',
    speech,
    '上面这一段是唯一的台词。后面的话都是拍摄要求，不要念出来，也不要打成字幕。',
    ...pictureNotes(story),
    '画面干净：真实食物，自然光或一盏柔光，颜色克制。',
    '不要额外加花字、贴纸、表情包、卡通、塑料感、过饱和、霓虹、水印和界面。',
    '参考图只约束食物外观，不要带进参考图里的背景和文字。',
    '结尾的最后一秒画面慢慢变淡，直到完全淡出，不要突然切断。',
    name ? `食物是${name}。` : '',
    '口播和字幕都不要出现这些制作备注：购买引导、商品特写、品牌标识、卖点是。它们不是剧情。',
  ].filter(Boolean);
  const full = lines.join('\n');
  return { text: full.slice(0, PROMPT_LIMIT), truncated: [...full].length > PROMPT_LIMIT };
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
  createTask,
  queryTask,
  downloadVideo,
};
