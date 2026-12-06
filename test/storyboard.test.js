const test = require('node:test');
const assert = require('node:assert/strict');
const { makeBoard, timeBeats, validateStoryboard } = require('../src/storyboard');
const { composeScript } = require('../src/compose');
const { finishScript } = require('../src/deepseek');
const { buildPrompt } = require('../src/minimaxVideo');
const { runHarness } = require('../src/harness');

const templateBeats = [
  { stage: 'hook', purpose: '先进入还没揭开的处境' },
  { stage: 'development', purpose: '发现食物并拿起来' },
  { stage: 'reveal', purpose: '给商品近景' },
  { stage: 'cta', purpose: '商品停在画面前' },
];

const ctx = {
  name: '咖啡',
  brand: '夜市',
  audience: 'college_student',
  presentation: 'story',
  elements: ['product_closeup', 'cta', 'brand_logo'],
};

function projectFor(script) {
  return {
    product: { name: '咖啡', price_cny: 10, brand_name: '夜市', selling_points: ['提神'] },
    brief: {
      advertising_goal: 'performance',
      presentation: 'story',
      narrative_style: 'suspense',
      audience: 'college_student',
      required_elements: ['product_closeup', 'cta'],
    },
    template: { narrative_structure: templateBeats, applicability: { style: [{ code: 'suspense' }] } },
    creative: { status: 'confirmed', body: '一条剧情。' },
    script,
  };
}

function quotes(text) {
  return [...text.matchAll(/这几秒说：「([^」]*)」/g)].map((item) => item[1]);
}

test('三句台词留在各自的镜头，空镜头不被补上口播', () => {
  const board = makeBoard({
    templateBeats,
    ctx,
    duration: 15,
    modelBeats: [
      { stage: 'hook', visual: '大学生盯着电脑打哈欠', camera: '人物中景', dialogue: '下午三点，又困了？' },
      { stage: 'development', visual: '拿起桌上的咖啡喝一口', camera: '手部近景', dialogue: '' },
      { stage: 'reveal', visual: '露出满意表情，展示咖啡', camera: '商品近景', dialogue: '这一口，刚刚好。' },
      { stage: 'cta', visual: '咖啡杯放在镜头前', camera: '商品固定画面', dialogue: '学习搭子，就选它。' },
    ],
    writer: 'deepseek',
  });
  assert.equal(board.valid, true);
  assert.deepEqual(board.beats.map((beat) => beat.dialogue), [
    '下午三点，又困了？',
    '',
    '这一口，刚刚好。',
    '学习搭子，就选它。',
  ]);
  assert.equal(board.body, '下午三点，又困了？\n这一口，刚刚好。\n学习搭子，就选它。');
});

test('多出来的短句不会全部堆进最后一个镜头', () => {
  const board = makeBoard({
    templateBeats,
    ctx,
    duration: 15,
    dialogue: '一。二。三。四。五。六。',
    keepSpeech: true,
    writer: 'fallback',
  });
  assert.equal(board.beats[3].dialogue, '四。');
  assert.equal(board.beats[3].dialogue.includes('五'), false);
  assert.equal(board.beats[3].dialogue.includes('六'), false);
});

test('没有台词的镜头不会被自动加上商品名', () => {
  const board = makeBoard({
    templateBeats,
    ctx,
    duration: 15,
    beatLines: ['', '', '', ''],
    writer: 'local',
  });
  const prompt = buildPrompt({
    ...projectFor({ body: '', timeline: board.timeline, status: 'confirmed' }),
    brief: { ...projectFor({}).brief, presentation: 'story' },
  });
  const voice = prompt.text.split('【口播与声音】')[1].split('【')[0];
  assert.equal(voice.includes('咖啡'), false);
  assert.equal(prompt.text.includes('这几秒不说话。'), true);
  assert.equal(quotes(prompt.text).length, 0);
});

test('总字数合格但单镜头超限时校验不通过', () => {
  const board = makeBoard({
    templateBeats,
    ctx,
    duration: 15,
    beatLines: ['先停住。', '拿起咖啡。', '因为提神。', '这句故意写得很长用来撑满收束镜头的口播。'],
    writer: 'local',
  });
  const script = {
    status: 'confirmed',
    body: board.beats.map((beat) => beat.dialogue).filter(Boolean).join('\n'),
    timeline: board.timeline,
  };
  const result = runHarness(projectFor(script));
  assert.equal(result.ok, false);
  assert.equal(result.issues.some((item) => item.code === 'beat_speech_too_long'), true);
});

test('DeepSeek 的 stage 顺序错误时不采用这版分镜', () => {
  const board = finishScript(JSON.stringify({
    beats: [
      { stage: 'hook', visual: '困倦', camera: '中景', dialogue: '又困了？' },
      { stage: 'reveal', visual: '特写', camera: '近景', dialogue: '看这个。' },
      { stage: 'development', visual: '拿起', camera: '手部', dialogue: '' },
      { stage: 'cta', visual: '放下', camera: '固定', dialogue: '就选它。' },
    ],
  }), projectFor({ status: 'confirmed', body: 'x', timeline: [] }), {});
  assert.equal(board.valid, false);
});

test('用户确认的台词和提示词里的台词一致，且不重复整段', () => {
  const script = composeScript(projectFor(null), {});
  const saved = { status: 'confirmed', body: script.body, timeline: script.timeline };
  const prompt = buildPrompt(projectFor(saved));
  assert.deepEqual(quotes(prompt.text), script.body.split('\n').filter(Boolean));
  const voice = prompt.text.split('【口播与声音】')[1].split('【拍摄要求】')[0];
  script.body.split('\n').filter(Boolean).forEach((line) => {
    assert.equal(voice.includes(line), false);
  });
});

test('旧脚本没有分镜字段时仍能生成提示词', () => {
  const prompt = buildPrompt(projectFor({
    status: 'confirmed',
    body: '先停住。\n拿起咖啡。',
    timeline: [{ stage: 'hook', text: '先停住。' }],
  }));
  assert.equal(prompt.fits, true);
  assert.equal(quotes(prompt.text).includes('先停住。'), true);
});

test('分镜比秒数多时时间不会变成负数', () => {
  const beats = timeBeats([
    { stage: 'hook' },
    { stage: 'development' },
    { stage: 'reveal' },
    { stage: 'cta' },
    { stage: 'development' },
    { stage: 'reveal' },
  ], 4);
  beats.forEach((beat) => {
    assert.equal(beat.start >= 0, true);
    assert.equal(beat.end >= beat.start, true);
    assert.equal(beat.end <= 4, true);
  });
  const checked = validateStoryboard(beats.map((beat) => ({
    ...beat,
    visual: '动作',
    camera: '中景',
    dialogue: '',
  })), [], 4);
  assert.equal(checked.ok, false);
});

test('品牌大片不套用剧情广告的人物场景要求', () => {
  const script = composeScript(projectFor(null), {});
  const project = projectFor({ status: 'confirmed', body: script.body, timeline: script.timeline });
  project.brief.presentation = 'brand_film';
  project.brief.advertising_goal = 'brand';
  const prompt = buildPrompt(project);
  assert.equal(prompt.text.includes('包装是主角'), true);
  assert.equal(prompt.text.includes('匹配的日常场景'), false);
});

test('核心分镜放不下时保留原文并标记不能提交', () => {
  const timeline = Array.from({ length: 12 }, (_, index) => ({
    stage: index === 11 ? 'cta' : 'development',
    visual: '人物拿起同一件商品并看清包装。'.repeat(40),
    camera: '中景',
    dialogue: '一口。',
    start: index,
    end: index + 1,
  }));
  const prompt = buildPrompt(projectFor({
    status: 'confirmed',
    body: '一口。',
    timeline,
  }));
  assert.equal(prompt.fits, false);
  assert.equal(prompt.text.includes('一口。'), true);
  assert.equal(prompt.text.includes('【禁止事项】'), true);
});
