-- Optional. Deleting the link (including source logout) removes preferences.
CREATE TABLE IF NOT EXISTS telegram_alerts (
 subject TEXT PRIMARY KEY REFERENCES telegram_links(subject) ON DELETE CASCADE,
 revision TEXT UNIQUE NOT NULL, sealed TEXT NOT NULL,
 due INTEGER NOT NULL, last_sent INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS telegram_alert_due ON telegram_alerts(due);
