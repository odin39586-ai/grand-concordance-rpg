-- Phase 13: snapshot guild membership when a territory victory earns league points.
ALTER TABLE v3_pvp_territory_contributions ADD COLUMN guild_id TEXT REFERENCES v3_guilds(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_v3_pvp_territory_guild_season
ON v3_pvp_territory_contributions(guild_id,created_at DESC);
