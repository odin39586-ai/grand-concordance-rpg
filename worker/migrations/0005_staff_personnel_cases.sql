-- Executive-reviewed personnel termination case queue.
CREATE TABLE IF NOT EXISTS staff_personnel_cases (
  id TEXT PRIMARY KEY,
  target_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  requested_by TEXT NOT NULL REFERENCES users(id),
  branch TEXT NOT NULL CHECK(branch IN ('moderation','administration')),
  reason TEXT NOT NULL,
  evidence_ref TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  decided_by TEXT REFERENCES users(id),
  decision_note TEXT,
  created_at INTEGER NOT NULL,
  decided_at INTEGER
);
CREATE INDEX IF NOT EXISTS staff_personnel_cases_status_idx
  ON staff_personnel_cases(status,created_at);
CREATE UNIQUE INDEX IF NOT EXISTS staff_personnel_cases_one_pending_idx
  ON staff_personnel_cases(target_user_id) WHERE status='pending';
