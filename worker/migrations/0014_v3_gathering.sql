-- Version 3 active gathering, tool durability and material inventory.
CREATE TABLE IF NOT EXISTS v3_gathering_tools (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tool_type TEXT NOT NULL CHECK(tool_type IN ('axe','pickaxe','shovel','sickle')),
  rarity INTEGER NOT NULL CHECK(rarity BETWEEN 1 AND 7),
  durability INTEGER NOT NULL CHECK(durability >= 0),
  max_durability INTEGER NOT NULL CHECK(max_durability > 0),
  created_at INTEGER NOT NULL,
  UNIQUE(user_id,id)
);
CREATE INDEX IF NOT EXISTS v3_gathering_tools_user_idx ON v3_gathering_tools(user_id,tool_type,rarity);

CREATE TABLE IF NOT EXISTS v3_gathering_materials (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  material_id TEXT NOT NULL,
  grade TEXT NOT NULL CHECK(grade IN ('common','uncommon','rare','epic','legendary','supreme','special')),
  quantity INTEGER NOT NULL DEFAULT 0 CHECK(quantity >= 0),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,material_id,grade)
);

CREATE TABLE IF NOT EXISTS v3_gathering_node_claims (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  node_id TEXT NOT NULL,
  harvested_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,node_id)
);
CREATE INDEX IF NOT EXISTS v3_gathering_node_claims_time_idx ON v3_gathering_node_claims(harvested_at);

CREATE TABLE IF NOT EXISTS v3_gathering_harvest_requests (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  node_id TEXT NOT NULL,
  result_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,request_id)
);
