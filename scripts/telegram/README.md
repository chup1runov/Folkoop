# @folkoopbot — operator setup

The bot opens the SAME https://folkoop.pages.dev/ site. No Telegram account linking,
registration, automatic participation or notification subscriptions are implemented.
Website functionality and existing login remain independent. Command copy ru/sv/en
is draft; other languages fall back to English.

## Secure deployment sequence (free plan, no new resources)
1. Publish functions/api/telegram/webhook.js and supporting modules. GET
   https://folkoop.pages.dev/api/telegram/webhook must report service folkoop-telegram,
   version 1. This is a health marker, not proof of bot activation.
2. In Cloudflare → Workers & Pages → folkoop → Settings → Variables and Secrets,
   select Production, add TELEGRAM_BOT_TOKEN as encrypted Secret, paste BotFather
   token directly and save. Never paste into chat, repo, commands or screenshots.
   Do not add it to Preview. Do not change SESSION_KEY or existing bindings.
3. Redeploy normally so the runtime receives the secret. No webhook yet.
4. Temporarily append `&& node scripts/telegram/configure.mjs` to the existing
   Cloudflare production build command and retry the deployment. The script runs
   only under CF_PAGES=1, CF_PAGES_BRANCH=main; confirms @folkoopbot; refuses an
   unrelated webhook; probes the already deployed route with a derived secret;
   configures commands, web-app menu and webhook, preserving queued updates.
5. Restore the original build command after successful readback. The configure
   script is NOT called by the normal build recipe or GitHub Actions.
6. In Telegram send /start to @folkoopbot, test both buttons and /help. Check
   mobile/desktop WebView separately before claiming full Mini App acceptance.

The runtime derives a domain-separated webhook secret with HMAC-SHA256. Telegram
gets that derived value in secret_token, never the bot token in the webhook URL.
No database or user-message logs are added. Webhook reply delivery has no receipt;
real bot verification remains necessary. Repeated commands may repeat a welcome
but never create domain records. Token rotation requires steps 2–5 again.

Rollback: restore prior deployment and remove webhook via a separately authorised
operator procedure; do not delete queued updates. Never echo raw Telegram errors.
Local checks: node --test tests/unit/telegram-*.test.mjs
