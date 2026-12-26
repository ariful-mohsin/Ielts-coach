CREATE TABLE writing_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK(source IN ('pasted','mock','practice')),
  source_id TEXT,
  task TEXT NOT NULL CHECK(task IN ('academic_1','general_1','task_2')),
  question TEXT NOT NULL,
  figures TEXT NOT NULL DEFAULT '',
  response TEXT NOT NULL,
  target NUMERIC(2,1) NOT NULL,
  counts BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','completed','failed')),
  problem TEXT,
  result JSONB,
  overall_band NUMERIC(2,1),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id,source,source_id)
);
CREATE INDEX writing_checks_user ON writing_checks(user_id,created_at DESC);
-- One row for every paid request, so deleting a check does not reset the daily limit.
CREATE TABLE ai_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ai_usage_user ON ai_usage(user_id,kind,created_at);
ALTER TABLE assistant_exchanges ADD COLUMN details JSONB NOT NULL DEFAULT '{}';
ALTER TABLE profiles ADD COLUMN plan_basis JSONB;
ALTER TABLE profiles ADD COLUMN plan_change JSONB;
ALTER TABLE speaking_evaluations ALTER COLUMN pronunciation_score DROP NOT NULL; -- cannot be judged from a transcript
