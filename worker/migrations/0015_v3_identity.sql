-- Version 3 account onboarding and campaign identity.
-- A player may choose a campaign/starting branch once; changes require an explicit account reset flow.
CREATE TABLE IF NOT EXISTS v3_player_identity (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  campaign TEXT NOT NULL CHECK(campaign IN ('light','dark')),
  branch TEXT NOT NULL,
  onboarding_stage TEXT NOT NULL DEFAULT 'commander-introduction'
    CHECK(onboarding_stage IN ('commander-introduction','welcome-letter','commander-tour','academy')),
  selected_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS v3_player_identity_campaign_idx ON v3_player_identity(campaign, branch);
