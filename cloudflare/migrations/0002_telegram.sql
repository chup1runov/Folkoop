-- Private D1 only. One optional Telegram link per active account and vice versa.
CREATE TABLE IF NOT EXISTS telegram_links (
 subject TEXT PRIMARY KEY, user_id TEXT UNIQUE NOT NULL,
 sid TEXT UNIQUE NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
 grant_id TEXT UNIQUE
);
CREATE TABLE IF NOT EXISTS telegram_proofs (
 proof TEXT PRIMARY KEY, subject TEXT NOT NULL, purpose TEXT NOT NULL,
 challenge TEXT UNIQUE NOT NULL, answer TEXT NOT NULL, created INTEGER NOT NULL,
 used INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS telegram_proof_expiry ON telegram_proofs(created);
CREATE INDEX IF NOT EXISTS telegram_proof_rate ON telegram_proofs(subject,created);
