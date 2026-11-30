-- Sign in with Google. An account made through Google has no password, and an account can be linked to one Google
-- account, found again by Google's stable user id ("sub") even if the address on the Google account changes.
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
ALTER TABLE users ADD COLUMN google_sub TEXT;
CREATE UNIQUE INDEX users_google_sub_uq ON users (google_sub);
