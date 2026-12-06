# 美食剧情广告知识库（第一期）

Express + PostgreSQL 标签检索。只返回已审核的泛化剧情模板卡片。案例原文留在 `ad_cases`，用户接口不读这些列。

商家端已经有商品、问卷、选模板、口播、校验和视频入口。模板页的「重新生成」在配了 `DEEPSEEK_API_KEY` 后，按命中的剧情结构和已确认的商品事实重写一版；没配密钥时仍用本地句式。成分背书不会采用疗效、医学认证或医生背书。视频用 MiniMax 当前最便宜的 `MiniMax-H3-Lite`、480P，一次生成整条，不拆镜头拼接。没配 `MINIMAX_API_KEY` 时提交返回未配置。广告目标、表现形式、剧情风格的每一种组合都有一条已审核模板。

受众和商品类别只影响排序，不会把结果滤空。词表之外的标签返回 400。

## 准备

需要本机 PostgreSQL 和 Node.js 18 以上。

```bash
cd /path/to/bd
npm install
createdb -E UTF8 food_ad_knowledge
psql -d food_ad_knowledge -f db/migrations/001_init.sql
psql -d food_ad_knowledge -f db/migrations/002_projects.sql
psql -d food_ad_knowledge -f db/migrations/003_volc_video.sql
psql -d food_ad_knowledge -f db/migrations/004_minimax_provider_default.sql
psql -d food_ad_knowledge -f db/seed/001_food_knowledge.sql
psql -d food_ad_knowledge -f db/seed/002_choice_coverage.sql
```

环境变量见 [.env.example](.env.example)。下面用 shell 导出，不写入仓库：

```bash
export DATABASE_URL=postgres://localhost:5432/food_ad_knowledge
export INTERNAL_TOKEN=replace-me
export PORT=3000
export MINIMAX_API_KEY=你的密钥
npm start
```

种子里的口播、可见画面和参考脚本摘自 [ai-feed-ad-skill](https://github.com/huangbai-AI/ai-feed-ad-skill) 的 `templates/reference_script_library.md`。该仓库入库时没有 LICENSE。`rights_status` 固定为 `unverified_not_for_display`。这些文字不是可商用素材。

打开 `http://localhost:3000` 进入工作台。图片存在本机 `uploads/`，不进 Git。三视图可以少传。

工作台接口在 `/api/projects`。`POST /api/projects/:id/creative/generate` 和 `/script/generate` 仍返回 501。视频必须先通过校验。`POST /api/projects/:id/video` 向 MiniMax 提交一次整条任务，默认 `MiniMax-H3-Lite`、480P、9:16、15 秒；`GET /api/projects/:id/video` 查询进度，成功后把 MP4 存进 `uploads/`。商品图作为参考图。没配密钥时视频提交返回 501。价格以 [MiniMax 价目](https://platform.minimax.io/docs/pricing/overview) 为准，H3-Lite 的 480P 是当前最便宜档，大约每秒 0.025 美元。

## 用户接口

- `GET /health`
- `GET /api/tags`
- `GET /api/templates?goal=&presentation=&style=&audience=&product_category=`
- `GET /api/templates/:templateId`

卡片只有 `template_id`、`name`、`summary`、`narrative_structure`、`applicability`。没有分数、口播、路径、`source_code`。`template_id`（例如 `TPL-XQ-01`）是模板自己的编号。

广告目标、表现形式、剧情风格是硬过滤。受众和商品类别各加 2 分，只影响排序，不淘汰。都不传时返回全部已审核模板。

未审核的模板即使知道编号，`GET /api/templates/TPL-XQ-01` 也是 404。

## 内部接口

请求头 `X-Internal-Token` 必须等于 `INTERNAL_TOKEN`。

批准一条模板：

```bash
curl -s -X POST http://localhost:3000/api/internal/templates/TPL-XQ-01/status \
  -H "Content-Type: application/json" \
  -H "X-Internal-Token: $INTERNAL_TOKEN" \
  -d '{"status":"approved"}'
```

改回草稿把 `approved` 换成 `draft`。

追溯（含分数和是否入选，不是商家接口）：

```bash
curl -s "http://localhost:3000/api/internal/trace?presentation=story&style=twist" \
  -H "X-Internal-Token: $INTERNAL_TOKEN"
```

## 验收

覆盖种子导入后，广告目标、表现形式、剧情风格的每一种组合都至少有一条已审核模板：

```bash
curl -s "http://localhost:3000/api/templates?presentation=story&style=twist"
curl -s "http://localhost:3000/api/templates?presentation=story&style=suspense"
```

两条都不应为空。响应里不应出现 `voiceover`、`source_code`、`score`、本机路径。

追溯应能看到 `CASE-XQ-01` → `TPL-XQ-01` → 命中的 `presentation`/`style` → `selected: true`。

成分背书的硬规则只在库里，不在卡片里：

```bash
psql -d food_ad_knowledge -c \
  "SELECT rule_id, rule_type, code FROM generation_rules WHERE template_id = 'TPL-XQ-09';"
```

应看到 `RULE-XQ09-NO-FABRICATION` / `hard` / `no_fabricated_claims`。

未知标签：

```bash
curl -s -o /dev/null -w "%{http_code}\n" \
  "http://localhost:3000/api/templates?style=not_a_tag"
```

应是 `400`。
