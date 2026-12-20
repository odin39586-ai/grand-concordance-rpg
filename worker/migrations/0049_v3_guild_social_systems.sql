-- Phase 12: guild invitations, alliances, workshops and moderated-rate community chat.
CREATE TABLE IF NOT EXISTS v3_guild_invitations (
  id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
  inviter_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  invitee_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','declined','revoked','expired')),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL CHECK(expires_at>created_at),
  responded_at INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_v3_guild_one_pending_invite
ON v3_guild_invitations(guild_id,invitee_user_id) WHERE status='pending';
CREATE INDEX IF NOT EXISTS idx_v3_guild_invitee_inbox
ON v3_guild_invitations(invitee_user_id,status,created_at DESC);

CREATE TABLE IF NOT EXISTS v3_guild_alliances (
  id TEXT PRIMARY KEY,
  guild_a_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
  guild_b_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
  proposed_by TEXT NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','active','declined','ended')),
  created_at INTEGER NOT NULL,
  responded_at INTEGER,
  CHECK(guild_a_id<guild_b_id),
  UNIQUE(guild_a_id,guild_b_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_guild_alliance_status
ON v3_guild_alliances(status,created_at DESC);

CREATE TABLE IF NOT EXISTS v3_guild_workshops (
  guild_id TEXT PRIMARY KEY REFERENCES v3_guilds(id) ON DELETE CASCADE,
  level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 10),
  experience INTEGER NOT NULL DEFAULT 0 CHECK(experience>=0),
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS v3_guild_workshop_contributions (
  request_id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  gold_amount INTEGER NOT NULL CHECK(gold_amount BETWEEN 1 AND 100000),
  experience_awarded INTEGER NOT NULL CHECK(experience_awarded=gold_amount),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_v3_guild_workshop_contributions
ON v3_guild_workshop_contributions(guild_id,created_at DESC);

CREATE TABLE IF NOT EXISTS v3_guild_messages (
  id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL REFERENCES v3_guilds(id) ON DELETE CASCADE,
  sender_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  sender_name TEXT NOT NULL,
  body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 500),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_v3_guild_messages_recent
ON v3_guild_messages(guild_id,created_at DESC);
