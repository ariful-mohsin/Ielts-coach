ALTER TABLE full_mocks ADD COLUMN kind TEXT NOT NULL DEFAULT 'full' CHECK(kind IN ('full','diagnostic','part','custom'));
ALTER TABLE full_mocks ADD COLUMN options JSONB NOT NULL DEFAULT '{}';
