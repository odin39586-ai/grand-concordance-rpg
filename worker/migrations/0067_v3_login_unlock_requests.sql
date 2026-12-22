-- Version 3 account login throttling and staff-reviewed unlock requests.
CREATE TABLE IF NOT EXISTS v3_login_attempts (
  identity_hash TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts >= 0),
  window_started INTEGER NOT NULL,
  locked_until INTEGER NOT NULL DEFAULT 0,
  last_ip_hash TEXT,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_v3_login_attempts_lock
  ON v3_login_attempts(locked_until);

CREATE TABLE IF NOT EXISTS v3_account_unlock_requests (
  request_id TEXT PRIMARY KEY,
  identity_hash TEXT NOT NULL,
  identifier TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','approved','rejected')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  reviewed_by TEXT REFERENCES users(id),
  review_note TEXT
);
CREATE INDEX IF NOT EXISTS idx_v3_account_unlock_requests_status
  ON v3_account_unlock_requests(status,created_at DESC);
