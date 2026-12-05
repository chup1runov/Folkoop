import { handleWebhook } from '../../../scripts/telegram/bot.mjs';
import { webhookSecret } from '../../../scripts/telegram/secret.mjs';
export async function onRequest({ request, env }) {
  if (request.method === 'GET') return Response.json(
    { service: 'folkoop-telegram', version: 1 },
    { headers: { 'Cache-Control': 'no-store' } });
  let secret;
  try { secret = await webhookSecret(env.TELEGRAM_BOT_TOKEN); }
  catch { return Response.json({ error: 'not_configured' }, { status: 503 }); }
  return handleWebhook(request, { secret });
}
