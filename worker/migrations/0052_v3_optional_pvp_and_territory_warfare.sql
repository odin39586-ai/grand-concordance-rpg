-- Phase 13: optional arena PvP, marked faction territories and prestige-only rewards.
ALTER TABLE v3_pvp_participants ADD COLUMN campaign TEXT NOT NULL DEFAULT 'light';
ALTER TABLE v3_pvp_participants ADD COLUMN rating_band INTEGER NOT NULL DEFAULT 0 CHECK(rating_band BETWEEN 0 AND 10);
ALTER TABLE v3_pvp_participants ADD COLUMN loadout_json TEXT NOT NULL DEFAULT '{}';
ALTER TABLE v3_pvp_participants ADD COLUMN disconnected_at INTEGER;

CREATE TABLE IF NOT EXISTS v3_pvp_queue (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK(mode IN ('arena','territory-warfare')),
  zone_id TEXT NOT NULL,
  campaign TEXT NOT NULL CHECK(campaign IN ('light','dark')),
  rating_band INTEGER NOT NULL CHECK(rating_band BETWEEN 0 AND 10),
  loadout_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','matched','cancelled','expired')),
  match_id TEXT,
  joined_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_v3_pvp_one_queued_player
ON v3_pvp_queue(user_id) WHERE status='queued';
CREATE INDEX IF NOT EXISTS idx_v3_pvp_queue_matchmaking
ON v3_pvp_queue(mode,status,rating_band,joined_at);

CREATE TABLE IF NOT EXISTS v3_pvp_match_state (
  match_id TEXT PRIMARY KEY REFERENCES v3_pvp_matches(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL DEFAULT 1 CHECK(round_number BETWEEN 1 AND 13),
  player_one_hp INTEGER NOT NULL DEFAULT 100 CHECK(player_one_hp BETWEEN 0 AND 100),
  player_two_hp INTEGER NOT NULL DEFAULT 100 CHECK(player_two_hp BETWEEN 0 AND 100),
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_pvp_match_actions (
  match_id TEXT NOT NULL REFERENCES v3_pvp_matches(id) ON DELETE CASCADE,
  turn_number INTEGER NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK(action IN ('attack','guard','evade')),
  request_id TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(match_id,turn_number,user_id)
);
CREATE TABLE IF NOT EXISTS v3_pvp_round_resolutions (
  match_id TEXT NOT NULL REFERENCES v3_pvp_matches(id) ON DELETE CASCADE,
  turn_number INTEGER NOT NULL,
  result_json TEXT NOT NULL,
  resolved_at INTEGER NOT NULL,
  PRIMARY KEY(match_id,turn_number)
);
CREATE TABLE IF NOT EXISTS v3_pvp_ratings (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL DEFAULT 1000 CHECK(rating BETWEEN 0 AND 5000),
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  draws INTEGER NOT NULL DEFAULT 0,
  prestige INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_pvp_integrity_flags (
  id TEXT PRIMARY KEY,
  match_id TEXT NOT NULL REFERENCES v3_pvp_matches(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);
CREATE TABLE IF NOT EXISTS v3_pvp_territories (
  zone_id TEXT PRIMARY KEY,
  realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  title TEXT NOT NULL,
  marked INTEGER NOT NULL DEFAULT 1 CHECK(marked IN (0,1)),
  light_score INTEGER NOT NULL DEFAULT 0 CHECK(light_score>=0),
  dark_score INTEGER NOT NULL DEFAULT 0 CHECK(dark_score>=0),
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_pvp_territory_contributions (
  id TEXT PRIMARY KEY,
  zone_id TEXT NOT NULL REFERENCES v3_pvp_territories(zone_id),
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  campaign TEXT NOT NULL CHECK(campaign IN ('light','dark')),
  match_id TEXT NOT NULL REFERENCES v3_pvp_matches(id) ON DELETE CASCADE,
  points INTEGER NOT NULL CHECK(points BETWEEN 1 AND 3),
  created_at INTEGER NOT NULL,
  UNIQUE(zone_id,user_id,match_id)
);
CREATE TABLE IF NOT EXISTS v3_pvp_cosmetics (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cosmetic_id TEXT NOT NULL,
  unlocked_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,cosmetic_id)
);
INSERT OR IGNORE INTO v3_pvp_territories(zone_id,realm_id,title,marked,updated_at) VALUES
('aether-crownwatch','aether','Crownwatch Causeway',1,0),
('verdant-mossgate','verdant','Mossgate Frontier',1,0),
('pyra-emberline','pyra','Emberline Bastion',1,0),
('tide-breakwater','tide','Breakwater Reach',1,0),
('sky-tempest-ridge','sky','Tempest Ridge',1,0),
('umbra-veil-crossing','umbra','Veil Crossing',1,0),
('frost-iron-pass','frost','Ironfrost Pass',1,0);
