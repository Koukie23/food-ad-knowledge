-- 商家创作项目。模板仍只引用已审核的 story_templates，不暴露案例原文。

CREATE TABLE projects (
  project_id uuid PRIMARY KEY,
  stage text NOT NULL DEFAULT 'product',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT projects_stage_chk CHECK (
    stage IN ('product', 'brief', 'template', 'creative', 'script', 'check', 'video')
  )
);

CREATE TABLE product_profiles (
  project_id uuid PRIMARY KEY REFERENCES projects (project_id),
  name text NOT NULL,
  price_cny numeric(10, 2) NOT NULL,
  selling_points jsonb NOT NULL,
  brand_name text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT product_profiles_price_chk CHECK (price_cny >= 0)
);

CREATE TABLE product_images (
  image_id uuid PRIMARY KEY,
  project_id uuid NOT NULL REFERENCES projects (project_id),
  role text NOT NULL,
  stored_name text NOT NULL,
  original_name text NOT NULL,
  mime_type text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT product_images_role_chk CHECK (role IN ('front', 'side', 'top')),
  UNIQUE (project_id, role)
);

CREATE TABLE creative_briefs (
  project_id uuid PRIMARY KEY REFERENCES projects (project_id),
  advertising_goal text NOT NULL,
  presentation text NOT NULL,
  narrative_style text NOT NULL,
  audience text NOT NULL,
  required_elements jsonb NOT NULL,
  other_requirements text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE project_template_choices (
  project_id uuid PRIMARY KEY REFERENCES projects (project_id),
  template_id text NOT NULL REFERENCES story_templates (template_id),
  chosen_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE creative_drafts (
  project_id uuid PRIMARY KEY REFERENCES projects (project_id),
  body text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'empty',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT creative_drafts_status_chk CHECK (status IN ('empty', 'draft', 'confirmed'))
);

CREATE TABLE script_drafts (
  project_id uuid PRIMARY KEY REFERENCES projects (project_id),
  body text NOT NULL DEFAULT '',
  timeline jsonb,
  status text NOT NULL DEFAULT 'empty',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT script_drafts_status_chk CHECK (status IN ('empty', 'draft', 'confirmed'))
);

CREATE TABLE harness_runs (
  run_id uuid PRIMARY KEY,
  project_id uuid NOT NULL REFERENCES projects (project_id),
  ok boolean NOT NULL,
  issues jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE video_jobs (
  job_id uuid PRIMARY KEY,
  project_id uuid NOT NULL REFERENCES projects (project_id),
  provider text NOT NULL DEFAULT 'minimax',
  status text NOT NULL,
  detail jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT video_jobs_provider_chk CHECK (provider = 'minimax'),
  CONSTRAINT video_jobs_status_chk CHECK (status = 'not_configured')
);

CREATE INDEX projects_updated_idx ON projects (updated_at DESC);
CREATE INDEX harness_runs_project_idx ON harness_runs (project_id, created_at DESC);
CREATE INDEX video_jobs_project_idx ON video_jobs (project_id, created_at DESC);
