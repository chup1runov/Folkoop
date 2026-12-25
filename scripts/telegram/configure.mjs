import { pathToFileURL } from 'node:url';
import { webhookSecret } from './secret.mjs';
const site = 'https://folkoop.pages.dev/';
const webhook = `${site}api/telegram/webhook`;

// Explicit operator command only. No raw upstream errors or URLs containing tokens.
export async function configureBot(env = process.env, send = fetch) {
  if (env.CF_PAGES !== '1' || env.CF_PAGES_BRANCH !== 'main')
    throw new Error('Run only in the production Cloudflare build environment');
  const token = env.TELEGRAM_BOT_TOKEN;
  const secret = await webhookSecret(token);
  async function api(method, body = {}) {
    try {
      const response = await send(`https://api.telegram.org/bot${token}/${method}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), redirect: 'error', signal: AbortSignal.timeout(15000),
      });
      const data = await response.json();
      if (!response.ok || data.ok !== true) throw new Error();
      return data.result;
    } catch { throw new Error(`Telegram ${method} failed; details withheld`); }
  }
  const me = await api('getMe');
  if (me?.username !== 'folkoopbot' || me.is_bot !== true)
    throw new Error('Token does not belong to @folkoopbot');
  const before = await api('getWebhookInfo');
  if (before.url && before.url !== webhook)
    throw new Error('Different existing webhook; review before changing it');
  try {
    const response = await send(webhook, { redirect: 'error', signal: AbortSignal.timeout(15000) });
    const health = await response.json();
    if (!response.ok || health.service !== 'folkoop-telegram' || health.version !== 1)
      throw new Error();
    // Prove the deployed runtime already has this token, without sending a message.
    const probe = await send(webhook, { method: 'POST', redirect: 'error',
      headers: { 'Content-Type': 'application/json', 'X-Telegram-Bot-Api-Secret-Token': secret },
      body: JSON.stringify({ update_id: 0 }), signal: AbortSignal.timeout(15000) });
    if (!probe.ok || (await probe.json()).ok !== true) throw new Error();
  } catch { throw new Error('Deploy route with production secret before configuring bot'); }
  await api('setMyCommands', { commands: [
    { command: 'start', description: 'Open FOLKOOP / Открыть FOLKOOP' },
    { command: 'deals', description: 'Group deals / Выгодные покупки' },
    { command: 'help', description: 'Help / Как это работает' },
  ] });
  await api('setChatMenuButton', { menu_button: { type: 'web_app', text: 'FOLKOOP', web_app: { url: site } } });
  await api('setWebhook', { url: webhook, secret_token: secret,
    allowed_updates: ['message'], max_connections: 5, drop_pending_updates: false });
  const after = await api('getWebhookInfo');
  const menu = await api('getChatMenuButton');
  if (after.url !== webhook || menu?.web_app?.url !== site)
    throw new Error('Configuration readback mismatch');
  return { bot: '@folkoopbot', webhook, menu: site, configured: true };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  configureBot().then(result => console.log(JSON.stringify(result)))
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
