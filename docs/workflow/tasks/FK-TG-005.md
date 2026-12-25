# FK-TG-005 · Telegram purchase entry
Owner accepted Telegram stage, 2026-12-25. Baseline dc41024. Local only.
- FK-TG-005-R01 / C01. Private /deals and /start buy_UUID open a fixed destination, ignore arbitrary payloads, preserve /help and browser entry.
- FK-TG-005-R02 / C02. Share only a lot ID. Clean Telegram launch fragments before routing, keep browser auth independent, no implicit join or commitment.
- FK-TG-005-R03 / C03. Exercise launch in Chromium and WebKit. Record what still needs native Telegram and real authentication.
FK-TG-005-T01 implement and verify entry. FK-TG-005-T02 separately design opt-in identity and notification lifecycle. No bot setup, user messages, database changes or publishing. Revert only scoped diff. Sources FK-TG-004, Telegram Bot Features deep linking, network-purchase-actions.js, email-link.js.
FK-TG-005-E01 [Local evidence](../evidence/FK-TG-005/results.json)
