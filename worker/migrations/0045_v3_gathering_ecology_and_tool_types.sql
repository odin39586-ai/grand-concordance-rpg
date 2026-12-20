-- Phase 7: repair the gathering tool constraint and add shared, regenerating resource-node stock.
-- Rebuild the table so every supported starter tool, including the Skinning Knife, can be persisted.
CREATE TABLE v3_gathering_tools_phase7 (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tool_type TEXT NOT NULL CHECK(tool_type IN ('axe','pickaxe','shovel','sickle','skinning-knife')),
  rarity INTEGER NOT NULL CHECK(rarity BETWEEN 1 AND 7),
  durability INTEGER NOT NULL CHECK(durability >= 0),
  max_durability INTEGER NOT NULL CHECK(max_durability > 0),
  created_at INTEGER NOT NULL,
  UNIQUE(user_id,id)
);
INSERT INTO v3_gathering_tools_phase7(id,user_id,tool_type,rarity,durability,max_durability,created_at)
SELECT id,user_id,tool_type,rarity,durability,max_durability,created_at FROM v3_gathering_tools;
DROP TABLE v3_gathering_tools;
ALTER TABLE v3_gathering_tools_phase7 RENAME TO v3_gathering_tools;
CREATE INDEX IF NOT EXISTS v3_gathering_tools_user_idx ON v3_gathering_tools(user_id,tool_type,rarity);

-- Shared node stock prevents one player from permanently monopolising a resource site.
-- Stock regenerates in bounded intervals; player-specific cooldowns remain in v3_gathering_node_claims.
CREATE TABLE IF NOT EXISTS v3_gathering_node_ecology (
  node_id TEXT PRIMARY KEY,
  stock INTEGER NOT NULL DEFAULT 10 CHECK(stock >= 0),
  max_stock INTEGER NOT NULL DEFAULT 10 CHECK(max_stock >= stock),
  regen_interval_ms INTEGER NOT NULL DEFAULT 300000 CHECK(regen_interval_ms > 0),
  updated_at INTEGER NOT NULL DEFAULT 0
);
INSERT OR IGNORE INTO v3_gathering_node_ecology(node_id,stock,max_stock,regen_interval_ms,updated_at) VALUES
  ('aether-crownwatch-pine',10,10,300000,0),\n  ('aether-dawnmeadow-ore',10,10,300000,0),\n  ('aether-archive-stone',10,10,300000,0),\n  ('aether-resonance-well',10,10,300000,0),\n  ('aether-eastfield-ore',10,10,300000,0),\n  ('aether-westfield-ore',10,10,300000,0),\n  ('aether-clearcrystal',10,10,300000,0),\n  ('aether-southfield-ore',10,10,300000,0),\n  ('aether-eastfield-pine',10,10,300000,0),\n  ('aether-iron-shelf',10,10,300000,0),\n  ('aether-mooncrystal',10,10,300000,0),\n  ('aether-mooncrystal-bed',10,10,300000,0),\n  ('verdant-whisperleaf-herbs',10,10,300000,0),\n  ('verdant-elderroot',10,10,300000,0),\n  ('verdant-tenderroot',10,10,300000,0),\n  ('verdant-moonbloom-herb',10,10,300000,0),\n  ('verdant-silkgrass',10,10,300000,0),\n  ('tide-sailweave-reeds',10,10,300000,0),\n  ('umbra-wyrdscale-molt',10,10,300000,0),\n  ('pyra-emberglass-crystal',10,10,300000,0),\n  ('tide-saltwind-driftwood',10,10,300000,0),\n  ('sky-thunderstep-ore',10,10,300000,0),\n  ('umbra-gloamwood-bark',10,10,300000,0),\n  ('frost-shiverdeep-crystal',10,10,300000,0),\n  ('umbra-nightglass-ore',10,10,300000,0),\n  ('umbra-starcrystal',10,10,300000,0),\n  ('frost-ancient-ore',10,10,300000,0),\n  ('sky-celestial-crystal',10,10,300000,0),\n  ('pyra-crownfire-ore',10,10,300000,0),\n  ('frost-worldroot-heartwood',10,10,300000,0),\n  ('aether-sunsteel-ore',10,10,300000,0),\n  ('aether-heartwood-grove',10,10,300000,0),\n  ('verdant-elderheartwood',10,10,300000,0),\n  ('verdant-deepmoon-root',10,10,300000,0),\n  ('pyra-obsidian-seam',10,10,300000,0),\n  ('pyra-cinderbark-wood',10,10,300000,0),\n  ('tide-abyssal-wyrdhides',10,10,300000,0),\n  ('tide-pearlglass-bed',10,10,300000,0),\n  ('sky-cloudiron-ridge',10,10,300000,0),\n  ('sky-tempest-hide',10,10,300000,0),\n  ('umbra-voidroot-hollow',10,10,300000,0),\n  ('umbra-nightbloom-terrace',10,10,300000,0),\n  ('frost-glacierroot-cavern',10,10,300000,0),\n  ('frost-aurora-crystal-spire',10,10,300000,0);
CREATE INDEX IF NOT EXISTS v3_gathering_node_ecology_stock_idx ON v3_gathering_node_ecology(stock,updated_at);
