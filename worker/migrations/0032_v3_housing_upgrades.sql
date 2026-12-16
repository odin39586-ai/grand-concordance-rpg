-- Persistent house levels and idempotent home/farm upgrade projects.
ALTER TABLE v3_housing_plots ADD COLUMN house_level INTEGER NOT NULL DEFAULT 1 CHECK(house_level BETWEEN 1 AND 10);
CREATE TABLE IF NOT EXISTS v3_housing_project_requests (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  plot_id TEXT NOT NULL,
  operation TEXT NOT NULL CHECK(operation IN ('house-upgrade','farm-upgrade')),
  result_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,request_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_housing_project_requests_plot ON v3_housing_project_requests(user_id,plot_id,created_at);
