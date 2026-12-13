CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL COLLATE NOCASE UNIQUE,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS player_saves (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  save_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS user_roles (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, role TEXT NOT NULL CHECK(role IN ('moderator','player')), granted_by TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS account_bans (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, reason TEXT NOT NULL, banned_by TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS player_presence (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, last_seen INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS account_restrictions (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  restriction_type TEXT NOT NULL CHECK(restriction_type IN ('timeban','timeout')),
  reason TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS account_deletion_requests (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS account_deletion_attempts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS v2_exam_progress (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  practice_attempts INTEGER NOT NULL DEFAULT 0 CHECK(practice_attempts BETWEEN 0 AND 3),
  practice_passed INTEGER NOT NULL DEFAULT 0,
  official_attempts INTEGER NOT NULL DEFAULT 0 CHECK(official_attempts BETWEEN 0 AND 2),
  official_passed INTEGER NOT NULL DEFAULT 0,
  locked_out INTEGER NOT NULL DEFAULT 0,
  academy_attempts INTEGER NOT NULL DEFAULT 0,
  academy_graduated INTEGER NOT NULL DEFAULT 0,
  commander_approval INTEGER NOT NULL DEFAULT 100 CHECK(commander_approval BETWEEN 0 AND 100),
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v2_exam_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_type TEXT NOT NULL CHECK(exam_type IN ('practice','official','academy')),
  questions_json TEXT NOT NULL,
  answer_key_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  submitted_at INTEGER,
  score INTEGER,
  passed INTEGER
);
CREATE INDEX IF NOT EXISTS v2_exam_attempts_user_idx ON v2_exam_attempts(user_id,exam_type,expires_at);

CREATE TABLE IF NOT EXISTS world_event_rooms (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS world_event_members (
  room_id TEXT NOT NULL REFERENCES world_event_rooms(id) ON DELETE CASCADE,
  event_id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at INTEGER NOT NULL,
  PRIMARY KEY(room_id,user_id),
  UNIQUE(event_id,user_id)
);
CREATE INDEX IF NOT EXISTS world_event_rooms_event_idx ON world_event_rooms(event_id,created_at);
CREATE INDEX IF NOT EXISTS world_event_members_user_idx ON world_event_members(user_id);
CREATE TRIGGER IF NOT EXISTS world_event_room_capacity
BEFORE INSERT ON world_event_members
BEGIN
  SELECT CASE WHEN (SELECT COUNT(*) FROM world_event_members WHERE room_id=NEW.room_id)>=10
    THEN RAISE(ABORT,'Event server is full') END;
END;


-- Version 2 server-owned world progression, mission claims and equipment ownership.
CREATE TABLE IF NOT EXISTS v2_world_progress (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  xp INTEGER NOT NULL DEFAULT 0,
  completed_count INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v2_rank_rewards (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rank INTEGER NOT NULL CHECK(rank BETWEEN 1 AND 60),
  reward_id TEXT NOT NULL,
  reward_json TEXT NOT NULL,
  awarded_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,rank),
  UNIQUE(user_id,reward_id)
);
CREATE TABLE IF NOT EXISTS v2_world_resources (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  wood INTEGER NOT NULL DEFAULT 0,
  stone INTEGER NOT NULL DEFAULT 0,
  essence INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v2_mission_claims (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mission_id TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,mission_id)
);
CREATE TABLE IF NOT EXISTS v2_season_shop_purchases (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  season_key TEXT NOT NULL,
  item_id TEXT NOT NULL,
  purchased_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,season_key,item_id)
);
CREATE TABLE IF NOT EXISTS v2_owned_equipment (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipe_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS v2_owned_equipment_user_idx ON v2_owned_equipment(user_id,created_at);

CREATE TABLE IF NOT EXISTS v2_inventory_items (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK(quantity >= 0),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id, item_id)
);

CREATE TABLE IF NOT EXISTS v2_base_outposts (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK(tier IN ('Easy','Medium','Hard')),
  realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 12),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,tier)
);
CREATE INDEX IF NOT EXISTS v2_base_outposts_realm_idx ON v2_base_outposts(realm_id);

CREATE TABLE IF NOT EXISTS v2_mission_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mission_id TEXT NOT NULL,
  stage INTEGER NOT NULL DEFAULT 0 CHECK(stage BETWEEN 0 AND 5),
  collect_count INTEGER NOT NULL DEFAULT 0 CHECK(collect_count BETWEEN 0 AND 3),
  started_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  completed_at INTEGER
);
CREATE INDEX IF NOT EXISTS v2_mission_attempts_user_idx ON v2_mission_attempts(user_id,mission_id,completed_at);

CREATE TABLE IF NOT EXISTS v2_room_tickets (
  ticket_id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER
);
CREATE INDEX IF NOT EXISTS v2_room_tickets_expiry_idx ON v2_room_tickets(expires_at);

CREATE TABLE IF NOT EXISTS staff_player_reports (
  id TEXT PRIMARY KEY,
  reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reported_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  details TEXT NOT NULL,
  evidence_ref TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','in_review','resolved','dismissed')),
  assigned_to TEXT REFERENCES users(id),
  resolution TEXT,
  resolved_by TEXT REFERENCES users(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_player_reports_status_idx ON staff_player_reports(status,created_at DESC);
CREATE INDEX IF NOT EXISTS staff_player_reports_target_idx ON staff_player_reports(reported_user_id,created_at DESC);

CREATE TABLE IF NOT EXISTS v2_base_decorations (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK(tier IN ('Easy','Medium','Hard')),
  decoration_id TEXT NOT NULL,
  placed_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,tier,decoration_id)
);
CREATE INDEX IF NOT EXISTS v2_base_decorations_tier_idx
  ON v2_base_decorations(user_id,tier,placed_at);


CREATE TABLE IF NOT EXISTS staff_member_leaves (
  id TEXT PRIMARY KEY,
  target_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  evidence_id TEXT NOT NULL REFERENCES staff_case_evidence(id),
  report_summary TEXT NOT NULL,
  duration_days INTEGER NOT NULL CHECK(duration_days IN (1,7,30)),
  starts_at INTEGER NOT NULL,
  ends_at INTEGER NOT NULL,
  imposed_by TEXT NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','expired')),
  created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS staff_member_leaves_one_active_idx
  ON staff_member_leaves(target_user_id) WHERE status='active';


-- Account-bound Version 2 playable character roster and per-character cloud saves.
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

-- Account-owned exploration and current destination on the seven-realm map.
CREATE TABLE IF NOT EXISTS v2_realm_exploration (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  first_discovered_at INTEGER NOT NULL,
  last_visited_at INTEGER NOT NULL,
  visit_count INTEGER NOT NULL DEFAULT 1 CHECK(visit_count >= 1),
  is_current INTEGER NOT NULL DEFAULT 0 CHECK(is_current IN (0,1)),
  PRIMARY KEY(user_id,realm_id)
);
CREATE INDEX IF NOT EXISTS v2_realm_exploration_user_visit_idx
  ON v2_realm_exploration(user_id,last_visited_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS v2_realm_exploration_one_current_idx
  ON v2_realm_exploration(user_id) WHERE is_current=1;
