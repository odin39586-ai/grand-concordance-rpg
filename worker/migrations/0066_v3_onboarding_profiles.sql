-- Version 3 revised opening profile. Existing saves and faction identities remain intact.
CREATE TABLE IF NOT EXISTS v3_onboarding_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  profile_json TEXT NOT NULL DEFAULT '{}',
  stage TEXT NOT NULL DEFAULT 'main-character'
    CHECK(stage IN ('main-character','account-banner','starter-companion','faction-selection','branch-selection','academy','complete')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_v3_onboarding_profiles_stage_updated
  ON v3_onboarding_profiles(stage, updated_at);
