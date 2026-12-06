-- 第一期种子：6 个美食相关小类。
-- reference_script / voiceover_excerpt / visible_scene 摘自
-- huangbai-AI/ai-feed-ad-skill templates/reference_script_library.md
-- 该仓库在入库时看不到 LICENSE。这些列只在 ad_cases，rights_status 固定为未核实、不可展示。
-- story_templates 的正文是另行改写的泛化模板，初始 status = draft。

INSERT INTO tag_vocab (dimension, code, label_zh) VALUES
  ('goal', 'performance', '效果'),
  ('goal', 'brand', '品牌'),
  ('presentation', 'story', '剧情'),
  ('presentation', 'brand_film', '品牌大片'),
  ('presentation', 'influencer', '达人带货'),
  ('style', 'twist', '反转'),
  ('style', 'taste_burst', '口感连击'),
  ('style', 'sensory_hero', '感官英雄'),
  ('style', 'pain_solution', '痛点解决'),
  ('style', 'cinematic', '电影感'),
  ('style', 'ingredient_proof', '成分背书'),
  ('style', 'suspense', '悬念揭秘'),
  ('audience', 'college_student', '大学生'),
  ('audience', 'young_adult', '青年'),
  ('audience', 'general', '泛受众'),
  ('product_category', 'food', '食品'),
  ('product_category', 'drink', '饮品'),
  ('product_category', 'snack', '零食'),
  ('product_category', 'functional_food', '功能食品');

INSERT INTO story_templates (
  template_id, source_code, category, name, summary, status,
  narrative_structure, emotion_arc, product_integration, adaptation_guidelines
) VALUES
(
  'TPL-XQ-01', 'XQ-01', 'story', '错位场面里的那一口',
  '先把人放进一个紧绷场面，再让食物用一个看得懂的动作把场面解开，最后只留一个卖点。',
  'draft',
  '[
    {"stage":"hook","purpose":"开场就是冲突，食物或吃的需求已经在画面里"},
    {"stage":"development","purpose":"人物做一个能解释卖点的食用动作"},
    {"stage":"reveal","purpose":"场面反过来，表情从紧绷变成松下来"},
    {"stage":"cta","purpose":"只说一个卖点，用一句短话收住"}
  ]'::jsonb,
  '紧绷，解围，松快',
  '食物是把场面解开的那一下，不能拖到结尾才出现。',
  '冲突、身份和台词都按新食品重写。只保留遇阻、动作、反转、一句卖点。不要把原案例里的品牌、人物和句子带过来。'
),
(
  'TPL-XQ-05', 'XQ-05', 'influencer', '口感连着打',
  '先说明现在为什么想吃，再让口味和口感接连出现，收在一个再吃一次或囤一点的理由上。',
  'draft',
  '[
    {"stage":"hook","purpose":"点出一个正在发生的吃的场景或小麻烦"},
    {"stage":"development","purpose":"报出食物，并给出第一个眼睛看得见的特点"},
    {"stage":"reveal","purpose":"连续几下口感或分量特写，每一下只讲一件事"},
    {"stage":"cta","purpose":"放回追剧、待客或嘴馋的场景，给一个复购理由"}
  ]'::jsonb,
  '嘴馋，满足，还想再来',
  '食物的口味要被特写证明，口播不能单独宣布好吃。',
  '可换到坚果、糕点、卤味或其他即食食品。场景和口感词按该食品重写，不要只替换名字。'
),
(
  'TPL-LV-05', 'LV-05', 'brand_film', '包装先说话',
  '几乎不讲故事。包装和感官细节先占满画面，食物始终是主角，最后正面停住。',
  'draft',
  '[
    {"stage":"hook","purpose":"包装、颜色或质地极近，先占满画面"},
    {"stage":"development","purpose":"拉开到完整的食物或包装，让它站稳"},
    {"stage":"reveal","purpose":"给一个感官细节，例如蒸汽、截面、酱汁或气泡"},
    {"stage":"cta","purpose":"正面定格，信息少，记忆点清楚"}
  ]'::jsonb,
  '安静，然后被质感抓住',
  '食品本身就是主角，人物最多是一双手或不出镜。',
  '可换到饮料、包装醒目的单品。感官细节必须来自这种食物真实有的质地，不要套用别的品类的飞溅和冰块。'
),
(
  'TPL-LV-03', 'LV-03', 'influencer', '当场做给你看',
  '在厨房或餐桌里把食物做完或用完一次。卖点要被动作证明，不能只靠嘴说。',
  'draft',
  '[
    {"stage":"hook","purpose":"放进一个高频的吃或做的场景，直接说它改变了哪一步"},
    {"stage":"development","purpose":"指出一个看得见的特点，例如容器、分量或操作"},
    {"stage":"reveal","purpose":"把食材放进去或把食物端出来，过程完整"},
    {"stage":"cta","purpose":"给结果特写，用一句结果判断收尾"}
  ]'::jsonb,
  '日常麻烦，动手，结果摆在眼前',
  '食物或厨具在使用过程中一直在画面里。',
  '可换到其他厨房食品或现做饮品。操作步骤按真实做法重写，不要保留原案例里的家电品牌和英文口播。'
),
(
  'TPL-LV-06', 'LV-06', 'brand_film', '短世界里的一口',
  '用一个很短的氛围世界把食物当成被发现的东西。人物尝过之后，画面停在食物本身。',
  'draft',
  '[
    {"stage":"hook","purpose":"先建立一种气氛，食物像被藏着的东西出现"},
    {"stage":"development","purpose":"人物发现它、拿起它"},
    {"stage":"reveal","purpose":"尝一口或靠近看，给满足的反应"},
    {"stage":"cta","purpose":"食物正面停住，形成一支很短的广告收尾"}
  ]'::jsonb,
  '好奇，尝到，记住这一口',
  '食物在世界的中心，气氛为它服务，不反过来。',
  '可换到巧克力、零食、酒水或其他需要一点世界观的食品。世界观、服装和动作按新品重写，不借用原案例的海盗或宝藏造型。'
),
(
  'TPL-XQ-09', 'XQ-09', 'influencer', '成分只说商家给过的',
  '先对上人群和需求，再展示包装上确实有的成分或规格。没有商家原文的活动、产地和功效都不说。',
  'draft',
  '[
    {"stage":"hook","purpose":"点出谁需要它，不先承诺效果"},
    {"stage":"development","purpose":"展示包装，只念商家提供过的成分、工艺或规格"},
    {"stage":"reveal","purpose":"给一个品质理由，同样只能来自已确认的事实"},
    {"stage":"cta","purpose":"若有活动信息就轻声说；没有就停在产品上"}
  ]'::jsonb,
  '对上需求，看见包装，决定要不要拿',
  '包装和文字信息是证据。口头功效不能超过包装和商家确认的范围。',
  '可换到其他功能食品。成分、产地、认证、价格和活动一律留空，等商家填写，不能从旧案例搬。'
);

INSERT INTO template_tags (template_id, dimension, code) VALUES
  ('TPL-XQ-01', 'goal', 'performance'),
  ('TPL-XQ-01', 'presentation', 'story'),
  ('TPL-XQ-01', 'style', 'twist'),
  ('TPL-XQ-01', 'audience', 'young_adult'),
  ('TPL-XQ-01', 'audience', 'college_student'),
  ('TPL-XQ-01', 'product_category', 'food'),
  ('TPL-XQ-01', 'product_category', 'snack'),
  ('TPL-XQ-05', 'goal', 'performance'),
  ('TPL-XQ-05', 'presentation', 'influencer'),
  ('TPL-XQ-05', 'style', 'taste_burst'),
  ('TPL-XQ-05', 'audience', 'young_adult'),
  ('TPL-XQ-05', 'audience', 'college_student'),
  ('TPL-XQ-05', 'product_category', 'food'),
  ('TPL-XQ-05', 'product_category', 'snack'),
  ('TPL-LV-05', 'goal', 'brand'),
  ('TPL-LV-05', 'presentation', 'brand_film'),
  ('TPL-LV-05', 'style', 'sensory_hero'),
  ('TPL-LV-05', 'audience', 'young_adult'),
  ('TPL-LV-05', 'audience', 'general'),
  ('TPL-LV-05', 'product_category', 'food'),
  ('TPL-LV-05', 'product_category', 'drink'),
  ('TPL-LV-03', 'goal', 'performance'),
  ('TPL-LV-03', 'presentation', 'influencer'),
  ('TPL-LV-03', 'style', 'pain_solution'),
  ('TPL-LV-03', 'audience', 'young_adult'),
  ('TPL-LV-03', 'audience', 'general'),
  ('TPL-LV-03', 'product_category', 'food'),
  ('TPL-LV-03', 'product_category', 'drink'),
  ('TPL-LV-06', 'goal', 'brand'),
  ('TPL-LV-06', 'presentation', 'brand_film'),
  ('TPL-LV-06', 'style', 'cinematic'),
  ('TPL-LV-06', 'audience', 'young_adult'),
  ('TPL-LV-06', 'audience', 'general'),
  ('TPL-LV-06', 'product_category', 'food'),
  ('TPL-LV-06', 'product_category', 'snack'),
  ('TPL-XQ-09', 'goal', 'performance'),
  ('TPL-XQ-09', 'presentation', 'influencer'),
  ('TPL-XQ-09', 'style', 'ingredient_proof'),
  ('TPL-XQ-09', 'audience', 'general'),
  ('TPL-XQ-09', 'audience', 'young_adult'),
  ('TPL-XQ-09', 'product_category', 'food'),
  ('TPL-XQ-09', 'product_category', 'functional_food');

INSERT INTO ad_cases (
  case_id, source_code, source_grade, rights_status, source_note,
  industry, product_type, duration_s,
  observed_facts, inferred_attributes, timeline,
  reference_script, voiceover_excerpt, visible_scene,
  hook, conflict, reveal, product_placement, cta
) VALUES
(
  'CASE-XQ-05', 'XQ-05', 'A', 'unverified_not_for_display',
  '摘自 huangbai-AI/ai-feed-ad-skill templates/reference_script_library.md 的 XQ-05。依据为飞书 Wiki 内嵌视频 video_12/13/14.mp4。仓库无 LICENSE，原文不可对外展示，也不可当商用素材。',
  '食品', '即食零食', 15,
  '{"evidence":"小云雀文档内嵌视频 video_12/13/14.mp4","grade_note":"A：本机真实视频已抽帧，且口播可用","library_file":"templates/reference_script_library.md"}'::jsonb,
  '{"goals":["performance"],"audiences":["young_adult","college_student"],"product_categories":["food","snack"],"note":"目标和受众不是画面字幕写明的事实，是入库推断"}'::jsonb,
  '[
    {"start_s":0,"end_s":2,"narrative_role":"hook","beat":"提出食品场景或痛点"},
    {"start_s":2,"end_s":5,"narrative_role":"development","beat":"商品名和第一个可见卖点"},
    {"start_s":5,"end_s":10,"narrative_role":"reveal","beat":"连续口感特写"},
    {"start_s":10,"end_s":15,"narrative_role":"cta","beat":"放回场景并给囤货理由"}
  ]'::jsonb,
  $xq05$0-2 秒：提出食品场景或痛点，让观众知道“现在为什么要吃它”。
2-5 秒：商品名出现，给第一个可见卖点。
5-10 秒：连续 3-5 个口感、分量或口味特写，每句都对应画面。
10-13 秒：把商品放回真实场景，如追剧、待客、嘴馋、办公室。
13-15 秒：给囤货、分享或复购理由。$xq05$,
  $xq05v$每次吃松子都好费劲啊 / 每颗都有个大口子 / 好吃还不费力
这层次感入口酥酥的，香甜还不腻口
半夜追剧饿了怎么办 / 川式红油麻辣鲜香 / 追剧夜宵赶紧囤起来$xq05v$,
  '库文未单列分镜画面，只说明 video_12/13/14 已下载，抽帧与口播均可用。',
  '先抛出一个吃的麻烦或场景。',
  '不吃不方便，或嘴里无聊。',
  '开口、酥、辣这些口感被连续特写看见。',
  '食物在口感段占画面，之后回到追剧或待客。',
  '以囤货、分享或再买一次收尾。'
),
(
  'CASE-LV-05', 'LV-05', 'B', 'unverified_not_for_display',
  '摘自同一 reference_script_library.md 的 LV-05。依据为本机视频 05_产品广告.mp4，来源路径在原库中写成 /Users/a1/Downloads/higgsfield-product-page-videos/8个通用模式代表视频/05_产品广告.mp4。无 LICENSE，原文不可对外展示。',
  '食品饮料', '包装饮料', 8,
  '{"evidence":"本机视频 05_产品广告.mp4","grade_note":"B：本机真实视频已抽帧，口播不可用或无口播，按画面反推","library_file":"templates/reference_script_library.md"}'::jsonb,
  '{"goals":["brand"],"audiences":["young_adult","general"],"product_categories":["food","drink"],"note":"目标和受众是入库推断"}'::jsonb,
  '[
    {"start_s":0,"end_s":2,"narrative_role":"hook","beat":"包装极近特写"},
    {"start_s":2,"end_s":4,"narrative_role":"development","beat":"完整产品英雄镜头"},
    {"start_s":4,"end_s":6,"narrative_role":"reveal","beat":"感官卖点"},
    {"start_s":6,"end_s":8,"narrative_role":"cta","beat":"正面定格"}
  ]'::jsonb,
  $lv05$0-2 秒：产品包装极近特写，先让颜色、logo 区域或主图案占满画面。
2-4 秒：切到干净背景中的完整产品英雄镜头，产品立住。
4-6 秒：展示关键感官卖点，例如水珠、开盖、雾气、质地、配料或光泽。
6-8 秒：产品落到场景中，给一次液体飞溅/光影扫过/环境强化。
8 秒左右：产品正面定格，信息少但记忆点清楚。$lv05$,
  NULL,
  '饮料罐在热带绿植、黑底影棚、冰凉水珠和液体飞溅中被反复展示，核心是包装主视觉、开罐、口味和清爽感。',
  '包装颜色和主图案先占满画面。',
  '没有人物冲突，靠质感把视线留住。',
  '水珠、开罐和飞溅让清爽被看见。',
  '饮料罐一直是画面中心。',
  '正面定格，少字。'
),
(
  'CASE-LV-03', 'LV-03', 'A', 'unverified_not_for_display',
  '摘自同一 reference_script_library.md 的 LV-03。依据为本机视频 03_使用场景证明_原12.mp4。原库路径在 /Users/a1/Downloads/higgsfield-product-page-videos/8个通用模式代表视频/。无 LICENSE，原文不可对外展示。',
  '厨房食品', '现做饮品', 15,
  '{"evidence":"本机视频 03_使用场景证明_原12.mp4","grade_note":"A：本机真实视频已抽帧，且口播可用","library_file":"templates/reference_script_library.md"}'::jsonb,
  '{"goals":["performance"],"audiences":["young_adult","general"],"product_categories":["food","drink"],"note":"目标和受众是入库推断"}'::jsonb,
  '[
    {"start_s":0,"end_s":3,"narrative_role":"hook","beat":"放进高频日常场景"},
    {"start_s":3,"end_s":6,"narrative_role":"development","beat":"指出可见卖点"},
    {"start_s":6,"end_s":11,"narrative_role":"reveal","beat":"完整使用动作"},
    {"start_s":11,"end_s":15,"narrative_role":"cta","beat":"结果特写和判断"}
  ]'::jsonb,
  $lv03$0-3 秒：真人把商品放在厨房台面，直接说它改变了一个高频日常场景。
3-6 秒：指出第一个可见卖点，例如“一个旋钮就能用”“玻璃杯不是塑料”。
6-11 秒：完整展示使用动作，把食材/耗材/待处理物放进去并启动。
11-15 秒：给结果特写，用一句结果判断收尾，例如“第一次就很顺，没有颗粒感”。$lv03$,
  $lv03v$This blender just changed my morning routine. One knob, that's literally all you need.
Glass jar, not plastic. You can actually see everything inside. Hear how quiet that is. First try. No chunks. Yeah, worth it.$lv03v$,
  '厨房场景，真人展示榨汁机，把橙子、绿叶等食材放入玻璃杯，旋钮启动，展示搅拌过程和结果。',
  '早晨这一杯被说成被改变了。',
  '做一杯东西通常麻烦。',
  '旋钮、玻璃杯和搅拌结果被做出来。',
  '机器和食材在厨房台面完成全过程。',
  '用顺不顺、有没有颗粒做结果判断。'
),
(
  'CASE-LV-06', 'LV-06', 'B', 'unverified_not_for_display',
  '摘自同一 reference_script_library.md 的 LV-06。依据为本机视频 06_电影感TV广告_原09.mp4。原库路径在 /Users/a1/Downloads/higgsfield-product-page-videos/8个通用模式代表视频/。无 LICENSE，原文不可对外展示。',
  '食品', '巧克力零食', 6,
  '{"evidence":"本机视频 06_电影感TV广告_原09.mp4","grade_note":"B：本机真实视频已抽帧，口播不可用或无口播，按画面反推","library_file":"templates/reference_script_library.md"}'::jsonb,
  '{"goals":["brand"],"audiences":["young_adult","general"],"product_categories":["food","snack"],"note":"目标和受众是入库推断"}'::jsonb,
  '[
    {"start_s":0,"end_s":2,"narrative_role":"hook","beat":"强氛围里商品像宝物"},
    {"start_s":2,"end_s":4,"narrative_role":"development","beat":"角色拿起商品"},
    {"start_s":4,"end_s":6,"narrative_role":"reveal","beat":"试吃"},
    {"start_s":6,"end_s":8,"narrative_role":"cta","beat":"产品定格"}
  ]'::jsonb,
  $lv06$0-2 秒：用强氛围场景建立世界观，商品像宝物一样被放在核心位置。
2-4 秒：角色进入画面，拿起商品，镜头突出“发现宝物”的戏剧感。
4-6 秒：角色试吃/使用商品，给口感、质感或满足表情。
6 秒左右：产品名或产品正面定格，完成一支短而完整的电视广告感收尾。$lv06$,
  NULL,
  '海盗/维京风角色打开金币宝箱，巧克力像宝物一样出现，角色咬下产品，最后出现品牌式定格。',
  '宝物被放在一个强气氛场景的中心。',
  '观众还不知道箱子里是食物。',
  '咬下去之后，满足写在脸上。',
  '巧克力从宝箱里被拿起来再入口。',
  '产品正面或名字定格。'
),
(
  'CASE-XQ-01', 'XQ-01', 'A', 'unverified_not_for_display',
  '摘自同一 reference_script_library.md 的 XQ-01。依据为飞书 Wiki 内嵌视频 video_01/02/04/05.mp4，原库写明完整分析见 references/xiaoyunque_embedded_video_analysis.md。无 LICENSE，原文不可对外展示。',
  '食品与到家服务', '能当场解围的食品', 15,
  '{"evidence":"小云雀文档内嵌视频 video_01/02/04/05.mp4","grade_note":"A：已下载本机视频，抽取关键帧并转写口播","library_file":"templates/reference_script_library.md"}'::jsonb,
  '{"goals":["performance"],"audiences":["young_adult","college_student"],"product_categories":["food","snack"],"note":"目标和受众是入库推断。原片同时覆盖耳机和送酒，美食库只吸收其中食物解围的结构"}'::jsonb,
  '[
    {"start_s":0,"end_s":3,"narrative_role":"hook","beat":"强冲突开场"},
    {"start_s":3,"end_s":6,"narrative_role":"development","beat":"清楚的商品动作"},
    {"start_s":6,"end_s":10,"narrative_role":"reveal","beat":"冲突被化解"},
    {"start_s":10,"end_s":15,"narrative_role":"cta","beat":"卖点和短句收尾"}
  ]'::jsonb,
  $xq01$0-3 秒：用强冲突开场，人物当场遇到难题，商品或需求已经出现在画面里。
3-6 秒：人物做一个清楚的商品动作，动作必须能解释卖点。
6-10 秒：冲突被化解或场面反转，人物表情变轻松、得意或掌控局面。
10-13 秒：说出商品名和核心卖点。
13-15 秒：用一句有网感的短句收尾，例如“废话一句都不听”“马上到”“下次多备一袋”。$xq01$,
  $xq01v$你凭什么分手 / 小云雀降噪耳机 / 他的废话一句都不听
宴席缺酒，别慌 / 歪马送酒，马上到
配料干净，咽过了无毒 / 下次多备一袋$xq01v$,
  '分手逼问餐厅、江湖大风、宫廷宴席缺酒、审讯私藏零食等高冲突场景中，现代商品或服务突然成为破局点。',
  '人物当场遇到难题，食物或需求已经在画面里。',
  '场面关系很紧，缺的那一样东西不出现就过不去。',
  '食物动作把冲突解开，表情松下来。',
  '零食、酒或一袋食品在冲突中段就成为解法。',
  '商品名、一个卖点，再加一句短收尾。'
),
(
  'CASE-XQ-09', 'XQ-09', 'A', 'unverified_not_for_display',
  '摘自同一 reference_script_library.md 的 XQ-09。依据为飞书 Wiki 内嵌视频 video_18.mp4。库文给出合规提醒，但没有摘录具体口播句子。无 LICENSE，原文不可对外展示。',
  '功能食品', '成分型食品', 15,
  '{"evidence":"小云雀文档内嵌视频 video_18.mp4","grade_note":"A：已下载本机视频，抽帧与口播均可用","compliance_in_source":"不能编造治疗、改善疾病、医学认证、医生背书；价格、活动、产地、认证必须来自用户输入","library_file":"templates/reference_script_library.md","voiceover":"库文未摘录具体口播，不补写"}'::jsonb,
  '{"goals":["performance"],"audiences":["general","young_adult"],"product_categories":["food","functional_food"],"note":"目标和受众是入库推断"}'::jsonb,
  '[
    {"start_s":0,"end_s":2,"narrative_role":"hook","beat":"点名人群或需求"},
    {"start_s":2,"end_s":7,"narrative_role":"development","beat":"包装和已提供的成分规格"},
    {"start_s":7,"end_s":10,"narrative_role":"reveal","beat":"品质理由"},
    {"start_s":10,"end_s":15,"narrative_role":"cta","beat":"活动信息与轻 CTA"}
  ]'::jsonb,
  $xq09$0-2 秒：点名目标人群或需求。
2-7 秒：展示包装和成分、工艺或规格，按用户提供信息说。
7-10 秒：给品质理由，例如产地、升级、配方或规格。
10-13 秒：给活动信息，必须来自用户输入。
13-15 秒：轻 CTA，避免医疗化承诺。$xq09$,
  NULL,
  '库文未单列画面，只说明 video_18 已下载，抽帧与口播均可用。不补写看不见的画面。',
  '先叫到某类人和他们的需求。',
  '需求在，但不能靠编造功效来填。',
  '包装上的成分、工艺或规格被展示出来。',
  '产品包装是信息来源，不靠后期口播加料。',
  '只在有用户原文时说活动和价格，否则轻收。'
);

INSERT INTO case_template_links (case_id, template_id, link_note) VALUES
  ('CASE-XQ-05', 'TPL-XQ-05', '初挂。一对一。许可未核实。以后可以改挂到别的模板。'),
  ('CASE-LV-05', 'TPL-LV-05', '初挂。一对一。许可未核实。以后可以改挂到别的模板。'),
  ('CASE-LV-03', 'TPL-LV-03', '初挂。一对一。许可未核实。以后可以改挂到别的模板。'),
  ('CASE-LV-06', 'TPL-LV-06', '初挂。一对一。许可未核实。以后可以改挂到别的模板。'),
  ('CASE-XQ-01', 'TPL-XQ-01', '初挂。一对一。许可未核实。原片含非食品商品，模板只保留食物解围结构。'),
  ('CASE-XQ-09', 'TPL-XQ-09', '初挂。一对一。许可未核实。以后可以改挂到别的模板。');

INSERT INTO shot_patterns (shot_pattern_id, template_id, sort_order, shot_type, motion, visual_purpose, stage) VALUES
  ('SP-XQ-01-1', 'TPL-XQ-01', 1, 'wide_conflict', 'static', '让冲突和食物需求同时被看见', 'hook'),
  ('SP-XQ-01-2', 'TPL-XQ-01', 2, 'action_mid', 'push_in', '看清那一个解围动作', 'development'),
  ('SP-XQ-01-3', 'TPL-XQ-01', 3, 'reaction_closeup', 'handheld', '看见表情松下来', 'reveal'),
  ('SP-XQ-01-4', 'TPL-XQ-01', 4, 'product_hold', 'static', '卖点和食物同框', 'cta'),
  ('SP-XQ-05-1', 'TPL-XQ-05', 1, 'face_or_table', 'handheld', '点出想吃的场景', 'hook'),
  ('SP-XQ-05-2', 'TPL-XQ-05', 2, 'pack_closeup', 'static', '看清食物和第一个特点', 'development'),
  ('SP-XQ-05-3', 'TPL-XQ-05', 3, 'texture_macro', 'snap_cut', '连续口感，每切只讲一件事', 'reveal'),
  ('SP-XQ-05-4', 'TPL-XQ-05', 4, 'scene_return', 'static', '放回真实吃的场景', 'cta'),
  ('SP-LV-05-1', 'TPL-LV-05', 1, 'pack_macro', 'slow_push', '颜色和包装先占满', 'hook'),
  ('SP-LV-05-2', 'TPL-LV-05', 2, 'hero_full', 'orbit', '完整产品站稳', 'development'),
  ('SP-LV-05-3', 'TPL-LV-05', 3, 'sensory_macro', 'static', '一种真实质地', 'reveal'),
  ('SP-LV-05-4', 'TPL-LV-05', 4, 'front_hold', 'static', '正面停住', 'cta'),
  ('SP-LV-03-1', 'TPL-LV-03', 1, 'kitchen_wide', 'handheld', '高频做食物的台面', 'hook'),
  ('SP-LV-03-2', 'TPL-LV-03', 2, 'feature_closeup', 'push_in', '一个看得见的操作特点', 'development'),
  ('SP-LV-03-3', 'TPL-LV-03', 3, 'process', 'follow', '从放入到完成', 'reveal'),
  ('SP-LV-03-4', 'TPL-LV-03', 4, 'result_macro', 'static', '结果判断', 'cta'),
  ('SP-LV-06-1', 'TPL-LV-06', 1, 'atmosphere_wide', 'slow_push', '气氛先于品牌字', 'hook'),
  ('SP-LV-06-2', 'TPL-LV-06', 2, 'discover', 'track', '人物发现并拿起食物', 'development'),
  ('SP-LV-06-3', 'TPL-LV-06', 3, 'taste_closeup', 'static', '尝的反应', 'reveal'),
  ('SP-LV-06-4', 'TPL-LV-06', 4, 'front_hold', 'static', '食物本身收尾', 'cta'),
  ('SP-XQ-09-1', 'TPL-XQ-09', 1, 'person_or_need', 'static', '人群和需求，不先给功效字幕', 'hook'),
  ('SP-XQ-09-2', 'TPL-XQ-09', 2, 'pack_label', 'push_in', '只拍包装上已有的字', 'development'),
  ('SP-XQ-09-3', 'TPL-XQ-09', 3, 'spec_hold', 'static', '规格或工艺，不新增认证标志', 'reveal'),
  ('SP-XQ-09-4', 'TPL-XQ-09', 4, 'product_end', 'static', '没有活动原文就停在产品上', 'cta');

INSERT INTO generation_rules (rule_id, template_id, rule_type, code, description) VALUES
  (
    'RULE-DURATION-15', NULL, 'guideline', 'duration_15s',
    '创作节奏按大约 15 秒来写。这是结构约束，不是任何视频模型已经核实的时长上限。'
  ),
  (
    'RULE-RATIO-9-16', NULL, 'guideline', 'ratio_9_16',
    '竖屏 9:16 只作为信息流构图建议，不代表已经接入某个生成接口。'
  ),
  (
    'RULE-XQ09-NO-FABRICATION', 'TPL-XQ-09', 'hard', 'no_fabricated_claims',
    '不得编造疗效、改善疾病、医学认证、医生背书、产地和价格。这些只能来自商家已经确认的事实。'
  );
