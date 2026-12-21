-- Phase 12: guild activity tracking and auditable leadership succession.
ALTER TABLE v3_guild_members
ADD COLUMN last_active_at INTEGER NOT NULL DEFAULT 0;
UPDATE v3_guild_members SET last_active_at=joined_at WHERE last_active_at=0;

CREATE TABLE IF NOT EXISTS v3_guild_leadership_history (
 id TEXT PRIMARY KEY,
 guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
 previous_warden_user_id TEXT NOT NULL,
 new_warden_user_id TEXT NOT NULL,
 reason TEXT NOT NULL CHECK(reason IN ('manual','inactivity')),
 created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_v3_guild_leadership_history
ON v3_guild_leadership_history(guild_id,created_at DESC);
