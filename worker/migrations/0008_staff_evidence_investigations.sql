-- Executive-reviewed evidence investigations and temporary staff leave.
CREATE TABLE IF NOT EXISTS staff_member_leaves (
  id TEXT PRIMARY KEY,
  target_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  evidence_id TEXT NOT NULL REFERENCES staff_case_evidence(id),
  report_summary TEXT NOT NULL,
  duration_days INTEGER NOT NULL CHECK(duration_days IN (1,7,30)),
  starts_at INTEGER NOT NULL,
  ends_at INTEGER NOT NULL,
  imposed_by TEXT NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','expired')),
  created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS staff_member_leaves_one_active_idx
  ON staff_member_leaves(target_user_id) WHERE status='active';
