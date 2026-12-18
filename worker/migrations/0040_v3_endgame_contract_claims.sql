-- One claim per daily/weekly endgame contract period and account.
CREATE TABLE IF NOT EXISTS v3_endgame_contract_claims (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  contract_id TEXT NOT NULL,
  period_key TEXT NOT NULL,
  xp_awarded INTEGER NOT NULL CHECK(xp_awarded > 0),
  attempt_ids_json TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,contract_id,period_key)
);
CREATE INDEX IF NOT EXISTS idx_v3_endgame_contract_claims_user_period
  ON v3_endgame_contract_claims(user_id,period_key,contract_id);
