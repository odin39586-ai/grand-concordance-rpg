-- A player may belong to only one guild at a time.
CREATE UNIQUE INDEX IF NOT EXISTS idx_v3_guild_members_single_guild
ON v3_guild_members(user_id);
