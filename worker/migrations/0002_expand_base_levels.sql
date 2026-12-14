-- Expand military outposts from five to eight construction levels.
-- Existing outposts and their levels are preserved.
CREATE TABLE v2_base_outposts_new (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK(tier IN ('Easy','Medium','Hard')),
  realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 8),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,tier)
);
INSERT INTO v2_base_outposts_new (user_id,tier,realm_id,level,created_at,updated_at)
SELECT user_id,tier,realm_id,level,created_at,updated_at FROM v2_base_outposts;
DROP TABLE v2_base_outposts;
ALTER TABLE v2_base_outposts_new RENAME TO v2_base_outposts;
CREATE INDEX IF NOT EXISTS v2_base_outposts_realm_idx ON v2_base_outposts(realm_id);
