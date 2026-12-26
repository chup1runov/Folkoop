import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createSessionHandler} from '../../server/auth/session.mjs';
const uid='11111111-1111-4111-8111-111111111111';
function fixture({refreshStatus=200,redirectPath=null}={}){
 const sql=new DatabaseSync(':memory:');sql.exec(readFileSync('cloudflare/migrations/0001_sessions.sql','utf8'));
 const env={SESSION_KEY:'ab'.repeat(32),SUPABASE_URL:'https://abcdefghijklmnopqrst.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_testonly',SESSIONS:{prepare(s){return {bind(...args){const stmt=sql.prepare(s);return {async run(){return {meta:{changes:Number(stmt.run(...args).changes)}};},async all(){return {results:stmt.all(...args)};},async first(){return stmt.get(...args)||null;}};}}}}};
 let time=1000000000000, refreshes=0;
 const calls=[];
 const options={clock:()=>time,fetch:async(url,opts)=>{calls.push({url,...opts});
  assert.equal(opts.redirect,'manual','Workers-compatible requests must never follow redirects');
  if(redirectPath&&url.includes(redirectPath))return new Response(null,{status:302,headers:{Location:'https://untrusted.example/'}});
  if(url.startsWith('https://api.telegram.org/'))return Response.json({ok:true});
  if(url.includes('/token?')){if(refreshStatus!==200)return Response.json({message:'invalid refresh token'},{status:refreshStatus});refreshes++;await new Promise(r=>setTimeout(r,10));return Response.json({access_token:'private-access-'+refreshes,refresh_token:'private-refresh-'+refreshes,expires_in:3600});}
  if(url.includes('fk_purchase_price_watches?'))return Response.json([],{headers:{'Content-Range':'*/0'}});
  if(url.endsWith('/user'))return Response.json({id:uid,email_confirmed_at:'2026-01-01'});
  if(url.includes('/logout'))return new Response(null,{status:204});
  return Response.json(url.includes('fk_profiles')?[{id:uid}]:true,{headers:{'Content-Range':'0-0/1'}});
 }};
 const handler=createSessionHandler(options);
 async function req(path='/session',{method='GET',body,cookie,owner,origin='https://local.example'}={}){return handler(new Request('https://local.example/api/network'+path,{method,headers:{origin,...(owner?{'X-Folkoop-Account':owner}:{}),'Content-Type':'application/json',...(cookie?{cookie}:{})},body:body?JSON.stringify(body):undefined}),env);}
 async function login(){const res=await req('/session',{method:'POST',body:{access_token:'original-access',refresh_token:'original-refresh',invite:'',acceptance:{termsAccepted:true,privacyAcknowledged:true}}});assert.equal(res.status,200);return res.headers.get('set-cookie').split(';')[0];}
 return {sql,env,calls,req,login,options,advance:n=>time+=n,refreshes:()=>refreshes};
}
test('opaque HttpOnly session restores identity and proxies RLS JWT without exposing credentials',async()=>{
 const f=fixture(),cookie=await f.login();assert.match(cookie,/__Host-folkoop-session=[a-f0-9]{64}$/);
 const row=f.sql.prepare('select * from sessions').get();assert(!row.sealed.includes('private'));assert(!cookie.includes(row.id));
 const response=await f.req('/session',{cookie});assert.deepEqual(await response.json(),{id:uid,expiresAt:1000604800000});assert.equal(response.headers.get('cache-control'),'no-store');
 const r=await f.req('/rest/v1/fk_profiles?select=id',{cookie});assert.equal(r.status,200);assert.equal(r.headers.get('content-range'),'0-0/1');assert.equal(f.calls.at(-1).headers.Authorization,'Bearer private-access-1');
 assert.equal((await f.req('/rest/v1/fk_profiles')).status,401);
});
test('strict origin and explicit consent; arbitrary proxy targets denied',async()=>{
 const f=fixture();assert.equal((await f.req('/session',{method:'POST',origin:'https://evil.example',body:{}})).status,403);
 assert.equal((await f.req('/session',{method:'POST',body:{access_token:'x',refresh_token:'1234567890'}})).status,403);
 const cookie=await f.login();assert.equal((await f.req('/auth/v1/admin/users',{cookie})).status,404);
 assert.equal((await f.req('/rest/v1/fk_profiles',{cookie,method:'POST',body:{}})).status,404);
});
test('parallel expiry refresh uses one lease; logout revokes server access',async()=>{
 const f=fixture(),cookie=await f.login();f.advance(3600000);
 const responses=await Promise.all([f.req('/session',{cookie}),f.req('/session',{cookie})]);assert(responses.every(r=>r.status===200));assert.equal(f.refreshes(),2);
 const out=await f.req('/session',{method:'DELETE',cookie});assert.equal(out.status,200);assert.match(out.headers.get('set-cookie'),/Max-Age=0/);
 assert.equal((await f.req('/session',{cookie})).status,401);assert.equal(f.sql.prepare('select count(*) n from sessions').get().n,0);
});
test('expiry, invalid cookies and missing configuration fail closed',async()=>{
 const f=fixture(),cookie=await f.login();f.advance(8*86400000);assert.equal((await f.req('/session',{cookie})).status,401);
 assert.equal((await f.req('/session',{cookie:'__Host-folkoop-session=bad'})).status,401);
 delete f.env.SESSION_KEY;assert.equal((await f.req('/session',{cookie})).status,503);
});
test('all-device logout removes both server sessions, individual logout only its own',async()=>{
 const f=fixture(),one=await f.login(),two=await f.login();await f.req('/session',{method:'DELETE',cookie:one});assert.equal((await f.req('/session',{cookie:two})).status,200);
 await f.login();await f.req('/session?all=1',{method:'DELETE',cookie:two});assert.equal(f.sql.prepare('select count(*) n from sessions').get().n,0);
});

test('unexpected failure logs only a fixed stage, never credentials or exception detail',async()=>{
 const seen=[],original=console.error;console.error=(...args)=>seen.push(args);
 try{
  const f=fixture();f.env.SESSIONS.prepare=()=>{throw new Error('private-secret-from-driver');};
  const response=await f.req('/session',{method:'POST',body:{access_token:'original-access',refresh_token:'original-refresh',invite:'',acceptance:{termsAccepted:true,privacyAcknowledged:true}}});
  assert.equal(response.status,503);assert.deepEqual(await response.json(),{message:'SESSION_UNAVAILABLE'});
  assert.deepEqual(seen,[['SESSION_FAILURE','persist']]);
 }finally{console.error=original;}
});

test('default runtime fetch retains its global receiver for Workers',async()=>{
 const original=globalThis.fetch;let called=false;
 globalThis.fetch=async function(){assert.equal(this,globalThis);called=true;return Response.json({message:'invalid'},{status:401});};
 try{
  const handler=createSessionHandler(),f=fixture();
  const response=await handler(new Request('https://local.example/api/network/session',{method:'POST',headers:{origin:'https://local.example','Content-Type':'application/json'},body:JSON.stringify({access_token:'original-access',refresh_token:'original-refresh',invite:'',acceptance:{termsAccepted:true,privacyAcknowledged:true}})}),f.env);
  assert.equal(called,true);assert.equal(response.status,401);
 }finally{globalThis.fetch=original;}
});

test('rejected refresh requires a new link, transient upstream failure does not become expiry',async()=>{
 for(const [status,expected] of [[400,401],[503,503]]){const f=fixture({refreshStatus:status});const response=await f.req('/session',{method:'POST',body:{access_token:'original-access',refresh_token:'original-refresh',invite:'',acceptance:{termsAccepted:true,privacyAcknowledged:true}}});assert.equal(response.status,expected);assert.equal(f.sql.prepare('select count(*) n from sessions').get().n,0);}
});

 test('upstream redirects fail closed at login and authenticated proxy without following Location',async()=>{
  const loginFixture=fixture({redirectPath:'/auth/v1/user'});
  const res=await loginFixture.req('/session',{method:'POST',body:{access_token:'original-access',refresh_token:'original-refresh',invite:'',acceptance:{termsAccepted:true,privacyAcknowledged:true}}});
  assert.equal(res.status,502);assert.deepEqual(await res.json(),{message:'UPSTREAM_REDIRECT_REJECTED'});assert.equal(loginFixture.calls.length,1);
  assert.equal(loginFixture.sql.prepare('select count(*) n from sessions').get().n,0);
  const f=fixture({redirectPath:'fk_profiles'}),cookie=await f.login();
  const response=await f.req('/rest/v1/fk_profiles',{cookie});assert.equal(response.status,502);assert.equal(response.headers.get('location'),null);
  assert(f.calls.every(call=>new URL(call.url).hostname==='abcdefghijklmnopqrst.supabase.co'));
 });
test('a stale tab cannot read, write or revoke the replacement cookie account',async()=>{
 const f=fixture(),cookie=await f.login(),owner='22222222-2222-4222-8222-222222222222',before=f.calls.length;
 for(const [path,method] of [['/rest/v1/fk_profiles','GET'],['/rest/v1/rpc/fk_save_profile_checked','POST'],['/session?all=1','DELETE']]){
  const res=await f.req(path,{cookie,owner,method,body:method==='POST'?{}:undefined});
  assert.equal(res.status,401);assert.equal(res.headers.get('set-cookie'),null);
 }
 assert.equal(f.calls.length,before);
 assert.equal((await f.req('/rest/v1/fk_profiles',{cookie,owner:uid})).status,200);
 assert.equal((await f.req('/session',{cookie,owner:uid,method:'DELETE'})).status,200);
});

import {createHmac} from 'node:crypto';
function mini(){
 const f=fixture();
 f.sql.exec(readFileSync('cloudflare/migrations/0002_telegram.sql','utf8'));
 f.sql.exec(readFileSync('cloudflare/migrations/0003_telegram_alerts.sql','utf8'));
 f.env.TELEGRAM_BOT_TOKEN='123456:'+ 'a'.repeat(35);
 const sign=(t=1000000000,id=1234)=>{
  const user=JSON.stringify({id,language_code:'ru'});
  const key=createHmac('sha256','WebAppData').update(f.env.TELEGRAM_BOT_TOKEN).digest();
  const hash=createHmac('sha256',key).update('auth_date='+t+'\nuser='+user).digest('hex');
  return new URLSearchParams({user,auth_date:t,hash}).toString();
 };
 const call=(body,cookie,owner=uid)=>f.req('/telegram',{method:'POST',body,cookie,owner});
 async function verify(op,cookie,initData){
  const first=await call({op,initData},cookie);
  assert.equal(first.status,200);
  const {challenge}=await first.json();
  const code=JSON.parse(f.calls.at(-1).body).text.match(/\d{8}/)[0];
  const body={op,initData,challenge,code};
  const res=await call(body,cookie);
  assert.equal(res.status,200);
  assert.equal((await call(body,cookie)).status,403);
  return res.headers.get('set-cookie')?.split(';')[0];
 }
 return {...f,call,sign,verify};
}
test('Mini App: explicit pairing, new session alias and immediate unlink',async()=>{
 const f=mini(),owner=await f.login();
 await f.verify('link',owner,f.sign());
 f.advance(31000);
 const alias=await f.verify('login',null,f.sign(1000000031));
 assert.match(alias,/=tg-[a-f0-9]{64}$/);
 assert.equal((await f.req('/session',{cookie:alias})).status,200);
 assert.equal((await f.call({op:'unlink'},owner)).status,200);
 assert.equal((await f.req('/session',{cookie:alias})).status,401);
 assert.equal((await f.req('/session',{cookie:owner})).status,200);
});
test('Telegram rejects invalid or stale launches and consumes a wrong attempt',async()=>{
 const f=mini(),cookie=await f.login();
 for(const initData of [f.sign(999999699),f.sign(1000000099),f.sign()+'&user=x',f.sign()+'a',f.sign().replace('1234','9999')]){
  assert.equal((await f.call({op:'link',initData},cookie)).status,403);
 }
 const body={op:'link',initData:f.sign()};
 assert.equal((await f.call(body,cookie,'different')).status,401);
 assert.equal((await f.call(body,null)).status,401);
 const {challenge}=await (await f.call(body,cookie)).json();
 const code=JSON.parse(f.calls.at(-1).body).text.match(/\d{8}/)[0];
 assert.equal((await f.call({...body,challenge,code:code==='00000000'?'11111111':'00000000'},cookie)).status,403);
 assert.equal((await f.call({...body,challenge,code},cookie)).status,403);
 assert.equal((await f.call(body,cookie)).status,429);
});
test('source logout revokes Telegram alias, normal alias logout keeps the source',async()=>{
 const f=mini(),owner=await f.login();
 await f.verify('link',owner,f.sign());
 f.advance(31000);
 const first=await f.verify('login',null,f.sign(1000000031));
 assert.equal((await f.req('/session',{method:'DELETE',cookie:first})).status,200);
 assert.equal((await f.req('/session',{cookie:first})).status,401);
 assert.equal((await f.req('/session',{cookie:owner})).status,200);
 f.advance(31000);
 const next=await f.verify('login',null,f.sign(1000000062));
 assert.equal((await f.req('/session',{method:'DELETE',cookie:owner})).status,200);
 assert.equal((await f.req('/session',{cookie:next})).status,401);
 assert.equal(f.sql.prepare('select count(*) n from telegram_links').get().n,0);
});
test('Telegram challenge expires and cannot move between sessions',async()=>{
 const f=mini(),cookie=await f.login(),other=await f.login();
 const body={op:'link',initData:f.sign()};
 const {challenge}=await (await f.call(body,cookie)).json();
 const code=JSON.parse(f.calls.at(-1).body).text.match(/\d{8}/)[0];
 assert.equal((await f.call({...body,challenge,code},other)).status,403);
 f.advance(121000);
 assert.equal((await f.call({...body,challenge,code},cookie)).status,403);
 assert.equal(f.sql.prepare('select count(*) n from telegram_links').get().n,0);
});

import {tick} from '../../cloudflare/telegram-cron.mjs';
test('explicit alerts only, encrypted address, concurrent claim, cooldown, dedup and revocation',async()=>{
 const f=mini(),owner=await f.login();
 await f.verify('link',owner,f.sign());
 const status=await (await f.call({op:'status'},owner)).json();
 assert.equal(status.expiresAt,f.sql.prepare('select expires from sessions').get().expires);
 assert.equal(status.alerts,null);
 const sent=[];
 let hits=[{watch_id:'first',hit_at:'now',cooperation_id:uid}];
 const options={clock:f.options.clock,fetch:async(url,params)=>{
  if(url.startsWith('https://api.telegram.org/')){sent.push(JSON.parse(params.body));return Response.json({ok:true});}
  if(url.includes('fk_purchase_price_watches?'))return Response.json(hits,{headers:{'Content-Range':'0-0/1'}});
  return f.options.fetch(url,params);
 }};
 const run=()=>tick(f.env,options);
 assert.deepEqual(await run(),[]);
 const body={op:'alerts',alerts:{types:['price'],lang:'ru',hours:6}};
 assert.equal((await f.call({...body,initData:f.sign(1000000000,55555)},owner)).status,400);
 assert.equal((await f.call({...body,initData:f.sign()},owner)).status,200);
 const rec=f.sql.prepare('select * from telegram_alerts').get();
 assert(!JSON.stringify(rec).includes('"price"'));
 f.advance(301000);
 await Promise.all([run(),run()]);
 assert.equal(sent.length,1);assert.equal(sent[0].chat_id,1234);
 assert(!sent[0].text.includes(uid));
 f.advance(301000);
 assert.deepEqual(await run(),[],'cooldown defers polling');
 hits[0].watch_id='second';f.advance(301000);
 assert.deepEqual(await run(),[],'cooldown defers polling');
 f.advance(21600000);
 assert.deepEqual(await run(),['sent']);
 assert.equal(sent.length,2);
 assert.equal((await f.call({op:'alertsOff'},owner)).status,200);
 f.advance(301000);
 assert.deepEqual(await run(),[]);
});
test('won’t send after unlink during read, retry only explicit Telegram rate limits',async()=>{
 for(const mode of ['unlink','limit','blocked','lost']){
  const f=mini(),owner=await f.login();
  await f.verify('link',owner,f.sign());
  const res=await f.call({op:'alerts',alerts:{types:['price'],hours:24},initData:f.sign()},owner);
  assert.equal(res.status,200);
  let attempts=0;
  const run=()=>tick(f.env,{clock:f.options.clock,fetch:async(url,params)=>{
   if(url.includes('fk_purchase_price_watches?')){
    if(mode==='unlink')await f.call({op:'unlink'},owner);
    return Response.json([{cooperation_id:uid,hit_at:'now',watch_id:'hit'}],{headers:{'Content-Range':'0-0/1'}});
   }
   if(!url.startsWith('https://api.telegram.org/'))return f.options.fetch(url,params);
   attempts++;
   if(mode==='lost')throw Error('unknown network result');
   if(mode==='blocked')return Response.json({ok:false},{status:403});
   if(mode==='limit'&&attempts===1)return Response.json({parameters:{retry_after:600}},{status:429});
   return Response.json({ok:true});
  }});
  f.advance(301000);
  assert.deepEqual(await run(),[{unlink:'revoked',blocked:'failed',lost:'failed',limit:'limited'}[mode]]);
  f.advance(301000);assert.deepEqual(await run(),[]);
  f.advance(301000);assert.deepEqual(await run(),mode==='limit'?['sent']:[]);
  assert.equal(attempts,mode==='unlink'?0:mode==='limit'?2:1);
 }
});
test('a different Telegram identity cannot automatically restore a previous Mini App visit',async()=>{
 const f=mini(),owner=await f.login();
 await f.verify('link',owner,f.sign());
 const same=await f.call({op:'resume',initData:f.sign()},owner,null);
 assert.deepEqual(await same.json(),{matched:true});
 const other=await f.call({op:'resume',initData:f.sign(1000000000,55555)},owner,null);
 assert.equal(other.status,401);
 assert.match(other.headers.get('set-cookie'),/Max-Age=0/);
});
test('OIDC no-email access requires verified provider identity, consent and pilot RPC',async()=>{
 const f=mini(),origin='https://folkoop.pages.dev';
 let who={id:uid,user_metadata:{provider:'custom:telegram'}};
 const send=f.options.fetch;
 const handle=createSessionHandler({...f.options,fetch:(url,opts)=>url.endsWith('/user')?Response.json(who):send(url,opts)});
 const login=(accepted=true)=>handle(new Request(origin+'/api/network/session',{method:'POST',headers:{origin,'Content-Type':'application/json'},
  body:JSON.stringify({access_token:'test-access',refresh_token:'test-refresh',invite:'',acceptance:{termsAccepted:accepted,privacyAcknowledged:true}})}),f.env);
 f.env.FOLKOOP_TELEGRAM_OIDC='1';
 assert.equal((await login()).status,401);
 who.identities=[{provider:'custom:telegram',user_id:'different',id:'subject'}];
 assert.equal((await login()).status,401);
 who.identities[0].user_id=uid;
 assert.equal((await login(false)).status,403);
 f.env.FOLKOOP_TELEGRAM_OIDC='0';
 assert.equal((await login()).status,401);
 f.env.FOLKOOP_TELEGRAM_OIDC='1';
 const first=await login();
 assert.equal(first.status,200);
 const cookie=first.headers.get('set-cookie').split(';')[0];
 const resume=initData=>handle(new Request(origin+'/api/network/telegram',{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify({op:'resume',initData})}),f.env);
 const identity=who.identities[0];
 who.user_metadata.id=1234;
 identity.identity_data={sub:'1234'};
 assert.equal((await resume(f.sign())).status,401);
 identity.identity_data={sub:'opaque',custom_claims:{id:'1234'}};
 assert.equal((await resume(f.sign())).status,200);
 identity.identity_data={id:1234};
 assert.equal((await resume(f.sign())).status,200);
 assert.equal((await resume(f.sign(999999000))).status,403);
 assert.equal((await resume(f.sign(undefined,4321))).status,401);
 assert.equal(f.sql.prepare('select count(*) as n from telegram_links').get().n,0);
 f.advance(8*86400000);
 assert.equal((await resume(f.sign(1000000000+8*86400))).status,401);
 assert.equal(f.calls.filter(c=>c.url.includes('fk_claim_pilot_invite')).length,1);
});
test('OIDC linking binds source account and checks redirect host',async()=>{
 const f=fixture(),cookie=await f.login(),origin='https://folkoop.pages.dev';
 let destination='https://unrelated.example/';
 const send=f.options.fetch;
 const handle=createSessionHandler({...f.options,fetch:(url,opts)=>url.includes('/identities/authorize?')?Response.json({url:destination}):send(url,opts)});
 const link=owner=>handle(new Request(origin+'/api/network/telegram',{method:'POST',headers:{origin,cookie,'X-Folkoop-Account':owner,'Content-Type':'application/json'},body:JSON.stringify({op:'oidcLink'})}),f.env);
 f.env.FOLKOOP_TELEGRAM_OIDC='1';
 assert.equal((await link(uid)).status,403);
 f.env.FOLKOOP_TELEGRAM_LINK='1';
 assert.equal((await link('different')).status,401);
 assert.equal((await link(uid)).status,502);
 destination='https://oauth.telegram.org/auth';
 assert.deepEqual(await (await link(uid)).json(),{url:destination});
});

test('closed Telegram trial is limited to the configured existing profile on Pages',async()=>{
 const f=fixture(),cookie=await f.login(),origin='https://folkoop.pages.dev';
 const send=f.options.fetch;
 const handle=createSessionHandler({...f.options,fetch:(url,opts)=>url.includes('/identities/authorize?')?Response.json({url:'https://oauth.telegram.org/auth'}):send(url,opts)});
 const call=(op,owner=uid)=>handle(new Request(origin+'/api/network/'+(op?'telegram':'session'),{method:op?'POST':'GET',headers:{origin,cookie,'X-Folkoop-Account':owner,'Content-Type':'application/json'},body:op?JSON.stringify({op}):undefined}),f.env);
 f.env.FOLKOOP_TELEGRAM_PILOT_ID='22222222-2222-4222-8222-222222222222';
 assert.equal((await (await call()).json()).telegramPilot,undefined);
 assert.equal((await call('oidcLink')).status,403);
 f.env.FOLKOOP_TELEGRAM_PILOT_ID=uid;
 assert.equal((await (await call()).json()).telegramPilot,true);
 assert.equal((await (await f.req('/session',{cookie})).json()).telegramPilot,undefined);
 assert.equal((await call('oidcLink','different')).status,401);
 assert.equal((await call('oidcLink')).status,200);
 delete f.env.FOLKOOP_TELEGRAM_PILOT_ID;
 assert.equal((await call('oidcLink')).status,403);
});
