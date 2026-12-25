# FK-TG-007 · Purchase notifications · 2026-12-25
Base 3a6c019 plus local TG-005/006. Local implementation, no real sends.
- FK-TG-007-R01 / C01. Explicit opt-in from linked Telegram, category preferences, private recipient, revoke by disable/unlink/source logout.
- FK-TG-007-R02 / C02. Price watch hit, confirmed target, new round awaiting re-confirmation, distribution, new matching local listing. No history on activation. Fail closed on partial reads.
- FK-TG-007-R03 / C03. Scheduled polling with member permissions, bounded batch, rate limit, atomic duplicate suppression and no private details in messages.
FK-TG-007-T01 implement and verify against synthetic services, FK-TG-007-E01 local results. FK-TG-007-T02 separate release and real verification pending. No new external access, credentials, production DB changes or paid services. Revert scoped diff only. Sources FK-TG-006, network-client.js, purchase lifecycle, price watch, opportunities and rounds SQL.
