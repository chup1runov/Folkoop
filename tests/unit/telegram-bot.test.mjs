import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReply, handleWebhook } from '../../scripts/telegram/bot.mjs';
const update = { update_id: 1, message: { chat: { id: 123, type: 'private' }, from: { is_bot: false, language_code: 'ru' }, text: '/start' } };
const secret = 'local-test-secret-not-a-real-key-123';
function req(body = JSON.stringify(update), key = secret) {
  return new Request('https://example.test/webhook', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Telegram-Bot-Api-Secret-Token': key }, body });
}
test('private entry offers same site in app and browser without copying payload', () => {
  const reply = buildReply({ ...update, message: { ...update.message, text: '/start private_token' } });
  assert.equal(reply.reply_markup.inline_keyboard[0][0].web_app.url, 'https://folkoop.pages.dev/');
  assert.equal(reply.reply_markup.inline_keyboard[1][0].url, 'https://folkoop.pages.dev/');
  assert.ok(!JSON.stringify(reply).includes('private_token'));
  assert.match(reply.text, /не создаёт аккаунт/);
});
test('ignores group, bot, edited message, arbitrary text and invalid chat', () => {
  for (const patch of [{ chat: { id: -1, type: 'group' } }, { from: { is_bot: true } }, { text: 'hello' }, { text: '/subscribe' }, { chat: { id: '123', type: 'private' } }])
    assert.equal(buildReply({ ...update, message: { ...update.message, ...patch } }), null);
  assert.equal(buildReply({ edited_message: update.message }), null);
});
test('help and language fallback', () => {
  for (const language_code of ['ru', 'sv-SE', 'en', 'ar']) {
    const reply = buildReply({ ...update, message: { ...update.message, text: '/help', from: { is_bot: false, language_code } } });
    assert.equal(reply.method, 'sendMessage');
  }
});
test('rejects unsafe app URLs', () => {
  for (const site of ['http://example.test', 'https://user:pass@example.test', 'https://example.test/?token=secret', 'javascript:alert(1)'])
    assert.throws(() => buildReply(update, site));
});
test('webhook fails closed and responds without outbound network', async () => {
  assert.equal((await handleWebhook(req(), {})).status, 503);
  assert.equal((await handleWebhook(req('{}', 'wrong'), { secret })).status, 401);
  assert.equal((await handleWebhook(req('{'), { secret })).status, 400);
  assert.equal((await handleWebhook(req('{}'), { secret })).status, 400);
  assert.equal((await handleWebhook(req('x'.repeat(65537)), { secret })).status, 413);
  assert.equal((await handleWebhook(new Request('https://example.test'), { secret })).status, 405);
  const response = await handleWebhook(req(), { secret });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).method, 'sendMessage');
});
test('private purchase and deals launch only the fixed app, no injected arguments',()=>{
 const call=text=>buildReply({...update,message:{...update.message,text}}).reply_markup.inline_keyboard;
 const id='12345678-1234-4123-a123-123456789abc';
 for(const [text,route] of [['/deals','deals'],['/start buy_'+id,'buy_'+id]]){
  const k=call(text),url='https://folkoop.pages.dev/?fk_tg='+route;
  assert.equal(k[0][0].web_app.url,url);
  assert.equal(k[1][0].url,url);
 }
 for(const bad of ['buy_'+id+'?token=x','buy_bad','buy_'+id+' extra','https://invalid.test'])
  assert.equal(call('/start '+bad)[0][0].web_app.url,'https://folkoop.pages.dev/');
 assert.equal(call('/start')[2][0].web_app.url,call('/deals')[0][0].web_app.url);
});
