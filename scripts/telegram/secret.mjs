// Derive a separate webhook credential; the bot token never goes into webhook URLs.
export async function webhookSecret(token) {
  if (typeof token !== 'string' || !/^\d{5,20}:[A-Za-z0-9_-]{30,100}$/.test(token))
    throw new Error('telegram_not_configured');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(token),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const value = await crypto.subtle.sign('HMAC', key,
    new TextEncoder().encode('folkoop:telegram:webhook:v1'));
  return Array.from(new Uint8Array(value), x => x.toString(16).padStart(2, '0')).join('');
}
