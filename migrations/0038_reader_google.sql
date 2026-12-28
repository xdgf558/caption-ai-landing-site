-- Identities are attached to a reader, never joined by email at sign-in.
CREATE TABLE IF NOT EXISTS reader_google_identities (
  google_sub TEXT PRIMARY KEY NOT NULL,
  account_id INTEGER NOT NULL UNIQUE REFERENCES reader_accounts(id) ON DELETE CASCADE,
  linked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- One short-lived digest per valid Google response. Never store an ID token.
CREATE TABLE IF NOT EXISTS reader_google_receipts (
  nonce TEXT PRIMARY KEY NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS reader_google_receipts_expiry ON reader_google_receipts(expires_at);
