CREATE TABLE IF NOT EXISTS dictation_results (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('practice','test')),
  level TEXT NOT NULL CHECK (level IN ('easy','medium','hard','mixed')),
  score SMALLINT NOT NULL CHECK (score >= 0),
  total SMALLINT NOT NULL CHECK (total > 0 AND score <= total),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS dictation_results_user ON dictation_results(user_id, created_at DESC);

-- One row for each grammar lesson a learner has finished or tried. best_score counts correct practice answers.
CREATE TABLE IF NOT EXISTS grammar_progress (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_slug TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  best_score SMALLINT CHECK (best_score BETWEEN 0 AND 20),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, lesson_slug)
);
