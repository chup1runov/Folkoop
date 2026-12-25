# FK-TG-006 · Opt-in Telegram access to an active session
2026-12-25, 3a6c019 plus local FK-TG-005. Owner requested next stage. Local only.
- FK-TG-006-R01 / C01: validate fresh Telegram proof server-side, request private one-time code only on action. Reject duplicates, replay, account mismatch, expired data.
- FK-TG-006-R02 / C02: link after regular pilot authentication only. Alias bound to source session, no token copying. Revoke on unlink or source logout.
- FK-TG-006-R03 / C03: settings and login on Pages, preserve browser, demo, static host. Synthetic tests only.
FK-TG-006-T01 implementation and FK-TG-006-E01 local evidence. FK-TG-006-T02 deferred D1 deployment, native delivery and notifications. No new accounts, address book, automatic subscription or privileged API. Roll back scoped diff only. Sources server/auth/session.mjs, FK-TG-005, core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app.
