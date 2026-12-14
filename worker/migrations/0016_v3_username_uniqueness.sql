-- Enforce case-insensitive username uniqueness for all new writes.
-- Triggers avoid failing migration if legacy data already contains case-only duplicates;
-- they prevent additional collisions without silently renaming existing accounts.
CREATE TRIGGER IF NOT EXISTS users_username_case_insensitive_insert
BEFORE INSERT ON users
WHEN EXISTS (SELECT 1 FROM users WHERE username = NEW.username COLLATE NOCASE)
BEGIN
  SELECT RAISE(ABORT, 'username already exists');
END;

CREATE TRIGGER IF NOT EXISTS users_username_case_insensitive_update
BEFORE UPDATE OF username ON users
WHEN EXISTS (SELECT 1 FROM users WHERE username = NEW.username COLLATE NOCASE AND id <> NEW.id)
BEGIN
  SELECT RAISE(ABORT, 'username already exists');
END;
