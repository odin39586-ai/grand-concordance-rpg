CREATE TABLE IF NOT EXISTS v2_realm_exploration (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  first_discovered_at INTEGER NOT NULL,
  last_visited_at INTEGER NOT NULL,
  visit_count INTEGER NOT NULL DEFAULT 1 CHECK(visit_count >= 1),
  is_current INTEGER NOT NULL DEFAULT 0 CHECK(is_current IN (0,1)),
  PRIMARY KEY(user_id,realm_id)
);
CREATE INDEX IF NOT EXISTS v2_realm_exploration_user_visit_idx
  ON v2_realm_exploration(user_id,last_visited_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS v2_realm_exploration_one_current_idx
  ON v2_realm_exploration(user_id) WHERE is_current=1;
