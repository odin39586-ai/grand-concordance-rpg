ALTER TABLE v3_guilds
ADD COLUMN experience INTEGER NOT NULL DEFAULT 0 CHECK(experience >= 0);
ALTER TABLE v3_guild_duties
ADD COLUMN completed_at INTEGER;
CREATE INDEX IF NOT EXISTS idx_v3_guild_duties_member_daily
ON v3_guild_duties(guild_id,assigned_to,created_at DESC);
