-- Phase 14: persistent, shared realm invasion phases and account-scoped contributions.
CREATE TABLE IF NOT EXISTS v3_realm_invasions (
  event_id TEXT PRIMARY KEY REFERENCES v3_named_events(event_id) ON DELETE CASCADE,
  realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  title TEXT NOT NULL,
  phase INTEGER NOT NULL DEFAULT 1 CHECK(phase BETWEEN 1 AND 3),
  phase_progress INTEGER NOT NULL DEFAULT 0 CHECK(phase_progress BETWEEN 0 AND 9999),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK(status IN ('scheduled','active','repelled','overrun','ended')),
  starts_at INTEGER NOT NULL,
  ends_at INTEGER NOT NULL CHECK(ends_at>starts_at),
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_v3_realm_invasions_status
ON v3_realm_invasions(status,starts_at,ends_at);

CREATE TABLE IF NOT EXISTS v3_realm_invasion_contributions (
  event_id TEXT NOT NULL REFERENCES v3_realm_invasions(event_id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  phase INTEGER NOT NULL CHECK(phase BETWEEN 1 AND 3),
  request_id TEXT NOT NULL,
  contribution INTEGER NOT NULL CHECK(contribution=1000),
  created_at INTEGER NOT NULL,
  PRIMARY KEY(event_id,user_id,phase),
  UNIQUE(user_id,request_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_realm_invasion_contributions_player
ON v3_realm_invasion_contributions(user_id,event_id,phase);
