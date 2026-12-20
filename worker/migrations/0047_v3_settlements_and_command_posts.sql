-- Phase 9: persistent command posts, settlement modules, decoration placement and daily services.
CREATE TABLE IF NOT EXISTS v3_housing_modules (
  plot_id TEXT NOT NULL REFERENCES v3_housing_plots(plot_id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 3),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(plot_id,module_id)
);
CREATE TABLE IF NOT EXISTS v3_housing_decorations (
  id TEXT PRIMARY KEY,
  plot_id TEXT NOT NULL REFERENCES v3_housing_plots(plot_id) ON DELETE CASCADE,
  decoration_id TEXT NOT NULL,
  x INTEGER NOT NULL CHECK(x BETWEEN 0 AND 100),
  y INTEGER NOT NULL CHECK(y BETWEEN 0 AND 100),
  rotation INTEGER NOT NULL CHECK(rotation BETWEEN 0 AND 359),
  placed_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS v3_housing_decorations_plot_idx ON v3_housing_decorations(plot_id,placed_at);
CREATE TABLE IF NOT EXISTS v3_command_posts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  plot_id TEXT NOT NULL UNIQUE REFERENCES v3_housing_plots(plot_id) ON DELETE CASCADE,
  campaign TEXT NOT NULL CHECK(campaign IN ('light','dark')),
  branch TEXT NOT NULL,
  blueprint_id TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 5),
  built_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_settlement_services (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service_id TEXT NOT NULL,
  unlocked_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,service_id)
);
CREATE TABLE IF NOT EXISTS v3_settlement_service_claims (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service_id TEXT NOT NULL,
  claim_day TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  result_json TEXT NOT NULL,
  PRIMARY KEY(user_id,service_id,claim_day)
);
