-- Phase 11: auditable Diamond exchanges and duplicate collection compensation.
ALTER TABLE v3_banner_wallet
ADD COLUMN duplicate_shards INTEGER NOT NULL DEFAULT 0 CHECK(duplicate_shards >= 0);

CREATE TABLE IF NOT EXISTS v3_banner_exchange_requests (
  request_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK(tier IN ('Classic','Supreme','Master')),
  gem_amount INTEGER NOT NULL CHECK(gem_amount BETWEEN 1 AND 100),
  diamonds_spent INTEGER NOT NULL CHECK(diamonds_spent=gem_amount),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_v3_banner_exchange_user
ON v3_banner_exchange_requests(user_id,created_at DESC);

CREATE TABLE IF NOT EXISTS v3_banner_duplicate_compensation (
  request_id TEXT PRIMARY KEY REFERENCES v3_banner_rolls(request_id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 7),
  shards_awarded INTEGER NOT NULL CHECK(shards_awarded BETWEEN 5 AND 35),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_v3_banner_duplicate_user
ON v3_banner_duplicate_compensation(user_id,created_at DESC);
