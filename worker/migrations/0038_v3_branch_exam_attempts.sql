-- Persistent audit history for faction branch promotion examinations.
CREATE TABLE IF NOT EXISTS v3_branch_exam_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  branch TEXT NOT NULL,
  target_rank INTEGER NOT NULL CHECK(target_rank BETWEEN 2 AND 100),
  score INTEGER NOT NULL CHECK(score BETWEEN 0 AND 5),
  total INTEGER NOT NULL DEFAULT 5 CHECK(total = 5),
  passed INTEGER NOT NULL CHECK(passed IN (0,1)),
  attempted_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_v3_branch_exam_attempts_player
  ON v3_branch_exam_attempts(user_id,branch,attempted_at DESC);
