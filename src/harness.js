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
  if (project.script && project.script.status === 'confirmed' && brief && Array.isArray(brief.required_elements)) {
    for (const code of brief.required_elements) {
      const label = ELEMENT_LABELS[code] || code;
      if (!scriptBody.includes(label)) {
        issues.push(issue('warning', 'element_not_mentioned', `脚本里还没写到「${label}」。`));
      }
    }
  }

  if (project.script && project.script.status === 'confirmed' && product && Array.isArray(product.selling_points)) {
    for (const point of product.selling_points) {
      if (point && !scriptBody.includes(point)) {
        issues.push(issue('warning', 'selling_point_not_mentioned', `脚本里还没写到卖点「${point}」。`));
      }
    }
  }

  const styleCodes = project.template
    ? (project.template.applicability.style || []).map((item) => item.code)
    : [];
  if (styleCodes.includes('ingredient_proof') && CLAIM_PATTERN.test(scriptBody)) {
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
