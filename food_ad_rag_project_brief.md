# 美食剧情广告生成平台 — 项目简版开发说明（供 Codex / Cursor）

> 状态：讨论阶段的开发 Brief，不是已批准的完整 PRD。**严格区分「已确认」与「待确认」，不得擅自增加产品范围或选型。**
> 当前优先级：**先研究/搭建中文广告剧情知识库，验证知识提取与标签检索**；视频生成平台暂不要求一次完成。

## 1. 项目目标

面向非专业美食商家：上传食物商品图片 → 结构化选择题 Q&A → 系统从广告剧情知识库推荐**剧情模板** → 用户先选模板 → AI 结合商品生成具体创意/脚本 → 分阶段审核修改 → 调用 **MiniMax** 一次性生成广告视频。

**核心差异化**不是普通「输入 Prompt 生成视频」，而是从真实优秀广告中抽取**可复用的叙事规律**，由检索增强的创意 Agent 进行商品适配。

## 2. 已确认的产品决策

| 维度 | 结论 |
|---|---|
| 目标用户 | 美食商家，尤其非专业广告创作者 |
| 差异化 | 剧情向广告为核心 |
| 创作入口 | 选择题驱动的结构化问答 |
| 商品输入 | 有「商品三视图上传」构想；是否强制三张待定 |
| 知识来源 | 收集优秀广告视频，AI 分析、抽象剧情模板 |
| 知识内容 | 剧情模板 + 关联案例 + 镜头语言 + 生成约束 |
| 用户看到什么 | 只展示易懂的剧情模板/创意，**不展示 RAG 来源或原始案例** |
| 创意确认 | 用户**先选剧情模板，再生成具体创意**；各阶段可修改 |
| RAG V1 | **简单标签检索**，暂不引入 Embedding/向量数据库 |
| 视频生成 | 希望接入 MiniMax；偏好**整条视频一次性生成**，非逐镜头生成后拼接 |

**注意**：广告目标（品牌/效果）与表现形式（剧情/美食展示）是不同维度，不能混为一谈。剧情向优先，但是否开放非剧情模式仍待产品确认。

## 3. 用户流程（草案，待细化）

1. 商品上传：商品图片、名称、价格、已确认的卖点、品牌/Logo。
2. 结构化问卷：广告目标、表现形式、剧情风格、目标受众、必需内容、选填补充要求。
3. 形成 `ProductProfile` 与 `CreativeBrief`。
4. **标签检索**知识库，得到适用剧情模板供选择（不显示后台参考来源）。
5. 用户选择一个**剧情模板**。
6. Creative Agent 用模板 + 商品资料 + 问卷结果，生成具体创意；用户确认或修改。
7. 生成完整脚本/时间轴；用户确认或修改。
8. Harness 校验结构化字段、商品事实、要求覆盖、时长和视频生成约束。
9. 接入 MiniMax 进行整条视频生成、预览、导出；修改后的实际重生成策略待定。

### 测试用例（仅示例，不是默认产品配置）

```json
{
  "product": {
    "name": "招牌芝士牛肉汉堡",
    "price_cny": 29.9,
    "selling_points": ["现煎牛肉饼", "双层芝士", "现点现做"]
  },
  "brief": {
    "advertising_goal": "performance",
    "presentation": "story",
    "narrative_style": "suspense",
    "audience": "college_student",
    "required_elements": ["product_closeup", "cta", "brand_logo"],
    "other_requirements": ""
  }
}
```

## 4. 重点：离线广告剧情知识库构建

### 4.1 预期流水线

`合法可用的广告视频/素材 → 视频理解 → 结构化案例分析 → 剧情模式抽象 → 标签规范化 → 去重/质量审核 → 入库`

- **输入**：原始广告及来源信息；优先保留案例可追溯性与使用许可信息。
- **视频理解**：分析 Hook、场景、角色、冲突/悬念、揭晓、商品出现、CTA、镜头和时间轴。
- **剧情抽象**：把案例的具体品牌、商品、人名和特定场景替换为通用叙事结构；不可只做商品名替换。
- **质量检查**：故事结构完整、标签合法、与已有模板不重复、可迁移到不同食品、符合短视频生成可行性。
- **成果**：多个案例可以归属于同一个通用剧情模板；不能每个视频无条件新建一个模板。

### 4.2 先研究的中文开源参考（**必须核实仓库、许可证、实际文件和可复用范围**）

| 资源 | 链接 | 研究目的 |
|---|---|---|
| ai-feed-ad-skill | https://github.com/huangbai-AI/ai-feed-ad-skill | 参考广告分类、已有参考脚本组织形式 |
| reference_script_library.md | https://github.com/huangbai-AI/ai-feed-ad-skill/blob/main/templates/reference_script_library.md | 优先检查是否存在可抽象的剧情案例 |
| replicate-video-ad | https://github.com/Jingyi-Wu-Richael/replicate-video-ad | 参考抽帧、镜头拆解、剧情结构提取流程 |
| ad-framework.md | https://github.com/Jingyi-Wu-Richael/replicate-video-ad/blob/main/references/ad-framework.md | 参考 Hook、转折、商品植入、CTA 的分析框架 |
| ai-ad-creative-workbench | https://github.com/maipeici/ai-ad-creative-workbench | 参考视频分析和创意工作台实现 |
| AdCraft | https://github.com/GML-MMGroup/AdCraft | 参考广告创意→脚本→分镜→视频的工程流程 |
| AdsTrace | https://huggingface.co/datasets/Xiuze/AdsTrace | 中文广告数据探索；注意非商业使用限制，不直接当可商用素材 |
| AdvertiseGen | https://huggingface.co/datasets/shibing624/AdvertiseGen | 商品属性→文案数据，**非剧情模板数据集** |

以上是前期讨论筛出的**研究候选**，不是已确认可商用/可直接合并的依赖。不要未经许可爬取、复制或重新发布广告视频、脚本和品牌素材。公共可访问 ≠ 具备商用授权。

### 4.3 案例和模板需要拆开

**AdCase**（案例，记录可追溯分析）：
- `case_id`、`source_url`、`source_license/rights_status`、`source_type`、`duration_s`
- `industry`、`product_type`、`observed_facts`（可观察事实）、`inferred_attributes`（模型推断）
- `timeline`：每段的时间范围、画面、对白/字幕、镜头手法、叙事作用
- `hook`、`conflict`、`reveal`、`product_placement`、`cta`
- 关联的 `template_id`（允许后期重新归类）

**StoryTemplate**（在线检索和创意生成的核心资产）：
- `template_id`、`name`、`summary`、`status`（如 draft/approved）
- `tags`：`goals`、`styles`、`audiences`、`product_categories`
- `narrative_structure`：Hook → Development/Conflict → Reveal/Climax → Product/CTA
- `emotion_arc`、`product_integration`、`adaptation_guidelines`
- `shot_patterns`、`generation_constraints`、`source_case_ids`
- 可补充 `estimated_complexity`（人物数、场景数、动作与文字难度）

**ShotPattern**：镜头类型、运动、视觉用途、适用剧情阶段。

**GenerationRule**：视频生成的建议/硬约束，如商品外观一致性、人物/场景复杂度、Logo 与价格准确性、内容和时长检查。区分建议性指南与必须由程序校验的规则。

> 这些是逻辑实体；**尚未确定数据库、具体表数、字段命名和物理拆表方案**。实现时应先提供 Schema 草案并征求确认。

### 4.4 剧情标签分类（初始候选，不是最终标准）

- 悬念揭秘：神秘物品、异常现象、线索追踪、隐藏真相、误导反转
- 其他候选：搞笑反转、痛点解决、前后对比、情绪治愈、社交共鸣、欲望诱惑、误会解除

标签值应从**受控词表/枚举**选择；AI 可以建议新增标签，但不能自行将自由文本作为正式标签写入，避免同义词污染。

### 4.5 从案例提取模板的输出示例

```json
{
  "template_id": "SUSPENSE_001",
  "name": "神秘物品揭秘",
  "tags": {
    "goals": ["performance", "brand"],
    "styles": ["suspense"],
    "audiences": ["college_student", "young_adult"],
    "product_categories": ["food", "drink"]
  },
  "narrative_structure": [
    {"stage": "hook", "purpose": "出现未知物品，制造好奇"},
    {"stage": "development", "purpose": "强化悬念和期待"},
    {"stage": "reveal", "purpose": "揭晓商品"},
    {"stage": "cta", "purpose": "展示卖点与购买引导"}
  ],
  "product_integration": "商品是悬念的答案",
  "shot_patterns": ["reaction_closeup", "slow_push", "product_macro"],
  "generation_constraints": ["avoid_excessive_scene_changes", "preserve_product_appearance"],
  "source_case_ids": [],
  "status": "draft"
}
```

## 5. 在线 Tag-based RAG（V1 已确认方向）

**检索输入**：结构化问卷 `CreativeBrief`（目标、剧情风格、受众、商品类别）。

**建议检索顺序（规则细节待讨论）**：

1. 仅查询通过审核的 `StoryTemplate`。
2. 对广告目标、剧情风格等明确条件进行标签过滤。
3. 对受众和商品类别做软匹配，避免过度过滤。
4. 用简单规则分数排序，必要时考虑多样性；**权重尚未确认**。
5. 返回用户可读的剧情模板卡片：名字、简述、故事结构、适用性；**不展示原始广告来源/后台召回分数**。
6. 用户选模板后，LLM 才结合 ProductProfile/CreativeBrief 生成具体故事。

**现阶段不需要**：向量数据库、Embedding、BM25、Rerank、多 Agent 编排。未来可用消融实验比较直接 LLM、标签 RAG、向量 RAG，但不提前实施。

## 6. Agent 与 Harness 的边界（仅原则，框架未定）

- **Creative Agent**：根据商品、问卷和选定剧情模板生成定制创意/脚本；根据用户修改意见决定局部修改还是需要换模板/重新检索。
- **RAG 检索层**：读取经过审核的模板及必要的镜头、约束知识；不自主编造来源。
- **Harness**：结构化输出校验、品牌/价格/食材真实性检查、必需内容覆盖、状态与版本管理、失败重试、模型输入限制检查。
- **Human-in-the-loop**：模板选择、创意确认、脚本确认及视频生成后的反馈；不得绕过用户确认直接消耗视频生成额度。

不可仅凭商品图片推断具体原材料、产地或营销承诺。模型生成的剧情也不应违反用户确认的商品事实。

## 7. MiniMax 接入的已知目标与风险

- 用户偏好：**一次性生成整条视频**，不要自动改成逐镜头生成拼接。
- 生成前仍可写完整脚本/时间轴，用于审核和 Prompt 构造。
- 必须在开发前核对**当前官方 API 文档**：模型支持的最长时长、参考图片数、首尾帧/多图支持、比例、异步任务、结果获取、价格与内容限制；不可根据未经验证的讨论断言功能可用。
- 若目标时长超过模型单次生成上限，应明确报告限制，征询是否缩短视频或修改生成策略；不要擅自实现拼接。
- Logo、价格等精确文字可能需要后期叠加或校验，该处理方案尚未确定。

## 8. 建议交给 Codex/Cursor 的**第一阶段任务**（先调研+小规模验证）

**不要直接开发完整平台。** 本阶段聚焦知识库可行性。

1. **审查两个优先仓库**：`ai-feed-ad-skill`、`replicate-video-ad`；列出目录结构、关键 Markdown/脚本、真实样例、许可证、是否能直接复用、有哪些缺口。不能访问就如实报告。
2. **给出数据模型草案**：`AdCase`、`StoryTemplate`、`ShotPattern`、`GenerationRule` 的 JSON Schema 或 Pydantic 模型草稿；标明已讨论字段和需要确认字段。
3. **设计离线提取 Prompt**：广告视频/关键帧分析 → 结构化案例 → 可泛化剧情模板；将「观测事实」「模型推断」「抽象规则」分别保存。
4. **准备最小验证样例**：优先合法可用的少量案例；如果暂时没有视频，使用明确标注的合成案例作为测试输入，绝不伪称已分析真实素材。
5. **实现最小标签检索原型（在选定存储方式后）**：给定测试问卷，检索模板并返回面向用户的模板简介；记录后台 `template_id` 和匹配依据。
6. **输出验证报告**：样例数量、模板去重情况、检索结果、误匹配、生成可行性与后续建议。

### 本阶段验收标准（建议，待用户确认）

- 能读入规范化的剧情模板数据，并通过标签检索返回候选模板。
- 能展示一条“案例 → 剧情抽象 → 标签 → 检索结果”的可追溯链路。
- 不混淆案例与模板，不将模拟数据说成真实广告数据。
- 未授权/未核实许可证的素材不进入产品可商用资源库。
- 输出文档明确列出尚待产品方确认的决策。

## 9. 仍需用户决定的关键问题（不得默认）

- 广告采集范围：仅美食 vs 美食为主跨行业补充。
- 广告采集方式：人工上传、合法链接导入、自动化采集。
- 视频理解方案：原视频多模态模型 vs 关键帧+LLM vs 多模态 Pipeline（ASR/OCR）。
- 离线知识构建：固定 Workflow / 单 Agent / 多 Agent。
- 存储：JSON 文件 / SQLite / PostgreSQL。
- 入库审核：AI 自动、AI校验、AI+人工审核。
- 标签检索：仅过滤 / 加权排序 / LLM 排序；以及标签词表和权重。
- 首期样本规模、商业使用权限审查流程、AI 生成内容评估方法。
- 商品图上传要求、视频时长、MiniMax 具体接口及重生成机制。

## 10. 给编码助手的执行指令

> 请以本文作为**项目讨论结论与第一阶段任务依据**。先检查上面的开源仓库及许可证，交付结构化调研和知识库设计草案；不要擅自创建完整前后端、接入未确认的第三方服务、选择数据库、引入向量检索或改变“一次性视频生成”的决策。若实现小型验证脚本，请隔离示例数据、提供清晰 README 和运行步骤，并在报告中区分“已验证”“推测”“待确认”。
