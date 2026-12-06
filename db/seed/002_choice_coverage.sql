-- 补齐广告目标 × 表现形式 × 剧情风格的每一种组合。
-- 已有 6 条泛化模板改为已审核。其余组合是新写的泛化结构，不引用案例原文。
UPDATE story_templates SET status = 'approved'
WHERE template_id IN ('TPL-XQ-01','TPL-XQ-05','TPL-LV-05','TPL-LV-03','TPL-LV-06','TPL-XQ-09');
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-story-taste_burst', 'GEN', 'story', '戏里连着吃', '口味要被特写证明，不能只靠嘴说好吃。用一场小戏来演，人物和地点按这个食品重写。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"点出一个正在发生的想吃的时刻"},{"stage":"development","purpose":"报出食物，并给出第一个眼睛看得见的特点"},{"stage":"reveal","purpose":"连续几下口感或分量，每一下只讲一件事"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '嘴馋，满足，还想再来', '口味要被特写证明，不能只靠嘴说好吃。', '用一场小戏来演，人物和地点按这个食品重写。口感词按这种食物重写，不要套用别的品类。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-story-taste_burst', 'goal', 'performance'),
  ('TPL-C-performance-story-taste_burst', 'presentation', 'story'),
  ('TPL-C-performance-story-taste_burst', 'style', 'taste_burst'),
  ('TPL-C-performance-story-taste_burst', 'audience', 'college_student'),
  ('TPL-C-performance-story-taste_burst', 'audience', 'young_adult'),
  ('TPL-C-performance-story-taste_burst', 'audience', 'general'),
  ('TPL-C-performance-story-taste_burst', 'product_category', 'food'),
  ('TPL-C-performance-story-taste_burst', 'product_category', 'drink'),
  ('TPL-C-performance-story-taste_burst', 'product_category', 'snack'),
  ('TPL-C-performance-story-taste_burst', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-story-sensory_hero', 'GEN', 'story', '戏里只看质地', '食物本身是主角，人物最多是一双手。用一场小戏来演，人物和地点按这个食品重写。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"包装、颜色或质地极近，先占满画面"},{"stage":"development","purpose":"拉开到完整的食物，让它站稳"},{"stage":"reveal","purpose":"给一个这种食物真实有的感官细节"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '安静，然后被质感抓住', '食物本身是主角，人物最多是一双手。', '用一场小戏来演，人物和地点按这个食品重写。感官细节必须来自这种食物真实有的质地。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-story-sensory_hero', 'goal', 'performance'),
  ('TPL-C-performance-story-sensory_hero', 'presentation', 'story'),
  ('TPL-C-performance-story-sensory_hero', 'style', 'sensory_hero'),
  ('TPL-C-performance-story-sensory_hero', 'audience', 'college_student'),
  ('TPL-C-performance-story-sensory_hero', 'audience', 'young_adult'),
  ('TPL-C-performance-story-sensory_hero', 'audience', 'general'),
  ('TPL-C-performance-story-sensory_hero', 'product_category', 'food'),
  ('TPL-C-performance-story-sensory_hero', 'product_category', 'drink'),
  ('TPL-C-performance-story-sensory_hero', 'product_category', 'snack'),
  ('TPL-C-performance-story-sensory_hero', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-story-pain_solution', 'GEN', 'story', '戏里把麻烦做掉', '卖点必须被一个动作证明，不能只宣布解决了。用一场小戏来演，人物和地点按这个食品重写。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"放进一个高频的吃或做的麻烦"},{"stage":"development","purpose":"指出一个看得见的特点，并开始动手"},{"stage":"reveal","purpose":"麻烦被做完，结果留在画面上"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '麻烦，动手，麻烦没了', '卖点必须被一个动作证明，不能只宣布解决了。', '用一场小戏来演，人物和地点按这个食品重写。操作按真实做法重写。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-story-pain_solution', 'goal', 'performance'),
  ('TPL-C-performance-story-pain_solution', 'presentation', 'story'),
  ('TPL-C-performance-story-pain_solution', 'style', 'pain_solution'),
  ('TPL-C-performance-story-pain_solution', 'audience', 'college_student'),
  ('TPL-C-performance-story-pain_solution', 'audience', 'young_adult'),
  ('TPL-C-performance-story-pain_solution', 'audience', 'general'),
  ('TPL-C-performance-story-pain_solution', 'product_category', 'food'),
  ('TPL-C-performance-story-pain_solution', 'product_category', 'drink'),
  ('TPL-C-performance-story-pain_solution', 'product_category', 'snack'),
  ('TPL-C-performance-story-pain_solution', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-story-cinematic', 'GEN', 'story', '戏里的光线', '食物在光线和停顿里成为记忆点，不要堆信息。用一场小戏来演，人物和地点按这个食品重写。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"一个安静的画面，光线先说话"},{"stage":"development","purpose":"动作放慢，食物进入画面中心"},{"stage":"reveal","purpose":"停一下，只留一个清楚的细节"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '安静，靠近，停住', '食物在光线和停顿里成为记忆点，不要堆信息。', '用一场小戏来演，人物和地点按这个食品重写。不要堆卖点和口号。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-story-cinematic', 'goal', 'performance'),
  ('TPL-C-performance-story-cinematic', 'presentation', 'story'),
  ('TPL-C-performance-story-cinematic', 'style', 'cinematic'),
  ('TPL-C-performance-story-cinematic', 'audience', 'college_student'),
  ('TPL-C-performance-story-cinematic', 'audience', 'young_adult'),
  ('TPL-C-performance-story-cinematic', 'audience', 'general'),
  ('TPL-C-performance-story-cinematic', 'product_category', 'food'),
  ('TPL-C-performance-story-cinematic', 'product_category', 'drink'),
  ('TPL-C-performance-story-cinematic', 'product_category', 'snack'),
  ('TPL-C-performance-story-cinematic', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-story-ingredient_proof', 'GEN', 'story', '戏里只交代事实', '只展示商家确认过的原料、做法或规格，不编功效、认证、产地和价格。用一场小戏来演，人物和地点按这个食品重写。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"先看见原料或做法，不先下结论"},{"stage":"development","purpose":"只展示已经确认的事实"},{"stage":"reveal","purpose":"成品和这些事实对上"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '看见，对上，相信', '只展示商家确认过的原料、做法或规格，不编功效、认证、产地和价格。', '用一场小戏来演，人物和地点按这个食品重写。没有原文的治疗、认证、产地、活动和价格都不说。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-story-ingredient_proof', 'goal', 'performance'),
  ('TPL-C-performance-story-ingredient_proof', 'presentation', 'story'),
  ('TPL-C-performance-story-ingredient_proof', 'style', 'ingredient_proof'),
  ('TPL-C-performance-story-ingredient_proof', 'audience', 'college_student'),
  ('TPL-C-performance-story-ingredient_proof', 'audience', 'young_adult'),
  ('TPL-C-performance-story-ingredient_proof', 'audience', 'general'),
  ('TPL-C-performance-story-ingredient_proof', 'product_category', 'food'),
  ('TPL-C-performance-story-ingredient_proof', 'product_category', 'drink'),
  ('TPL-C-performance-story-ingredient_proof', 'product_category', 'snack'),
  ('TPL-C-performance-story-ingredient_proof', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-story-suspense', 'GEN', 'story', '戏里最后揭开', '先藏住关键的一口，揭开时食物必须是答案。用一场小戏来演，人物和地点按这个食品重写。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"关键的一口先被挡住或离开画面"},{"stage":"development","purpose":"先给周围的反应，不提前说破"},{"stage":"reveal","purpose":"揭开食物本身，答案看得懂"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '挡住，好奇，揭开', '先藏住关键的一口，揭开时食物必须是答案。', '用一场小戏来演，人物和地点按这个食品重写。揭晓必须是这个食品，不要中途换成别的东西。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-story-suspense', 'goal', 'performance'),
  ('TPL-C-performance-story-suspense', 'presentation', 'story'),
  ('TPL-C-performance-story-suspense', 'style', 'suspense'),
  ('TPL-C-performance-story-suspense', 'audience', 'college_student'),
  ('TPL-C-performance-story-suspense', 'audience', 'young_adult'),
  ('TPL-C-performance-story-suspense', 'audience', 'general'),
  ('TPL-C-performance-story-suspense', 'product_category', 'food'),
  ('TPL-C-performance-story-suspense', 'product_category', 'drink'),
  ('TPL-C-performance-story-suspense', 'product_category', 'snack'),
  ('TPL-C-performance-story-suspense', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-brand_film-twist', 'GEN', 'brand_film', '片子自己反过来', '食物是把场面解开的那一下，开头就要在画面里。少说话，食物当主角，人可以只有一双手。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"开场就是一个说不通的场面，食物已经在场"},{"stage":"development","purpose":"做一个能解释卖点的食用动作"},{"stage":"reveal","purpose":"场面反过来，表情从紧绷变成松下来"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '紧绷，解开，松下来', '食物是把场面解开的那一下，开头就要在画面里。', '少说话，食物当主角，人可以只有一双手。不要把别的广告里的人物、品牌和句子带过来。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-brand_film-twist', 'goal', 'performance'),
  ('TPL-C-performance-brand_film-twist', 'presentation', 'brand_film'),
  ('TPL-C-performance-brand_film-twist', 'style', 'twist'),
  ('TPL-C-performance-brand_film-twist', 'audience', 'college_student'),
  ('TPL-C-performance-brand_film-twist', 'audience', 'young_adult'),
  ('TPL-C-performance-brand_film-twist', 'audience', 'general'),
  ('TPL-C-performance-brand_film-twist', 'product_category', 'food'),
  ('TPL-C-performance-brand_film-twist', 'product_category', 'drink'),
  ('TPL-C-performance-brand_film-twist', 'product_category', 'snack'),
  ('TPL-C-performance-brand_film-twist', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-brand_film-taste_burst', 'GEN', 'brand_film', '片子里的连击', '口味要被特写证明，不能只靠嘴说好吃。少说话，食物当主角，人可以只有一双手。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"点出一个正在发生的想吃的时刻"},{"stage":"development","purpose":"报出食物，并给出第一个眼睛看得见的特点"},{"stage":"reveal","purpose":"连续几下口感或分量，每一下只讲一件事"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '嘴馋，满足，还想再来', '口味要被特写证明，不能只靠嘴说好吃。', '少说话，食物当主角，人可以只有一双手。口感词按这种食物重写，不要套用别的品类。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-brand_film-taste_burst', 'goal', 'performance'),
  ('TPL-C-performance-brand_film-taste_burst', 'presentation', 'brand_film'),
  ('TPL-C-performance-brand_film-taste_burst', 'style', 'taste_burst'),
  ('TPL-C-performance-brand_film-taste_burst', 'audience', 'college_student'),
  ('TPL-C-performance-brand_film-taste_burst', 'audience', 'young_adult'),
  ('TPL-C-performance-brand_film-taste_burst', 'audience', 'general'),
  ('TPL-C-performance-brand_film-taste_burst', 'product_category', 'food'),
  ('TPL-C-performance-brand_film-taste_burst', 'product_category', 'drink'),
  ('TPL-C-performance-brand_film-taste_burst', 'product_category', 'snack'),
  ('TPL-C-performance-brand_film-taste_burst', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-brand_film-sensory_hero', 'GEN', 'brand_film', '片子先给质地', '食物本身是主角，人物最多是一双手。少说话，食物当主角，人可以只有一双手。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"包装、颜色或质地极近，先占满画面"},{"stage":"development","purpose":"拉开到完整的食物，让它站稳"},{"stage":"reveal","purpose":"给一个这种食物真实有的感官细节"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '安静，然后被质感抓住', '食物本身是主角，人物最多是一双手。', '少说话，食物当主角，人可以只有一双手。感官细节必须来自这种食物真实有的质地。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-brand_film-sensory_hero', 'goal', 'performance'),
  ('TPL-C-performance-brand_film-sensory_hero', 'presentation', 'brand_film'),
  ('TPL-C-performance-brand_film-sensory_hero', 'style', 'sensory_hero'),
  ('TPL-C-performance-brand_film-sensory_hero', 'audience', 'college_student'),
  ('TPL-C-performance-brand_film-sensory_hero', 'audience', 'young_adult'),
  ('TPL-C-performance-brand_film-sensory_hero', 'audience', 'general'),
  ('TPL-C-performance-brand_film-sensory_hero', 'product_category', 'food'),
  ('TPL-C-performance-brand_film-sensory_hero', 'product_category', 'drink'),
  ('TPL-C-performance-brand_film-sensory_hero', 'product_category', 'snack'),
  ('TPL-C-performance-brand_film-sensory_hero', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-brand_film-pain_solution', 'GEN', 'brand_film', '片子里的那一下', '卖点必须被一个动作证明，不能只宣布解决了。少说话，食物当主角，人可以只有一双手。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"放进一个高频的吃或做的麻烦"},{"stage":"development","purpose":"指出一个看得见的特点，并开始动手"},{"stage":"reveal","purpose":"麻烦被做完，结果留在画面上"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '麻烦，动手，麻烦没了', '卖点必须被一个动作证明，不能只宣布解决了。', '少说话，食物当主角，人可以只有一双手。操作按真实做法重写。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-brand_film-pain_solution', 'goal', 'performance'),
  ('TPL-C-performance-brand_film-pain_solution', 'presentation', 'brand_film'),
  ('TPL-C-performance-brand_film-pain_solution', 'style', 'pain_solution'),
  ('TPL-C-performance-brand_film-pain_solution', 'audience', 'college_student'),
  ('TPL-C-performance-brand_film-pain_solution', 'audience', 'young_adult'),
  ('TPL-C-performance-brand_film-pain_solution', 'audience', 'general'),
  ('TPL-C-performance-brand_film-pain_solution', 'product_category', 'food'),
  ('TPL-C-performance-brand_film-pain_solution', 'product_category', 'drink'),
  ('TPL-C-performance-brand_film-pain_solution', 'product_category', 'snack'),
  ('TPL-C-performance-brand_film-pain_solution', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-brand_film-cinematic', 'GEN', 'brand_film', '买之前的停顿', '食物在光线和停顿里成为记忆点，不要堆信息。少说话，食物当主角，人可以只有一双手。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"一个安静的画面，光线先说话"},{"stage":"development","purpose":"动作放慢，食物进入画面中心"},{"stage":"reveal","purpose":"停一下，只留一个清楚的细节"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '安静，靠近，停住', '食物在光线和停顿里成为记忆点，不要堆信息。', '少说话，食物当主角，人可以只有一双手。不要堆卖点和口号。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-brand_film-cinematic', 'goal', 'performance'),
  ('TPL-C-performance-brand_film-cinematic', 'presentation', 'brand_film'),
  ('TPL-C-performance-brand_film-cinematic', 'style', 'cinematic'),
  ('TPL-C-performance-brand_film-cinematic', 'audience', 'college_student'),
  ('TPL-C-performance-brand_film-cinematic', 'audience', 'young_adult'),
  ('TPL-C-performance-brand_film-cinematic', 'audience', 'general'),
  ('TPL-C-performance-brand_film-cinematic', 'product_category', 'food'),
  ('TPL-C-performance-brand_film-cinematic', 'product_category', 'drink'),
  ('TPL-C-performance-brand_film-cinematic', 'product_category', 'snack'),
  ('TPL-C-performance-brand_film-cinematic', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-brand_film-ingredient_proof', 'GEN', 'brand_film', '片子只给事实', '只展示商家确认过的原料、做法或规格，不编功效、认证、产地和价格。少说话，食物当主角，人可以只有一双手。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"先看见原料或做法，不先下结论"},{"stage":"development","purpose":"只展示已经确认的事实"},{"stage":"reveal","purpose":"成品和这些事实对上"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '看见，对上，相信', '只展示商家确认过的原料、做法或规格，不编功效、认证、产地和价格。', '少说话，食物当主角，人可以只有一双手。没有原文的治疗、认证、产地、活动和价格都不说。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-brand_film-ingredient_proof', 'goal', 'performance'),
  ('TPL-C-performance-brand_film-ingredient_proof', 'presentation', 'brand_film'),
  ('TPL-C-performance-brand_film-ingredient_proof', 'style', 'ingredient_proof'),
  ('TPL-C-performance-brand_film-ingredient_proof', 'audience', 'college_student'),
  ('TPL-C-performance-brand_film-ingredient_proof', 'audience', 'young_adult'),
  ('TPL-C-performance-brand_film-ingredient_proof', 'audience', 'general'),
  ('TPL-C-performance-brand_film-ingredient_proof', 'product_category', 'food'),
  ('TPL-C-performance-brand_film-ingredient_proof', 'product_category', 'drink'),
  ('TPL-C-performance-brand_film-ingredient_proof', 'product_category', 'snack'),
  ('TPL-C-performance-brand_film-ingredient_proof', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-brand_film-suspense', 'GEN', 'brand_film', '片子最后才给', '先藏住关键的一口，揭开时食物必须是答案。少说话，食物当主角，人可以只有一双手。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"关键的一口先被挡住或离开画面"},{"stage":"development","purpose":"先给周围的反应，不提前说破"},{"stage":"reveal","purpose":"揭开食物本身，答案看得懂"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '挡住，好奇，揭开', '先藏住关键的一口，揭开时食物必须是答案。', '少说话，食物当主角，人可以只有一双手。揭晓必须是这个食品，不要中途换成别的东西。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-brand_film-suspense', 'goal', 'performance'),
  ('TPL-C-performance-brand_film-suspense', 'presentation', 'brand_film'),
  ('TPL-C-performance-brand_film-suspense', 'style', 'suspense'),
  ('TPL-C-performance-brand_film-suspense', 'audience', 'college_student'),
  ('TPL-C-performance-brand_film-suspense', 'audience', 'young_adult'),
  ('TPL-C-performance-brand_film-suspense', 'audience', 'general'),
  ('TPL-C-performance-brand_film-suspense', 'product_category', 'food'),
  ('TPL-C-performance-brand_film-suspense', 'product_category', 'drink'),
  ('TPL-C-performance-brand_film-suspense', 'product_category', 'snack'),
  ('TPL-C-performance-brand_film-suspense', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-influencer-twist', 'GEN', 'influencer', '出镜时反过来', '食物是把场面解开的那一下，开头就要在画面里。有人当着镜头把食物做完或吃完一次。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"开场就是一个说不通的场面，食物已经在场"},{"stage":"development","purpose":"做一个能解释卖点的食用动作"},{"stage":"reveal","purpose":"场面反过来，表情从紧绷变成松下来"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '紧绷，解开，松下来', '食物是把场面解开的那一下，开头就要在画面里。', '有人当着镜头把食物做完或吃完一次。不要把别的广告里的人物、品牌和句子带过来。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-influencer-twist', 'goal', 'performance'),
  ('TPL-C-performance-influencer-twist', 'presentation', 'influencer'),
  ('TPL-C-performance-influencer-twist', 'style', 'twist'),
  ('TPL-C-performance-influencer-twist', 'audience', 'college_student'),
  ('TPL-C-performance-influencer-twist', 'audience', 'young_adult'),
  ('TPL-C-performance-influencer-twist', 'audience', 'general'),
  ('TPL-C-performance-influencer-twist', 'product_category', 'food'),
  ('TPL-C-performance-influencer-twist', 'product_category', 'drink'),
  ('TPL-C-performance-influencer-twist', 'product_category', 'snack'),
  ('TPL-C-performance-influencer-twist', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-influencer-sensory_hero', 'GEN', 'influencer', '出镜只给质地', '食物本身是主角，人物最多是一双手。有人当着镜头把食物做完或吃完一次。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"包装、颜色或质地极近，先占满画面"},{"stage":"development","purpose":"拉开到完整的食物，让它站稳"},{"stage":"reveal","purpose":"给一个这种食物真实有的感官细节"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '安静，然后被质感抓住', '食物本身是主角，人物最多是一双手。', '有人当着镜头把食物做完或吃完一次。感官细节必须来自这种食物真实有的质地。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-influencer-sensory_hero', 'goal', 'performance'),
  ('TPL-C-performance-influencer-sensory_hero', 'presentation', 'influencer'),
  ('TPL-C-performance-influencer-sensory_hero', 'style', 'sensory_hero'),
  ('TPL-C-performance-influencer-sensory_hero', 'audience', 'college_student'),
  ('TPL-C-performance-influencer-sensory_hero', 'audience', 'young_adult'),
  ('TPL-C-performance-influencer-sensory_hero', 'audience', 'general'),
  ('TPL-C-performance-influencer-sensory_hero', 'product_category', 'food'),
  ('TPL-C-performance-influencer-sensory_hero', 'product_category', 'drink'),
  ('TPL-C-performance-influencer-sensory_hero', 'product_category', 'snack'),
  ('TPL-C-performance-influencer-sensory_hero', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-influencer-cinematic', 'GEN', 'influencer', '出镜放慢', '食物在光线和停顿里成为记忆点，不要堆信息。有人当着镜头把食物做完或吃完一次。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"一个安静的画面，光线先说话"},{"stage":"development","purpose":"动作放慢，食物进入画面中心"},{"stage":"reveal","purpose":"停一下，只留一个清楚的细节"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '安静，靠近，停住', '食物在光线和停顿里成为记忆点，不要堆信息。', '有人当着镜头把食物做完或吃完一次。不要堆卖点和口号。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-influencer-cinematic', 'goal', 'performance'),
  ('TPL-C-performance-influencer-cinematic', 'presentation', 'influencer'),
  ('TPL-C-performance-influencer-cinematic', 'style', 'cinematic'),
  ('TPL-C-performance-influencer-cinematic', 'audience', 'college_student'),
  ('TPL-C-performance-influencer-cinematic', 'audience', 'young_adult'),
  ('TPL-C-performance-influencer-cinematic', 'audience', 'general'),
  ('TPL-C-performance-influencer-cinematic', 'product_category', 'food'),
  ('TPL-C-performance-influencer-cinematic', 'product_category', 'drink'),
  ('TPL-C-performance-influencer-cinematic', 'product_category', 'snack'),
  ('TPL-C-performance-influencer-cinematic', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-performance-influencer-suspense', 'GEN', 'influencer', '出镜先不给看', '先藏住关键的一口，揭开时食物必须是答案。有人当着镜头把食物做完或吃完一次。结尾给一个购买理由。', 'approved',
  '[{"stage":"hook","purpose":"关键的一口先被挡住或离开画面"},{"stage":"development","purpose":"先给周围的反应，不提前说破"},{"stage":"reveal","purpose":"揭开食物本身，答案看得懂"},{"stage":"cta","purpose":"只留一个购买理由，用一句短话收住"}]'::jsonb, '挡住，好奇，揭开', '先藏住关键的一口，揭开时食物必须是答案。', '有人当着镜头把食物做完或吃完一次。揭晓必须是这个食品，不要中途换成别的东西。结尾给一个购买理由。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-performance-influencer-suspense', 'goal', 'performance'),
  ('TPL-C-performance-influencer-suspense', 'presentation', 'influencer'),
  ('TPL-C-performance-influencer-suspense', 'style', 'suspense'),
  ('TPL-C-performance-influencer-suspense', 'audience', 'college_student'),
  ('TPL-C-performance-influencer-suspense', 'audience', 'young_adult'),
  ('TPL-C-performance-influencer-suspense', 'audience', 'general'),
  ('TPL-C-performance-influencer-suspense', 'product_category', 'food'),
  ('TPL-C-performance-influencer-suspense', 'product_category', 'drink'),
  ('TPL-C-performance-influencer-suspense', 'product_category', 'snack'),
  ('TPL-C-performance-influencer-suspense', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-story-twist', 'GEN', 'story', '记住这场反转', '食物是把场面解开的那一下，开头就要在画面里。用一场小戏来演，人物和地点按这个食品重写。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"开场就是一个说不通的场面，食物已经在场"},{"stage":"development","purpose":"做一个能解释卖点的食用动作"},{"stage":"reveal","purpose":"场面反过来，表情从紧绷变成松下来"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '紧绷，解开，松下来', '食物是把场面解开的那一下，开头就要在画面里。', '用一场小戏来演，人物和地点按这个食品重写。不要把别的广告里的人物、品牌和句子带过来。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-story-twist', 'goal', 'brand'),
  ('TPL-C-brand-story-twist', 'presentation', 'story'),
  ('TPL-C-brand-story-twist', 'style', 'twist'),
  ('TPL-C-brand-story-twist', 'audience', 'college_student'),
  ('TPL-C-brand-story-twist', 'audience', 'young_adult'),
  ('TPL-C-brand-story-twist', 'audience', 'general'),
  ('TPL-C-brand-story-twist', 'product_category', 'food'),
  ('TPL-C-brand-story-twist', 'product_category', 'drink'),
  ('TPL-C-brand-story-twist', 'product_category', 'snack'),
  ('TPL-C-brand-story-twist', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-story-taste_burst', 'GEN', 'story', '记住连着的口感', '口味要被特写证明，不能只靠嘴说好吃。用一场小戏来演，人物和地点按这个食品重写。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"点出一个正在发生的想吃的时刻"},{"stage":"development","purpose":"报出食物，并给出第一个眼睛看得见的特点"},{"stage":"reveal","purpose":"连续几下口感或分量，每一下只讲一件事"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '嘴馋，满足，还想再来', '口味要被特写证明，不能只靠嘴说好吃。', '用一场小戏来演，人物和地点按这个食品重写。口感词按这种食物重写，不要套用别的品类。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-story-taste_burst', 'goal', 'brand'),
  ('TPL-C-brand-story-taste_burst', 'presentation', 'story'),
  ('TPL-C-brand-story-taste_burst', 'style', 'taste_burst'),
  ('TPL-C-brand-story-taste_burst', 'audience', 'college_student'),
  ('TPL-C-brand-story-taste_burst', 'audience', 'young_adult'),
  ('TPL-C-brand-story-taste_burst', 'audience', 'general'),
  ('TPL-C-brand-story-taste_burst', 'product_category', 'food'),
  ('TPL-C-brand-story-taste_burst', 'product_category', 'drink'),
  ('TPL-C-brand-story-taste_burst', 'product_category', 'snack'),
  ('TPL-C-brand-story-taste_burst', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-story-sensory_hero', 'GEN', 'story', '记住那一层质地', '食物本身是主角，人物最多是一双手。用一场小戏来演，人物和地点按这个食品重写。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"包装、颜色或质地极近，先占满画面"},{"stage":"development","purpose":"拉开到完整的食物，让它站稳"},{"stage":"reveal","purpose":"给一个这种食物真实有的感官细节"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '安静，然后被质感抓住', '食物本身是主角，人物最多是一双手。', '用一场小戏来演，人物和地点按这个食品重写。感官细节必须来自这种食物真实有的质地。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-story-sensory_hero', 'goal', 'brand'),
  ('TPL-C-brand-story-sensory_hero', 'presentation', 'story'),
  ('TPL-C-brand-story-sensory_hero', 'style', 'sensory_hero'),
  ('TPL-C-brand-story-sensory_hero', 'audience', 'college_student'),
  ('TPL-C-brand-story-sensory_hero', 'audience', 'young_adult'),
  ('TPL-C-brand-story-sensory_hero', 'audience', 'general'),
  ('TPL-C-brand-story-sensory_hero', 'product_category', 'food'),
  ('TPL-C-brand-story-sensory_hero', 'product_category', 'drink'),
  ('TPL-C-brand-story-sensory_hero', 'product_category', 'snack'),
  ('TPL-C-brand-story-sensory_hero', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-story-pain_solution', 'GEN', 'story', '记住麻烦被做掉', '卖点必须被一个动作证明，不能只宣布解决了。用一场小戏来演，人物和地点按这个食品重写。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"放进一个高频的吃或做的麻烦"},{"stage":"development","purpose":"指出一个看得见的特点，并开始动手"},{"stage":"reveal","purpose":"麻烦被做完，结果留在画面上"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '麻烦，动手，麻烦没了', '卖点必须被一个动作证明，不能只宣布解决了。', '用一场小戏来演，人物和地点按这个食品重写。操作按真实做法重写。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-story-pain_solution', 'goal', 'brand'),
  ('TPL-C-brand-story-pain_solution', 'presentation', 'story'),
  ('TPL-C-brand-story-pain_solution', 'style', 'pain_solution'),
  ('TPL-C-brand-story-pain_solution', 'audience', 'college_student'),
  ('TPL-C-brand-story-pain_solution', 'audience', 'young_adult'),
  ('TPL-C-brand-story-pain_solution', 'audience', 'general'),
  ('TPL-C-brand-story-pain_solution', 'product_category', 'food'),
  ('TPL-C-brand-story-pain_solution', 'product_category', 'drink'),
  ('TPL-C-brand-story-pain_solution', 'product_category', 'snack'),
  ('TPL-C-brand-story-pain_solution', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-story-cinematic', 'GEN', 'story', '记住这一道光', '食物在光线和停顿里成为记忆点，不要堆信息。用一场小戏来演，人物和地点按这个食品重写。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"一个安静的画面，光线先说话"},{"stage":"development","purpose":"动作放慢，食物进入画面中心"},{"stage":"reveal","purpose":"停一下，只留一个清楚的细节"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '安静，靠近，停住', '食物在光线和停顿里成为记忆点，不要堆信息。', '用一场小戏来演，人物和地点按这个食品重写。不要堆卖点和口号。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-story-cinematic', 'goal', 'brand'),
  ('TPL-C-brand-story-cinematic', 'presentation', 'story'),
  ('TPL-C-brand-story-cinematic', 'style', 'cinematic'),
  ('TPL-C-brand-story-cinematic', 'audience', 'college_student'),
  ('TPL-C-brand-story-cinematic', 'audience', 'young_adult'),
  ('TPL-C-brand-story-cinematic', 'audience', 'general'),
  ('TPL-C-brand-story-cinematic', 'product_category', 'food'),
  ('TPL-C-brand-story-cinematic', 'product_category', 'drink'),
  ('TPL-C-brand-story-cinematic', 'product_category', 'snack'),
  ('TPL-C-brand-story-cinematic', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-story-ingredient_proof', 'GEN', 'story', '记住看见的事实', '只展示商家确认过的原料、做法或规格，不编功效、认证、产地和价格。用一场小戏来演，人物和地点按这个食品重写。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"先看见原料或做法，不先下结论"},{"stage":"development","purpose":"只展示已经确认的事实"},{"stage":"reveal","purpose":"成品和这些事实对上"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '看见，对上，相信', '只展示商家确认过的原料、做法或规格，不编功效、认证、产地和价格。', '用一场小戏来演，人物和地点按这个食品重写。没有原文的治疗、认证、产地、活动和价格都不说。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-story-ingredient_proof', 'goal', 'brand'),
  ('TPL-C-brand-story-ingredient_proof', 'presentation', 'story'),
  ('TPL-C-brand-story-ingredient_proof', 'style', 'ingredient_proof'),
  ('TPL-C-brand-story-ingredient_proof', 'audience', 'college_student'),
  ('TPL-C-brand-story-ingredient_proof', 'audience', 'young_adult'),
  ('TPL-C-brand-story-ingredient_proof', 'audience', 'general'),
  ('TPL-C-brand-story-ingredient_proof', 'product_category', 'food'),
  ('TPL-C-brand-story-ingredient_proof', 'product_category', 'drink'),
  ('TPL-C-brand-story-ingredient_proof', 'product_category', 'snack'),
  ('TPL-C-brand-story-ingredient_proof', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-story-suspense', 'GEN', 'story', '记住揭开的那口', '先藏住关键的一口，揭开时食物必须是答案。用一场小戏来演，人物和地点按这个食品重写。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"关键的一口先被挡住或离开画面"},{"stage":"development","purpose":"先给周围的反应，不提前说破"},{"stage":"reveal","purpose":"揭开食物本身，答案看得懂"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '挡住，好奇，揭开', '先藏住关键的一口，揭开时食物必须是答案。', '用一场小戏来演，人物和地点按这个食品重写。揭晓必须是这个食品，不要中途换成别的东西。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-story-suspense', 'goal', 'brand'),
  ('TPL-C-brand-story-suspense', 'presentation', 'story'),
  ('TPL-C-brand-story-suspense', 'style', 'suspense'),
  ('TPL-C-brand-story-suspense', 'audience', 'college_student'),
  ('TPL-C-brand-story-suspense', 'audience', 'young_adult'),
  ('TPL-C-brand-story-suspense', 'audience', 'general'),
  ('TPL-C-brand-story-suspense', 'product_category', 'food'),
  ('TPL-C-brand-story-suspense', 'product_category', 'drink'),
  ('TPL-C-brand-story-suspense', 'product_category', 'snack'),
  ('TPL-C-brand-story-suspense', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-brand_film-twist', 'GEN', 'brand_film', '品牌片反过来', '食物是把场面解开的那一下，开头就要在画面里。少说话，食物当主角，人可以只有一双手。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"开场就是一个说不通的场面，食物已经在场"},{"stage":"development","purpose":"做一个能解释卖点的食用动作"},{"stage":"reveal","purpose":"场面反过来，表情从紧绷变成松下来"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '紧绷，解开，松下来', '食物是把场面解开的那一下，开头就要在画面里。', '少说话，食物当主角，人可以只有一双手。不要把别的广告里的人物、品牌和句子带过来。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-brand_film-twist', 'goal', 'brand'),
  ('TPL-C-brand-brand_film-twist', 'presentation', 'brand_film'),
  ('TPL-C-brand-brand_film-twist', 'style', 'twist'),
  ('TPL-C-brand-brand_film-twist', 'audience', 'college_student'),
  ('TPL-C-brand-brand_film-twist', 'audience', 'young_adult'),
  ('TPL-C-brand-brand_film-twist', 'audience', 'general'),
  ('TPL-C-brand-brand_film-twist', 'product_category', 'food'),
  ('TPL-C-brand-brand_film-twist', 'product_category', 'drink'),
  ('TPL-C-brand-brand_film-twist', 'product_category', 'snack'),
  ('TPL-C-brand-brand_film-twist', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-brand_film-taste_burst', 'GEN', 'brand_film', '品牌片的口感', '口味要被特写证明，不能只靠嘴说好吃。少说话，食物当主角，人可以只有一双手。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"点出一个正在发生的想吃的时刻"},{"stage":"development","purpose":"报出食物，并给出第一个眼睛看得见的特点"},{"stage":"reveal","purpose":"连续几下口感或分量，每一下只讲一件事"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '嘴馋，满足，还想再来', '口味要被特写证明，不能只靠嘴说好吃。', '少说话，食物当主角，人可以只有一双手。口感词按这种食物重写，不要套用别的品类。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-brand_film-taste_burst', 'goal', 'brand'),
  ('TPL-C-brand-brand_film-taste_burst', 'presentation', 'brand_film'),
  ('TPL-C-brand-brand_film-taste_burst', 'style', 'taste_burst'),
  ('TPL-C-brand-brand_film-taste_burst', 'audience', 'college_student'),
  ('TPL-C-brand-brand_film-taste_burst', 'audience', 'young_adult'),
  ('TPL-C-brand-brand_film-taste_burst', 'audience', 'general'),
  ('TPL-C-brand-brand_film-taste_burst', 'product_category', 'food'),
  ('TPL-C-brand-brand_film-taste_burst', 'product_category', 'drink'),
  ('TPL-C-brand-brand_film-taste_burst', 'product_category', 'snack'),
  ('TPL-C-brand-brand_film-taste_burst', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-brand_film-pain_solution', 'GEN', 'brand_film', '品牌片里的解决', '卖点必须被一个动作证明，不能只宣布解决了。少说话，食物当主角，人可以只有一双手。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"放进一个高频的吃或做的麻烦"},{"stage":"development","purpose":"指出一个看得见的特点，并开始动手"},{"stage":"reveal","purpose":"麻烦被做完，结果留在画面上"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '麻烦，动手，麻烦没了', '卖点必须被一个动作证明，不能只宣布解决了。', '少说话，食物当主角，人可以只有一双手。操作按真实做法重写。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-brand_film-pain_solution', 'goal', 'brand'),
  ('TPL-C-brand-brand_film-pain_solution', 'presentation', 'brand_film'),
  ('TPL-C-brand-brand_film-pain_solution', 'style', 'pain_solution'),
  ('TPL-C-brand-brand_film-pain_solution', 'audience', 'college_student'),
  ('TPL-C-brand-brand_film-pain_solution', 'audience', 'young_adult'),
  ('TPL-C-brand-brand_film-pain_solution', 'audience', 'general'),
  ('TPL-C-brand-brand_film-pain_solution', 'product_category', 'food'),
  ('TPL-C-brand-brand_film-pain_solution', 'product_category', 'drink'),
  ('TPL-C-brand-brand_film-pain_solution', 'product_category', 'snack'),
  ('TPL-C-brand-brand_film-pain_solution', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-brand_film-ingredient_proof', 'GEN', 'brand_film', '品牌片只留事实', '只展示商家确认过的原料、做法或规格，不编功效、认证、产地和价格。少说话，食物当主角，人可以只有一双手。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"先看见原料或做法，不先下结论"},{"stage":"development","purpose":"只展示已经确认的事实"},{"stage":"reveal","purpose":"成品和这些事实对上"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '看见，对上，相信', '只展示商家确认过的原料、做法或规格，不编功效、认证、产地和价格。', '少说话，食物当主角，人可以只有一双手。没有原文的治疗、认证、产地、活动和价格都不说。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-brand_film-ingredient_proof', 'goal', 'brand'),
  ('TPL-C-brand-brand_film-ingredient_proof', 'presentation', 'brand_film'),
  ('TPL-C-brand-brand_film-ingredient_proof', 'style', 'ingredient_proof'),
  ('TPL-C-brand-brand_film-ingredient_proof', 'audience', 'college_student'),
  ('TPL-C-brand-brand_film-ingredient_proof', 'audience', 'young_adult'),
  ('TPL-C-brand-brand_film-ingredient_proof', 'audience', 'general'),
  ('TPL-C-brand-brand_film-ingredient_proof', 'product_category', 'food'),
  ('TPL-C-brand-brand_film-ingredient_proof', 'product_category', 'drink'),
  ('TPL-C-brand-brand_film-ingredient_proof', 'product_category', 'snack'),
  ('TPL-C-brand-brand_film-ingredient_proof', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-brand_film-suspense', 'GEN', 'brand_film', '品牌片最后揭开', '先藏住关键的一口，揭开时食物必须是答案。少说话，食物当主角，人可以只有一双手。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"关键的一口先被挡住或离开画面"},{"stage":"development","purpose":"先给周围的反应，不提前说破"},{"stage":"reveal","purpose":"揭开食物本身，答案看得懂"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '挡住，好奇，揭开', '先藏住关键的一口，揭开时食物必须是答案。', '少说话，食物当主角，人可以只有一双手。揭晓必须是这个食品，不要中途换成别的东西。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-brand_film-suspense', 'goal', 'brand'),
  ('TPL-C-brand-brand_film-suspense', 'presentation', 'brand_film'),
  ('TPL-C-brand-brand_film-suspense', 'style', 'suspense'),
  ('TPL-C-brand-brand_film-suspense', 'audience', 'college_student'),
  ('TPL-C-brand-brand_film-suspense', 'audience', 'young_adult'),
  ('TPL-C-brand-brand_film-suspense', 'audience', 'general'),
  ('TPL-C-brand-brand_film-suspense', 'product_category', 'food'),
  ('TPL-C-brand-brand_film-suspense', 'product_category', 'drink'),
  ('TPL-C-brand-brand_film-suspense', 'product_category', 'snack'),
  ('TPL-C-brand-brand_film-suspense', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-influencer-twist', 'GEN', 'influencer', '出镜被记住的反转', '食物是把场面解开的那一下，开头就要在画面里。有人当着镜头把食物做完或吃完一次。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"开场就是一个说不通的场面，食物已经在场"},{"stage":"development","purpose":"做一个能解释卖点的食用动作"},{"stage":"reveal","purpose":"场面反过来，表情从紧绷变成松下来"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '紧绷，解开，松下来', '食物是把场面解开的那一下，开头就要在画面里。', '有人当着镜头把食物做完或吃完一次。不要把别的广告里的人物、品牌和句子带过来。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-influencer-twist', 'goal', 'brand'),
  ('TPL-C-brand-influencer-twist', 'presentation', 'influencer'),
  ('TPL-C-brand-influencer-twist', 'style', 'twist'),
  ('TPL-C-brand-influencer-twist', 'audience', 'college_student'),
  ('TPL-C-brand-influencer-twist', 'audience', 'young_adult'),
  ('TPL-C-brand-influencer-twist', 'audience', 'general'),
  ('TPL-C-brand-influencer-twist', 'product_category', 'food'),
  ('TPL-C-brand-influencer-twist', 'product_category', 'drink'),
  ('TPL-C-brand-influencer-twist', 'product_category', 'snack'),
  ('TPL-C-brand-influencer-twist', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-influencer-taste_burst', 'GEN', 'influencer', '出镜被记住的口感', '口味要被特写证明，不能只靠嘴说好吃。有人当着镜头把食物做完或吃完一次。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"点出一个正在发生的想吃的时刻"},{"stage":"development","purpose":"报出食物，并给出第一个眼睛看得见的特点"},{"stage":"reveal","purpose":"连续几下口感或分量，每一下只讲一件事"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '嘴馋，满足，还想再来', '口味要被特写证明，不能只靠嘴说好吃。', '有人当着镜头把食物做完或吃完一次。口感词按这种食物重写，不要套用别的品类。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-influencer-taste_burst', 'goal', 'brand'),
  ('TPL-C-brand-influencer-taste_burst', 'presentation', 'influencer'),
  ('TPL-C-brand-influencer-taste_burst', 'style', 'taste_burst'),
  ('TPL-C-brand-influencer-taste_burst', 'audience', 'college_student'),
  ('TPL-C-brand-influencer-taste_burst', 'audience', 'young_adult'),
  ('TPL-C-brand-influencer-taste_burst', 'audience', 'general'),
  ('TPL-C-brand-influencer-taste_burst', 'product_category', 'food'),
  ('TPL-C-brand-influencer-taste_burst', 'product_category', 'drink'),
  ('TPL-C-brand-influencer-taste_burst', 'product_category', 'snack'),
  ('TPL-C-brand-influencer-taste_burst', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-influencer-sensory_hero', 'GEN', 'influencer', '出镜被记住的质地', '食物本身是主角，人物最多是一双手。有人当着镜头把食物做完或吃完一次。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"包装、颜色或质地极近，先占满画面"},{"stage":"development","purpose":"拉开到完整的食物，让它站稳"},{"stage":"reveal","purpose":"给一个这种食物真实有的感官细节"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '安静，然后被质感抓住', '食物本身是主角，人物最多是一双手。', '有人当着镜头把食物做完或吃完一次。感官细节必须来自这种食物真实有的质地。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-influencer-sensory_hero', 'goal', 'brand'),
  ('TPL-C-brand-influencer-sensory_hero', 'presentation', 'influencer'),
  ('TPL-C-brand-influencer-sensory_hero', 'style', 'sensory_hero'),
  ('TPL-C-brand-influencer-sensory_hero', 'audience', 'college_student'),
  ('TPL-C-brand-influencer-sensory_hero', 'audience', 'young_adult'),
  ('TPL-C-brand-influencer-sensory_hero', 'audience', 'general'),
  ('TPL-C-brand-influencer-sensory_hero', 'product_category', 'food'),
  ('TPL-C-brand-influencer-sensory_hero', 'product_category', 'drink'),
  ('TPL-C-brand-influencer-sensory_hero', 'product_category', 'snack'),
  ('TPL-C-brand-influencer-sensory_hero', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-influencer-pain_solution', 'GEN', 'influencer', '出镜被记住的解决', '卖点必须被一个动作证明，不能只宣布解决了。有人当着镜头把食物做完或吃完一次。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"放进一个高频的吃或做的麻烦"},{"stage":"development","purpose":"指出一个看得见的特点，并开始动手"},{"stage":"reveal","purpose":"麻烦被做完，结果留在画面上"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '麻烦，动手，麻烦没了', '卖点必须被一个动作证明，不能只宣布解决了。', '有人当着镜头把食物做完或吃完一次。操作按真实做法重写。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-influencer-pain_solution', 'goal', 'brand'),
  ('TPL-C-brand-influencer-pain_solution', 'presentation', 'influencer'),
  ('TPL-C-brand-influencer-pain_solution', 'style', 'pain_solution'),
  ('TPL-C-brand-influencer-pain_solution', 'audience', 'college_student'),
  ('TPL-C-brand-influencer-pain_solution', 'audience', 'young_adult'),
  ('TPL-C-brand-influencer-pain_solution', 'audience', 'general'),
  ('TPL-C-brand-influencer-pain_solution', 'product_category', 'food'),
  ('TPL-C-brand-influencer-pain_solution', 'product_category', 'drink'),
  ('TPL-C-brand-influencer-pain_solution', 'product_category', 'snack'),
  ('TPL-C-brand-influencer-pain_solution', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-influencer-cinematic', 'GEN', 'influencer', '出镜被记住的停顿', '食物在光线和停顿里成为记忆点，不要堆信息。有人当着镜头把食物做完或吃完一次。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"一个安静的画面，光线先说话"},{"stage":"development","purpose":"动作放慢，食物进入画面中心"},{"stage":"reveal","purpose":"停一下，只留一个清楚的细节"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '安静，靠近，停住', '食物在光线和停顿里成为记忆点，不要堆信息。', '有人当着镜头把食物做完或吃完一次。不要堆卖点和口号。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-influencer-cinematic', 'goal', 'brand'),
  ('TPL-C-brand-influencer-cinematic', 'presentation', 'influencer'),
  ('TPL-C-brand-influencer-cinematic', 'style', 'cinematic'),
  ('TPL-C-brand-influencer-cinematic', 'audience', 'college_student'),
  ('TPL-C-brand-influencer-cinematic', 'audience', 'young_adult'),
  ('TPL-C-brand-influencer-cinematic', 'audience', 'general'),
  ('TPL-C-brand-influencer-cinematic', 'product_category', 'food'),
  ('TPL-C-brand-influencer-cinematic', 'product_category', 'drink'),
  ('TPL-C-brand-influencer-cinematic', 'product_category', 'snack'),
  ('TPL-C-brand-influencer-cinematic', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-influencer-ingredient_proof', 'GEN', 'influencer', '出镜被记住的事实', '只展示商家确认过的原料、做法或规格，不编功效、认证、产地和价格。有人当着镜头把食物做完或吃完一次。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"先看见原料或做法，不先下结论"},{"stage":"development","purpose":"只展示已经确认的事实"},{"stage":"reveal","purpose":"成品和这些事实对上"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '看见，对上，相信', '只展示商家确认过的原料、做法或规格，不编功效、认证、产地和价格。', '有人当着镜头把食物做完或吃完一次。没有原文的治疗、认证、产地、活动和价格都不说。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-influencer-ingredient_proof', 'goal', 'brand'),
  ('TPL-C-brand-influencer-ingredient_proof', 'presentation', 'influencer'),
  ('TPL-C-brand-influencer-ingredient_proof', 'style', 'ingredient_proof'),
  ('TPL-C-brand-influencer-ingredient_proof', 'audience', 'college_student'),
  ('TPL-C-brand-influencer-ingredient_proof', 'audience', 'young_adult'),
  ('TPL-C-brand-influencer-ingredient_proof', 'audience', 'general'),
  ('TPL-C-brand-influencer-ingredient_proof', 'product_category', 'food'),
  ('TPL-C-brand-influencer-ingredient_proof', 'product_category', 'drink'),
  ('TPL-C-brand-influencer-ingredient_proof', 'product_category', 'snack'),
  ('TPL-C-brand-influencer-ingredient_proof', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES (
  'TPL-C-brand-influencer-suspense', 'GEN', 'influencer', '出镜被记住的揭晓', '先藏住关键的一口，揭开时食物必须是答案。有人当着镜头把食物做完或吃完一次。结尾不硬推购买，停在一个记得住的感觉上。', 'approved',
  '[{"stage":"hook","purpose":"关键的一口先被挡住或离开画面"},{"stage":"development","purpose":"先给周围的反应，不提前说破"},{"stage":"reveal","purpose":"揭开食物本身，答案看得懂"},{"stage":"cta","purpose":"不报价，停在一个记得住的感觉上"}]'::jsonb, '挡住，好奇，揭开', '先藏住关键的一口，揭开时食物必须是答案。', '有人当着镜头把食物做完或吃完一次。揭晓必须是这个食品，不要中途换成别的东西。结尾不硬推购买，停在一个记得住的感觉上。'
) ON CONFLICT (template_id) DO NOTHING;
INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-C-brand-influencer-suspense', 'goal', 'brand'),
  ('TPL-C-brand-influencer-suspense', 'presentation', 'influencer'),
  ('TPL-C-brand-influencer-suspense', 'style', 'suspense'),
  ('TPL-C-brand-influencer-suspense', 'audience', 'college_student'),
  ('TPL-C-brand-influencer-suspense', 'audience', 'young_adult'),
  ('TPL-C-brand-influencer-suspense', 'audience', 'general'),
  ('TPL-C-brand-influencer-suspense', 'product_category', 'food'),
  ('TPL-C-brand-influencer-suspense', 'product_category', 'drink'),
  ('TPL-C-brand-influencer-suspense', 'product_category', 'snack'),
  ('TPL-C-brand-influencer-suspense', 'product_category', 'functional_food')
ON CONFLICT DO NOTHING;
