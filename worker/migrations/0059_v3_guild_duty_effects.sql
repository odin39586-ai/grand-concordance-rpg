-- Phase 12: guild duty completions grant bounded, expiring guild/workshop effects.
CREATE TABLE IF NOT EXISTS v3_guild_duty_effects (
  duty_id TEXT PRIMARY KEY REFERENCES v3_guild_duties(id) ON DELETE CASCADE,
  guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
  effect_type TEXT NOT NULL CHECK(effect_type IN ('guild_xp_bonus','workshop_xp_bonus')),
  effect_value INTEGER NOT NULL CHECK(effect_value BETWEEN 1 AND 10),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL CHECK(expires_at>created_at)
);
CREATE INDEX IF NOT EXISTS idx_v3_guild_duty_effects_active
ON v3_guild_duty_effects(guild_id,effect_type,expires_at);
