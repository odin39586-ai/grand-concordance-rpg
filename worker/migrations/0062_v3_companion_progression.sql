-- Phase 11: each verified campaign victory can train each owned companion once.
CREATE TABLE IF NOT EXISTS v3_companion_training_claims (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  companion_id TEXT NOT NULL,
  campaign TEXT NOT NULL CHECK(campaign IN ('light','dark')),
  mission_id TEXT NOT NULL,
  xp_awarded INTEGER NOT NULL CHECK(xp_awarded BETWEEN 1 AND 100),
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,companion_id,campaign,mission_id),
  FOREIGN KEY(user_id,companion_id) REFERENCES v3_companion_collection(user_id,companion_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_v3_companion_training_history
ON v3_companion_training_claims(user_id,campaign,claimed_at DESC);
