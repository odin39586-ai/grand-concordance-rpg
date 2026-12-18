CREATE TABLE IF NOT EXISTS v3_archaeology_records (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  site_id TEXT NOT NULL,
  realm_id TEXT NOT NULL,
  discovered_at INTEGER NOT NULL,
  proof_hash TEXT NOT NULL,
  PRIMARY KEY(user_id, site_id)
);

CREATE INDEX IF NOT EXISTS v3_archaeology_records_realm_idx
  ON v3_archaeology_records(user_id, realm_id, discovered_at);

CREATE TABLE IF NOT EXISTS v3_field_camps (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  realm_id TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 3),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id, realm_id)
);
