-- General crafted goods inventory for the eight Version 3 professions.
-- Equipment remains in the anatomy-validated character equipment inventory.
CREATE TABLE IF NOT EXISTS v3_player_crafted_inventory (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK(quantity >= 0),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,item_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_player_crafted_inventory_user ON v3_player_crafted_inventory(user_id,quantity);
