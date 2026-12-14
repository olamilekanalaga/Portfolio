-- Additive migration; never resets existing research, portfolio or card data.
CREATE TABLE IF NOT EXISTS connect_schema (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS connect_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL DEFAULT 0,
  body TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
-- Aggregate counts only: no IPs, user agents, visitor IDs or browsing histories.
CREATE TABLE IF NOT EXISTS connect_daily (
  day TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('nfc', 'qr', 'other')),
  event TEXT NOT NULL CHECK (event IN ('visit', 'portfolio', 'linkedin', 'x', 'telegram', 'cv', 'contact', 'meeting')),
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, source, event)
);
CREATE TABLE IF NOT EXISTS connect_media (
  id TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  data BYTEA NOT NULL,
  created_at TEXT NOT NULL
);
-- Owner login throttle, keyed by a fixed account identifier, not visitor identity.
CREATE TABLE IF NOT EXISTS connect_login_limits (
  bucket TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0
);
