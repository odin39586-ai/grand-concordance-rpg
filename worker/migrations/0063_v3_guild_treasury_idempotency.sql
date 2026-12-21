-- Replay protection for player-funded treasury deposits and officer withdrawal requests.
ALTER TABLE v3_guild_treasury_requests ADD COLUMN request_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_v3_guild_treasury_request_key
ON v3_guild_treasury_requests(guild_id,requested_by,request_key)
WHERE request_key IS NOT NULL;

ALTER TABLE v3_guild_treasury_log ADD COLUMN request_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_v3_guild_treasury_log_request_key
ON v3_guild_treasury_log(guild_id,actor_user_id,action,request_key)
WHERE request_key IS NOT NULL;
