-- Shared persistence foundations for the parallel Version 3 feature workstreams.
-- All player-owned records cascade on account deletion. Runtime writes remain server-authoritative.

CREATE TABLE IF NOT EXISTS v3_character_progression (
  user_id TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3),
  character_role TEXT NOT NULL DEFAULT 'main' CHECK(character_role IN ('main','companion')),
  rarity INTEGER NOT NULL DEFAULT 1 CHECK(rarity BETWEEN 1 AND 7),
  evolution_stage INTEGER NOT NULL DEFAULT 0 CHECK(evolution_stage BETWEEN 0 AND 3),
  awakened INTEGER NOT NULL DEFAULT 0 CHECK(awakened IN (0,1)),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,slot),
  FOREIGN KEY(user_id,slot) REFERENCES v2_character_roster(user_id,slot) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS v3_character_materials (
  user_id TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3),
  material_id TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK(quantity >= 0),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,slot,material_id),
  FOREIGN KEY(user_id,slot) REFERENCES v3_character_progression(user_id,slot) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS v3_character_stories (
  user_id TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 3),
  story_state_json TEXT NOT NULL DEFAULT '{}',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,slot),
  FOREIGN KEY(user_id,slot) REFERENCES v3_character_progression(user_id,slot) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS v3_character_relationships (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  character_a INTEGER NOT NULL CHECK(character_a BETWEEN 1 AND 3),
  character_b INTEGER NOT NULL CHECK(character_b BETWEEN 1 AND 3),
  bond INTEGER NOT NULL DEFAULT 0 CHECK(bond BETWEEN 0 AND 100),
  relationship_type TEXT NOT NULL DEFAULT 'ally',
  updated_at INTEGER NOT NULL,
  CHECK(character_a < character_b),
  PRIMARY KEY(user_id,character_a,character_b)
);

CREATE TABLE IF NOT EXISTS v3_branch_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  branch TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0 CHECK(xp >= 0),
  branch_rank INTEGER NOT NULL DEFAULT 1 CHECK(branch_rank BETWEEN 1 AND 50),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,branch)
);
CREATE TABLE IF NOT EXISTS v3_specialist_offers (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  campaign TEXT NOT NULL CHECK(campaign IN ('light','dark')),
  branch TEXT NOT NULL,
  offered_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL CHECK(expires_at > offered_at),
  status TEXT NOT NULL DEFAULT 'offered' CHECK(status IN ('offered','accepted','locked')),
  accepted_at INTEGER
);

CREATE TABLE IF NOT EXISTS v3_codex_discoveries (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  discovery_id TEXT NOT NULL,
  realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  discovered_at INTEGER NOT NULL,
  evidence_hash TEXT NOT NULL,
  PRIMARY KEY(user_id,discovery_id)
);
CREATE TABLE IF NOT EXISTS v3_realm_state (
  realm_id TEXT PRIMARY KEY CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  control TEXT NOT NULL DEFAULT 'neutral' CHECK(control IN ('contested','light','dark','neutral')),
  metrics_json TEXT NOT NULL DEFAULT '{}',
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1 CHECK(version >= 1)
);
CREATE TABLE IF NOT EXISTS v3_realm_action_claims (
  action_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  realm_id TEXT NOT NULL REFERENCES v3_realm_state(realm_id),
  action_type TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_world_simulation_log (
  id TEXT PRIMARY KEY,
  realm_id TEXT NOT NULL REFERENCES v3_realm_state(realm_id),
  simulated_at INTEGER NOT NULL,
  changes_json TEXT NOT NULL
);

INSERT OR IGNORE INTO v3_realm_state(realm_id,control,metrics_json,updated_at,version) VALUES
('aether','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
('verdant','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
('pyra','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
('tide','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
('sky','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
('umbra','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
('frost','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1);

CREATE TABLE IF NOT EXISTS v3_profession_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profession TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0 CHECK(xp >= 0),
  profession_rank INTEGER NOT NULL DEFAULT 1 CHECK(profession_rank BETWEEN 1 AND 100),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,profession)
);
CREATE TABLE IF NOT EXISTS v3_crafting_requests (
  request_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipe_id TEXT NOT NULL,
  result_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS v3_housing_plots (
  plot_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  house_id TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  UNIQUE(user_id,realm_id)
);
CREATE TABLE IF NOT EXISTS v3_farm_state (
  plot_id TEXT PRIMARY KEY REFERENCES v3_housing_plots(plot_id) ON DELETE CASCADE,
  level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 10),
  stored_yield INTEGER NOT NULL DEFAULT 0 CHECK(stored_yield >= 0),
  last_collected_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS v3_vehicle_ownership (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blueprint_id TEXT NOT NULL,
  branch TEXT NOT NULL,
  vehicle_state_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL,
  UNIQUE(user_id,blueprint_id)
);

CREATE TABLE IF NOT EXISTS v3_banner_wallet (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  classic_gems INTEGER NOT NULL DEFAULT 0 CHECK(classic_gems >= 0),
  supreme_gems INTEGER NOT NULL DEFAULT 0 CHECK(supreme_gems >= 0),
  master_gems INTEGER NOT NULL DEFAULT 0 CHECK(master_gems >= 0),
  diamonds INTEGER NOT NULL DEFAULT 0 CHECK(diamonds >= 0),
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_banner_pity (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK(tier IN ('Classic','Supreme','Master')),
  category TEXT NOT NULL CHECK(category IN ('Characters','Weapons','Tools','Armour','Pets')),
  pull_count INTEGER NOT NULL DEFAULT 0 CHECK(pull_count >= 0),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,tier,category)
);
CREATE TABLE IF NOT EXISTS v3_banner_rolls (
  request_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier TEXT NOT NULL,
  category TEXT NOT NULL,
  reward_id TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 7),
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_collection_items (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  category TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 7),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK(quantity >= 1),
  obtained_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,item_id)
);

CREATE TABLE IF NOT EXISTS v3_guilds (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE,
  founder_user_id TEXT NOT NULL REFERENCES users(id),
  level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 20),
  gold_balance INTEGER NOT NULL DEFAULT 0 CHECK(gold_balance >= 0),
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_guild_members (
  guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  enlisted_rank TEXT NOT NULL DEFAULT 'Entry Men',
  officer_rank TEXT,
  joined_at INTEGER NOT NULL,
  PRIMARY KEY(guild_id,user_id)
);
CREATE TABLE IF NOT EXISTS v3_guild_duties (
  id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
  assigned_to TEXT NOT NULL REFERENCES users(id),
  assigned_by TEXT NOT NULL REFERENCES users(id),
  duty TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'assigned' CHECK(status IN ('assigned','in-progress','completed','overdue','cancelled')),
  due_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_guild_treasury_log (
  id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  action TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK(amount > 0),
  approvals_json TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS v3_pvp_matches (
  id TEXT PRIMARY KEY,
  mode TEXT NOT NULL CHECK(mode IN ('arena','territory-warfare')),
  zone_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','active','completed','cancelled')),
  created_at INTEGER NOT NULL,
  completed_at INTEGER
);
CREATE TABLE IF NOT EXISTS v3_pvp_participants (
  match_id TEXT NOT NULL REFERENCES v3_pvp_matches(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  team INTEGER NOT NULL CHECK(team IN (1,2)),
  result TEXT,
  joined_at INTEGER NOT NULL,
  PRIMARY KEY(match_id,user_id)
);

CREATE TABLE IF NOT EXISTS v3_named_events (
  event_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  starts_at INTEGER NOT NULL,
  ends_at INTEGER NOT NULL CHECK(ends_at > starts_at),
  config_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_event_claims (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id TEXT NOT NULL REFERENCES v3_named_events(event_id),
  reward_id TEXT NOT NULL,
  request_id TEXT NOT NULL UNIQUE,
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,event_id,reward_id)
);
