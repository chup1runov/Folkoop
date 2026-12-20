import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const ctx=vm.createContext({URL,crypto:globalThis.crypto,AbortController,setTimeout,clearTimeout});
vm.runInContext(await readFile('apps/web/network-client.js','utf8'),ctx);
vm.runInContext(await readFile('apps/web/network-volume-prices.js','utf8'),ctx);
const N=ctx.FolkoopNetwork;
const cfg={enabled:true,url:'https://abcdefghijklmnopqrst.supabase.co',publishableKey:'sb_publishable_example_for_tests_only'};
const oauthCfg={...cfg,googleOAuthEnabled:true,oauthRedirectUrl:'https://example.test/Folkoop/auth-callback.html'};
const uid='11111111-1111-4111-8111-111111111111',cid='22222222-2222-4222-8222-222222222222';
const acceptance=Object.freeze({termsAccepted:true,privacyAcknowledged:true});
test('opportunity feed sends no city, personal preferences or supplied user and distinguishes errors from empty',async()=>{
 for(const body of [[],[{id:cid,basis:'listing'}],null,{items:[]}]){
  const s=setup(url=>url.endsWith('/rpc/fk_purchase_opportunities')?json(body):null);
  await s.login();
  if(Array.isArray(body))assert.deepEqual(await s.c.purchaseOpportunities(),body);
  else await assert.rejects(s.c.purchaseOpportunities(),e=>e.code==='INVALID_RESPONSE');
  assert.equal(s.calls.filter(c=>c.url.includes('opportunities')).length,1);
  assert.deepEqual(JSON.parse(s.calls.at(-1).body),{});
 }
});

test('savings reads only the current snapshot without a supplied actor or a legacy price fallback',async()=>{
 for(const body of [[],[{id:cid}],null]){
  const s=setup(url=>url.endsWith('/rpc/fk_my_purchase_savings')?json(body):null);
  await s.login();
  if(body)assert.deepEqual(await s.c.myPurchaseSavings(),body);
  else await assert.rejects(s.c.myPurchaseSavings(),e=>e.code==='INVALID_RESPONSE');
  assert.equal(s.calls.filter(c=>c.url.includes('savings')).length,1);
  assert.deepEqual(JSON.parse(s.calls.at(-1).body),{});
 }
});
test('a private watch sends the selected offer revision and previous watch id but no user id or invitation',async()=>{
 const s=setup();await s.login();
 const rev='2026-12-14T09:00:00.123456Z',offer={id:uid,updated_at:rev};
 await s.c.setPriceWatch(cid,offer,'kg',32.01,null);
 assert(s.calls.at(-1).url.endsWith('/rpc/fk_set_purchase_price_watch'));
 assert.deepEqual(JSON.parse(s.calls.at(-1).body),{
  p_cooperation:cid,p_offer:uid,p_offer_updated_at:rev,p_unit:'kg',p_target:32.01,p_expected_watch:null
 });
 await s.c.setPriceWatch(cid,null,'kg',null,uid);
 assert.deepEqual(JSON.parse(s.calls.at(-1).body),{
  p_cooperation:cid,p_offer:null,p_offer_updated_at:null,p_unit:null,p_target:null,p_expected_watch:uid
 });
 const count=s.calls.length;
 for(const v of [0,-5,32.001,NaN,'32',1e9+1])assert.throws(()=>s.c.setPriceWatch(cid,offer,'kg',v),e=>e.code==='INVALID_INPUT');
 assert.throws(()=>s.c.setPriceWatch(cid,{id:uid},'kg',25),e=>e.code==='INVALID_INPUT');
 assert.equal(s.calls.length,count);
});
test('legacy server fallback requires a missing watch relation. No silent retries or stale purchase flag',async()=>{
 for(const [status,code] of [[404,'PGRST205'],[404,'42P01'],[404,'OTHER'],[403,'42P01'],[200,'partial']]){
  const s=setup(url=>url.includes('/fk_purchase_price_watches?')?json(status===200?[]:{code},status):null);
  await s.login();
  if(status===404&&code!=='OTHER')assert.equal(await s.c.myPriceWatches(),null);
  else await assert.rejects(s.c.myPriceWatches());
  const reads=s.calls.filter(x=>x.url.includes('/fk_purchase_price_watches?'));
  assert.equal(reads.length,1);
  assert(reads[0].url.includes('user_id=eq.'+uid));
  assert.equal(s.c.takeCoverageWarnings().length,0);
 }
});
test('meeting outcome and repeat send no actor or copied consent',async()=>{
 const s=setup();await s.login();await s.c.reportMeetingOutcome(cid,1,'held','A note');
 assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_version:1,p_result:'held',p_note:'A note'});
 assert.throws(()=>s.c.reportMeetingOutcome(cid,1,'verified'),e=>e.code==='INVALID_INPUT');
 await s.c.repeatMeeting(cid,{version:1,startsAt:'2030-01-01T12:00Z',endsAt:'2030-01-01T13:00Z'});
 assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_version:1,p_starts_at:'2030-01-01T12:00:00.000Z',p_ends_at:'2030-01-01T13:00:00.000Z'});
});
test('explicit all-device logout revokes globally; normal logout remains local',async()=>{
 const s=setup();await s.login();await s.c.logout({allDevices:true});
 assert(s.calls.some(x=>x.url.endsWith('/auth/v1/logout?scope=global')&&x.method==='POST'));assert.equal(s.c.user(),null);
 await s.login();await s.c.logout();assert(s.calls.some(x=>x.url.endsWith('/auth/v1/logout?scope=local')));
});
test('export traverses bounded actor-filtered pages without claiming a full account copy',async()=>{
 const s=setup((url,o)=>o.headers.Prefer==='count=exact'?new Response(JSON.stringify((url.includes('fk_contribution_terms?')||url.includes('fk_resource_booking_policies?'))?[]:url.includes('fk_meeting_responses?')?[{cooperation_id:cid,version:1,user_id:uid,role:'attendee',terms:null}]:url.includes('fk_project_document_consents?')?[{document_id:cid,cooperation_id:cid,revision:1,user_id:uid,document:null}]:[{synthetic:true}]),{headers:{'content-type':'application/json','content-range':(url.includes('fk_contribution_terms?')||url.includes('fk_resource_booking_policies?'))?'*/0':url.includes('fk_messages?')?'0-0/3':'0-0/1'}}):null);
 await s.login();const result=await s.c.exportOwn();
 assert.equal(result.manifest.sections.length,54);
 assert.ok(Array.isArray(result.cheerHistory));
 assert.ok(Array.isArray(result.personalReceipts));
 assert.ok(Array.isArray(result.peerReviews));
 assert(s.calls.some(x=>x.url.includes('/fk_photos?')&&x.url.includes('author_id=eq.'+uid)));
 assert(Array.isArray(result.photos));
 assert.equal(result.manifest.sections.find(x=>x.collection==='fk_purchase_price_watches').coverage,'visible-query-complete');
 assert(s.calls.some(x=>x.url.includes('/fk_purchase_price_watches?')&&x.url.includes('user_id=eq.'+uid)));
 assert.equal(result.manifest.completeAccountExport,false);assert.equal(result.manifest.atomicSnapshot,false);
 assert.equal(result.manifest.sections.find(x=>x.collection==='fk_messages').coverage,'visible-query-complete');assert.equal(result.manifest.sections.find(x=>x.collection==='fk_messages').returned,3);
 assert.equal(result.manifest.sections.find(x=>x.collection==='fk_profiles').coverage,'visible-query-complete');
 for(const call of s.calls.filter(x=>x.headers.Prefer)){assert(call.url.includes('=eq.'+uid)||call.url.includes('.eq.'+uid));assert.match(call.url,/&limit=(500|1000)/);assert.equal(call.method,'GET');}
 assert.equal(result.stories.length,1);assert.equal(result.storyReports.length,1);
 assert(s.calls.some(x=>x.url.includes('fk_stories?')&&x.url.includes('author_id=eq.'+uid)));
 assert(s.calls.some(x=>x.url.includes('fk_story_reports?')&&x.url.includes('reporter_id=eq.'+uid)));
 assert(!JSON.stringify(result).includes('test-token'));
});
test('export does not infer completeness from a short or empty response without an exact count',async()=>{
 const s=setup();await s.login();const result=await s.c.exportOwn();assert(result.manifest.sections.every(x=>x.coverage==='unknown'&&x.visibleTotal===null));
});
test('export rejects a failed section rather than silently producing an incomplete success',async()=>{
 const s=setup(url=>url.includes('fk_messages?')?json({},403):null);await s.login();await assert.rejects(s.c.exportOwn(),e=>e.code==='DENIED');
});
test('export rejects responses completing after logout',async()=>{
 let release;const s=setup(url=>url.includes('fk_messages?')?new Promise(r=>release=()=>r(json([]))):null);await s.login();const pending=s.c.exportOwn();await s.c.logout();release();await assert.rejects(pending,e=>e.code==='STALE');
});
const policyPayload={p_terms_version:'2026-09-29-v1',p_accept_terms:true,p_privacy_version:'2026-09-29-v1',p_ack_privacy:true};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json'}});
const tierOffer={unitPrice:'8.05',currency:'sek',minQuantity:'10',availableQuantity:'20',deliveryMode:'pickup',deliveryFee:'99'};
const discounts=[{min_quantity:12.125,unit_price:7.25},{min_quantity:20,unit_price:6}];

test('supplier and round queries preserve price schedules, ordering and coverage',async()=>{
 for(const [method,table] of [['purchaseOffers','fk_purchase_offers'],['purchaseRounds','fk_purchase_rounds']]){
  const round=method==='purchaseRounds';
  const record=round?{cooperation_id:cid,round_number:3,price_tiers:discounts,effective_unit_price:6}:{id:cid,price_tiers:discounts};
  const s=setup(url=>url.includes(table+'?')?json([record]):null);
  await s.login();
  const result=await s.c[method](cid);
  assert.deepEqual(result[0],record);
  assert.equal(result.tierSupport,true);
  assert.equal(result.coverage.collection,table);
  assert.deepEqual(Object.keys(result),['0']);
  const params=new URL(s.calls.at(-1).url).searchParams;
  assert.equal(params.get('cooperation_id'),'eq.'+cid);
  assert(params.get('select').split(',').includes('price_tiers'));
  assert.equal(params.get('select').split(',').includes('effective_unit_price'),round);
  assert(params.get('order').startsWith(round?'round_number.desc':'unit_price.asc'));
  if(!round)assert.equal(params.get('withdrawn_at'),'is.null');
 }
});
test('only an explicit undefined tier column allows one legacy GET without tier support',async()=>{
 for(const method of ['purchaseOffers','purchaseRounds']){
  const s=setup(url=>url.includes('price_tiers')?json({code:'42703'},400):null);
  await s.login();const start=s.calls.length;
  const results=await s.c[method](cid);
  assert.equal(results.length,0);
  assert.equal(results.tierSupport,false);
  assert.equal(s.calls.length-start,2);
  const [modern,legacy]=s.calls.slice(-2);
  assert.equal(legacy.method,'GET');
  assert.equal(legacy.url,modern.url.replace('%2Cprice_tiers','').replace('%2Ceffective_unit_price',''));
  for(const [status,code,expected] of [[403,'42501','DENIED'],[400,'42P01','REQUEST_FAILED'],[429,'42703','RATE_LIMIT']]){
   const denied=setup(url=>url.includes('price_tiers')?json({code},status):null);
   await denied.login();const before=denied.calls.length;
   await assert.rejects(denied.c[method](cid),e=>e.code===expected);
   assert.equal(denied.calls.length-before,1);
  }
 }
});
test('offer saves distinguish a legacy request from explicitly setting or clearing tiers',async()=>{
 const s=setup();await s.login();
 const args={p_cooperation:cid,p_unit_price:8.05,p_currency:'SEK',p_min_quantity:10,p_available_quantity:20,p_delivery_mode:'pickup',p_delivery_fee:0,p_lead_time_days:0,p_valid_until:null,p_note:''};
 for(const priceTiers of [undefined,discounts,[]]){
  await s.c.savePurchaseOffer(cid,{...tierOffer,priceTiers});
  const call=s.calls.at(-1),legacy=priceTiers===undefined;
  assert.equal(call.method,'POST');
  assert(call.url.endsWith('/rpc/fk_save_purchase_offer'+(legacy?'':'_tiers')));
  assert.deepEqual(JSON.parse(call.body),legacy?args:{...args,p_price_tiers:priceTiers,p_expected_updated_at:null});
 }
 const expectedUpdatedAt='2026-12-14T08:41:15.423678+00:00';
 await s.c.savePurchaseOffer(cid,{...tierOffer,availableQuantity:'',priceTiers:discounts,expectedUpdatedAt});
 assert.equal(JSON.parse(s.calls.at(-1).body).p_expected_updated_at,expectedUpdatedAt);
 assert.equal(JSON.parse(s.calls.at(-1).body).p_available_quantity,null);
});
test('invalid offer schedules are rejected before transport',async()=>{
 const s=setup();await s.login();const before=s.calls.length;
 const tier=discounts[0];
 for(const priceTiers of [null,{},[null],[{...tier,extra:true}],[{...tier,min_quantity:'12'}],
  [{...tier,min_quantity:10}],[tier,tier],[...discounts].reverse(),[{...tier,min_quantity:20.001}],
  [{...tier,min_quantity:12.1255}],[{...tier,unit_price:7.251}],[{...tier,unit_price:8.05}],[{...tier,unit_price:0}],
  Array.from({length:9},(_,i)=>({min_quantity:11+i,unit_price:8-i/2}))]){
  assert.throws(()=>s.c.savePurchaseOffer(cid,{...tierOffer,priceTiers}),e=>e.code==='INVALID_INPUT');
 }
 for(const change of [{minQuantity:'10.0001'},{unitPrice:8.056},{deliveryMode:'delivery',deliveryFee:1.123}]){
  assert.throws(()=>s.c.savePurchaseOffer(cid,{...tierOffer,priceTiers:[],...change}),e=>e.code==='INVALID_INPUT');
 }
 assert.equal(s.calls.length,before);
});
test('a failed tier write never retries against a legacy API, even when clearing tiers',async()=>{
 for(const priceTiers of [discounts,[]]){
  const s=setup(url=>url.includes('/rpc/fk_save_purchase_offer')?json({code:'42703'},400):null);
  await s.login();const before=s.calls.length;
  await assert.rejects(s.c.savePurchaseOffer(cid,{...tierOffer,priceTiers}),e=>e.code==='REQUEST_FAILED');
  assert.equal(s.calls.length-before,1);
  assert(s.calls.at(-1).url.endsWith('/rpc/fk_save_purchase_offer_tiers'));
 }
});
test('account export keeps the supplier’s own schedule',async()=>{
 const s=setup(url=>url.includes('fk_purchase_offers?provider_id=eq.'+uid)?json([{provider_id:uid,price_tiers:discounts}]):null);
 await s.login();
 assert.deepEqual((await s.c.exportOwn()).purchaseOffers[0].price_tiers,discounts);
});
test('only explicit missing round field retries a purchase read without version columns',async()=>{
 for(const method of ['purchaseProcess','purchaseConfirmations']){
  const s=setup(url=>url.includes('round_token')?json({code:'42703'},400):null);
  await s.login();const start=s.calls.length;
  await s.c[method](cid);
  assert.equal(s.calls.length-start,2);
  assert.match(s.calls.at(-2).url,/round_token/);
  assert.doesNotMatch(s.calls.at(-1).url,/round_token|round_size|proposal_token/);
  const denied=setup(url=>url.includes('round_token')?json({code:'42501'},403):null);
  await denied.login();const before=denied.calls.length;
  await assert.rejects(denied.c[method](cid),e=>e.code==='DENIED');
  assert.equal(denied.calls.length-before,1);
 }
});
test('a replaced purchase never falls back to an old write API',async()=>{
 const s=setup(url=>url.includes('_purchase_round')?json({message:'VERSION_CONFLICT'},400):null);
 await s.login();
 const v={round_number:3,stage:'confirming',round_token:uid,proposal_token:uid};
 const due='2030-01-02T12:30:00Z';
 for(const [command,act] of [
  ['begin',()=>s.c.startPurchaseConfirmation(cid,due,v,cid)],
  ['reply',()=>s.c.confirmPurchaseParticipation(cid,true,'',uid)],
  ['reset',()=>s.c.resetPurchaseConfirmation(cid,uid)],
  ['reopen',()=>s.c.reopenPurchaseRound(cid,uid,due)],
  ['order',()=>s.c.markPurchaseOrdered(cid,{},uid)],
  ['cancel',()=>s.c.cancelPurchase(cid,'New terms',v)]
 ]){
  const count=s.calls.length;
  await assert.rejects(act(),e=>e.code==='VERSION_CONFLICT');
  assert.equal(s.calls.length-count,1);
  const req=s.calls.at(-1),body=JSON.parse(req.body);
  assert.ok(req.url.endsWith('/rpc/fk_'+command+'_purchase_round'));
  assert.equal(body.p_cooperation,cid);
  assert.equal(command==='begin'?body.p_proposal:body.p_round,uid);
  if(command==='cancel')assert.deepEqual([body.p_stage,body.p_number],['confirming',3]);
 }
});
function setup(extra,config=cfg){const calls=[];let now=1000;
 const c=N.client(config,{clock:()=>now,transport:async(url,o)=>{calls.push({url,...o});if(extra){const r=await extra(url,o);if(r)return r;}
 if(url.endsWith('/verify'))return json({access_token:'test-token',expires_in:100,refresh_token:'never-store'});
 if(url.endsWith('/user'))return json({id:uid,email:'synthetic@example.test'});
 if(url.includes('/rpc/'))return json(null);return json([]);
 }});return{c,calls,expire(){now+=200000;},login:(invite='FOLK-TEST-INVITE-01')=>c.verify('synthetic@example.test','123456',invite,acceptance)};}
test('disabled configuration never sends requests',async()=>{const c=N.client({enabled:false},{transport:()=>{throw Error('MUST_NOT_CALL');}});assert(!c.enabled);await assert.rejects(c.requestCode('test@example.test'),e=>e.code==='DISABLED');});
test('configuration fails closed without HTTPS project and publishable key',()=>{for(const change of [{url:'http://abcdefghijklmnopqrst.supabase.co'},{url:'https://attacker.example'},{url:cfg.url+'/other'},{url:cfg.url+'?token=x'},{url:'https://x@abcdefghijklmnopqrst.supabase.co'},{publishableKey:'sb_secret_DO_NOT_SHIP'},{publishableKey:'eyJlegacyJWT'}])assert.throws(()=>N.client({...cfg,...change}),e=>e.code==='CONFIG');});
test('Google OAuth scaffold is disabled unless explicitly configured',()=>{const s=setup();assert.equal(s.c.googleOAuthEnabled,false);assert.throws(()=>s.c.googleOAuthUrl(),e=>e.code==='DISABLED');});
test('Google OAuth URL contains only provider and configured redirect',()=>{const s=setup(null,oauthCfg);assert.equal(s.c.googleOAuthEnabled,true);const u=new URL(s.c.googleOAuthUrl());assert.equal(u.origin,cfg.url);assert.equal(u.pathname,'/auth/v1/authorize');assert.equal(u.searchParams.get('provider'),'google');assert.equal(u.searchParams.get('redirect_to'),oauthCfg.oauthRedirectUrl);assert(!u.href.includes('FOLK-TEST-INVITE'));});
test('OAuth completion verifies user then claims pilot with versioned acceptance',async()=>{const s=setup(null,oauthCfg);await s.c.completeOAuth('x'.repeat(32),3600,'FOLK-TEST-INVITE-01',acceptance);assert.equal(s.c.user().id,uid);assert.equal(s.calls.length,2);assert(s.calls[0].url.endsWith('/auth/v1/user'));assert.equal(s.calls[0].headers.Authorization,'Bearer '+'x'.repeat(32));assert(s.calls[1].url.endsWith('/rest/v1/rpc/fk_claim_pilot_invite'));assert.deepEqual(JSON.parse(s.calls[1].body),{p_code:'FOLK-TEST-INVITE-01',...policyPayload});});
test('OTP request may create an Auth user without secrets in URL',async()=>{const s=setup();await s.c.requestCode('test@example.test');const r=s.calls[0];assert.equal(r.method,'POST');assert.equal(JSON.parse(r.body).create_user,true);assert(!r.url.includes('test@'));assert.equal(r.credentials,'omit');assert.equal(r.cache,'no-store');assert.equal(r.redirect,'error');assert(!r.headers.Authorization);});
test('bad email rejected before transport',async()=>{const s=setup();await assert.rejects(s.c.requestCode('invalid'),e=>e.code==='INVALID_INPUT');assert.equal(s.calls.length,0);});
test('bad OTP rejected before transport',async()=>{const s=setup();await assert.rejects(s.c.verify('test@example.test','abcdef'),e=>e.code==='INVALID_INPUT');assert.equal(s.calls.length,0);});
test('policy acceptance is required before OTP verification transport',async()=>{const s=setup();await assert.rejects(s.c.verify('test@example.test','123456','FOLK-TEST-INVITE-01'),e=>e.code==='POLICY_REQUIRED');assert.equal(s.calls.length,0);});
test('policy acceptance is required before OAuth completion transport',async()=>{const s=setup(null,oauthCfg);await assert.rejects(s.c.completeOAuth('x'.repeat(32),3600,'FOLK-TEST-INVITE-01'),e=>e.code==='POLICY_REQUIRED');assert.equal(s.calls.length,0);});
test('oversized pilot invite rejected before transport',async()=>{const s=setup();await assert.rejects(s.c.verify('test@example.test','123456','x'.repeat(121)),e=>e.code==='INVALID_INPUT');assert.equal(s.calls.length,0);});
test('verification asks Auth for user, claims invite access with policy evidence and exposes no token',async()=>{const s=setup();await s.login();assert.deepEqual(Object.keys(s.c.user()),['id']);assert.equal(s.c.user().id,uid);assert.equal(s.calls.length,3);assert(s.calls[1].url.endsWith('/auth/v1/user'));assert.equal(s.calls[1].headers.Authorization,'Bearer test-token');assert(s.calls[2].url.endsWith('/rest/v1/rpc/fk_claim_pilot_invite'));assert.deepEqual(JSON.parse(s.calls[2].body),{p_code:'FOLK-TEST-INVITE-01',...policyPayload});});
test('existing pilot re-entry still presents the active policy versions',async()=>{const s=setup();await s.login('');assert.deepEqual(JSON.parse(s.calls[2].body),{p_code:'',...policyPayload});});
test('anonymous shared access rejected before transport',async()=>{const s=setup();await assert.rejects(s.c.communities(),e=>e.code==='AUTH_REQUIRED');assert.equal(s.calls.length,0);});
test('shared requests separate user JWT and publishable key',async()=>{const s=setup();await s.login();await s.c.communities();const q=s.calls.at(-1);assert.equal(q.headers.apikey,cfg.publishableKey);assert.equal(q.headers.Authorization,'Bearer test-token');});
test('profile RPC has no caller-selectable user id',async()=>{const s=setup();await s.login();await s.c.saveProfile({id:cid,name:'Alice',skills:'',about:'',listed:false});const v=JSON.parse(s.calls.at(-1).body);assert.deepEqual(Object.keys(v).sort(),['p_about','p_listed','p_name','p_skills']);assert.equal(v.p_listed,false);});
test('post RPC has no caller-selectable author',async()=>{const s=setup();await s.login();await s.c.publish(cid,'A plan');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_community:cid,p_body:'A plan'});});
test('bad IDs and oversized text rejected before transport',async()=>{const s=setup();await s.login();assert.throws(()=>s.c.join('x&user_id=eq.other'),e=>e.code==='INVALID_INPUT');assert.throws(()=>s.c.publish(cid,'x'.repeat(3001)),e=>e.code==='INVALID_INPUT');assert.equal(s.calls.length,3);});
test('invite denial clears the new session with a specific error',async()=>{const s=setup(url=>url.endsWith('/rpc/fk_claim_pilot_invite')?json({message:'PILOT_INVITE_REQUIRED'},403):null);await assert.rejects(s.login(),e=>e.code==='INVITE_REQUIRED');assert.equal(s.c.user(),null);});
test('server policy denial clears the new session with a specific error',async()=>{const s=setup(url=>url.endsWith('/rpc/fk_claim_pilot_invite')?json({message:'PILOT_TERMS_REQUIRED'},403):null);await assert.rejects(s.login(),e=>e.code==='POLICY_REQUIRED');assert.equal(s.c.user(),null);});
test('logout clears memory even on revocation failure',async()=>{const s=setup(url=>url.includes('/logout')?json({error:'SECRET DETAIL'},500):null);await s.login();await assert.rejects(s.c.logout(),e=>e.code==='REQUEST_FAILED'&&!e.message.includes('SECRET'));assert.equal(s.c.user(),null);await assert.rejects(s.c.communities(),e=>e.code==='AUTH_REQUIRED');});
test('expired session requires new login',async()=>{const s=setup();await s.login();s.expire();assert.equal(s.c.user(),null);await assert.rejects(s.c.communities(),e=>e.code==='AUTH_REQUIRED');});
test('401 clears session',async()=>{const s=setup(url=>url.includes('/rest/v1/fk_communities')?json({},401):null);await s.login();await assert.rejects(s.c.communities(),e=>e.code==='AUTH_REQUIRED');assert.equal(s.c.user(),null);});
test('403 differs from a successful empty directory',async()=>{const s=setup(url=>decodeURIComponent(url).includes('/rest/v1/fk_profiles?select=id,name,skills,about&listed=eq.true')?json({},403):null);await s.login();await assert.rejects(s.c.directory(),e=>e.code==='DENIED');});
test('429 does not replay mutations',async()=>{const s=setup(url=>url.endsWith('/otp')?json({},429):null);await assert.rejects(s.c.requestCode('test@example.test'),e=>e.code==='EMAIL_RATE_LIMIT');assert.equal(s.calls.length,1);});
test('HTML rejected as API data',async()=>{const s=setup(url=>url.includes('/rest/v1/fk_communities')?new Response('<html>error</html>'):null);await s.login();await assert.rejects(s.c.communities(),e=>e.code==='INVALID_RESPONSE');});
test('malformed data not treated as empty',async()=>{const s=setup(url=>url.includes('/rest/v1/fk_communities')?json({error:'broken'}):null);await s.login();await assert.rejects(s.c.communities(),e=>e.code==='INVALID_RESPONSE');});
test('inflight reply cannot restore data after logout',async()=>{let release;const s=setup(url=>url.includes('/rest/v1/fk_communities')?new Promise(r=>release=()=>r(json([{name:'Private'}]))):null);await s.login();const pending=s.c.communities();await s.c.logout();release();await assert.rejects(pending,e=>e.code==='STALE');assert.equal(s.c.user(),null);});

test('direct chat RPC derives sender on server and accepts only UUID target',async()=>{const s=setup();await s.login();await s.c.startDirect(cid);const q=s.calls.at(-1);assert(q.url.endsWith('/rest/v1/rpc/fk_start_direct'));assert.deepEqual(JSON.parse(q.body),{p_other:cid});assert.throws(()=>s.c.startDirect('not-a-uuid'),e=>e.code==='INVALID_INPUT');});
test('group chat RPC validates title and deduplicates member ids',async()=>{const s=setup();await s.login();await s.c.createGroupChat('Workshop',[cid,cid]);const q=s.calls.at(-1);assert.deepEqual(JSON.parse(q.body),{p_title:'Workshop',p_members:[cid]});assert.throws(()=>s.c.createGroupChat('x',[cid]),e=>e.code==='INVALID_INPUT');assert.throws(()=>s.c.createGroupChat('Valid',[]),e=>e.code==='INVALID_INPUT');});
test('message RPC has no caller-selectable author and enforces body bound',async()=>{const s=setup();await s.login();await s.c.sendMessage(cid,'hello');const payload=JSON.parse(s.calls.at(-1).body);assert.match(payload.p_command,/^[0-9a-f-]{36}$/);assert.deepEqual({...payload,p_command:undefined},{p_conversation:cid,p_body:'hello',p_command:undefined});assert.throws(()=>s.c.sendMessage(cid,''),e=>e.code==='INVALID_INPUT');assert.throws(()=>s.c.sendMessage(cid,'x'.repeat(4001)),e=>e.code==='INVALID_INPUT');});
test('message report and membership actions validate ids locally',async()=>{const s=setup();await s.login();await s.c.reportMessage(cid,'abuse');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_message:cid,p_reason:'abuse'});assert.throws(()=>s.c.acceptChat('x'),e=>e.code==='INVALID_INPUT');assert.throws(()=>s.c.removeChatMember(cid,'x'),e=>e.code==='INVALID_INPUT');});


test('cooperation creation separates purchase quantity from other kinds',async()=>{const s=setup();await s.login();await s.c.createCooperation({kind:'purchase',title:'Firewood',description:'Together',location:'Göteborg',targetQuantity:'30',unit:'m3'});assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_kind:'purchase',p_title:'Firewood',p_description:'Together',p_location:'Göteborg',p_target_quantity:30,p_unit:'m3'});await s.c.createCooperation({kind:'project',title:'Workshop',description:'',location:'',targetQuantity:'99',unit:'kg'});assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_kind:'project',p_title:'Workshop',p_description:'',p_location:'',p_target_quantity:null,p_unit:''});});
test('cooperation client rejects bad kind, quantity and ids before transport',async()=>{const s=setup();await s.login();assert.throws(()=>s.c.createCooperation({kind:'bad',title:'Good title'}),e=>e.code==='INVALID_INPUT');assert.throws(()=>s.c.createCooperation({kind:'purchase',title:'Good title',targetQuantity:'0',unit:'kg'}),e=>e.code==='INVALID_INPUT');assert.throws(()=>s.c.joinCooperation('x'),e=>e.code==='INVALID_INPUT');});
test('project tasks and updates never accept caller-selected author',async()=>{const s=setup();await s.login();await s.c.addCooperationUpdate(cid,'Progress');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_body:'Progress'});await s.c.createProjectTask(cid,{title:'Task',details:'Details',assignee:null});assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_title:'Task',p_details:'Details',p_assignee:null});});
test('purchase commitment uses zero only as explicit removal',async()=>{const s=setup();await s.login();await s.c.setPurchaseCommitment(cid,'4.5','delivery');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_quantity:4.5,p_note:'delivery'});await s.c.setPurchaseCommitment(cid,0,'');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_quantity:0,p_note:''});assert.throws(()=>s.c.setPurchaseCommitment(cid,-1,''),e=>e.code==='INVALID_INPUT');});


test('purchase offer RPC normalizes currency and pickup fee',async()=>{const s=setup();await s.login();await s.c.savePurchaseOffer(cid,{unitPrice:'5.25',currency:'sek',minQuantity:'100',availableQuantity:'1500',deliveryMode:'pickup',deliveryFee:'999',leadTimeDays:'2',validUntil:'2030-01-01',note:'test'});assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_unit_price:5.25,p_currency:'SEK',p_min_quantity:100,p_available_quantity:1500,p_delivery_mode:'pickup',p_delivery_fee:0,p_lead_time_days:2,p_valid_until:'2030-01-01',p_note:'test'});});
test('purchase offer client validates price, currency and delivery mode before transport',async()=>{const s=setup();await s.login();assert.throws(()=>s.c.savePurchaseOffer(cid,{unitPrice:0,currency:'SEK',minQuantity:1,deliveryMode:'pickup'}),e=>e.code==='INVALID_INPUT');assert.throws(()=>s.c.savePurchaseOffer(cid,{unitPrice:1,currency:'SE',minQuantity:1,deliveryMode:'pickup'}),e=>e.code==='INVALID_INPUT');assert.throws(()=>s.c.savePurchaseOffer(cid,{unitPrice:1,currency:'SEK',minQuantity:1,deliveryMode:'drone'}),e=>e.code==='INVALID_INPUT');});
test('owner choice and provider withdrawal use narrow RPC payloads',async()=>{const s=setup();await s.login();await s.c.choosePurchaseOffer(cid,uid);assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_offer:uid});await s.c.choosePurchaseOffer(cid,null);assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_offer:null});await s.c.withdrawPurchaseOffer(cid);assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid});});
test('supplier offer report validates visible offer id and reason locally',async()=>{const s=setup();await s.login();await s.c.reportPurchaseOffer(cid,'bad terms');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_offer:cid,p_reason:'bad terms'});assert.throws(()=>s.c.reportPurchaseOffer('x','reason'),e=>e.code==='INVALID_INPUT');assert.throws(()=>s.c.reportPurchaseOffer(cid,'x'),e=>e.code==='INVALID_INPUT');});


test('purchase lifecycle confirmation uses explicit timestamp and boolean decision',async()=>{const s=setup();await s.login();await s.c.startPurchaseConfirmation(cid,'2030-01-02T12:30:00Z');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_deadline:'2030-01-02T12:30:00.000Z'});await s.c.confirmPurchaseParticipation(cid,false,'not this round');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_confirm:false,p_note:'not this round'});assert.throws(()=>s.c.confirmPurchaseParticipation(cid,'yes','x'),e=>e.code==='INVALID_INPUT');});
test('external order marker sends no payment or provider identity',async()=>{const s=setup();await s.login();await s.c.markPurchaseOrdered(cid,{reference:'EXT-1',expectedDelivery:'2030-01-04T10:00:00Z',note:'external only',pickupPlace:'Center',pickupStart:'2030-01-05T10:00:00Z',pickupEnd:'2030-01-05T12:00:00Z'});assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_reference:'EXT-1',p_expected_delivery:'2030-01-04T10:00:00.000Z',p_note:'external only',p_pickup_place:'Center',p_pickup_start:'2030-01-05T10:00:00.000Z',p_pickup_end:'2030-01-05T12:00:00.000Z'});assert.throws(()=>s.c.markPurchaseOrdered(cid,{pickupStart:'2030-01-05T12:00:00Z',pickupEnd:'2030-01-05T10:00:00Z'}),e=>e.code==='INVALID_INPUT');});
test('delivery, collection, finish and cancellation use narrow lifecycle RPCs',async()=>{const s=setup();await s.login();await s.c.markPurchaseDelivered(cid,'arrived');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_note:'arrived'});await s.c.markPurchaseCollected(cid,true,'picked up');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_collected:true,p_note:'picked up'});await s.c.finishPurchase(cid,'completed with note');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_result_note:'completed with note'});await s.c.cancelPurchase(cid,'supplier unavailable');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid,p_reason:'supplier unavailable'});assert.throws(()=>s.c.cancelPurchase(cid,'x'),e=>e.code==='INVALID_INPUT');});


test('linked cooperation chat and activity reads use narrow endpoints',async()=>{const s=setup();await s.login();await s.c.cooperationChats();assert(s.calls.at(-1).url.includes('/rest/v1/fk_cooperation_chats?'));await s.c.cooperationActivity(cid);assert(s.calls.at(-1).url.includes('cooperation_id=eq.'+cid));});
test('activity and chat inbox RPCs require array responses',async()=>{const s=setup(url=>(url.endsWith('/rpc/fk_chat_inbox')||url.endsWith('/rpc/fk_activity_inbox'))?json([]):null);await s.login();await s.c.chatInbox();assert(s.calls.at(-1).url.endsWith('/rest/v1/rpc/fk_chat_inbox'));await s.c.activityInbox();assert(s.calls.at(-1).url.endsWith('/rest/v1/rpc/fk_activity_inbox'));const bad=setup(url=>url.endsWith('/rpc/fk_chat_inbox')?json({bad:true}):null);await bad.login();await assert.rejects(bad.c.chatInbox(),e=>e.code==='INVALID_RESPONSE');});
test('mark cooperation read validates cooperation id locally',async()=>{const s=setup();await s.login();await s.c.markCooperationRead(cid);assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_cooperation:cid});assert.throws(()=>s.c.markCooperationRead('bad'),e=>e.code==='INVALID_INPUT');});


test('Home feed and attention queries are scoped to visible rows and current user',async()=>{const s=setup(url=>url.endsWith('/rpc/fk_chat_inbox')||url.endsWith('/rpc/fk_activity_inbox')?json([]):null);await s.login();await s.c.homePosts();assert(s.calls.at(-1).url.includes('/rest/v1/fk_posts?select='));await s.c.assignedTasks();assert(s.calls.at(-1).url.includes('assignee_id=eq.'+uid));assert(s.calls.at(-1).url.includes('status=neq.done'));await s.c.myPurchaseConfirmations();assert(s.calls.at(-1).url.includes('user_id=eq.'+uid));await s.c.purchaseProcesses();assert(s.calls.at(-1).url.includes('/rest/v1/fk_purchase_process?select='));});

test('Home UI stays bounded and action-first in source',async()=>{const s=await readFile('apps/web/network-ui.js','utf8');assert(s.includes('function renderHome'));assert(s.includes('slice(0,12)'));assert(s.includes("data-home=\"openCoop\""));assert(!/infiniteScroll/.test(s));});
test('no persistent tokens or implicit local draft upload',async()=>{const code=await readFile('apps/web/network-client.js','utf8');assert(!/localStorage|sessionStorage|indexedDB|sendBeacon/.test(code.replace(/\/\/[^\n]*/g,'').replace("browser.localStorage.setItem(exitKey,(replaced?'replace-':'')+crypto.randomUUID());browser.localStorage.removeItem(exitKey);",'')));assert(code.includes('if(cfg.serverSession)return establish(result.access_token,result.refresh_token')); assert(!code.includes('folkoop-workspace-v1'));});

test('email login uses deployment callback without putting email in URL',async()=>{const s=setup(null,{...cfg,emailRedirectUrl:'https://folkoop.pages.dev/'});await s.c.requestCode('synthetic@example.test');const u=new URL(s.calls[0].url);assert.equal(u.pathname,'/auth/v1/otp');assert.equal(u.searchParams.get('redirect_to'),'https://folkoop.pages.dev/');assert.equal([...u.searchParams].length,1);assert(!u.href.includes('synthetic'));assert.equal(JSON.parse(s.calls[0].body).email,'synthetic@example.test');});
test('email callback configuration fails closed',()=>{for(const emailRedirectUrl of ['',null,'not a URL','http://example.test/','https://user:pass@example.test/','https://example.test/?next=elsewhere','https://example.test/#token','https://example.test:444/'])assert.throws(()=>N.client({...cfg,emailRedirectUrl}),e=>e.code==='CONFIG');});
test('published auth callbacks target Cloudflare with Google enabled',async()=>{const c=vm.createContext({});vm.runInContext(await readFile('apps/web/network-config.js','utf8'),c);assert.equal(c.FolkoopNetworkConfig.emailRedirectUrl,'https://folkoop.pages.dev/');assert.equal(c.FolkoopNetworkConfig.googleOAuthEnabled,true);assert.equal(c.FolkoopNetworkConfig.oauthRedirectUrl,'https://folkoop.pages.dev/auth-callback.html');});

test('chat pages include newest 99/100/101 records and preserve microsecond cursor',async()=>{
 for(const count of [99,100,101]){
  const records=Array.from({length:count},(_,i)=>({id:'a0000000-0000-4000-8000-'+String(count-i).padStart(12,'0'),conversation_id:cid,body:'message '+(count-i),created_at:'2026-11-01T12:00:00.123456+00:00'}));
  const s=setup(url=>url.includes('/fk_messages?')?json(records):null);await s.login();
  const page=await s.c.chatMessagePage(cid);
  assert.equal(page.messages.length,Math.min(count,100));assert.equal(page.hasMore,count>100);
  assert.equal(page.messages.at(-1).body,'message '+count);
  assert.equal(page.messages[0].body,'message '+(count===101?2:1));
  await s.c.chatMessagePage(cid,page.before);
  const q=new URL(s.calls.at(-1).url).searchParams;
  assert.equal(q.get('order'),'created_at.desc,id.desc');assert.equal(q.get('limit'),'101');
  assert.equal(q.get('or'),`(created_at.lt.${page.before.created_at},and(created_at.eq.${page.before.created_at},id.lt.${page.before.id}))`);
 }
});
test('chat cursor rejects filter injection; read receipt supplies exact IDs, no actor or timestamp',async()=>{
 const s=setup();await s.login();
 await assert.rejects(s.c.chatMessagePage(cid,{id:uid,created_at:'2026-11-01T12:00:00Z),id.neq.null'}),e=>e.code==='INVALID_INPUT');
 await s.c.markChatRead(cid,[uid,uid]);
 assert(s.calls.at(-1).url.endsWith('/fk_mark_messages_read'));
 assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_conversation:cid,p_messages:[uid]});
 assert.throws(()=>s.c.markChatRead(cid,[]),e=>e.code==='INVALID_INPUT');
});
test('chat page completing after logout cannot leak into the next account',async()=>{
 let release;const s=setup(url=>url.includes('/fk_messages?')?new Promise(r=>release=()=>r(json([]))):null);
 await s.login();const pending=s.c.chatMessagePage(cid);await s.c.logout();release();
 await assert.rejects(pending,e=>e.code==='STALE');
});
test('export assigns read receipts and message reports to their own keys',async()=>{
 const s=setup(url=>url.includes('/fk_message_reads?')?json([{message_id:cid,user_id:uid}]):url.includes('/fk_message_reports?')?json([{reason:'synthetic'}]):null);
 await s.login();const result=await s.c.exportOwn();
 assert.equal(result.messageReads[0].message_id,cid);assert.equal(result.messageReports[0].reason,'synthetic');
});

// Approved server mode keeps refresh credentials off persistent browser storage.
test('server session restores on a fresh client and uses cookie BFF without bearer',async()=>{
 const calls=[];const transport=async(url,o)=>{calls.push({url,...o});return json(url.includes('/session')?{id:uid,expiresAt:Date.now()+60000}:[{id:uid}]);};
 const c=N.client({...cfg,serverSession:true},{transport});await c.restore();assert.equal(c.user().id,uid);await c.profile();assert(calls.at(-1).url.startsWith('/api/network/rest/'));assert.equal(calls.at(-1).credentials,'same-origin');assert.equal(calls.at(-1).headers.Authorization,undefined);
 await c.logout();assert.equal(calls.at(-1).method,'DELETE');assert.equal(c.user(),null);
});
test('server session establishment passes consent and refresh once; static host stays memory-only',async()=>{
 const calls=[];const c=N.client({...cfg,serverSession:true},{transport:async(url,o)=>{calls.push({url,...o});return json({id:uid,expiresAt:Date.now()+60000});}});
 await c.completeOAuth('a'.repeat(32),3600,'',acceptance,'synthetic-refresh');assert.equal(calls.length,1);assert.equal(calls[0].url,'/api/network/session');assert.equal(JSON.parse(calls[0].body).refresh_token,'synthetic-refresh');
 const staticClient=N.client(cfg,{transport:()=>{throw Error('not called');}});assert.equal(await staticClient.restore(),null);
});

test('lost reply reuses command key; completed send gets a new key',async()=>{
 let count=0;const s=setup(url=>url.endsWith('/fk_send_message_once')&&count++===0?Promise.reject(new Error('lost')):null);await s.login();
 await assert.rejects(s.c.sendMessage(cid,'same'));const first=JSON.parse(s.calls.at(-1).body).p_command;
 await s.c.sendMessage(cid,'same');assert.equal(JSON.parse(s.calls.at(-1).body).p_command,first);
 await s.c.sendMessage(cid,'same');assert.notEqual(JSON.parse(s.calls.at(-1).body).p_command,first);
});
test('directory traverses exact-count pages even when server page is shorter than requested',async()=>{
 const s=setup(url=>url.includes('/fk_profiles?')?(()=>{const p=new URL(url).searchParams,offset=Number(p.get('offset'));return new Response(JSON.stringify(offset===0?[{id:uid,name:'A'}]:[{id:cid,name:'B'}]),{headers:{'content-type':'application/json','content-range':offset+'-'+offset+'/2'}});})():null);await s.login();const rows=await s.c.directory();assert.equal(rows.length,2);assert.equal(rows.coverage.coverage,'visible-query-complete');assert(s.calls.at(-1).url.includes('offset=1'));
});
test('pagination refuses changing counts and repeated rows',async()=>{
 for(const repeat of [true,false]){let n=0;const s=setup(url=>url.includes('/fk_profiles?')?new Response(JSON.stringify([{id:repeat?uid:n?cid:uid}]),{headers:{'content-type':'application/json','content-range':'0-0/'+(n++&&!repeat?3:2)}}):null);await s.login();await assert.rejects(s.c.directory(),e=>e.code==='DATA_CHANGED');}
});
test('remote search sends only query/cursor; sentinel is not shown as a result',async()=>{
 const s=setup(url=>url.endsWith('/fk_search_account')?json(Array.from({length:51},(_,i)=>({key:'key'+i}))):null);await s.login();const page=await s.c.searchAccount('needle');assert.equal(page.rows.length,50);assert.equal(page.hasMore,true);assert.equal(page.after,'key49');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_query:'needle',p_after:''});
});
test('export crosses the 1000-row boundary with a stable tie-breaker and no missing records',async()=>{
 const s=setup(url=>{if(!url.includes('/rest/v1/fk_'))return null;const u=new URL(url);const offset=Number(u.searchParams.get('offset')||0);const messages=u.pathname.endsWith('/fk_messages');const total=messages?1001:0;
  const records=messages?Array.from({length:Math.min(1000,total-offset)},(_,i)=>({id:'a0000000-0000-4000-8000-'+String(offset+i).padStart(12,'0'),author_id:uid,created_at:'2026-11-06T10:00:00Z',body:'Synthetic export'})):[];
  return new Response(JSON.stringify(records),{headers:{'content-type':'application/json','content-range':(records.length?offset+'-'+(offset+records.length-1):'*')+'/'+total}});
 });await s.login();const result=await s.c.exportOwn();assert.equal(result.messages.length,1001);assert.equal(new Set(result.messages.map(m=>m.id)).size,1001);
 const section=result.manifest.sections.find(x=>x.collection==='fk_messages');assert.equal(section.pages,2);assert.equal(section.coverage,'visible-query-complete');assert.equal(result.manifest.atomicSnapshot,false);assert.equal(result.manifest.completeAccountExport,false);
 const query=s.calls.find(x=>x.url.includes('/fk_messages?')).url;assert(new URL(query).searchParams.get('order').includes('id.asc'));
});

test('email rate limit differs from general request failure',async()=>{const c=N.client(cfg,{transport:async()=>json({code:'over_email_send_rate_limit'},429)});await assert.rejects(c.requestCode('synthetic@example.test'),e=>e.code==='EMAIL_RATE_LIMIT');});
test('session retry preserves supplied credentials and distinguishes terminal and transient errors',async()=>{
 const calls=[];let status=503;const c=N.client({...cfg,serverSession:true},{transport:async(url,o)=>{calls.push(JSON.parse(o.body));return json(status===200?{id:uid,expiresAt:Date.now()+60000}:{message:'SESSION_UNAVAILABLE'},status);}});
 await assert.rejects(c.completeOAuth('a'.repeat(32),3600,'',acceptance,'synthetic-refresh'),e=>e.code==='AUTH_SERVER');
 status=200;await c.completeOAuth('a'.repeat(32),3600,'',acceptance,'synthetic-refresh');assert.deepEqual(calls[0],calls[1]);
 status=401;await assert.rejects(c.completeOAuth('a'.repeat(32),3600,'',acceptance,'synthetic-refresh'),e=>e.code==='AUTH_LINK_EXPIRED');
});

test('production redirect query retains email rate classification and uncertain delivery never retries automatically',async()=>{
 for(const [status,code] of [[429,'EMAIL_RATE_LIMIT'],[503,'EMAIL_DELIVERY_UNKNOWN']]){let count=0;const c=N.client({...cfg,emailRedirectUrl:'https://example.test/'},{transport:async(url)=>{count++;assert(url.includes('/otp?redirect_to='));return json({},status);}});await assert.rejects(c.requestCode('synthetic@example.test'),e=>e.code===code);assert.equal(count,1);}
});

const exportTerms=version=>({cooperation_id:cid,version,starts_at:'2030-01-01T12:00:00Z',ends_at:'2030-01-01T13:00:00Z',place:'Synthetic room',conditions:'Version '+version,minimum_attendees:2,capacity:10,created_at:'2029-12-01T00:00:00Z'});
const exportResponse=(version,role='attendee')=>({cooperation_id:cid,version,user_id:uid,role,confirmed:version===2,responded_at:'2029-12-02T00:00:00Z',terms:exportTerms(version)});
test('export keeps exact old and new meeting terms with each personal role and decline',async()=>{
 const records=[exportResponse(1),exportResponse(2),exportResponse(2,'facilitator')];records[0].terms.facilitator_id='must-not-export';
 const s=setup(url=>url.includes('fk_meeting_responses?')?json(records):null);await s.login();const result=await s.c.exportOwn();
 assert.deepEqual(Array.from(result.meetingResponses,r=>r.terms.conditions),['Version 1','Version 2','Version 2']);
 assert.equal(result.meetingResponses[0].confirmed,false);assert.equal(result.meetingResponses[2].role,'facilitator');
 assert.equal(result.manifest.meetingTermsContext.linkedResponses,3);assert.equal(result.manifest.meetingTermsContext.missing.length,0);
 assert(!JSON.stringify(result).includes('must-not-export'));
 const query=new URL(s.calls.find(c=>c.url.includes('fk_meeting_responses?')).url).searchParams;
 assert.equal(query.get('user_id'),'eq.'+uid);assert.match(query.get('select'),/^\*,terms:fk_meeting_terms\(/);assert(!query.get('select').includes('!inner'));
});
test('export retains personal responses when terms are inaccessible and reports unique missing versions',async()=>{
 const records=[exportResponse(1),exportResponse(1,'facilitator')].map(r=>({...r,terms:null}));
 const s=setup(url=>url.includes('fk_meeting_responses?')?json(records):null);await s.login();const result=await s.c.exportOwn();
 assert.equal(result.meetingResponses.length,2);assert.equal(result.meetingResponses[0].terms,null);
 assert.equal(result.manifest.meetingTermsContext.missing.length,1);assert.equal(result.manifest.meetingTermsContext.linkedResponses,0);
 assert.equal(result.manifest.completeAccountExport,false);
});
test('export fails closed for a foreign personal response or mismatched/malformed embedded terms',async()=>{
 for(const patch of [{user_id:cid},{terms:exportTerms(2)},{terms:[]},{terms:{}},{terms:undefined}]){
  const s=setup(url=>url.includes('fk_meeting_responses?')?json([{...exportResponse(1),...patch}]):null);await s.login();
  await assert.rejects(s.c.exportOwn(),e=>e.code==='INVALID_RESPONSE');
 }
});
test('export paginates embedded terms without dropping roles or historical versions',async()=>{
 const s=setup(url=>{if(!url.includes('fk_meeting_responses?'))return null;const offset=Number(new URL(url).searchParams.get('offset'));
  return new Response(JSON.stringify([exportResponse(offset+1)]),{headers:{'content-type':'application/json','content-range':offset+'-'+offset+'/2'}});
 });await s.login();const result=await s.c.exportOwn();assert.equal(result.meetingResponses.length,2);
 assert.equal(result.meetingResponses[1].terms.version,2);assert.equal(result.manifest.sections.find(s=>s.collection==='fk_meeting_responses').coverage,'visible-query-complete');
});

const exportDocument=(revision,kind='rules')=>({document_id:cid,cooperation_id:cid,revision,kind,title:'Synthetic '+kind,body:'Revision '+revision,decision_id:null,task_ids:[],created_at:'2030-01-01T00:00:00Z'});
const exportConsent=(revision,kind='rules')=>({document_id:cid,cooperation_id:cid,revision,user_id:uid,confirmed:revision===1,responded_at:'2030-01-02T00:00:00Z',document:exportDocument(revision,kind)});
test('export includes exact rules and estimate revisions with old and withdrawn personal consent',async()=>{
 const records=[exportConsent(1),exportConsent(2,'estimate')];records[0].document.author_id='not-added';
 const s=setup(url=>url.includes('fk_project_document_consents?')?json(records):url.includes('fk_project_document_versions?')?json([{syntheticAuthored:true}]):null);
 await s.login();const r=await s.c.exportOwn();assert.deepEqual(Array.from(r.documentConsents,c=>c.document.body),['Revision 1','Revision 2']);
 assert.equal(r.documentConsents[0].confirmed,true);assert.equal(r.documentConsents[1].confirmed,false);assert.equal(r.documentConsents[1].document.kind,'estimate');
 assert.equal(r.projectDocumentVersions[0].syntheticAuthored,true);assert.equal(r.manifest.documentConsentContext.linkedConsents,2);assert.equal(r.manifest.documentConsentContext.missing.length,0);assert(!JSON.stringify(r).includes('not-added'));
 const query=new URL(s.calls.find(c=>c.url.includes('fk_project_document_consents?')).url).searchParams;
 assert.equal(query.get('user_id'),'eq.'+uid);assert.match(query.get('select'),/^\*,document:fk_project_document_versions\(/);assert(!query.get('select').includes('!inner'));
});
test('export preserves consent with inaccessible document and makes the gap explicit',async()=>{
 const s=setup(url=>url.includes('fk_project_document_consents?')?json([{...exportConsent(1),document:null}]):null);await s.login();const r=await s.c.exportOwn();
 assert.equal(r.documentConsents[0].document,null);assert.equal(r.manifest.documentConsentContext.missing.length,1);assert.equal(r.manifest.documentConsentContext.linkedConsents,0);assert.equal(r.manifest.completeAccountExport,false);
});
test('document export rejects foreign consent, wrong revision/project, invalid kind and malformed embed',async()=>{
 for(const patch of [{user_id:cid},{document:exportDocument(2)},{document:{...exportDocument(1),cooperation_id:uid}},{document:exportDocument(1,'report')},{document:[]},{document:{}},{document:undefined}]){
 const s=setup(url=>url.includes('fk_project_document_consents?')?json([{...exportConsent(1),...patch}]):null);await s.login();await assert.rejects(s.c.exportOwn(),e=>e.code==='INVALID_RESPONSE');}
});
test('document consent context survives pagination',async()=>{
 const s=setup(url=>{if(!url.includes('fk_project_document_consents?'))return null;const offset=Number(new URL(url).searchParams.get('offset'));return new Response(JSON.stringify([exportConsent(offset+1)]),{headers:{'content-type':'application/json','content-range':offset+'-'+offset+'/2'}});});
 await s.login();const r=await s.c.exportOwn();assert.equal(r.documentConsents.length,2);assert.equal(r.documentConsents[1].document.revision,2);assert.equal(r.manifest.sections.find(x=>x.collection==='fk_project_document_consents').coverage,'visible-query-complete');
});

test('public page reads need no login and never carry the current account token',async()=>{const s=setup();await s.c.publicPage(uid);let call=s.calls.at(-1);assert.equal(call.method,'GET');assert.equal(call.headers.Authorization,undefined);await s.login();await s.c.publicPage(uid);call=s.calls.at(-1);assert.equal(call.headers.Authorization,undefined);assert.equal(call.credentials,'omit');});
test('public-page export retains private editing content only in the owner archive',async()=>{const state={revision:2,published:true,content:{name:'Alias',ideas:'private'},visible:['name']};const s=setup(url=>url.endsWith('/rpc/fk_my_public_page')?json(state):null);await s.login();const result=await s.c.exportOwn();assert.deepEqual(JSON.parse(JSON.stringify(result.publicPage)),state);assert.equal(result.manifest.sections.find(x=>x.collection==='publicPage').coverage,'visible-query-complete');});

test('stories use explicit audience, stable retry ID and no client actor/time',async()=>{
 const s=setup();await s.login();const value={id:cid,body:'A story',tone:'teal',audience:'network',cooperation:null};
 await s.c.publishStory(value);const first=JSON.parse(s.calls.at(-1).body);await s.c.publishStory(value);
 assert.deepEqual(JSON.parse(s.calls.at(-1).body),first);
 assert.deepEqual(Object.keys(first).sort(),['p_audience','p_body','p_cooperation','p_id','p_tone']);
 assert.throws(()=>s.c.publishStory({...value,audience:'project'}),e=>e.code==='INVALID_INPUT');
 assert.throws(()=>s.c.publishStory({...value,tone:'<script>'}),e=>e.code==='INVALID_INPUT');
 await s.c.storyArchive();assert(s.calls.at(-1).url.includes('author_id=eq.'+uid));
});
test('contribution terms commands send canonical fields without caller-selectable consent actor',async()=>{
 const s=setup();await s.login();await s.c.budgetAction(cid,uid,'terms',{need:uid,revision:0,document:cid,document_revision:1,due_at:'2030-01-01T12:00Z',participation:'Bring materials',actor:'forged'});
 assert.deepEqual(JSON.parse(s.calls.at(-1).body).p_data,{need:uid,revision:0,document:cid,document_revision:1,due_at:'2030-01-01T12:00:00.000Z',participation:'Bring materials'});
 await s.c.budgetAction(cid,uid,'accept_terms',{contribution:uid,revision:1,terms_revision:2,user_id:cid});
 assert.deepEqual(JSON.parse(s.calls.at(-1).body).p_data,{contribution:uid,revision:1,terms_revision:2});
 assert.throws(()=>s.c.budgetAction(cid,uid,'terms',{need:uid,revision:0,document:cid,document_revision:1,due_at:'invalid',participation:'Bring materials'}),e=>e.code==='INVALID_INPUT');
});
test('contribution export retains exact historical terms and whitelists their document',async()=>{
 const doc={document_id:cid,revision:1,cooperation_id:cid,author_id:uid,editor_id:uid,kind:'rules',title:'Rules',body:'Old conditions',decision_id:null,task_ids:[],created_at:'2030-01-01T00:00:00Z',private_extra:'omit'};
 const terms={need_id:uid,revision:1,cooperation_id:cid,document_id:cid,document_revision:1,due_at:'2030-01-01T12:00:00Z',participation:'Bring half',created_by:uid,created_at:'2030-01-01T00:00:00Z',document:doc,private_extra:'omit'};
 let wrong=false;
 const s=setup(url=>url.includes('fk_project_contributions?')?json([{id:uid,need_id:uid,cooperation_id:cid,terms_revision:1,terms:{...terms,revision:wrong?2:1}}]):null);
 await s.login();const result=await s.c.exportOwn();assert.equal(result.contributions[0].terms.revision,1);assert.equal(result.contributions[0].terms.document.body,'Old conditions');assert.equal(result.manifest.contributionTermsContext.linked,1);assert(!JSON.stringify(result).includes('private_extra'));
 wrong=true;await assert.rejects(s.c.exportOwn(),e=>e.code==='INVALID_RESPONSE');
});
test('booking commands keep units separate from people and do not accept caller authority',async()=>{
 const s=setup();await s.login();
 await s.c.saveBookingPolicy({resource:cid,revision:0,unit:'piece',capacity:2,from:'2030-01-01T12:00Z',until:'2030-01-02T12:00Z',conditions:'Return clean',owner_id:'forged'});
 assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_resource:cid,p_revision:0,p_unit:'piece',p_capacity:2,p_from:'2030-01-01T12:00:00.000Z',p_until:'2030-01-02T12:00:00.000Z',p_conditions:'Return clean'});
 assert.throws(()=>s.c.saveBookingPolicy({resource:cid,revision:0,unit:'piece',capacity:2,from:'2030-01-02',until:'2030-01-01',conditions:'XX'}),e=>e.code==='INVALID_INPUT');
 const v={id:uid,project:uid,resource:cid,revision:1,start:'2030-01-01T13:00Z',end:'2030-01-01T14:00Z',people:5,quantity:2,unit:'piece',note:'Tools',expires:'2030-01-01T12:00Z'};
 await s.c.resourceUseAction(v,'offer');let b=JSON.parse(s.calls.at(-1).body);assert.equal(b.p_quantity,2);assert.equal(b.p_people,5);assert.equal(b.p_unit,'piece');assert(!('p_owner' in b));
 await s.c.resourceUseAction(v,'accept');b=JSON.parse(s.calls.at(-1).body);assert.equal(b.p_quantity,null);assert.equal(b.p_unit,null);assert.equal(b.p_revision,1);
 assert.throws(()=>s.c.resourceUseAction({...v,unit:'hour'},'offer'),e=>e.code==='INVALID_INPUT');
});
test('booking conflicts are preserved for refresh without blind retry',async()=>{
 for(const code of ['BOOKING_POLICY_CONFLICT','BOOKING_CAPACITY_CONFLICT','ROOM_REVISION_CONFLICT','OWNER_CHANGED']){
  const s=setup(url=>url.endsWith('/fk_resource_use_action')?json({message:code},400):null);await s.login();
  await assert.rejects(s.c.resourceUseAction({id:uid,project:uid,resource:cid,revision:1},'accept'),e=>e.code===code);
  assert.equal(s.calls.filter(c=>c.url.endsWith('/fk_resource_use_action')).length,1);
 }
});
test('booking export retains exact historical policy, reports missing context and rejects a substituted version',async()=>{
 const policy={resource_id:cid,revision:1,owner_id:uid,unit:'piece',capacity:2,available_from:'2030-01-01',available_until:'2030-01-02',conditions:'Old rules',created_at:'2026-11-09',private_extra:'must-not-export'};
 for(const scenario of ['exact','missing','wrong']){
  const s=setup(url=>url.includes('fk_room_requests?')?json([{id:uid,resource_id:cid,booking_policy_revision:1,booking_unit:'piece',booking_policy:scenario==='missing'?null:{...policy,revision:scenario==='wrong'?2:1}}]):url.includes('fk_resource_booking_policies?')?json([policy]):null);await s.login();
  if(scenario==='wrong'){await assert.rejects(s.c.exportOwn(),e=>e.code==='INVALID_RESPONSE');continue;}
  const result=await s.c.exportOwn();assert(!JSON.stringify(result).includes('must-not-export'));assert.equal(result.bookingPolicies[0].revision,1);
  assert.equal(result.manifest.bookingPolicyContext.linked,scenario==='exact'?1:0);assert.equal(result.manifest.bookingPolicyContext.missing.length,scenario==='missing'?1:0);
  assert(s.calls.some(c=>c.url.includes('booking_policy_basis')));
 }
});
test('handoff commands bind both revisions and never accept a caller-selected actor',async()=>{
 const s=setup();await s.login();const v={request:cid,booking_revision:3,revision:2,quantity:1,note:'Clean and complete',actor_id:'forged'};
 await s.c.resourceHandoffAction(v,'receive');assert.deepEqual(JSON.parse(s.calls.at(-1).body),{p_request:cid,p_booking_revision:3,p_revision:2,p_action:'receive',p_quantity:1,p_note:'Clean and complete',p_correction:null});
 await s.c.resourceHandoffAction({...v,quantity:0,issued:2,received:1,return_claimed:1,return_confirmed:0},'correct');assert.deepEqual(JSON.parse(s.calls.at(-1).body).p_correction,{issued:2,received:1,return_claimed:1,return_confirmed:0});
 assert.throws(()=>s.c.resourceHandoffAction({...v,quantity:1.5},'issue'),e=>e.code==='INVALID_INPUT');assert.throws(()=>s.c.resourceHandoffAction(v,'delete'),e=>e.code==='INVALID_INPUT');
});
test('handoff conflict codes are preserved and history reads are scoped',async()=>{
 for(const code of ['HANDOFF_PENDING','HANDOFF_CONFLICT','HANDOFF_QUANTITY']){const s=setup(url=>url.endsWith('/fk_resource_handoff_action')?json({message:code},400):null);await s.login();await assert.rejects(s.c.resourceHandoffAction({request:cid,booking_revision:3,revision:1,quantity:1,note:'Condition'},'receive'),e=>e.code===code);}
 const s=setup();await s.login();await s.c.resourceHandoffHistory(cid);assert(s.calls.at(-1).url.includes('request_id=eq.'+cid));assert(s.calls.at(-1).url.includes('order=revision.desc'));
 const r=await s.c.exportOwn();assert(Array.isArray(r.resourceHandoffEvents));assert(s.calls.some(c=>c.url.includes('fk_resource_handoff_events?actor_id=eq.'+uid)));
});
