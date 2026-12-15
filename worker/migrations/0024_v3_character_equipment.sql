-- Character-owned lineage-compatible equipment inventory and saved loadouts.
CREATE TABLE IF NOT EXISTS v3_character_equipment_inventory (
  user_id TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3),
  equipment_id TEXT NOT NULL,
  acquired_at INTEGER NOT NULL,
  acquisition_source TEXT NOT NULL DEFAULT 'lineage-starter-kit',
  PRIMARY KEY(user_id,slot,equipment_id),
  FOREIGN KEY(user_id,slot) REFERENCES v2_character_roster(user_id,slot) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS v3_character_equipment_loadouts (
  user_id TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3),
  loadout_key TEXT NOT NULL DEFAULT 'field',
  selected_json TEXT NOT NULL DEFAULT '{"weapon":null,"armor":null,"tool":null}',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,slot,loadout_key),
  FOREIGN KEY(user_id,slot) REFERENCES v2_character_roster(user_id,slot) ON DELETE CASCADE
);
