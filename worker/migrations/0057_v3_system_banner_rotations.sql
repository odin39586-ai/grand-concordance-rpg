-- Phase 11: first-party rotating banner catalogue. System rows have no player author attribution.
CREATE TABLE IF NOT EXISTS v3_banner_system_definitions (
 banner_id TEXT PRIMARY KEY,
 tier TEXT NOT NULL CHECK(tier IN ('Classic','Supreme','Master')),
 category TEXT NOT NULL CHECK(category IN ('Characters','Weapons','Tools','Armour','Pets')),
 campaign TEXT NOT NULL CHECK(campaign IN ('light','dark','shared')),
 title TEXT NOT NULL,
 starts_at INTEGER NOT NULL,
 ends_at INTEGER NOT NULL CHECK(ends_at>starts_at),
 published_odds_json TEXT NOT NULL,
 reward_pool_json TEXT NOT NULL,
 created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_v3_banner_system_rotation
ON v3_banner_system_definitions(tier,category,campaign,starts_at,ends_at);
