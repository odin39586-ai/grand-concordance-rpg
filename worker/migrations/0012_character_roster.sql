-- Account-bound additional playable characters and per-character equipment/loadout snapshots.
CREATE TABLE IF NOT EXISTS v2_character_roster (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3),
  character_json TEXT NOT NULL,
  equipment_json TEXT NOT NULL DEFAULT '{}',
  loadouts_json TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,slot)
);
CREATE TABLE IF NOT EXISTS v2_character_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  active_slot INTEGER NOT NULL DEFAULT 1 CHECK(active_slot BETWEEN 1 AND 3),
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS v2_character_roster_user_idx ON v2_character_roster(user_id,slot);
