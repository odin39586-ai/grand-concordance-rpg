-- Keep campaign completion records separate for Light and Dark story progression.
CREATE TABLE IF NOT EXISTS v3_campaign_mission_claims (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  campaign TEXT NOT NULL CHECK(campaign IN ('light','dark')),
  mission_id TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,campaign,mission_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_campaign_claims_progress
  ON v3_campaign_mission_claims(user_id,campaign,mission_id);
