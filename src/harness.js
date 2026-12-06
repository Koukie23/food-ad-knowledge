const { spokenLength, speechBudget, videoDuration, storyBeats, validateStoryboard } = require('./storyboard');

const ELEMENT_LABELS = {
  product_closeup: '商品特写',
  cta: '购买引导',
  brand_logo: '品牌标识',
};

const CLAIM_PATTERN = /治疗|疗效|医学认证|医生背书|药到病除/;

function issue(level, code, message) {
  return { level, code, message };
}

function textOf(value) {
  return value ? String(value) : '';
}

function runHarness(project) {
  const issues = [];
  const product = project.product;
  const brief = project.brief;

  if (!product || !textOf(product.name).trim()) {
    issues.push(issue('error', 'missing_product_name', '还没有商品名称。'));
  }
  if (!product || product.price_cny === null || product.price_cny === undefined || Number.isNaN(Number(product.price_cny))) {
    issues.push(issue('error', 'missing_price', '还没有价格。'));
  }
  if (!product || !Array.isArray(product.selling_points) || product.selling_points.length === 0) {
    issues.push(issue('error', 'missing_selling_point', '至少要有一条已确认的卖点。'));
  }
  if (!brief) {
    issues.push(issue('error', 'missing_brief', '还没有问卷结果。'));
  }
  if (!project.template) {
    issues.push(issue('error', 'missing_template', '还没有选定剧情模板。'));
  }
  if (!project.creative || project.creative.status !== 'confirmed' || !textOf(project.creative.body).trim()) {
    issues.push(issue('error', 'creative_not_confirmed', '创意还没确认。'));
  }
  if (!project.script || project.script.status !== 'confirmed' || !textOf(project.script.body).trim()) {
    issues.push(issue('error', 'script_not_confirmed', '脚本还没确认。'));
  }

  const scriptBody = textOf(project.script && project.script.body);
  const beats = storyBeats(project.script && project.script.timeline);
  const dialogue = beats.length
    ? beats.map((beat) => beat.dialogue || '').join('')
    : scriptBody;
  if (project.script && project.script.status === 'confirmed' && beats.length) {
    const joined = beats.map((beat) => (beat.dialogue || '').trim()).filter(Boolean).join('\n');
    if (scriptBody.trim() !== joined) {
      issues.push(issue('error', 'script_out_of_sync', '口播和分镜台词不一致。请重新生成。'));
    }
    const duration = videoDuration();
    const templateBeats = project.template && Array.isArray(project.template.narrative_structure)
      ? project.template.narrative_structure
      : [];
    validateStoryboard(beats, templateBeats, duration).errors.forEach((item) => {
      issues.push(issue('error', item.code, item.message));
    });
    const budget = speechBudget(duration);
    const length = spokenLength(dialogue);
    if (length > budget.max) {
      issues.push(issue('error', 'speech_too_long', `口播有 ${length} 个字，${duration} 秒建议不超过 ${budget.max} 个字。请重新生成。`));
    }
  } else if (project.script && project.script.status === 'confirmed' && dialogue) {
    const duration = videoDuration();
    const budget = speechBudget(duration);
    const length = spokenLength(dialogue);
    if (length > budget.max) {
      issues.push(issue('error', 'speech_too_long', `口播有 ${length} 个字，${duration} 秒建议不超过 ${budget.max} 个字。请重新生成。`));
    }
  }
  if (project.script && project.script.status === 'confirmed' && brief && Array.isArray(brief.required_elements)) {
    const picture = beats.map((beat) => `${beat.visual || ''} ${beat.camera || ''}`).join('\n');
    for (const code of brief.required_elements) {
      if (beats.length) {
        const covered = (code === 'product_closeup' && /近景|特写/.test(picture))
          || (code === 'cta' && beats.some((beat) => beat.stage === 'cta' || /镜头前/.test(beat.visual || '')))
          || (code === 'brand_logo' && (/包装/.test(picture) || (product && product.brand_name && picture.includes(product.brand_name))));
        if (!covered) {
          const label = ELEMENT_LABELS[code] || code;
          issues.push(issue('warning', 'element_not_mentioned', `分镜里还没有「${label}」。`));
        }
      } else if (!scriptBody.includes(ELEMENT_LABELS[code] || code)) {
        const label = ELEMENT_LABELS[code] || code;
        issues.push(issue('warning', 'element_not_mentioned', `脚本里还没写到「${label}」。`));
      }
    }
  }

  if (project.script && project.script.status === 'confirmed' && product && Array.isArray(product.selling_points)) {
    for (const point of product.selling_points) {
      if (point && !dialogue.includes(point) && !scriptBody.includes(point)) {
        issues.push(issue('warning', 'selling_point_not_mentioned', `台词里还没写到卖点「${point}」。`));
      }
    }
  }

  const styleCodes = project.template
    ? (project.template.applicability.style || []).map((item) => item.code)
    : [];
  const pictureText = beats.map((beat) => beat.visual || '').join('\n');
  if (styleCodes.includes('ingredient_proof') && CLAIM_PATTERN.test(`${scriptBody}\n${pictureText}`)) {
    issues.push(issue('error', 'fabricated_claim', '成分背书模板不能写疗效、医学认证或医生背书。'));
  }

  const price = product && product.price_cny !== null && product.price_cny !== undefined
    ? String(product.price_cny)
    : '';
  if (price && scriptBody && !scriptBody.includes(price) && /[¥￥]\s*\d/.test(scriptBody)) {
    issues.push(issue('warning', 'price_mismatch', '脚本里的价格和商品资料不一致。'));
  }

  return {
    ok: issues.every((item) => item.level !== 'error'),
    issues,
  };
}

module.exports = { runHarness, ELEMENT_LABELS };
