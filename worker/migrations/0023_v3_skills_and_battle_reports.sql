-- Durable personal/world skill wallets, lineage-bound unlocks and battle report snapshots.
-- Skill point claims are unique per verified milestone source. Reward creation is server-only.
CREATE TABLE IF NOT EXISTS v3_skill_wallets (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  personal_points INTEGER NOT NULL DEFAULT 0 CHECK(personal_points >= 0),
  world_points INTEGER NOT NULL DEFAULT 0 CHECK(world_points >= 0),
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_skill_point_claims (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  point_pool TEXT NOT NULL CHECK(point_pool IN ('personal','world')),
  milestone TEXT NOT NULL,
  source_id TEXT NOT NULL,
  points INTEGER NOT NULL CHECK(points > 0),
  created_at INTEGER NOT NULL,
  UNIQUE(user_id,point_pool,milestone,source_id)
);
CREATE INDEX IF NOT EXISTS v3_skill_point_claims_user_idx ON v3_skill_point_claims(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS v3_character_skill_unlocks (
  user_id TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3),
  skill_id TEXT NOT NULL,
  unlocked_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,slot,skill_id),
  FOREIGN KEY(user_id,slot) REFERENCES v2_character_roster(user_id,slot) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS v3_world_skill_unlocks (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL,
  unlocked_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,skill_id)
);
CREATE TABLE IF NOT EXISTS v3_battle_reports (
  report_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  battle_id TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK(outcome IN ('victory','defeat','retreat','draw')),
  duration_seconds INTEGER NOT NULL CHECK(duration_seconds >= 0),
  report_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE(user_id,battle_id)
);
CREATE INDEX IF NOT EXISTS v3_battle_reports_user_idx ON v3_battle_reports(user_id,created_at DESC);
