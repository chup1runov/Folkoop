// Only called from the disposable cluster harness. Synthetic identities and a
// local REST adapter, real browser UI, network-client, functions, RLS and rows.
import {postgresContext,purchaseBrowserBase} from './workshop-postgres-browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

export async function checkPurchaseBrowser({connect,db,owner,member,cid}){
 const pw=await import(pathToFileURL(resolve(process.env.FK_PURCHASE_BROWSER_MODULE,'index.mjs')));
 const engine=process.env.BROWSER_ENGINE||'chromium';
 assert(['chromium','webkit'].includes(engine));
 const BASE=purchaseBrowserBase();
 const browser=await pw[engine].launch(),contexts=[];
 async function open(uid,target=cid,invitation=null){
  const state=await postgresContext({browser,connect,uid,BASE,purchase:true});
  contexts.push(state);
  const p=await state.ctx.newPage();
  p.setDefaultTimeout(7500);
  // Capture the Web Share payload inside the page. Never open a share sheet.
  if(uid===member)await p.addInitScript(()=>Object.defineProperty(navigator,'share',{
   value:async payload=>{window.shared=payload;}
  }));
  p.on('pageerror',err=>state.errors.push(err.message));
  if(invitation){
   await p.goto(invitation);
   await p.locator('[data-open-invite]').click();
   await p.locator('.coop-summary').waitFor();
   return p;
  }
  await p.goto(BASE+'?intro=0#/together');
  await p.locator('[data-coop="open"][data-id="'+target+'"]').click();
  await p.locator(target===cid?'[data-current-round]':'[data-coop-section=offers]').waitFor();
  return p;
 }
 async function reveal(p,key){
  const section=p.locator('[data-coop-section="'+key+'"]');
  if(await section.getAttribute('open')===null)await section.locator(':scope > summary').click();
 }
 const progress=p=>reveal(p,'purchase-progress');
 async function refresh(p){
  const old=await p.locator('#netStatus').elementHandle();
  await p.locator('[data-net=refresh]').click();
  await p.waitForFunction(el=>!el.isConnected,old);
  await p.locator('[data-net=refresh]:enabled').waitFor({state:'attached'});
 }
 async function write(p,control,rpc,status=204){
  const [response]=await Promise.all([
   p.waitForResponse(r=>r.url().endsWith('/rpc/'+rpc)),
   p.locator(control).click()
  ]);
  assert.equal(response.status(),status,rpc);
  await p.waitForFunction(()=>document.querySelector('[data-net=refresh]')?.disabled===false);
  return response;
 }
 async function agree(p,answer='yes'){
  await progress(p);
  await write(p,'#netPurchaseConfirm [value='+answer+']','fk_reply_purchase_round');
 }
 async function rows(){
  return (await db.query('select user_id,decision,quantity::int amount from public.fk_purchase_confirmations where cooperation_id=$1 order by user_id',[cid])).rows;
 }
 try{
  // The concurrent test left round 2 with fresh pledges of 3 and 5 kg.
  const buyer=await open(member);
  await agree(buyer);
  assert.deepEqual(await rows(),[{user_id:owner,decision:'pending',amount:3},{user_id:member,decision:'confirmed',amount:5}]);
  // Only the test clock boundary changes. All decisions go through the UI.
  await db.query("update public.fk_purchase_process set confirmation_deadline=now()-interval '1 minute' where cooperation_id=$1",[cid]);
  const organizer=await open(owner);
  assert.match(await organizer.locator('[data-proposal-cost=delivery]').innerText(),/540 SEK.*108 SEK/);
  const due=new Date(Date.now()+2*86400000).toISOString().slice(0,10)+'T12:00';
  await organizer.locator('#netPurchaseReopen select').selectOption('volume');
  await organizer.locator('#netPurchaseReopen input').fill(due);
  await organizer.locator('#netPurchaseReopen button').click();
  await organizer.locator('[data-current-round="3"]').waitFor();
  await organizer.locator('[data-round-excluded]').waitFor();
  assert.equal(await organizer.locator('#netPurchaseConfirm').count(),0);
  assert.deepEqual(await rows(),[{user_id:member,decision:'pending',amount:5}]);
  await buyer.locator('[data-net=refresh]').click();
  await buyer.locator('[data-current-round="3"]').waitFor();
  await buyer.locator('[data-round-history] summary').click();
  assert.match(await buyer.locator('[data-closed-round="2"]').innerText(),/Confirmed 1.*5 kg/);
  await agree(buyer);
  assert.deepEqual(await rows(),[{user_id:member,decision:'confirmed',amount:5}]);
  await organizer.locator('[data-net=refresh]').click();
  await organizer.locator('#netPurchaseOrdered').waitFor({state:'attached'});
  assert.equal((await db.query('select count(*)::int n from public.fk_purchase_commitments where cooperation_id=$1',[cid])).rows[0].n,2);
  // Return to the full group. A category describes the organizer's choice
  // for this round only. An earlier yes or note cannot silently reappear.
  await progress(organizer);
  organizer.once('dialog',d=>d.accept());
  await write(organizer,'[data-coop=resetConfirmation]','fk_reset_purchase_round');
  await progress(organizer);
  assert.equal(await organizer.locator('#netPurchaseStart select').inputValue(),'');
  await organizer.locator('#netPurchaseStart select').selectOption('total');
  await organizer.locator('#netPurchaseStart input').fill(due);
  await write(organizer,'#netPurchaseStart button','fk_begin_purchase_round');
  assert.deepEqual((await rows()).map(r=>r.decision),['pending','pending']);
  await buyer.locator('[data-net=refresh]').click();
  await buyer.locator('[data-current-round="4"]').waitFor();
  assert.match(await buyer.locator('[data-purchase-rounds] > [data-selection-reason]').innerText(),/Total including delivery/);
  assert.match(await buyer.locator('[data-closed-round="3"] [data-selection-reason]').textContent(),/Available quantity/);
  await agree(organizer);await agree(buyer);await agree(buyer,'no');
  assert.deepEqual((await rows()).map(r=>r.decision),['confirmed','declined']);
  await organizer.locator('[data-net=refresh]').click();
  await organizer.waitForFunction(()=>document.querySelector('[data-net=refresh]')?.disabled===false);
  assert.equal(await organizer.locator('#netPurchaseOrdered').count(),0,'Below minimum after withdrawal');
  await agree(buyer);
  await organizer.locator('[data-net=refresh]').click();
  await organizer.locator('#netPurchaseOrdered').waitFor({state:'attached'});
  await progress(organizer);
  await write(organizer,'#netPurchaseOrdered button','fk_order_purchase_round');
  await progress(organizer);
  await write(organizer,'#netPurchaseDelivered button','fk_mark_purchase_delivered');
  await buyer.locator('[data-net=refresh]').click();
  await buyer.locator('#netPurchaseCollected').waitFor({state:'attached'});
  await progress(buyer);
  await write(buyer,'#netPurchaseCollected [value=yes]','fk_mark_purchase_collected');
  const received=await db.query('select user_id,collected_at is not null as collected from public.fk_purchase_confirmations where cooperation_id=$1 order by user_id',[cid]);
  assert.deepEqual(received.rows,[{user_id:owner,collected:false},{user_id:member,collected:true}]);
  assert.equal((await db.query('select stage from public.fk_purchase_process where cooperation_id=$1',[cid])).rows[0].stage,'distributing');
  console.log('PASS '+engine+' two browser identities, one PostgreSQL database, 8 to 5 to 8 kg, fresh replies, archived reason, withdrawal, simulated external order and 1 of 2 collected');
  await refresh(organizer);await progress(organizer);
  const receipt=organizer.locator('[data-purchase-outcome]');
  await receipt.locator('[data-received="1"][data-expected="2"]').waitFor();
  await receipt.locator('summary').click();
  assert.equal(await receipt.locator('.coop-compact-row').count(),2);
  assert.match(await receipt.locator('.coop-compact-row').first().innerText(),/No receipt yet/);
  assert(await receipt.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&getComputedStyle(el).display==='grid'));
  if(process.env.FK_HANDOFF_QA)await receipt.screenshot({path:process.env.FK_HANDOFF_QA});
  assert.doesNotMatch(await receipt.innerText(),/private-|<script>/);
  assert.equal(await buyer.locator('[data-receipt-list]').count(),0);
  assert.equal(await buyer.locator('#netPurchaseFinish').count(),0);
  assert.equal(await organizer.locator('#netPurchaseFinish textarea').isVisible(),true);
  await organizer.locator('#netPurchaseFinish textarea').fill('            ');
  assert.equal(await organizer.locator('#netPurchaseFinish').evaluate(f=>f.checkValidity()),false);
  await organizer.locator('#netPurchaseFinish textarea').fill('');
  await organizer.locator('[data-purchase-action="collection"]').click();
  await organizer.waitForFunction(()=>document.activeElement?.form?.id==='netPurchaseCollected');
  await write(organizer,'#netPurchaseCollected [value=yes]','fk_mark_purchase_collected');
  await progress(organizer);
  await receipt.locator('[data-received="2"][data-expected="2"]').waitFor();
  assert.equal(await organizer.locator('#netPurchaseFinish textarea').evaluate(x=>x.required),false);
  await organizer.locator('#netPurchaseFinish textarea').fill('Collection completed at the workshop');
  await write(organizer,'#netPurchaseFinish button','fk_finish_purchase');
  await organizer.locator('[data-purchase-action=outcome]').click();
  await organizer.waitForFunction(()=>document.activeElement?.hasAttribute('data-purchase-outcome'));
  await receipt.locator('[data-received="2"]').waitFor();
  await refresh(buyer);await progress(buyer);
  assert.equal(await buyer.locator('[data-coop=repeatPurchase],#netPurchaseCollected,#netPurchaseFinish').count(),0);
  await buyer.locator('[data-purchase-outcome] [data-received="2"]').waitFor();
  const totalPurchases=async()=>Number((await db.query("select count(*) n from public.fk_cooperations where kind='purchase'")).rows[0].n);
  const before=await totalPurchases();
  await organizer.locator('[data-coop=repeatPurchase]').click();
  const form=organizer.locator('#netCoopCreate');
  await form.locator('[data-repeat-info]').waitFor();
  assert.equal(await totalPurchases(),before);
  assert.equal(await form.locator('[name=kind]').inputValue(),'purchase');
  assert.equal(await form.locator('[name=title]').inputValue(),'Shared pellets');
  assert.equal(await form.locator('[name=unit]').inputValue(),'kg');
  assert.equal(await form.locator('[name=targetQuantity]').inputValue(),'8');
  for(const field of ['description','location'])assert.equal(await form.locator('[name='+field+']').inputValue(),'');
  await form.locator('[data-coop=discardRepeat]').click();
  await progress(organizer);
  await receipt.locator('[data-received="2"]').waitFor();
  assert.match(await receipt.innerText(),/Collection completed at the workshop/);
  assert.equal(await totalPurchases(),before);
  await organizer.locator('[data-coop=repeatPurchase]').click();
  await form.locator('[name=title]').fill('Second bag of pellets');
  await write(organizer,'#netCoopCreate button:not([type=button])','fk_create_cooperation',200);
  assert.equal(await totalPurchases(),before+1);
  const next=(await db.query("select id from public.fk_cooperations where title='Second bag of pellets'")).rows[0].id;
  assert.notEqual(cid,next);
  for(const table of ['members','commitments','offers','offer_choice','confirmations','rounds','price_watches']){
   const source=table==='members'?'fk_cooperation_members':'fk_purchase_'+table;
   assert.equal((await db.query('select 1 from public.'+source+' where cooperation_id=$1',[next])).rowCount,table==='members'?1:0,source);
  }
  assert.equal((await db.query("select count(*)::int n from public.fk_purchase_confirmations where cooperation_id=$1 and collected_at is not null",[cid])).rows[0].n,2);
  console.log('PASS '+engine+' 2/2 personal receipts, organizer completion, independent result, repeat by draft, no copied participants, terms or consent');
  await volumeScenario({db,owner,member,engine,due,open,reveal,progress,refresh,write,agree});
  // Explicit file handoff between two isolated browser profiles. This is
  // a local preview only. No partner API, database writes or import.
  await db.query('begin; set local role authenticated');
  await db.query("select set_config('request.jwt.claim.sub',$1,true),set_config('request.jwt.claims',$2,true)",[owner,JSON.stringify({sub:owner,session_id:owner})]);
  const source=(await db.query("select public.fk_create_cooperation('resource','Seed exchange table','PRIVATE_ONLY','PRIVATE_ADDRESS',null,'') as id")).rows[0].id;
  await db.query('commit');
  await organizer.goto(BASE+'?intro=0#/me');
  await buyer.goto(BASE+'?intro=0#/me');
  const box=organizer.locator('#netExchange [name=selected][value="'+source+'"]');
  await box.waitFor();
  await box.check();
  await organizer.locator('#netExchange button').click();
  const packet=JSON.parse(await organizer.locator('textarea[aria-label=JSON]').inputValue());
  assert.equal(packet.records.length,1);assert.equal(packet.records[0].id,source);
  assert(!JSON.stringify(packet).includes('PRIVATE_'));
  const requests=[];
  buyer.on('request',req=>{if(req.postData()?.includes('LOCAL_REVIEW_ONLY'))requests.push(req.url());});
  const reader=buyer.locator('[data-exchange-reader]');
  if(await reader.getAttribute('open')===null)await reader.locator('summary').click();
  const readFile=async obj=>{
   const input=reader.locator('[data-exchange-file]');
   const old=await input.elementHandle();
   await input.setInputFiles({name:'terms.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
   await buyer.waitForFunction(el=>!el.isConnected,old);
  };
  await readFile(packet);
  await reader.locator('.exchange-preview').waitFor();
  assert.equal(await reader.locator('[data-file-state]').count(),0);
  await readFile(packet);
  await reader.locator('[data-file-state=same]').waitFor();
  await readFile({...packet,private:true});
  assert.equal(await reader.locator('.exchange-preview').count(),0);
  packet.records[0].conditions='LOCAL_REVIEW_ONLY <img src=x>';
  await readFile(packet);
  const item=reader.locator('[data-file-state=changed]');
  await item.waitFor();assert.match(await item.innerText(),/LOCAL_REVIEW_ONLY/);
  assert.equal(await reader.locator('img').count(),0);
  assert(await reader.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.equal(await organizer.locator('[data-file-state]').count(),0);
  await reader.locator('[data-net=exchangeClear]').click();
  await buyer.waitForFunction(()=>!document.querySelector('[data-file-state]'));
  assert.equal(await reader.locator('textarea').inputValue(),'');
  assert.equal((await db.query("select count(*)::int n from public.fk_cooperations where title='Seed exchange table'")).rows[0].n,1);
  assert.deepEqual(requests,[]);
  console.log('PASS '+engine+' cross-profile preview, duplicate, invalid file, changed terms, no upload or auto-import, clear');
  for(const s of contexts){assert.deepEqual(s.errors,[]);assert.deepEqual(s.unexpected,[]);}
 }catch(error){
  console.error('Purchase browser harness',contexts.map(x=>[x.errors,x.unexpected]));
  throw error;
 }finally{await browser.close();}
}

// Reuse identities from network-purchase-rounds.sql. Fixture creation goes
// through the same authenticated RPCs. The seller is not a group member.
async function volumeScenario({db,owner,member,engine,due,open,reveal,progress,refresh,write,agree}){
 const supplier='30303030-3030-4030-8030-303030303030';
 const asUser=uid=>db.query("select set_config('request.jwt.claim.sub',$1,true),set_config('request.jwt.claims',$2,true)",[uid,JSON.stringify({sub:uid,session_id:uid})]);
 await db.query('begin; set local role authenticated');
 await asUser(owner);
 const {id}=(await db.query("select public.fk_create_cooperation('purchase','Neighbourhood oats','Volume tiers','Göteborg',100,'kg') as id")).rows[0];
 await db.query("select public.fk_set_purchase_commitment($1,38,'')",[id]);
 await asUser(member);
 await db.query('select public.fk_join_cooperation($1)',[id]);
 await db.query("select public.fk_set_purchase_commitment($1,5,'')",[id]);
 await db.query('commit');

 const seller=await open(supplier,id);
 const form=seller.locator('#netPurchaseOffer');
 const editor=form.locator('[data-tier-editor]');
 const rows=editor.locator('[data-tier-row]');
 const tiers=[{min_quantity:25,unit_price:38},{min_quantity:50,unit_price:32},{min_quantity:100,unit_price:25}];
 const submit='#netPurchaseOffer > .actions button.button:not([type=button])';
 async function edit(){
  await reveal(seller,'offers');
  if(await editor.getAttribute('open')===null)await editor.locator('summary').click();
 }
 async function verifyEditor(){
  await edit();
  assert.equal(await rows.count(),tiers.length);
  for(const [i,tier] of tiers.entries()){
   for(const [key,field] of [['min_quantity','min'],['unit_price','price']]){
    const value=await rows.nth(i).locator('[data-tier-'+field+']').inputValue();
    assert.equal(Number(value.replace(',','.')),tier[key]);
   }
  }
  assert(await seller.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Supplier horizontal overflow');
 }
 await edit();
 for(const [key,value] of Object.entries({unitPrice:'45',currency:'SEK',minQuantity:'10',availableQuantity:'100',deliveryFee:'86'})){
  await form.locator('[name='+key+']').fill(value);
 }
 await form.locator('[name=deliveryMode]').selectOption('delivery');
 for(const [i,tier] of tiers.entries()){
  await editor.locator('[data-tier-add]').click();
  await rows.nth(i).locator('[data-tier-min]').fill(String(tier.min_quantity));
  await rows.nth(i).locator('[data-tier-price]').fill(i===0?'38,00':String(tier.unit_price));
 }
 await editor.locator('[data-tier-add]').click();
 await rows.last().locator('[data-tier-remove]').click();
 // Non-decreasing rates cannot overwrite the supplier's terms.
 await rows.nth(1).locator('[data-tier-price]').fill('38');
 await seller.locator(submit).click();
 await editor.locator('[data-tier-error]').waitFor();
 assert.equal((await db.query('select id from public.fk_purchase_offers where cooperation_id=$1',[id])).rowCount,0);
 await rows.nth(1).locator('[data-tier-price]').fill('32');
 await refresh(seller);
 await verifyEditor();
 const saved=await write(seller,submit,'fk_save_purchase_offer_tiers',200);
 const offer=await saved.json();
 const stored=(await db.query('select price_tiers,provider_id from public.fk_purchase_offers where cooperation_id=$1 and id=$2',[id,offer])).rows;
 assert.deepEqual(stored,[{price_tiers:tiers,provider_id:supplier}]);
 // Reload with no local drafts to verify the selected projection and form hydration.
 await seller.reload();
 await seller.locator('[data-coop="open"][data-id="'+id+'"]').click();
 await verifyEditor();
 assert.match(await seller.locator('#netPurchaseOffer').getAttribute('data-offer-stamp'),/^\d{4}-/);
 await write(seller,submit,'fk_save_purchase_offer_tiers',200);
 console.log('PASS '+engine+' supplier validates tiers, restores draft and reloads three saved thresholds');

 const host=await open(owner,id);
 await reveal(host,'offers');
 await write(host,'[data-coop=selectOffer][data-id="'+offer+'"]','fk_choose_purchase_offer');
 const buyer=await open(member,id);
 // A fresh tab uses the account session and reads the same SQL as the feed.
 const cardSelector='[data-deal="'+id+'"]';
 async function missingAfterPending(page,pattern){
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  await page.route(pattern,async r=>{await gate;await r.fulfill({status:404,json:{code:'PGRST202'}});},{times:1});
  try{
   await page.locator('[data-net=refresh]').click();
   await page.locator('[data-purchase-loading]').waitFor();
   assert.equal(await page.locator('[data-deals-error],[data-savings-empty],[data-deal],[data-savings-item]').count(),0);
   assert.doesNotMatch(await page.locator('[data-deals],[data-savings]').first().innerText(),/Could not load/);
  }finally{release();}
 }
 async function feed(account){
  const page=await account.context().newPage();
  page.setDefaultTimeout(7500);
  await page.goto(purchaseBrowserBase()+'?intro=0#/together/deals');
  await page.locator(cardSelector).waitFor();
  return page;
 }
 const deals=await feed(buyer);
 const deal=deals.locator(cardSelector);
 assert.match(await deal.innerText(),/31[.,]40\s*SEK/);
 assert.equal(await deal.locator('progress').getAttribute('value'),'43000');
 assert.equal(await deal.locator('progress').getAttribute('max'),'50000');
 await deal.locator('[data-from-deals]').click();
 await volume(deals,38,32,7,31.40);
 await deals.locator('[data-coop=back]').click();
 await deal.waitFor();
 await deals.context().setOffline(true);
 await deals.locator('[data-deals-stale]').waitFor();
 assert.equal(await deal.isVisible(),false);
 await deals.context().setOffline(false);
 await deals.locator('[data-net=refresh]').click();
 await deal.waitFor();
 await deals.close();
 async function volume(page,current,next,gap,saving){
  const card=page.locator('[data-volume-pricing]');
  await card.waitFor();
  for(const [field,value] of Object.entries({current,next,gap,saving})){
   const amount=card.locator('[data-volume-'+field+']');
   // The compact card keeps unit prices in the expandable breakdown.
   await amount.waitFor({state:'attached'});
   const closed=amount.locator('xpath=ancestor::details[not(@open)][1]');
   if(await closed.count())await closed.locator(':scope > summary').click();
   await amount.waitFor({state:'visible'});
   const content=await amount.innerText();
   const amounts=(content.match(/\d+(?:[.,]\d+)?/g)||[]).map(s=>Number(s.replace(',','.')));
   assert(amounts.includes(value),field+' should show '+value+', got '+content);
  }
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Buyer horizontal overflow');
 }
 // The buyer keeps 5 kg throughout. Shared delivery is 86 SEK.
 // 43 kg: 5*38+10 = 200.00. At 50 kg: 5*32+8.60 = 168.60.
 await volume(buyer,38,32,7,31.40);
 await buyer.locator('[data-coop=back]').click();
 await buyer.locator('.savings-link').click();
 const forecast=buyer.locator('[data-savings-item=next][data-id="'+id+'"]');
 await forecast.waitFor();
 assert.match(await forecast.innerText(),/31[.,]40\s*SEK/);
 await forecast.click();
 await volume(buyer,38,32,7,31.40);
 const tool=(p,key)=>p.locator('[data-price-action="'+key+'"]');
 const subscribe=async(p,value)=>{
  await tool(p,'watch').click();
  await p.locator('[data-target-price]').fill(value);
  await write(p,'[data-price-action=set]','fk_set_purchase_price_watch');
  await p.locator('[data-watch-status]').waitFor();
 };
 await subscribe(buyer,'31,99');
 await subscribe(buyer,'32');
 await refresh(buyer);
 assert.match(await buyer.locator('[data-watch-status]').innerText(),/Watching up to 32/);
 await tool(buyer,'watch').click();
 await write(buyer,'[data-price-action=cancel]','fk_set_purchase_price_watch');
 await subscribe(host,'32');
 await tool(buyer,'friends').click();
 const extra=buyer.locator('[data-extra-volume]');
 assert.equal(await extra.inputValue(),'7');
 const saving=buyer.locator('[data-friend-line=saving]');
 assert.match(await saving.innerText(),/31[.,]40/);
 await extra.fill('1');
 assert.match(await saving.innerText(),/0[.,]23/);
 await extra.fill('100');
 assert.equal(await saving.count(),0);
 await extra.fill('7');
 // Capture the clipboard in this synthetic page. No system clipboard or send.
 await buyer.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text;}}}));
 await tool(buyer,'copy').click();
 const invited=await buyer.evaluate(()=>window.copied);
 const link=invited.split('\n').at(-1);
 assert.equal(link,new URL(buyer.url()).origin+'/#/together/purchase/'+id);
 assert.equal(await buyer.evaluate(()=>window.shared),undefined);
 await tool(buyer,'share').click();
 assert.deepEqual(await buyer.evaluate(()=>window.shared),{text:invited.split('\n')[0],url:link});
 assert(![owner,member,supplier,'31.40','kg','SEK','intro='].some(x=>invited.includes(x)));
 const stranger='40404040-4040-4040-8040-404040404040';
 const friend=await open(stranger,id,link);
 const joined=async()=>Number((await db.query('select count(*) from public.fk_cooperation_members where cooperation_id=$1 and user_id=$2',[id,stranger])).rows[0].count);
 assert.equal(await joined(),0);
 assert.equal(await friend.locator('[data-watch-status]').count(),0);
 const observer=await feed(friend);
 const seen=observer.locator(cardSelector);
 assert.doesNotMatch(await seen.innerText(),/SEK|43\s*kg|31[.,]40|38\s*→|%/);
 assert.equal(await seen.locator('progress').count(),0);
 assert.equal(await joined(),0);
 await write(friend,'.coop-summary [data-coop=join]','fk_join_cooperation');
 await observer.locator('[data-net=refresh]').click();
 await seen.locator('progress').waitFor();
 assert.equal(await seen.locator('progress').getAttribute('value'),'43000');
 assert.match(await seen.innerText(),/38\s*SEK/);
 assert.doesNotMatch(await seen.innerText(),/31[.,]40/);
 await missingAfterPending(observer,'**/rpc/fk_purchase_opportunities');
 await observer.locator('[data-deals-error]').waitFor();
 assert.equal(await seen.count(),0);
 await observer.close();
 console.log('PASS '+engine+' opportunity feed before join, group rate after join, private savings, return, offline and missing RPC');
 assert.equal(await joined(),1);
 assert.equal((await db.query('select count(*)::int n from public.fk_purchase_commitments where cooperation_id=$1 and user_id=$2',[id,stranger])).rows[0].n,0);
 console.log('PASS '+engine+' target edit and opt-out, marginal price, private invitation, explicit recipient join without pledge');
 await progress(host);
 await host.locator('#netCommitment [name=quantity]').fill('45');
 await write(host,'#netCommitment button.button:not([type=button])','fk_set_purchase_commitment');
 await refresh(buyer);
 // 50 kg qualifies the entire order for 32 SEK. At 100 kg: 5*25+4.30 = 129.30.
 await volume(buyer,32,25,50,39.30);
 console.log('PASS '+engine+' 43 to 50 kg reaches the next all-units rate. Personal deltas with delivery are 31.40 and 39.30 SEK');

 await progress(host);
 await host.locator('#netPurchaseStart [name=deadline]').fill(due);
 await write(host,'#netPurchaseStart button','fk_begin_purchase_round');
 await agree(host);
 assert.match(await host.locator('[data-watch-status]').innerText(),/Watching up to 32/);
 await refresh(buyer);
 assert.equal(await tool(buyer,'copy').count(),0);
 // Check the actual consent quote independently of the volume preview.
 const quote=page=>page.locator('[data-price-estimate] .price-head strong').innerText();
 assert.match(await quote(buyer),/\b168[.,]60?\s*SEK/);
 await agree(buyer);
 await refresh(host);
 assert.match(await host.locator('[data-watch-status]').innerText(),/Price reached 32/);
 await host.locator('[data-coop=back]').click();
 await host.locator('[data-price-notice=hit] [data-home]').click();
 await host.locator('[data-watch-status]').waitFor();
 console.log('PASS '+engine+' one private alert triggered by another buyer confirming, tap through to purchase');
 const replies=async()=> (await db.query('select decision from public.fk_purchase_confirmations where cooperation_id=$1 order by user_id',[id])).rows.map(r=>r.decision);
 assert.deepEqual(await replies(),['confirmed','confirmed']);
 await agree(buyer,'no');
 assert.deepEqual(await replies(),['pending','declined'],'A fall below the threshold invalidates the other consent');
 await refresh(host);
 assert.equal(await host.locator('#netPurchaseOrdered').count(),0);
 // Only 45 kg left. The host now pays 45*38 + all 86 SEK if buying alone.
 assert.match(await quote(host),/\b1[,\s]?796\s*SEK/);
 await agree(host);
 await progress(host);
 const recap=()=>host.locator('#netPurchaseOrdered [data-confirmed-total]').innerText();
 assert.match(await recap(),/38\s*SEK[^]*1[,\s]?796\s*SEK/);
 await refresh(buyer);
 assert.match(await quote(buyer),/\b168[.,]60?\s*SEK/);
 await agree(buyer);
 await refresh(host);
 assert.match(await quote(host),/\b1[,\s]?517[.,]40?\s*SEK/);
 await progress(host);
 assert.match(await recap(),/32\s*SEK[^]*1[,\s]?686\s*SEK/);
 await write(host,'#netPurchaseOrdered button','fk_order_purchase_round');
 const price=(await db.query("select price_tiers,effective_unit_price::int price,confirmed_quantity::int quantity from public.fk_purchase_rounds where cooperation_id=$1 and reason='ordered'",[id])).rows;
 assert.deepEqual(price,[{price_tiers:tiers,price:32,quantity:50}]);
 assert.match(await host.locator('[data-purchase-journey] .purchase-facts dd').first().innerText(),/^32\s*SEK/);
 await host.locator('[data-round-history] summary').click();
 assert.match(await host.locator('[data-final-price]').innerText(),/^32\s*SEK/);
 console.log('PASS '+engine+' tier loss requires new assent, restored 50 kg order records the actual rate and full ladder');

 // A personal receipt, independent of the order and any other member's collection.
 const report=async page=>{
  await page.locator('[data-coop=back]').click();
  await page.locator('.savings-link').click();
  await page.locator('[data-savings-content],[data-savings-empty]').waitFor();
 };
 const row=page=>page.locator('[data-savings-item][data-id="'+id+'"]');
 await report(buyer);
 assert.equal(await row(buyer).getAttribute('data-savings-item'),'ordered');
 await progress(host);
 await write(host,'#netPurchaseDelivered button','fk_mark_purchase_delivered');
 await row(buyer).click();
 await buyer.locator('#netPurchaseCollected').waitFor({state:'attached'});
 await progress(buyer);
 await write(buyer,'#netPurchaseCollected [value=yes]','fk_mark_purchase_collected');
 await report(buyer);
 assert.equal(await row(buyer).getAttribute('data-savings-item'),'received');
 assert.match(await row(buyer).innerText(),/65\s*SEK/);
 assert.equal(await buyer.locator('[data-savings-total=received]').innerText().then(x=>x.includes('65 SEK')),true);
 await buyer.reload();
 await row(buyer).waitFor();
 assert.equal(await row(buyer).getAttribute('data-savings-item'),'received');
 await report(host);
 assert.equal(await row(host).getAttribute('data-savings-item'),'ordered');
 assert.doesNotMatch(await host.locator('[data-savings-total=received]').innerText(),/65\s*SEK/);
 // No personal quantity for this invited member. Missing service must be
 // distinguishable from a successful empty response, with a working retry.
 await report(friend);
 await friend.locator('[data-savings-empty]').waitFor();
 const savingPath='**/rpc/fk_my_purchase_savings';
 await missingAfterPending(friend,savingPath);
 await friend.locator('[data-savings]').getByText(/Could not load/).waitFor();
 assert.equal(await friend.locator('[data-savings-empty]').count(),0);
 await friend.locator('[data-net=refresh]').click();
 await friend.locator('[data-savings-empty]').waitFor();
 await buyer.context().setOffline(true);
 await buyer.locator('[data-savings-expired]').waitFor();
 assert.equal(await row(buyer).isVisible(),false);
 await buyer.context().setOffline(false);
 await buyer.locator('[data-net=refresh]').click();
 await row(buyer).waitFor();
 console.log('PASS '+engine+' savings: collecting 5 kg moves 65 SEK from ordered to received only for buyer, refresh after offline');
}
