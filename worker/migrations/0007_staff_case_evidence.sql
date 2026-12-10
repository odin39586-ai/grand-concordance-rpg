-- Private staff evidence attachment metadata; binary objects remain in private Supabase Storage.
CREATE TABLE IF NOT EXISTS staff_case_evidence (
 id TEXT PRIMARY KEY,
 case_id TEXT NOT NULL REFERENCES staff_personnel_cases(id) ON DELETE CASCADE,
 object_path TEXT NOT NULL UNIQUE,
 file_name TEXT NOT NULL,
 content_type TEXT NOT NULL,
 byte_size INTEGER NOT NULL,
 uploaded_by TEXT NOT NULL REFERENCES users(id),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 reviewed_by TEXT REFERENCES users(id),
 reviewed_at INTEGER,
 deleted_at INTEGER,
 created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_case_evidence_case_idx ON staff_case_evidence(case_id,created_at);
