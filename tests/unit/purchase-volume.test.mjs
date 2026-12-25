import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const context=vm.createContext({});
for(const file of ['shared-progress','volume-prices','purchase-lifecycle','purchase-rounds','purchase-comparison']){
 vm.runInContext(readFileSync('apps/web/network-'+file+'.js','utf8'),context);
}
const V=context.FolkoopVolumePrices,J=context.FolkoopPurchaseJourney,C=context.FolkoopPurchaseComparison;
const now=Date.parse('2026-12-14T06:00:00Z');
const scope={cooperation_id:'grain'};
function group(other=38,stage='offer_selected'){
 const commitments=[other,5].map((quantity,i)=>({...scope,user_id:i?'me':'owner',quantity}));
 const offer={...scope,id:'offer',provider_id:'seller',currency:'SEK',unit_price:45,min_quantity:10,
  available_quantity:100,delivery_fee:86,delivery_mode:'delivery',valid_until:null,
  price_tiers:[{min_quantity:25,unit_price:38},{min_quantity:50,unit_price:32},{min_quantity:100,unit_price:25}]};
 return {coop:{id:'grain',owner_id:'owner',kind:'purchase',status:'active',unit:'kg',target_quantity:80},
  user:{id:'me'},member:true,now,name:id=>id,escape:x=>String(x).replaceAll('<','&lt;'),language:'en',formatWhen:x=>x,
  data:{loadedAt:now,commitments,coopMembers:commitments.map(({user_id})=>({...scope,user_id})),
   purchaseProcess:[{...scope,stage,round_number:1,round_size:2,round_subset:false,round_token:'token',
    confirmation_deadline:new Date(now+2500).toISOString()}],
   purchaseChoice:[{...scope,offer_id:'offer'}],purchaseOffers:[offer],
   purchaseConfirmations:stage==='confirming'?commitments.map((x,i)=>({...x,decision:i?'pending':'confirmed',round_token:'token'})):[]}};
}

test('quantity steps in thousandths pick a single rate for all units on both sides of each threshold',()=>{
 const o=group().data.purchaseOffers[0];
 for(const [volume,rate] of [[24999,4500],[25000,3800],[25001,3800],[49999,3800],[50000,3200],[99999,3200],[100000,2500]]){
  assert.equal(V.rate(o,volume),rate);
  assert.equal(J.quote(o,volume,5000,'delivery').goods,rate*5);
 }
 o.price_tiers[0]={min_quantity:24.999,unit_price:33.33};
 assert.equal(V.rate(o,24999),3333);
 assert.equal(J.quote(o,24999,1500,'pickup').goods,5000);
 assert.equal(J.quote(o,25000,5000,'delivery').delivery,1720);
 assert.equal(V.rate({...o,price_tiers:[]},50000),4500);
});
test('unknown keys, out of stock, reordered or malformed price ladders fail closed',()=>{
 const o=group().data.purchaseOffers[0],r=o.price_tiers[0];
 for(const bad of [null,{},[null],[{...r,a:1}],[{...r,unit_price:'12'}],[{...r,unit_price:0}],
  [{...r,unit_price:1.123}],[{...r,min_quantity:1.2345}],[{...r,min_quantity:10}],[{...r,min_quantity:101}],
  [r,r],[r,{min_quantity:46,unit_price:38}],[{...r,unit_price:46}],
  Array.from({length:9},(_,i)=>({min_quantity:11+i,unit_price:44-i}))]){
  const x={...o,price_tiers:bad};
  assert.equal(V.valid(x),false);assert.equal(J.validOffer(x,now),false);
  assert.equal(J.quote(x,50000,5000,'delivery'),null);
 }
});
test('the same five kilograms at 43, 50 and 100 kg. Goods and delivery are separate',()=>{
 const x=group(),original=JSON.stringify(x),s=V.model(x);
 const a=s.preview(50000,'delivery');
 assert.deepEqual([s.current,a.to,a.before.cents,a.after.cents,a.goods,a.delivery,a.saving,a.gap],[3800,3200,20000,16860,3000,140,3140,7000]);
 assert.equal(s.preview(100000,'delivery').after.cents,12930);
 assert.equal(s.preview(51000,'delivery'),undefined);
 assert.equal(s.preview(50000,'pickup'),undefined);
 assert.equal(JSON.stringify(x),original);
 const b=V.model(group(45)).preview(100000,'delivery');
 assert.deepEqual([b.gap,b.saving],[50000,3930]);
 const final=V.model(group(95));
 assert.equal(final.best,true);
 assert.equal(final.preview(100000,'delivery').saving,10000);
 assert.match(V.render(group(95)),/Compared to the base/);
 assert.equal(V.model(group(96)),undefined);
 const small=group(3);
 assert.equal(V.model(small).preview(10000,'delivery').gap,2000);
 assert.doesNotMatch(V.render(small),/data-volume-saving|data-volume-current/);
 small.data.commitments=[];
 assert.equal(V.model(small).preview(10000,'delivery').gap,10000);
 assert.doesNotMatch(V.render(small),/data-volume-saving/);
});
test('pending and returning buyers see only their own what-if. The order is confirmed only',()=>{
 const x=group(45,'confirming'),o=x.data.purchaseOffers[0];
 o.delivery_mode='both';
 for(const decision of ['pending','declined','confirmed']){
  x.data.purchaseConfirmations[1].decision=decision;
  const s=V.model(x),q=J.estimate(x);
  assert.equal(s.current,3200);
  assert.equal(q.cents,16860);
  assert.equal(q.confirmed,decision==='confirmed'?50000:45000);
  assert.equal(s.preview(100000,'pickup').saving,3500);
  assert.equal(s.preview(100000,'delivery').reopen,true);
  assert.equal(s.label,decision==='confirmed'?2:3);
 }
 x.data.purchaseConfirmations[1].decision='declined';
 x.user.id='owner';
 const s=V.model(x);
 assert.equal(s.volume,45000);assert.equal(s.current,3800);
 assert.equal(s.until,now+2500);
 assert.equal(s.preview(50000,'delivery').reopen,false);
 assert.equal(V.model({...x,now:now+2501}).preview(50000,'delivery').reopen,true);
 assert.match(V.order(o,45,'kg','en',String),/45 kg · 38 SEK[^]*1,796 SEK[^]*1,710 SEK/);
});
test('withheld or stale snapshots cannot produce a current estimate, discount or order',()=>{
 for(const patch of [x=>x.online=false,x=>x.data.loadedAt-=60000,x=>x.data.purchaseOffers[0].hidden=true,
  x=>x.data.purchaseOffers[0].valid_until='2026-12-13',x=>x.data.blocks=[{target_id:'seller'}],
  x=>x.data.partialLoad=['fk_blocks'],x=>x.data.partialLoad=['commitments'],x=>x.data.purchaseChoice=[],
  x=>x.data.purchaseConfirmations[0].round_token='old',x=>x.data.purchaseRounds=[{...scope,round_number:1,reason:'reset'}]]){
  const x=group(45,'confirming');patch(x);
  assert.equal(V.render(x),'',String(patch));assert.ok(!J.estimate(x)?.cents,String(patch));
  if(x.online!==false)assert.ok(J.guard(x.data,x.coop,null,'en',now).order);
 }
 const expired=group(45,'confirming');expired.now+=2501;
 assert.equal(V.render(expired),'');
 assert.equal(V.model({...group(),member:false}),undefined);
});
test('comparison, closed order and history use the same all-units rate in all supported languages',()=>{
 const x=group(45,'confirming'),o=x.data.purchaseOffers[0];
 x.data.purchaseOffers.push({...o,id:'b',provider_id:'seller2',price_tiers:[]});
 assert.match(C.render(x),/Item per unit[^]*32 SEK[^]*45 SEK/);
 assert.match(C.render(x),/data-compare-share[^]*168.6 SEK[^]*233.6 SEK/);
 for(const language of 'ru en sv uk es fi bs ar fa so ku'.split(' ')){
  const html=V.render({...x,language});
  assert.match(html,/data-volume-saving/);assert.doesNotMatch(html,/undefined|NaN|Infinity/);
 }
 x.data.purchaseProcess[0].stage='ordered';
 x.data.purchaseRounds=[{...o,unit:'kg',round_number:1,reason:'ordered',effective_unit_price:32}];
 assert.equal(V.render(x),'');
 assert.match(J.render(x),/32 SEK \/ kg/);
 assert.match(context.FolkoopPurchaseRounds.render(x),/data-final-price><bdi>32 SEK/);
});

test('share simulator replaces my pledge, adds a guest once and uses exact tier boundaries',()=>{
 const calc=context.FolkoopShareCalc.calculate;
 const o={min_quantity:1,available_quantity:12,unit_price:30,delivery_fee:0,delivery_mode:'both',price_tiers:[{min_quantity:10,unit_price:25}]};
 const a=calc(o,6000,0,'2','pickup');
 assert.equal(a.current.cents,6000);assert.equal(a.future.cents,5000);assert.equal(a.saving,1000);assert.equal(a.gap,2000);
 assert.equal(calc(o,8000,2000,2,'pickup').group,8000);
 assert.equal(calc(o,6000,0,'3,999','delivery').gap,1);
 assert.equal(calc(o,6000,0,'4','delivery').current.cents,10000);
 assert.equal(calc(o,6000,0,'4','delivery').future,null);
 assert.equal(calc(o,0,0,'0.5','pickup').minimum,500);
 for(const q of ['','0','-1','1e2','6.001','0.0001'])assert.equal(calc(o,6000,0,q,'pickup'),null);
 const delivered=calc({...o,delivery_fee:80},6000,0,2,'delivery');
 assert.equal(delivered.current.cents,8000);assert.equal(delivered.future.cents,6600);
 assert.equal(calc({...o,delivery_mode:'pickup'},6000,0,2,'delivery'),null);
});
