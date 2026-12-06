-- 美食剧情广告知识库第一期。
-- 用户检索只能读 public_template_cards 和 template_tags / tag_vocab。
-- ad_cases 里的原文、口播、路径只供内部追溯，不进入用户响应。

CREATE TABLE tag_vocab (
  dimension text NOT NULL,
  code text NOT NULL,
  label_zh text NOT NULL,
  PRIMARY KEY (dimension, code),
  CONSTRAINT tag_vocab_dimension_chk CHECK (
    dimension IN ('goal', 'presentation', 'style', 'audience', 'product_category')
  )
);

CREATE TABLE story_templates (
  template_id text PRIMARY KEY,
  source_code text NOT NULL,
  category text NOT NULL,
  name text NOT NULL,
  summary text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  narrative_structure jsonb NOT NULL,
  emotion_arc text NOT NULL,
  product_integration text NOT NULL,
  adaptation_guidelines text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT story_templates_category_chk CHECK (
    category IN ('story', 'brand_film', 'influencer')
  ),
  CONSTRAINT story_templates_status_chk CHECK (status IN ('draft', 'approved'))
);

CREATE INDEX story_templates_status_idx ON story_templates (status);

CREATE TABLE template_tags (
  template_id text NOT NULL REFERENCES story_templates (template_id),
  dimension text NOT NULL,
  code text NOT NULL,
  PRIMARY KEY (template_id, dimension, code),
  FOREIGN KEY (dimension, code) REFERENCES tag_vocab (dimension, code)
);

CREATE INDEX template_tags_dim_code_idx ON template_tags (dimension, code);

CREATE TABLE ad_cases (
  case_id text PRIMARY KEY,
  source_code text NOT NULL,
  source_grade text NOT NULL,
  rights_status text NOT NULL DEFAULT 'unverified_not_for_display',
  source_note text NOT NULL,
  industry text NOT NULL,
  product_type text NOT NULL,
  duration_s integer,
  observed_facts jsonb NOT NULL,
  inferred_attributes jsonb NOT NULL,
  timeline jsonb NOT NULL,
  reference_script text NOT NULL,
  voiceover_excerpt text,
  visible_scene text,
  hook text NOT NULL,
  conflict text NOT NULL,
  reveal text NOT NULL,
  product_placement text NOT NULL,
  cta text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ad_cases_grade_chk CHECK (source_grade IN ('A', 'B', 'C')),
  CONSTRAINT ad_cases_rights_chk CHECK (rights_status = 'unverified_not_for_display')
);

CREATE TABLE case_template_links (
  case_id text NOT NULL REFERENCES ad_cases (case_id),
  template_id text NOT NULL REFERENCES story_templates (template_id),
  link_note text NOT NULL,
  PRIMARY KEY (case_id, template_id)
);

CREATE TABLE shot_patterns (
  shot_pattern_id text PRIMARY KEY,
  template_id text NOT NULL REFERENCES story_templates (template_id),
  sort_order integer NOT NULL,
  shot_type text NOT NULL,
  motion text NOT NULL,
  visual_purpose text NOT NULL,
  stage text NOT NULL,
  UNIQUE (template_id, sort_order)
);

CREATE TABLE generation_rules (
  rule_id text PRIMARY KEY,
  template_id text REFERENCES story_templates (template_id),
  rule_type text NOT NULL,
  code text NOT NULL,
  description text NOT NULL,
  CONSTRAINT generation_rules_type_chk CHECK (rule_type IN ('guideline', 'hard'))
);

CREATE UNIQUE INDEX generation_rules_global_code_idx
  ON generation_rules (code)
  WHERE template_id IS NULL;

CREATE UNIQUE INDEX generation_rules_template_code_idx
  ON generation_rules (template_id, code)
  WHERE template_id IS NOT NULL;

-- 对外可读列。不含 source_code、情绪弧、案例外键。
CREATE VIEW public_template_cards AS
SELECT
  template_id,
  name,
  summary,
  narrative_structure,
  status
FROM story_templates;
