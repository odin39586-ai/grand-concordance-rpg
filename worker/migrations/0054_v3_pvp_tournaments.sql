-- Phase 13: scheduled eight-player single-elimination Concordance Cup.
CREATE TABLE IF NOT EXISTS v3_pvp_tournaments (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  opens_at INTEGER NOT NULL,
  closes_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','active','completed','cancelled')),
  max_entries INTEGER NOT NULL DEFAULT 8 CHECK(max_entries=8),
  created_at INTEGER NOT NULL,
  champion_user_id TEXT REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS v3_pvp_tournament_entries (
  tournament_id TEXT NOT NULL REFERENCES v3_pvp_tournaments(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  campaign TEXT NOT NULL CHECK(campaign IN ('light','dark')),
  rating_band INTEGER NOT NULL CHECK(rating_band BETWEEN 0 AND 10),
  loadout_json TEXT NOT NULL,
  seed INTEGER NOT NULL CHECK(seed BETWEEN 1 AND 8),
  status TEXT NOT NULL DEFAULT 'registered' CHECK(status IN ('registered','active','eliminated','champion')),
  joined_at INTEGER NOT NULL,
  PRIMARY KEY(tournament_id,user_id),
  UNIQUE(tournament_id,seed)
);
CREATE TABLE IF NOT EXISTS v3_pvp_tournament_matches (
  tournament_id TEXT NOT NULL REFERENCES v3_pvp_tournaments(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL CHECK(round_number BETWEEN 1 AND 3),
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 4),
  match_id TEXT NOT NULL UNIQUE REFERENCES v3_pvp_matches(id) ON DELETE CASCADE,
  winner_user_id TEXT REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','completed')),
  PRIMARY KEY(tournament_id,round_number,slot)
);
CREATE INDEX IF NOT EXISTS idx_v3_pvp_tournament_entries_user
ON v3_pvp_tournament_entries(user_id,status);
