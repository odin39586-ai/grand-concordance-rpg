-- Server-owned Academy progress and idempotent XP award ledger.
CREATE TABLE IF NOT EXISTS v3_academy_progress (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  state_json TEXT NOT NULL DEFAULT '{"completed":[],"questStep":0,"examStep":0,"examCorrect":0,"examPassed":false,"examAttempts":0}',
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_academy_attempts (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  result_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,request_id)
);
CREATE TABLE IF NOT EXISTS v3_academy_claims (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  claim_id TEXT NOT NULL,
  reward_xp INTEGER NOT NULL CHECK(reward_xp > 0),
  created_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,claim_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_academy_attempts_user_created
  ON v3_academy_attempts(user_id,created_at);
