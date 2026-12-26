CREATE TABLE full_mocks (
 id UUID PRIMARY KEY, user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 module TEXT NOT NULL CHECK(module IN ('academic','general')), edition TEXT NOT NULL DEFAULT 'town-1',
 stage SMALLINT NOT NULL DEFAULT 0 CHECK(stage BETWEEN 0 AND 4),
 deadline TIMESTAMPTZ NOT NULL, responses JSONB NOT NULL DEFAULT '{}',
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), completed_at TIMESTAMPTZ,
 plan_id UUID REFERENCES study_plans(id) ON DELETE SET NULL,
 version INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX full_mocks_history ON full_mocks(user_id,updated_at DESC);
CREATE TABLE mock_recordings (
 mock_id UUID NOT NULL REFERENCES full_mocks(id) ON DELETE CASCADE,
 part SMALLINT NOT NULL CHECK(part BETWEEN 0 AND 2), mime TEXT NOT NULL, audio BYTEA NOT NULL,
 PRIMARY KEY(mock_id,part)
);
