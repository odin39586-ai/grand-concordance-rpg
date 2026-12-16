-- Unique milestone reward claims for the 100-rank world progression.
CREATE TABLE IF NOT EXISTS v3_rank_reward_claims (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rank INTEGER NOT NULL CHECK(rank BETWEEN 10 AND 100 AND rank % 10 = 0),
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,rank)
);
CREATE INDEX IF NOT EXISTS idx_v3_rank_reward_claims_user
  ON v3_rank_reward_claims(user_id,rank);
