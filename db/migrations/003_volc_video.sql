ALTER TABLE video_jobs DROP CONSTRAINT video_jobs_provider_chk;
ALTER TABLE video_jobs DROP CONSTRAINT video_jobs_status_chk;

ALTER TABLE video_jobs ALTER COLUMN provider SET DEFAULT 'volcengine';
ALTER TABLE video_jobs ADD COLUMN provider_task_id text;
ALTER TABLE video_jobs ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE video_jobs ADD CONSTRAINT video_jobs_provider_chk
  CHECK (provider IN ('minimax', 'volcengine'));
ALTER TABLE video_jobs ADD CONSTRAINT video_jobs_status_chk
  CHECK (status IN ('not_configured', 'queued', 'running', 'succeeded', 'failed', 'expired'));
