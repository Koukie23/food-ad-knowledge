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

function shotLine(line) {
  const text = line.replace(/[。！？]$/, '');
  if (text === '商品特写') return '给食物一个清楚的特写，不要把「商品特写」打在画面上';
  if (text === '购买引导') return '做出购买的动作，不要把「购买引导」打在画面上';
  if (text === '品牌标识' || text.startsWith('品牌标识')) return `${text}，不要做成花字贴片`;
  return text;
}

function scriptBeats(project, duration) {
  const raw = project.script && typeof project.script.body === 'string' ? project.script.body.trim() : '';
  const lines = raw.split('\n').map((line) => line.trim()).filter(Boolean);
  if (!lines.length) return [];
  const slice = Math.max(1, Math.floor(duration / lines.length));
  return lines.map((line, index) => {
    const start = index * slice;
    const end = index === lines.length - 1 ? duration : Math.min(duration, (index + 1) * slice);
    const fade = index === lines.length - 1 ? '最后画面慢慢变淡，直到淡出。' : '';
    return `${start}到${end}秒：${shotLine(line)}。${fade}`;
  });
}

function buildPrompt(project) {
  const name = project.product && project.product.name ? project.product.name : '';
  const duration = settings().duration;
  const beats = scriptBeats(project, duration);
  const lines = [
    '竖屏 9:16 美食广告。严格按照下面的脚本逐句演，顺序不能换，句子不能漏，也不能改成别的剧情。',
    '口播使用这些原句。画面演句子里的动作。',
    '画面干净：真实食物，自然光或一盏柔光，颜色克制。',
    '不要额外加花字、贴纸、表情包、卡通、塑料感、过饱和、霓虹、水印和界面。',
    '参考图只约束食物外观，不要带进参考图里的背景和文字。',
    '结尾的最后一秒画面慢慢变淡，直到完全淡出，不要突然切断。',
    name ? `食物是${name}。` : '',
    beats.length ? '脚本：' : '',
    ...beats,
  ].filter(Boolean);
  const text = lines.join('\n').slice(0, PROMPT_LIMIT);
  return { text, truncated: [...lines.join('\n')].length > PROMPT_LIMIT };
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
