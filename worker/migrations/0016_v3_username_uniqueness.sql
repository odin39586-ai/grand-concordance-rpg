-- Enforce username uniqueness without regard to letter case.
-- This migration intentionally fails if legacy data contains case-only duplicates;
-- reconcile those records before applying rather than silently renaming accounts.
CREATE UNIQUE INDEX IF NOT EXISTS users_username_case_insensitive_unique ON users(username COLLATE NOCASE);
