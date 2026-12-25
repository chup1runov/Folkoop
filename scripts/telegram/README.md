# @folkoopbot — operator setup

The bot opens the SAME https://folkoop.pages.dev/ site. No Telegram account linking,
registration, automatic participation or notification subscriptions are implemented.
Website functionality and existing login remain independent. Command copy ru/sv/en
is draft; other languages fall back to English.

## FK-TG-005 local changes (not activated)
Private /deals and /start buy_UUID lead to the existing price feed and a purchase invitation. Opening the link grants no access. The browser removes launch parameters before analytics. Telegram identity is not used for login. After release verify native clients and register /deals separately. No webhook reconfiguration needed for handling the command.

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

## FK-TG-006 local only
Optional access to a current FOLKOOP session. Requires private D1 0001 and 0002, the existing production bot secret and session key, and a fresh signed Mini App launch. Link in Settings after pilot login. Unlink from Settings or sign out of the source session. A new alias replaces the previous alias. The challenge is sent only on explicit request. No background alerts. Do not enable until native account switching, revocation, retention and privacy review are complete. No credentials in launch URLs or logs.

## FK-TG-007 · local scheduled alerts
No deployed trigger. Before release, review the additional scheduled Worker's access to private D1 and existing production secrets with the owner. Never commit credentials. Apply D1 migrations 0001–0003 in order to an isolated test binding first. For the scheduled module use cloudflare/wrangler.telegram.example.toml as a template with main pointing at telegram-cron.mjs. The runtime requires SESSIONS, SESSION_KEY, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and TELEGRAM_BOT_TOKEN as for Pages. No service role. No public fetch route. Keep the trigger disabled until opt-in, deletion, device switching and real delivery have been reviewed. To stop dispatch, disable the trigger before reverting. Do not drop production data.

Poll up to two due subscriptions per five-minute tick; this is small pilot capacity, not a latency guarantee. Price means a user's watch hit. Volume means the current round’s confirmed quantity has reached the lot target. Terms means pending assent on a later round. Pickup means distribution started, still uncollected. Nearby uses text matches in listing location and title, no GPS. Only current snapshots are observed. Results that appear and disappear between polls can be missed. Never retry ambiguous sends; explicit 429 defers retry and 403 unsubscribes. Secret rotation, delivery privacy and capacity need review before launch.

## Release FK-TG-008 · supersedes the proposed FK-TG-007 deployment
Only Pages accesses D1 and the bot. The standalone timer has no fetch route, receives only a timer signing key and signs the current timestamp. Pages verifies that signature and claims the timestamp at most once in migration 0004. A successful scheduled check records completion and verifies the /deals menu against @folkoopbot. No user messages during setup. Disable the timer schedule to stop background sends. Never bind a database or bot credentials to this timer. Production requires D1 migrations 0001–0004. A different signed Telegram identity cannot restore the previous visit automatically.
