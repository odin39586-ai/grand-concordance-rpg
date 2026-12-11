CREATE TABLE IF NOT EXISTS v2_operation_claims (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  operation_key TEXT NOT NULL,
  operation_type TEXT NOT NULL CHECK(operation_type IN ('daily','weekly')),
  reward_json TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY(user_id, operation_key)
);
CREATE INDEX IF NOT EXISTS idx_v2_operation_claims_user_claimed
  ON v2_operation_claims(user_id, claimed_at DESC);
