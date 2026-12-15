-- Store Cloudflare-observed IP history per account and founder-managed network bans.
CREATE TABLE IF NOT EXISTS account_ip_addresses (
  ip_address TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  last_seen INTEGER NOT NULL,
  PRIMARY KEY (ip_address, user_id)
);
CREATE INDEX IF NOT EXISTS account_ip_addresses_user_idx
  ON account_ip_addresses(user_id, last_seen DESC);
CREATE TABLE IF NOT EXISTS ip_bans (
  ip_address TEXT PRIMARY KEY,
  reason TEXT NOT NULL,
  banned_by TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
