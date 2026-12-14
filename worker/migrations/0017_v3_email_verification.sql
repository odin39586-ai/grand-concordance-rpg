-- One-time ownership verification for the reserved founder username.
-- Codes are stored as PBKDF2 hashes and are short-lived and attempt-limited.
CREATE TABLE IF NOT EXISTS v3_email_verifications (
  email TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 5),
  created_at INTEGER NOT NULL,
  last_sent_at INTEGER NOT NULL,
  verified_at INTEGER
);
CREATE INDEX IF NOT EXISTS v3_email_verifications_expiry_idx ON v3_email_verifications(expires_at);
