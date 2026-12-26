import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sessionConfig} from '../../scripts/build/session-config.mjs';
const source="{serverSession:false,url:'https://abcdefghijklmnopqrst.supabase.co',publishableKey:'sb_publishable_test'}";
const env={CF_PAGES:'1',FOLKOOP_SERVER_SESSION:'1',SUPABASE_URL:'https://abcdefghijklmnopqrst.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test',SESSION_KEY:'a'.repeat(64)};
test('static and unconfigured builds retain memory-only mode',()=>{assert.equal(sessionConfig(source,{}),source);assert.equal(sessionConfig(source,{CF_PAGES:'1'}),source);});
test('configured Pages build activates without exposing encryption key',()=>{const result=sessionConfig(source,env);assert.match(result,/serverSession:true/);assert.ok(!result.includes(env.SESSION_KEY));});
test('activation fails closed on wrong host, missing key or provider mismatch',()=>{for(const change of [{CF_PAGES:'0'},{SESSION_KEY:''},{SUPABASE_URL:'https://zzzzzzzzzzzzzzzzzzzz.supabase.co'},{SUPABASE_PUBLISHABLE_KEY:'sb_publishable_other'}])assert.throws(()=>sessionConfig(source,{...env,...change}));});
test('Telegram OAuth and manual linking require separate opt-ins on Pages',()=>{
 const flags={...env,FOLKOOP_TELEGRAM_OIDC:'1',FOLKOOP_TELEGRAM_LINK:'1'};
 assert.doesNotMatch(sessionConfig(source,{...flags,FOLKOOP_SERVER_SESSION:'0'}),/telegram/);
 assert.doesNotMatch(sessionConfig(source,{...flags,FOLKOOP_TELEGRAM_OIDC:''}),/telegram/);
 assert.match(sessionConfig(source,flags),/telegramOAuthEnabled:true,telegramLinkEnabled:true/);
});
test('web client fixes the provider and callback and leaves Google available',async()=>{
 await import('../../apps/web/network-client.js');
 const cfg={enabled:true,url:env.SUPABASE_URL,publishableKey:'sb_publishable_testonly12345',serverSession:true,telegramOAuthEnabled:true,googleOAuthEnabled:true,oauthRedirectUrl:'https://folkoop.pages.dev/auth-callback.html'};
 const client=globalThis.FolkoopNetwork.client(cfg);
 const url=new URL(client.telegramOAuthUrl());
 assert.equal(url.origin,cfg.url);
 assert.equal(url.searchParams.get('provider'),'custom:telegram');
 assert.equal(url.searchParams.get('redirect_to'),cfg.oauthRedirectUrl);
 assert.equal(new URL(client.googleOAuthUrl()).searchParams.get('provider'),'google');
 for(const patch of [{serverSession:false},{telegramOAuthEnabled:false},{oauthRedirectUrl:'https://other.example/'}])
  assert.throws(()=>globalThis.FolkoopNetwork.client({...cfg,...patch}).telegramOAuthUrl(),/DISABLED/);
});

test('private linking trial does not open standalone Telegram registration',async()=>{
 await import('../../apps/web/network-client.js');
 const cfg={enabled:true,url:env.SUPABASE_URL,publishableKey:'sb_publishable_testonly12345',serverSession:true,oauthRedirectUrl:'https://folkoop.pages.dev/auth-callback.html'};
 const client=globalThis.FolkoopNetwork.client(cfg,{transport:async()=>Response.json({id:'11111111-1111-4111-8111-111111111111',expiresAt:Date.now()+60000,telegramPilot:true})});
 assert.equal(client.telegramPilot,false);
 await client.restore();
 assert.equal(client.telegramPilot,true);
 assert.throws(()=>client.telegramOAuthUrl(),/DISABLED/);
 await client.logout();
 assert.equal(client.telegramPilot,false);
});
