-- Phase 14: persistent realm-wide seasonal spectacles and event guardians.
CREATE TABLE IF NOT EXISTS v3_event_spectacles (
  event_id TEXT PRIMARY KEY REFERENCES v3_named_events(event_id) ON DELETE CASCADE,
  boss_id TEXT NOT NULL,
  boss_name TEXT NOT NULL,
  realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  max_health INTEGER NOT NULL CHECK(max_health BETWEEN 1000 AND 1000000),
  health INTEGER NOT NULL CHECK(health BETWEEN 0 AND max_health),
  phase INTEGER NOT NULL DEFAULT 1 CHECK(phase BETWEEN 1 AND 3),
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','defeated','ended')),
  started_at INTEGER NOT NULL,
  completed_at INTEGER
);
CREATE TABLE IF NOT EXISTS v3_event_spectacle_contributions (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES v3_event_spectacles(event_id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL UNIQUE,
  damage INTEGER NOT NULL CHECK(damage BETWEEN 100 AND 500),
  created_at INTEGER NOT NULL,
  UNIQUE(event_id,user_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_event_spectacle_contributions_event
ON v3_event_spectacle_contributions(event_id,created_at);
CREATE TABLE IF NOT EXISTS v3_event_cosmetic_unlocks (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cosmetic_id TEXT NOT NULL,
  event_id TEXT NOT NULL REFERENCES v3_named_events(event_id),
  unlocked_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,cosmetic_id)
);
