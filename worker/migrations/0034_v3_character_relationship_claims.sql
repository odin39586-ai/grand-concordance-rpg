-- Idempotent co-adventure claims prevent repeated mission clears from farming character bonds.
CREATE TABLE IF NOT EXISTS v3_character_relationship_claims (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  character_a INTEGER NOT NULL CHECK(character_a BETWEEN 1 AND 3),
  character_b INTEGER NOT NULL CHECK(character_b BETWEEN 1 AND 3),
  mission_id TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  CHECK(character_a < character_b),
  PRIMARY KEY(user_id,character_a,character_b,mission_id),
  FOREIGN KEY(user_id,character_a) REFERENCES v2_character_roster(user_id,slot) ON DELETE CASCADE,
  FOREIGN KEY(user_id,character_b) REFERENCES v2_character_roster(user_id,slot) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS v3_character_relationships_user_idx
  ON v3_character_relationships(user_id,character_a,character_b);
