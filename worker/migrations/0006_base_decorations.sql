-- Player-owned, server-purchased decorations for each military outpost.
CREATE TABLE IF NOT EXISTS v2_base_decorations (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK(tier IN ('Easy','Medium','Hard')),
  decoration_id TEXT NOT NULL,
  placed_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,tier,decoration_id)
);
CREATE INDEX IF NOT EXISTS v2_base_decorations_tier_idx
  ON v2_base_decorations(user_id,tier,placed_at);
