CREATE TABLE IF NOT EXISTS v3_player_wallets (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  gold INTEGER NOT NULL DEFAULT 0 CHECK(gold >= 0),
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_guild_treasury_requests (
  id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
  requested_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL CHECK(amount > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  approval_count INTEGER NOT NULL DEFAULT 0 CHECK(approval_count >= 0),
  required_approvals INTEGER NOT NULL DEFAULT 1 CHECK(required_approvals IN (1,2)),
  created_at INTEGER NOT NULL,
  completed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_v3_guild_treasury_requests_guild
ON v3_guild_treasury_requests(guild_id,status,created_at DESC);
CREATE TABLE IF NOT EXISTS v3_guild_treasury_approvals (
  request_id TEXT NOT NULL REFERENCES v3_guild_treasury_requests(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  approved_at INTEGER NOT NULL,
  PRIMARY KEY(request_id,user_id)
);

-- Preserve the financial audit trail when a player account is deleted.
ALTER TABLE v3_guild_treasury_log RENAME TO v3_guild_treasury_log_legacy;
CREATE TABLE v3_guild_treasury_log (
  id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK(amount > 0),
  approvals_json TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL
);
INSERT INTO v3_guild_treasury_log(id,guild_id,actor_user_id,action,amount,approvals_json,created_at)
SELECT id,guild_id,actor_user_id,action,amount,approvals_json,created_at FROM v3_guild_treasury_log_legacy;
DROP TABLE v3_guild_treasury_log_legacy;
