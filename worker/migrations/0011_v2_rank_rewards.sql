-- Account-bound, idempotent rank promotion rewards.
CREATE TABLE IF NOT EXISTS v2_rank_rewards (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rank INTEGER NOT NULL CHECK(rank BETWEEN 1 AND 60),
  reward_id TEXT NOT NULL,
  reward_json TEXT NOT NULL,
  awarded_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,rank),
  UNIQUE(user_id,reward_id)
);
