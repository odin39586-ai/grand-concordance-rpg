-- Server-calculated movement telemetry for solo mission attempts.
CREATE TABLE IF NOT EXISTS v3_mission_movement (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attempt_id TEXT NOT NULL,
  x REAL NOT NULL DEFAULT 0.5 CHECK(x BETWEEN 0.01 AND 0.99),
  y REAL NOT NULL DEFAULT 0.82 CHECK(y BETWEEN 0.04 AND 0.99),
  last_input_at INTEGER NOT NULL,
  steps INTEGER NOT NULL DEFAULT 0 CHECK(steps >= 0),
  distance REAL NOT NULL DEFAULT 0 CHECK(distance >= 0),
  sprint_seconds REAL NOT NULL DEFAULT 0 CHECK(sprint_seconds >= 0),
  moving_seconds REAL NOT NULL DEFAULT 0 CHECK(moving_seconds >= 0),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,attempt_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_mission_movement_attempt
  ON v3_mission_movement(attempt_id,user_id);
