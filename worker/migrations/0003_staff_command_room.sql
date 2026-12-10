-- Staff command room: server-authoritative roles, audit trail, watch, private chat and appeals.
CREATE TABLE IF NOT EXISTS staff_positions (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  branch TEXT NOT NULL,
  assigned_by TEXT NOT NULL,
  assigned_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS staff_access_attempts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started INTEGER NOT NULL,
  locked_until INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS staff_audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  target_id TEXT,
  action TEXT NOT NULL,
  branch TEXT,
  reason TEXT NOT NULL,
  evidence TEXT,
  review_status TEXT NOT NULL DEFAULT 'pending',
  reviewed_by TEXT,
  reviewed_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_audit_logs_created_idx ON staff_audit_logs(created_at DESC);
CREATE TABLE IF NOT EXISTS staff_watch (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  imposed_by TEXT NOT NULL,
  duration_ms INTEGER NOT NULL,
  remaining_ms INTEGER NOT NULL,
  started_at INTEGER NOT NULL,
  paused INTEGER NOT NULL DEFAULT 0,
  reason TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS staff_suspensions (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  suspended_by TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS staff_chat (
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_chat_channel_idx ON staff_chat(channel,created_at DESC);
CREATE TABLE IF NOT EXISTS staff_appeals (
  id TEXT PRIMARY KEY,
  log_id TEXT NOT NULL REFERENCES staff_audit_logs(id),
  appellant_id TEXT NOT NULL REFERENCES users(id),
  statement TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  decided_by TEXT,
  decision TEXT,
  created_at INTEGER NOT NULL,
  decided_at INTEGER
);
CREATE INDEX IF NOT EXISTS staff_appeals_status_idx ON staff_appeals(status,created_at DESC);

CREATE TABLE IF NOT EXISTS staff_player_reports (
  id TEXT PRIMARY KEY,
  reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reported_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  details TEXT NOT NULL,
  evidence_ref TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','in_review','resolved','dismissed')),
  assigned_to TEXT REFERENCES users(id),
  resolution TEXT,
  resolved_by TEXT REFERENCES users(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_player_reports_status_idx ON staff_player_reports(status,created_at DESC);
CREATE INDEX IF NOT EXISTS staff_player_reports_target_idx ON staff_player_reports(reported_user_id,created_at DESC);
