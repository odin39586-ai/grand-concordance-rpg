-- Per-character reward claims and evolution/awakening milestones.
-- A mission reward is claimable only after server-recorded victory and guardian proof.
CREATE TABLE IF NOT EXISTS v3_character_material_claims (
  user_id TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3),
  mission_id TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,slot,mission_id),
  FOREIGN KEY(user_id,slot) REFERENCES v3_character_progression(user_id,slot) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS v3_character_evolution_claims (
  user_id TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3),
  stage INTEGER NOT NULL CHECK(stage BETWEEN 1 AND 3),
  mission_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,slot,stage),
  FOREIGN KEY(user_id,slot) REFERENCES v3_character_progression(user_id,slot) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS v3_character_awakening_claims (
  user_id TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3),
  mission_id TEXT NOT NULL,
  awakened_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,slot),
  FOREIGN KEY(user_id,slot) REFERENCES v3_character_progression(user_id,slot) ON DELETE CASCADE
);
