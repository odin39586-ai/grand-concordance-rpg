-- Phase 6: persistent shared realm simulation, campaign influence and operation ledger.
CREATE TABLE IF NOT EXISTS v3_realm_state (
  realm_id TEXT PRIMARY KEY,
  control TEXT NOT NULL DEFAULT 'neutral' CHECK(control IN ('contested','light','dark','neutral')),
  metrics_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS v3_realm_action_claims (
  action_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  realm_id TEXT NOT NULL,
  action_type TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS v3_realm_action_claims_user_idx
  ON v3_realm_action_claims(user_id, realm_id, created_at);

CREATE TABLE IF NOT EXISTS v3_world_simulation_log (
  id TEXT PRIMARY KEY,
  realm_id TEXT NOT NULL,
  simulated_at INTEGER NOT NULL,
  changes_json TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS v3_world_simulation_log_realm_idx
  ON v3_world_simulation_log(realm_id, simulated_at DESC);

CREATE TABLE IF NOT EXISTS v3_realm_influence (
  realm_id TEXT PRIMARY KEY,
  light_influence INTEGER NOT NULL DEFAULT 0 CHECK(light_influence >= 0),
  dark_influence INTEGER NOT NULL DEFAULT 0 CHECK(dark_influence >= 0),
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS v3_realm_operation_claims (
  operation_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  realm_id TEXT NOT NULL,
  campaign TEXT NOT NULL CHECK(campaign IN ('light','dark')),
  operation_type TEXT NOT NULL CHECK(operation_type IN ('supply','defence','restoration','reconnaissance')),
  mission_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE(user_id, mission_id, operation_type)
);
CREATE INDEX IF NOT EXISTS v3_realm_operation_realm_idx
  ON v3_realm_operation_claims(realm_id, created_at DESC);

INSERT OR IGNORE INTO v3_realm_state(realm_id,control,metrics_json,updated_at,version) VALUES
  ('aether','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
  ('verdant','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
  ('pyra','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
  ('tide','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
  ('sky','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
  ('umbra','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1),
  ('frost','neutral','{"stability":70,"militaryReadiness":70,"economy":70,"supplies":70,"morale":70,"threat":20,"environment":70}',0,1);

INSERT OR IGNORE INTO v3_realm_influence(realm_id,light_influence,dark_influence,updated_at) VALUES
  ('aether',0,0,0),('verdant',0,0,0),('pyra',0,0,0),('tide',0,0,0),('sky',0,0,0),('umbra',0,0,0),('frost',0,0,0);

CREATE TABLE IF NOT EXISTS v3_settlement_state (
  settlement_id TEXT PRIMARY KEY,
  realm_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  stability INTEGER NOT NULL DEFAULT 70 CHECK(stability BETWEEN 0 AND 100),
  supplies INTEGER NOT NULL DEFAULT 70 CHECK(supplies BETWEEN 0 AND 100),
  defence INTEGER NOT NULL DEFAULT 70 CHECK(defence BETWEEN 0 AND 100),
  environment INTEGER NOT NULL DEFAULT 70 CHECK(environment BETWEEN 0 AND 100),
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS v3_settlement_state_realm_idx
  ON v3_settlement_state(realm_id);

INSERT OR IGNORE INTO v3_settlement_state(settlement_id,realm_id,name,stability,supplies,defence,environment,updated_at,version)
VALUES
  ('concord-spire','aether','Concord Spire',70,70,70,70,0,1),
  ('elderbough-enclave','verdant','Elderbough Enclave',70,70,70,70,0,1),
  ('cinderhold','pyra','Cinderhold',70,70,70,70,0,1),
  ('pearlharbor','tide','Pearlharbor',70,70,70,70,0,1),
  ('stormwatch','sky','Stormwatch',70,70,70,70,0,1),
  ('nightglass-citadel','umbra','Nightglass Citadel',70,70,70,70,0,1),
  ('glaciershield','frost','Glaciershield',70,70,70,70,0,1);
