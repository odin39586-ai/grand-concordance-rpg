-- Bind a successful founder email verification to the browser session that proved mailbox access.
ALTER TABLE v3_email_verifications ADD COLUMN verification_token_hash TEXT;
