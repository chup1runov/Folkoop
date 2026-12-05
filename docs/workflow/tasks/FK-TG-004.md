# FK-TG-004 — connect @folkoopbot to the existing site

2026-12-05. Owner requests free setup and secure token storage. Base main 5185855;
clean isolated checkout telegram-bot-20261205, branch codex/telegram-bot-20261205.
Reuses locally implemented FK-TG-003 command handler from reconciled-20261106.
No Telegram identity binding, member imports, notification subscription or DB changes.

## Acceptance fixed before implementation
- FK-TG-004-R01 / C01: production Pages route serves authenticated Telegram updates;
  /start and /help offer existing site and Mini App. Independent web entry preserved.
- FK-TG-004-R02 / C02: token only in Cloudflare production encrypted secret;
  missing token fails closed; domain-separated HMAC webhook secret; bounded bodies,
  no token, Telegram payload or upstream exception logging, no secrets in public assets.
- FK-TG-004-R03 / C03: explicitly invoked setup verifies exact bot username and live
  route before configuration, preserves pending updates, never sends messages;
  website build command unchanged in source. No paid services or new resources.
- FK-TG-004-R04 / C04: targeted tests, build checks, deployment and real bot evidence
  recorded separately; wiki updated and old journal preserved.

## Plan/self-review
T01: port only handler/tests, add Pages adapter and token-derived webhook secret.
T02: separately invoked configure script for production Cloudflare build environment;
verify getMe, existing webhook, live route, then commands/menu/webhook and readback.
T03: local checks, publish narrow patch, observe CI/Pages. T04: user saves token in
Cloudflare, redeploy, invoke setup once using temporary build-command suffix, restore
normal build command. Verify real /start and menu after user supplies secure setup.
Self-review: no permanent public setup endpoint; no bot token in browser. Setup is
an explicit operator action, not an automatic side effect of every website build.
Webhook response delivery cannot be proven from HTTP success; test in actual bot.
If credentials/login unavailable, finish code and record pending activation.

## Sources
https://core.telegram.org/bots/api (setWebhook, getWebhookInfo, setChatMenuButton)
https://developers.cloudflare.com/pages/functions/bindings/#secrets
https://developers.cloudflare.com/pages/configuration/build-configuration/
Read 2026-12-05. Existing Foundation scope unchanged; previous Telegram prototype
remains local and is not copied into production.

## Evidence
FK-TG-004-T01: local implementation/checks, FK-TG-004-E01 in
[results.json](../evidence/FK-TG-004/results.json).
FK-TG-004-T02: production activation and real Telegram verification pending.
583 tests passed; shell build and public-asset audit passed. Self-review only.
