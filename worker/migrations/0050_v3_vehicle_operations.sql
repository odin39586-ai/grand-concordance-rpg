-- Phase 10: replay-safe vehicle repairs and companion crew assignments.
CREATE TABLE IF NOT EXISTS v3_vehicle_operation_requests (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  vehicle_id TEXT NOT NULL REFERENCES v3_vehicle_ownership(id) ON DELETE CASCADE,
  operation TEXT NOT NULL CHECK(operation IN ('repair')),
  result_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,request_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_vehicle_operations_history
ON v3_vehicle_operation_requests(user_id,created_at DESC);

CREATE TABLE IF NOT EXISTS v3_vehicle_crew_assignments (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vehicle_id TEXT NOT NULL REFERENCES v3_vehicle_ownership(id) ON DELETE CASCADE,
  character_slot INTEGER NOT NULL CHECK(character_slot BETWEEN 2 AND 3),
  role TEXT NOT NULL CHECK(role IN ('navigator','engineer','scout')),
  assigned_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,vehicle_id,character_slot),
  UNIQUE(user_id,character_slot),
  FOREIGN KEY(user_id,character_slot) REFERENCES v2_character_roster(user_id,slot) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_v3_vehicle_crew_vehicle
ON v3_vehicle_crew_assignments(user_id,vehicle_id);
