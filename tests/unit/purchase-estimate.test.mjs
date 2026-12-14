import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';

const source=await readFile('apps/web/network-purchase-lifecycle.js','utf8');
const ctx=vm.createContext({});
vm.runInContext(await readFile('apps/web/network-shared-progress.js','utf8'),ctx);
vm.runInContext(source,ctx);
const J=ctx.FolkoopPurchaseJourney;
const now=Date.parse('2026-12-14T16:30:25Z');
const escape=v=>String(v).replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function sample(){
 const scope={cooperation_id:'wood'};
 return {now,coop:{id:'wood',kind:'purchase',status:'active',unit:'m³',target_quantity:10},user:{id:'me'},member:true,
  escape,name:()=>'',language:'en',data:{loadedAt:now,
   purchaseProcess:[{...scope,stage:'confirming',confirmation_deadline:'2026-12-15T12:00:00Z'}],
   purchaseOffers:[{...scope,id:'offer',currency:'SEK',unit_price:820,min_quantity:5,available_quantity:12,
    delivery_fee:450,delivery_mode:'delivery',valid_until:'2026-12-14'}],
   purchaseChoice:[{...scope,offer_id:'offer'}],
   coopMembers:['me','other','waiting','no'].map(user_id=>({...scope,user_id})),
   commitments:[['me',2],['other',4],['waiting',2],['no',10]].map(([user_id,quantity])=>({...scope,user_id,quantity})),
   purchaseConfirmations:[{...scope,user_id:'me',quantity:2,decision:'pending'},
    {...scope,user_id:'other',quantity:4,decision:'confirmed'},
    {...scope,user_id:'waiting',quantity:2,decision:'pending'},
    {...scope,user_id:'no',quantity:10,decision:'declined'}]}};
}

test('estimate uses consent snapshot and never turns an intention into a second confirmation',()=>{
 const x=sample();
 x.data.purchaseConfirmations.push({cooperation_id:'other',user_id:'other',quantity:22,decision:'confirmed'});
 const original=JSON.stringify(x),q=J.estimate(x);
 assert.equal(JSON.stringify(x),original);
 assert.equal(q.confirmed,4000);
 assert.equal(q.volume,6000);
 assert.equal(q.goods,164000);
 assert.equal(q.delivery,15000);
 assert.equal(q.cents,179000);
 assert.equal(q.all,8000);
 assert.equal(q.alternative,175250);
 x.data.purchaseConfirmations[0].decision='confirmed';
 assert.equal(J.estimate(x).cents,179000);
 x.data.purchaseConfirmations[0].decision='declined';
 assert.equal(J.estimate(x),null);
});
test('bounds apply to projected volume, target is informational, pickup has no delivery charge',()=>{
 const x=sample(),offer=x.data.purchaseOffers[0];
 offer.min_quantity=7;
 assert.equal(J.estimate(x).cents,null);
 assert.equal(J.estimate(x).alternative,175250);
 assert.match(J.render(x),/Still below minimum/);
 assert.doesNotMatch(J.render(x),/data-compare-solo/);
 offer.min_quantity=5;offer.available_quantity=5;
 assert.equal(J.estimate(x).cents,null);
 assert.equal(J.estimate(x).alternative,null);
 assert.match(J.render(x),/Exceeds available/);
 offer.available_quantity=6;
 assert.equal(J.estimate(x).alternative,null);
 assert.equal(J.estimate(x).cents,179000);
 offer.available_quantity=null;offer.delivery_mode='pickup';offer.delivery_fee=0;
 assert.equal(J.estimate(x).cents,164000);
 assert.match(J.render(x),/Estimate for pickup/);
 assert.doesNotMatch(J.render(x),/Delivery is separate/);
});
test('cent amounts round half up for three-decimal quantities, not binary floating point',()=>{
 const x=sample(),offer=x.data.purchaseOffers[0];
 x.data.purchaseConfirmations[0].quantity='0.005';
 x.data.commitments[0].quantity='0.005';
 offer.min_quantity='0.001';offer.unit_price='201.00';offer.delivery_fee=0;
 assert.equal(J.estimate(x).cents,101);
});
test('missing, expired, malformed, stale, withdrawn and cross-project data cannot create a personal quote',()=>{
 for(const patch of [
  x=>{x.member=false},x=>{x.coop.status='done'},x=>{x.data.purchaseProcess[0].stage='ordered'},
  x=>{x.data.purchaseProcess[0].confirmation_deadline='2026-12-14T00:00:00Z'},
  x=>{x.data.purchaseOffers[0].withdrawn_at='2026-12-13'},
  x=>{x.data.purchaseOffers[0].valid_until='2026-12-13'},
  x=>{x.data.purchaseOffers[0].valid_until='2027-02-31'},
  x=>{x.data.purchaseOffers[0].cooperation_id='other'},
  x=>{x.data.purchaseOffers[0].currency='<img>'},
  x=>{x.data.purchaseOffers[0].delivery_fee=null},
  x=>{x.data.purchaseOffers[0].unit_price='1e50'},
  x=>{x.data.purchaseChoice=[]},x=>{x.data.purchaseConfirmations=[]},
  x=>{x.data.purchaseConfirmations.push(x.data.purchaseConfirmations[0])},
  x=>{x.data.purchaseConfirmations[0].quantity=-1},
  x=>{x.data.partialLoad=['fk_purchase_confirmations']},x=>{x.online=false},x=>{x.data.loadedAt-=60000}
 ]){
  const x=sample();patch(x);
  assert.equal(!!J.estimate(x)?.cents,false,String(patch));
  assert.doesNotMatch(J.render(x),/data-compare-solo|<img>/);
 }
});
test('no response after deadline, order may proceed after deadline if quantity and offer still valid',()=>{
 const x=sample();
 x.data.purchaseProcess[0].confirmation_deadline='2026-12-14T03:00:00Z';
 assert.ok(J.guard(x.data,x.coop,6,'en',now).reply);
 assert.ok(J.guard(x.data,x.coop,6,'en',now).order);
 x.data.purchaseConfirmations[0].decision='confirmed';
 x.data.purchaseConfirmations[2].decision='declined';
 assert.equal(J.guard(x.data,x.coop,6,'en',now).order,'');
 assert.ok(J.guard(x.data,x.coop,4,'en',now).order);
 assert.ok(J.guard(x.data,x.coop,13,'en',now).order);
 x.data.purchaseOffers[0].valid_until='2026-12-13';
 assert.ok(J.guard(x.data,x.coop,6,'en',now).order);
});
test('owner controls suppress a late response and blocked orders without removing reset',()=>{
 const x=sample(),offer=x.data.purchaseOffers[0];
 x.data.loadedAt=Date.now();
 x.data.purchaseProcess[0].confirmation_deadline='2001-01-01T00:00:00Z';
 x.data.purchaseConfirmations[0].decision='confirmed';
 x.data.purchaseConfirmations[2].decision='declined';
 offer.valid_until=null;
 const labels=key=>key;
 const domain=ctx.FolkoopNetworkPurchaseLifecycle.create({
  escape,getData:()=>x.data,getProfile:()=>null,getDrafts:()=>({}),lifecycleText:labels,
  chatText:labels,cooperationText:labels,formatWhen:labels,localDateTime:labels,button:labels
 });
 const render=()=>domain.render(x.user,x.coop,true);
 assert.doesNotMatch(render(),/id="netPurchaseConfirm"/);
 assert.match(render(),/id="netPurchaseOrdered"/);
 offer.available_quantity=5;
 assert.doesNotMatch(render(),/id="netPurchaseOrdered"/);
 assert.match(render(),/resetConfirmation/);
 offer.available_quantity=null;offer.valid_until='2001-01-01';
 assert.doesNotMatch(render(),/id="netPurchaseOrdered"/);
});
test('estimate and both real confirmation controls require the same complete, fresh snapshot',()=>{
 const labels=key=>key;
 for(const patch of [
  x=>{x.data.partialLoad=['fk_purchase_commitments']},x=>{x.data.partialLoad=['cooperationMembers']},
  x=>{x.data.loadedAt-=60000},x=>{delete x.data.loadedAt},
  x=>{x.data.purchaseConfirmations.pop()},x=>{x.data.commitments.pop()},
  x=>{x.data.coopMembers.pop()},x=>{x.data.commitments[0].quantity=99},
  x=>{x.data.purchaseConfirmations.push(x.data.purchaseConfirmations[0])},
  x=>{x.data.purchaseConfirmations[0].user_id='other'},
  x=>{x.data.commitments.push(x.data.commitments[0])},
  x=>{x.data.purchaseProcess[0].confirmation_deadline='2098-02-31T12:00:00Z'},
  x=>{delete x.data.purchaseProcess[0].confirmation_deadline},
  x=>{x.data.purchaseOffers[0].valid_until='2098-02-31'},
  x=>{x.data.purchaseOffers[0].available_quantity=3},
  x=>{delete x.data.purchaseOffers[0].available_quantity},
  x=>{x.data.purchaseOffers[0].delivery_fee=undefined}
 ]){
  const x=sample();
  x.now=x.data.loadedAt=Date.now();
  x.data.purchaseProcess[0].confirmation_deadline=new Date(x.now+86400000).toISOString();
  x.data.purchaseOffers[0].valid_until=null;
  x.data.purchaseConfirmations[0].decision='confirmed';
  x.data.purchaseConfirmations[2].decision='declined';
  const domain=ctx.FolkoopNetworkPurchaseLifecycle.create({
   escape,getData:()=>x.data,getProfile:()=>null,getDrafts:()=>({}),lifecycleText:labels,
   chatText:labels,cooperationText:labels,formatWhen:labels,localDateTime:labels,button:labels
  });
  const render=()=>domain.render(x.user,x.coop,true);
  assert.match(render(),/id="netPurchaseConfirm"/);
  assert.match(render(),/id="netPurchaseOrdered"/);
  assert.ok(J.render(x).includes('data-until="'+(x.data.loadedAt+59999)+'"'));
  patch(x);
  assert.doesNotMatch(render(),/id="netPurchase(?:Confirm|Ordered)"/,String(patch));
  assert.match(render(),/resetConfirmation/);
  assert.doesNotMatch(J.render(x),/data-compare-solo/,String(patch));
 }
});
test('a guest example keeps the estimate, only open rounds invite nonmembers',()=>{
 const x=sample();delete x.data.loadedAt;x.demo=true;x.online=false;
 assert.equal(J.estimate(x).cents,179000);
 x.member=false;
 for(const stage of ['confirming','ordered','delivered','distributing','done','cancelled']){
  x.data.purchaseProcess[0].stage=stage;
  assert.doesNotMatch(J.render(x),/First join|data-compare-solo/,stage);
 }
 x.data.purchaseProcess[0].stage='collecting';assert.match(J.render(x),/First join/);
 x.coop.status='done';assert.doesNotMatch(J.render(x),/First join/);
});
test('start requires a valid selected offer, a pledge from a member and fresh data',()=>{
 const x=sample();x.data.purchaseConfirmations=[];x.data.purchaseProcess[0].stage='offer_selected';
 const start=()=>J.guard(x.data,x.coop,null,'en',now).start;
 assert.equal(start(),'');
 x.data.loadedAt-=60000;assert.ok(start());
 x.data.loadedAt=now;x.data.purchaseOffers[0].valid_until='2026-12-13';assert.ok(start());
 x.data.purchaseOffers[0].valid_until=null;x.data.commitments=[];assert.ok(start());
});
test('local comparison makes no claim without an entered price and shows differences in both directions',()=>{
 const compare=v=>J.compare(v,179000,'SEK','en');
 assert.equal(compare(''),'');
 assert.equal(compare('1790'),'Same cost');
 assert.equal(compare('1800,25'),'Together costs less by 10.25 SEK');
 assert.equal(compare('1 800,25'),'Together costs less by 10.25 SEK');
 assert.equal(compare('۱۷۷۰٫۵'),'Together costs more by 19.5 SEK');
 for(const v of ['0','+','-20','1.009','1e3','1,2.4','<img>','1 99'])assert.match(compare(v),/^Enter/);
});
test('all eleven journey and estimate locales are distinct, escaped and usable without a form',()=>{
 const headings=new Set(),labels=new Set();
 for(const language of ['ru','sv','en','uk','es','ku','fa','ar','so','bs','fi']){
  const x=sample();x.language=language;x.coop.unit='<svg onload="bad">';
  const html=J.render(x);
  assert.match(html,/data-price-estimate/);
  assert.match(html,/data-compare-solo/);
  assert.match(html,/data-cents="179000"/);
  assert.doesNotMatch(html,/<svg|<form|undefined|NaN|oninput=/);
  headings.add(html.match(/<h3>(.*?)<\/h3>/)[1]);
  labels.add(html.match(/<summary>(.*?)<\/summary>/)[1]);
 }
 assert.equal(headings.size,11);assert.equal(labels.size,11);
});
test('local comparison listener updates only its adjacent output',()=>{
 let input;
 const context=vm.createContext({navigator:{onLine:true},document:{getElementById:()=>({addEventListener:(type,fn)=>{if(type==='input')input=fn;}})}});
 vm.runInContext(source,context);
 const output={};
 const el={value:'1900',matches:()=>true,dataset:{until:'Infinity',cents:'179000',currency:'SEK',language:'en'},closest:()=>({querySelector:()=>output})};
 input({target:el});assert.equal(output.textContent,'Together costs less by 110 SEK');
 context.navigator.onLine=false;input({target:el});assert.equal(output.textContent,'Check the current terms with the organiser');
 el.dataset.estimateDemo='true';input({target:el});assert.equal(output.textContent,'Together costs less by 110 SEK');
 el.dataset.until='1';input({target:el});assert.equal(output.textContent,'Check the current terms with the organiser');
});

test('fractional amounts and remainder stay in thousandths',()=>{
 const x=sample();
 x.coop.target_quantity=0.4;
 x.data.commitments=[{quantity:0.1},{quantity:'0.200'}];
 assert.equal(J.model(x).total,0.3);
 assert.equal(J.model(x).remaining,0.1);
 assert.equal(J.quantityTotal(x.data.commitments),0.3);
});
test('a participant can withdraw prior consent if the supplier becomes invisible',()=>{
 const x=sample(),label=k=>k;
 x.now=x.data.loadedAt=Date.now();
 x.data.purchaseProcess[0].confirmation_deadline=new Date(x.now+86400000).toISOString();
 x.data.purchaseConfirmations[0].decision='confirmed';
 x.data.purchaseOffers=[];
 const render=()=>ctx.FolkoopNetworkPurchaseLifecycle.create({
  escape,getData:()=>x.data,getProfile:()=>null,getDrafts:()=>({}),lifecycleText:label,
  chatText:label,cooperationText:label,formatWhen:label,localDateTime:label,button:label
 }).render(x.user,x.coop,true);
 assert.match(render(),/value="no"/);
 assert.doesNotMatch(render(),/value="yes"|netPurchaseOrdered/);
 assert.doesNotMatch(J.render(x),/data-compare-solo/);
 assert.equal(J.canDecline(x.data,x.coop,'new',x.now),false);
 x.data.purchaseChoice=[];
 assert.equal(J.canDecline(x.data,x.coop,'me',x.now),true);
 assert.equal(J.canDecline(x.data,x.coop,'me',x.now+60000),false);
 x.data.purchaseProcess[0].confirmation_deadline='2001-01-01T00:00:00Z';
 assert.doesNotMatch(render(),/id="netPurchaseConfirm"/);
});
test('no false retail claim during comparison and no open round inferred from hidden stage',()=>{
 const x=sample();x.language='ru';
 assert.doesNotMatch(J.render(x),/Экономия не рассчитана/);
 x.data.purchaseProcess=[];x.member=false;
 assert.doesNotMatch(J.render(x),/Сначала присоединись/);
 assert.match(J.joinLabel('ru'),/если набор открыт/);
});
