CREATE TABLE mock_feedback (
 mock_id UUID NOT NULL REFERENCES full_mocks(id) ON DELETE CASCADE,
 skill TEXT NOT NULL CHECK(skill IN ('writing','speaking')), part SMALLINT NOT NULL,
 result JSONB NOT NULL, PRIMARY KEY(mock_id,skill,part)
);
ALTER TABLE profiles ADD COLUMN study_weekdays SMALLINT[] NOT NULL DEFAULT ARRAY[0,1,2,3,4,5,6]::smallint[];
ALTER TABLE profiles ADD COLUMN study_hour SMALLINT NOT NULL DEFAULT 19 CHECK(study_hour BETWEEN 0 AND 23);
CREATE TABLE learner_invites(user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 code UUID NOT NULL UNIQUE DEFAULT gen_random_uuid());
CREATE TABLE invite_signups(user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 referrer UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, CHECK(user_id<>referrer));
