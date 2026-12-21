-- Phase 14: individual, replay-safe event support activities and rewards.
CREATE TABLE IF NOT EXISTS v3_event_activity_claims (
  event_id TEXT NOT NULL REFERENCES v3_named_events(event_id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_id TEXT NOT NULL CHECK(activity_id IN ('scouting','warding','supplies')),
  request_id TEXT NOT NULL UNIQUE,
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY(event_id,user_id,activity_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_event_activity_claims_user
ON v3_event_activity_claims(user_id,event_id);
