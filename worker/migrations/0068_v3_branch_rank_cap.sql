-- Branch progression API and rank ladders support ranks 1-100.
-- Preserve every existing player record while removing the older 1-50 ceiling.
ALTER TABLE v3_branch_progress RENAME TO v3_branch_progress_legacy;

CREATE TABLE v3_branch_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  branch TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0 CHECK(xp >= 0),
  branch_rank INTEGER NOT NULL DEFAULT 1 CHECK(branch_rank BETWEEN 1 AND 100),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,branch)
);

INSERT INTO v3_branch_progress(user_id,branch,xp,branch_rank,updated_at)
SELECT user_id,branch,xp,branch_rank,updated_at
FROM v3_branch_progress_legacy;

DROP TABLE v3_branch_progress_legacy;
