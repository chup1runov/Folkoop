// Entry layer only: no identity binding, subscriptions or domain mutations.
const copy = {
  ru: ['FOLKOOP — люди и дела рядом. Вместе — покупки и проекты. Центр — сообщества и встречи. Город — местные возможности. Открой приложение или познакомься с ним через историю Муры. Запуск бота не создаёт аккаунт и не включает напоминания.', 'Открыть FOLKOOP', 'Открыть сайт'],
  sv: ['FOLKOOP samlar människor och gemensamma initiativ. Tillsammans: inköp och projekt. Centrum: gemenskaper och träffar. Staden: lokala möjligheter. Öppna appen eller lär känna den genom Muras berättelse. Att starta boten skapar inget konto och aktiverar inga påminnelser.', 'Öppna FOLKOOP', 'Öppna webbplatsen'],
  en: ['FOLKOOP connects people and shared activities. Together: purchases and projects. Center: communities and meetings. City: local opportunities. Open the app or explore Mura’s story. Starting this bot does not create an account or enable reminders.', 'Open FOLKOOP', 'Open website'],
};
export function buildReply(update, site = 'https://folkoop.pages.dev/') {
  const m = update?.message;
  if (!m || m.chat?.type !== 'private' || m.from?.is_bot !== false ||
      !Number.isSafeInteger(m.chat.id) || m.chat.id <= 0 ||
      !['/start', '/help'].includes(m.text?.trim().split(/\s+/)[0])) return null;
  const url = new URL(site);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw new Error('Invalid public app URL');
  const [text, app, web] = copy[m.from.language_code?.split('-')[0]] || copy.en;
  return { method: 'sendMessage', chat_id: m.chat.id, text,
    reply_markup: { inline_keyboard: [
      [{ text: app, web_app: { url: url.href } }],
      [{ text: web, url: url.href }],
    ] } };
}

export async function handleWebhook(request, { secret, site } = {}) {
  const response = (body, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
  if (request.method !== 'POST') return response({ error: 'method_not_allowed' }, 405);
  if (typeof secret !== 'string' || !/^[A-Za-z0-9_-]{32,256}$/.test(secret))
    return response({ error: 'not_configured' }, 503);
  if (request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== secret)
    return response({ error: 'unauthorized' }, 401);
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))
    return response({ error: 'invalid_content_type' }, 415);
  const reader = request.body?.getReader();
  if (!reader) return response({ error: 'invalid_update' }, 400);
  let bytes = 0;
  const chunks = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 65536) { await reader.cancel(); return response({ error: 'too_large' }, 413); }
      chunks.push(value);
    }
    const buffer = new Uint8Array(bytes);
    let offset = 0;
    for (const chunk of chunks) { buffer.set(chunk, offset); offset += chunk.byteLength; }
    const update = JSON.parse(new TextDecoder().decode(buffer));
    if (!Number.isSafeInteger(update?.update_id) || update.update_id < 0)
      return response({ error: 'invalid_update' }, 400);
    return response(buildReply(update, site) || { ok: true });
  } catch { return response({ error: 'invalid_update_or_configuration' }, 400); }
}
