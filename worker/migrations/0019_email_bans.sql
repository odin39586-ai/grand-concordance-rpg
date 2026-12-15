CREATE TABLE IF NOT EXISTS email_bans (
  email TEXT PRIMARY KEY,
  reason TEXT NOT NULL,
  banned_by TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
