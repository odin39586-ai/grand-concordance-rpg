-- Server-accepted solo combat action telemetry for Academy proof and after-action reports.
CREATE TABLE IF NOT EXISTS v3_mission_combat_actions (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attempt_id TEXT NOT NULL,
  event_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('attack','signature','guard','evade','heal','ward','focus')),
  accepted_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,event_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_mission_combat_attempt
  ON v3_mission_combat_actions(user_id,attempt_id,action,accepted_at);
