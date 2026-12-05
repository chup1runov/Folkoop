import { test } from 'node:test';
import assert from 'node:assert/strict';
import { configureBot } from '../../scripts/telegram/configure.mjs';
import { webhookSecret } from '../../scripts/telegram/secret.mjs';
import { onRequest } from '../../functions/api/telegram/webhook.js';
const token = '123456789:' + 'test_fixture_not_a_live_token_123456';
const env = { CF_PAGES: '1', CF_PAGES_BRANCH: 'main', TELEGRAM_BOT_TOKEN: token };
const url = 'https://folkoop.pages.dev/api/telegram/webhook';
const json = x => Response.json(x);
function mock({ username = 'folkoopbot', old = '', deployed = true, fail = '' } = {}) {
  const calls = [];
  const send = async (target, options = {}) => {
    calls.push({ target, options });
    if (target === url) {
      if (!deployed) return new Response('Not ready', { status: 503 });
      return onRequest({ request: new Request(target, options), env });
    }
    const method = target.split('/').pop();
    if (method === fail) throw new Error('Failure contains secret: ' + token);
    const result = method === 'getMe' ? { username, is_bot: true } :
      method === 'getWebhookInfo' ? { url: calls.some(x => x.target.endsWith('/setWebhook')) ? url : old } :
      method === 'getChatMenuButton' ? { web_app: { url: 'https://folkoop.pages.dev/' } } : true;
    return json({ ok: true, result });
  };
  return { calls, send };
}
test('Pages health is public, bot updates fail closed without credentials', async () => {
  const health = await onRequest({ request: new Request(url), env: {} });
  assert.deepEqual(await health.json(), { service: 'folkoop-telegram', version: 1 });
  assert.equal((await onRequest({ request: new Request(url, { method: 'POST' }), env: {} })).status, 503);
  assert.equal((await onRequest({ request: new Request(url, { method: 'POST' }), env })).status, 401);
});
test('derived secret is stable, separate from token, and changes on rotation', async () => {
  const first = await webhookSecret(token);
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.equal(first, await webhookSecret(token));
  assert.notEqual(first, await webhookSecret(token + 'x'));
  await assert.rejects(() => webhookSecret('invalid'));
});
test('production setup checks bot, live route and secret before settings; preserves queue', async () => {
  const { calls, send } = mock();
  const result = await configureBot(env, send);
  assert.equal(result.configured, true);
  const setup = calls.find(x => x.target.endsWith('/setWebhook'));
  const body = JSON.parse(setup.options.body);
  assert.equal(body.drop_pending_updates, false);
  assert.deepEqual(body.allowed_updates, ['message']);
  assert.equal(body.url, url);
  assert.equal(body.secret_token, await webhookSecret(token));
  assert.ok(calls.findIndex(x => x.target === url && x.options.method === 'POST') < calls.indexOf(setup));
  assert.ok(!calls.some(x => /sendMessage|deleteWebhook/.test(x.target)));
  assert.ok(!JSON.stringify(result).includes(token));
});
test('setup rejects preview environment, other bot, occupied webhook and undeployed route', async () => {
  const first = mock();
  await assert.rejects(() => configureBot({ ...env, CF_PAGES_BRANCH: 'preview' }, first.send));
  assert.equal(first.calls.length, 0);
  for (const options of [{ username: 'otherbot' }, { old: 'https://other.test/' }, { deployed: false }]) {
    const { send, calls } = mock(options);
    await assert.rejects(() => configureBot(env, send));
    assert.ok(!calls.some(x => /\/set/.test(x.target)));
  }
});
test('setup errors redact upstream messages containing token', async () => {
  const { send } = mock({ fail: 'getMe' });
  await assert.rejects(() => configureBot(env, send), error => !String(error).includes(token));
});
test('Pages webhook returns welcome only with matching derived secret', async () => {
  const request = new Request(url, { method: 'POST', headers: {
    'Content-Type': 'application/json', 'X-Telegram-Bot-Api-Secret-Token': await webhookSecret(token),
  }, body: JSON.stringify({ update_id: 1, message: { chat: { id: 100, type: 'private' },
    from: { is_bot: false, language_code: 'ru' }, text: '/start' } }) });
  const response = await onRequest({ request, env });
  const reply = await response.json();
  assert.equal(reply.method, 'sendMessage');
  assert.ok(!JSON.stringify(reply).includes(token));
});
