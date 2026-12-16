-- Persistent vehicle travel requests with one active journey per player.
CREATE TABLE IF NOT EXISTS v3_vehicle_travel_requests (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  vehicle_id TEXT NOT NULL,
  from_realm TEXT NOT NULL CHECK(from_realm IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  to_realm TEXT NOT NULL CHECK(to_realm IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  departed_at INTEGER NOT NULL,
  arrives_at INTEGER NOT NULL CHECK(arrives_at >= departed_at),
  status TEXT NOT NULL CHECK(status IN ('traveling','arrived','cancelled')),
  result_json TEXT NOT NULL,
  PRIMARY KEY(user_id,request_id),
  CHECK(from_realm <> to_realm)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_v3_vehicle_one_active_trip ON v3_vehicle_travel_requests(user_id) WHERE status='traveling';
CREATE INDEX IF NOT EXISTS idx_v3_vehicle_travel_history ON v3_vehicle_travel_requests(user_id,departed_at DESC);
