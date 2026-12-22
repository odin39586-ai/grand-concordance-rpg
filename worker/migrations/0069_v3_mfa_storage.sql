-- Version 3 opt-in MFA storage. Secrets remain encrypted; recovery codes and
-- login challenge tokens are stored only as one-way hashes.
CREATE TABLE IF NOT EXISTS v3_user_mfa (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  secret_ciphertext TEXT,
  secret_iv TEXT,
  pending_secret_ciphertext TEXT,
  pending_secret_iv TEXT,
  pending_expires_at INTEGER,
  enabled_at INTEGER,
  last_totp_step INTEGER NOT NULL DEFAULT -1 CHECK(last_totp_step >= -1),
  failed_attempts INTEGER NOT NULL DEFAULT 0 CHECK(failed_attempts >= 0),
  locked_until INTEGER NOT NULL DEFAULT 0 CHECK(locked_until >= 0),
  updated_at INTEGER NOT NULL,
  CHECK ((secret_ciphertext IS NULL) = (secret_iv IS NULL)),
  CHECK ((pending_secret_ciphertext IS NULL) = (pending_secret_iv IS NULL)),
  CHECK (enabled_at IS NULL OR (secret_ciphertext IS NOT NULL AND secret_iv IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS v3_mfa_recovery_codes (
  code_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  used_at INTEGER,
  UNIQUE(user_id, code_hash)
);
CREATE INDEX IF NOT EXISTS idx_v3_mfa_recovery_user_unused
  ON v3_mfa_recovery_codes(user_id, used_at, created_at);

CREATE TABLE IF NOT EXISTS v3_mfa_login_challenges (
  challenge_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts >= 0),
  last_ip_hash TEXT,
  created_at INTEGER NOT NULL,
  consumed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_v3_mfa_challenges_user_expiry
  ON v3_mfa_login_challenges(user_id, expires_at);
