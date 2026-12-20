-- Phase 11: keep gacha characters in a companion collection separate from the main player avatar.
CREATE TABLE IF NOT EXISTS v3_companion_collection (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  companion_id TEXT NOT NULL,
  character_json TEXT NOT NULL,
  campaign TEXT NOT NULL CHECK(campaign IN ('light','dark')),
  stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 7),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK(quantity>=1),
  level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 100),
  xp INTEGER NOT NULL DEFAULT 0 CHECK(xp>=0),
  gear_json TEXT NOT NULL DEFAULT '{}',
  evolution_stage INTEGER NOT NULL DEFAULT 0 CHECK(evolution_stage BETWEEN 0 AND 3),
  awakened INTEGER NOT NULL DEFAULT 0 CHECK(awakened IN (0,1)),
  active_slot INTEGER CHECK(active_slot IN (2,3)),
  obtained_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,companion_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_companion_collection_campaign
ON v3_companion_collection(user_id,campaign,stars DESC,obtained_at DESC);
