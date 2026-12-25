// Exercise the browser app with isolated sessions and synthetic REST only.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {chromium}=await import(pathToFileURL(resolve(process.env.FK_PURCHASE_BROWSER_MODULE||'node_modules/playwright','index.mjs')));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
const base='https://local.invalid/',api='https://abcdefghijklmnopqrst.supabase.co';
const owner=randomUUID(),member=randomUUID(),errors=[],pages=new Map(),assets=new Map();
const items=['project','purchase'].map(kind=>({id:randomUUID(),owner_id:owner,kind,title:'Internal '+kind,description:'Internal notes',location_text:'Private address',status:'open',unit:kind==='purchase'?'kg':'',target_quantity:kind==='purchase'?10:null,created_at:new Date().toISOString()}));
const offer={unit:'kg',stage:'offer_selected',volume:6,unit_price:30,min_quantity:1,available_quantity:12,delivery_mode:'both',delivery_fee:80,currency:'SEK',price_tiers:[{min_quantity:10,unit_price:25}],valid_until:null,confirmation_deadline:null};
const scope={cooperation_id:items[1].id},offerId=randomUUID();
async function session(uid,width){
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width,height:840},locale:'ru-RU'});
 await ctx.addInitScript(()=>localStorage.setItem('folkoop-language','ru'));
 await ctx.route('**/*',async r=>{
  const request=r.request(),url=new URL(request.url()),name=url.pathname.split('/').pop();
  if(url.origin+'/'===base){
   const file=name||(process.env.FK_BUILT_SITE?'index.html':'folkoop.html');
   if(!/^[a-zA-Z0-9._-]+$/.test(file))return r.abort();
   const contentType=({js:'application/javascript',css:'text/css',html:'text/html',json:'application/json'})[file.split('.').pop()];
   if(file==='network-config.js')return r.fulfill({contentType,body:'globalThis.FolkoopNetworkConfig='+JSON.stringify({enabled:true,url:api,publishableKey:'sb_publishable_example_for_tests_only'})});
   if(!assets.has(file)){
    try{assets.set(file,readFileSync(resolve(process.env.FK_WEB_ROOT||'apps/web',file)));}catch{return r.abort();}
   }
   return r.fulfill({contentType,body:assets.get(file)});
  }
  if(url.origin!==api)return r.abort();
  let value=[];
  if(name==='verify')value={access_token:'synthetic-action-test',expires_in:3600};
  if(name==='user')value={id:uid};
  if(name==='fk_claim_first_pilot')value=true;
  if(name==='fk_profiles')value=[{id:uid,name:'Synthetic',listed:true}];
  if(name==='fk_cooperations')value=items;
  if(name==='fk_cooperation_members')value=items.map(x=>({cooperation_id:x.id,user_id:owner,role:'owner'}));
  if(name==='fk_project_budget_snapshot'){
   const id=randomUUID(),need_id=randomUUID(),created_at=new Date().toISOString();
   value={needs:[{id:need_id,title:'Tools',amount:100,kind:'items'}],expenses:[],
    contributions:[{id,need_id,contributor_id:member,created_at,status:'submitted',amount:100,revision:1}],
    events:[{id:randomUUID(),action:'submit',actor_id:member,created_at,payload:{contribution:id}}]};
  }
  if(name==='fk_sync_cheers')value={counts:Array(6).fill(0),fresh:[],cheers:[]};
  if(name==='fk_join_cooperation')errors.push('unexpected join');
  if(name==='fk_purchase_offers')value=[{...offer,...scope,id:offerId,provider_id:member}];
  if(name==='fk_purchase_offer_choice')value=[{...scope,offer_id:offerId}];
  if(name==='fk_purchase_process')value=[{...scope,stage:'offer_selected',round_number:0}];
  if(name==='fk_purchase_commitments')value=[{...scope,user_id:owner,quantity:6,updated_at:new Date().toISOString()}];
  if(name==='fk_share_purchase'){
   const b=request.postDataJSON();
   if(!b.p_preview)value=offer;
   else{
    value={id:b.p_id,kind:'purchase',token:randomUUID(),headline:b.p_headline,invitation:b.p_invitation,live:offer};
    pages.set(b.p_id,value);
   }
  }
  if(name==='fk_manage_action'){
   if(uid!==owner||!request.headers().authorization)errors.push('unauthorized edit');
   const b=request.postDataJSON(),id=b.p_id;
   if(b.p_op==='publish')pages.set(id,{id,kind:items.find(x=>x.id===id).kind,token:randomUUID(),headline:b.p_headline,invitation:b.p_invitation});
   if(b.p_op==='revoke')pages.delete(id);
   value=pages.get(id)||null;
  }
  if(name==='fk_read_action'){
   if(request.headers().authorization)errors.push('authenticated guest read');
   const x=[...pages.values()].find(x=>x.token===request.postDataJSON().p_token);
   value=x?{id:x.id,kind:x.kind,headline:x.headline,invitation:x.invitation,live:x.live}:null;
  }
  const headers={'access-control-expose-headers':'content-range'};
  if(Array.isArray(value))headers['content-range']='0-'+Math.max(0,value.length-1)+'/'+value.length;
  return r.fulfill({body:JSON.stringify(value),contentType:'application/json',headers});
 });
 const p=await ctx.newPage();p.setDefaultTimeout(4500);p.on('pageerror',e=>errors.push(e.message));return p;
}
async function login(p){
 await p.fill('#netLogin [name=email]','fixture@example.test');await p.click('#netLogin [value=code]');
 await p.fill('#netLogin [name=code]','123456');await p.check('#netLogin [name=policyAccepted]');await p.click('#netLogin [value=verify]');
}
try{
 const a=await session(owner,1280);
 await a.goto(base+'?intro=0#/projects');await login(a);
 for(const x of items){
  const b=await session(member,375);
  await b.goto(base+'?intro=0#/me');
  await b.evaluate(()=>sessionStorage.setItem('folkoop-entry-mode-v1','guest'));
  await a.goto(base+'?intro=0#/projects');
  const open=a.locator('[data-home=openCoop][data-id="'+x.id+'"]').first();
  await open.locator('xpath=ancestor::details[1]/summary').click();await open.click();
  const box=a.locator('[data-link-id="'+x.id+'"]');
  await box.locator('[data-link-op=read]:enabled').waitFor({state:'attached'});
  await a.locator('[data-attention] summary').click({timeout:5000});
  await a.locator('[data-attention] button:visible').first().click({timeout:5000});
  if(x.kind==='project')assert.ok(await a.locator('[data-contribution-row]').first().isVisible());
  await a.locator('[data-history] summary').click();
  await a.setViewportSize({width:375,height:800});
  assert.ok(await a.locator(".contribution-log").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await a.setViewportSize({width:1280,height:800});
  assert.equal(await a.locator('[data-history] li:visible').count(),x.kind==='project'?2:1);
  await a.locator('[data-log-filter]').check();
  assert.equal(await a.locator('[data-history] li:visible').count(),x.kind==='project'?0:1);
  await box.locator('summary').click();await box.locator('[data-link-op=read]').click();
  await box.locator('input[required]').fill('Public '+x.kind);await box.locator('textarea').fill('Join our group');
  await box.locator('[data-link-op=preview]').click();assert.equal(pages.size,0);
  await box.locator('[data-link-op=publish]').click();
  const field=box.locator('input[readonly]');await field.waitFor();const first=await field.inputValue();
  await b.goto(first);await b.locator('main a').waitFor();assert.equal(await b.locator('.contribution-log').count(),0);
  assert.equal(await b.locator('[data-share-calc]').count(),0);
  if(x.kind==='purchase'){
   await box.locator('[data-share-live]').check();
   const own=a.locator('#networkPanel > .share-calc, #networkPanel .share-calc').first();
   await own.locator('summary').click();await own.locator('input').fill('8');
   assert.match(await own.locator('output').innerText(),/8 kg/);
  }
  await box.locator('textarea').fill('Revised invitation');
  assert.equal(await box.locator('[data-link-op=publish]').isVisible(),false);
  await box.locator('[data-link-op=preview]').click();await box.locator('[data-link-op=publish]').click();

  await a.waitForFunction(old=>document.querySelector('[data-link-id] input[readonly]')?.value!==old,first);
  const link=await field.inputValue();assert.notEqual(first,link);
  await b.reload();await b.getByText('Страница недоступна').waitFor();
  await b.goto(link);await b.locator('main a').waitFor();assert.equal(await b.locator('.contribution-log').count(),0);
  assert.match(await b.innerText('main'),/Revised invitation/);
  assert.doesNotMatch(await b.innerText('body'),/Internal|Private/);
  assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  if(x.kind==='purchase'){
   const calc=b.locator('[data-share-calc]');
   await calc.locator('summary').click();await calc.locator('input').fill('2');
   assert.match(await calc.locator('output').innerText(),/80 SEK.*66 SEK/s);
   await calc.locator('select').selectOption('pickup');
   assert.match(await calc.locator('output').innerText(),/60 SEK.*50 SEK/s);
   assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  }
  if(x.kind==='purchase'){
   offer.volume=8;await b.reload();await b.locator('main a').waitFor();assert.equal(await b.locator('.contribution-log').count(),0);
   assert.match(await b.innerText('main'),/8 kg/);
   pages.get(x.id).live=null;await b.reload();await b.locator('main a').waitFor();assert.equal(await b.locator('.contribution-log').count(),0);
   assert.equal(await b.locator('[data-share-calc]').count(),0);
   assert.doesNotMatch(await b.innerText('main'),/SEK/);
  }
  await b.click('main a');await login(b);
  await b.locator('.coop-summary').waitFor();
  assert.match(await b.innerText('.coop-summary'),new RegExp(x.title));
  assert.equal(await b.locator('[data-link-id]').count(),0);
  await box.locator('[data-link-op=revoke]').click();await field.waitFor({state:'hidden'});
  await b.goto(link);await b.getByText('Страница недоступна').waitFor();
  assert.deepEqual(errors,[]);console.log(x.kind,'PASS');await b.context().close();
  await a.click('[data-coop=back]');
 }
}finally{await browser.close();}
