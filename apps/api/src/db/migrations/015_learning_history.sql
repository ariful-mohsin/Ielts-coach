CREATE TABLE assistant_exchanges (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 mode TEXT NOT NULL, question TEXT NOT NULL,answer TEXT NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX assistant_user_history ON assistant_exchanges(user_id,mode,created_at DESC);
