import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const context=vm.createContext({});
for(const file of ['shared-progress','purchase-lifecycle','purchase-comparison']){
 vm.runInContext(readFileSync('apps/web/network-'+file+'.js','utf8'),context);
}
const {render,watch}=context.FolkoopPurchaseComparison;
const now=Date.parse('2026-12-14T12:00:00Z');
const iso=offset=>new Date(now+offset).toISOString();
const scope={cooperation_id:'wood'};
test('personal difference compares two valid like-for-like totals and never promises savings',()=>{
 const x=sample(),other=x.data.purchaseOffers[1];
 assert.doesNotMatch(render(x),/data-compare-difference/);
 Object.assign(other,{delivery_mode:'delivery',delivery_fee:800,unit_price:785});
 assert.match(render(x),/data-compare-difference[^]*?46.67 SEK/);
 for(const change of [{delivery_mode:'both'},{currency:'EUR'},{min_quantity:7},{available_quantity:4}]){
  const y=sample();
  Object.assign(y.data.purchaseOffers[1],other,change);
  assert.doesNotMatch(render(y),/data-compare-difference/);
 }
 x.data.purchaseOffers.push({...other,id:'c',provider_id:'third'});
 assert.doesNotMatch(render(x),/data-compare-difference/);
});
function sample(stage='confirming'){
 const offer={...scope,id:'a',provider_id:'first',unit_price:820,currency:'SEK',delivery_mode:'delivery',
  delivery_fee:450,min_quantity:5,available_quantity:12,valid_until:'2026-12-14'};
 const commitments=[2,4,2,1].map((quantity,i)=>({...scope,user_id:['me','owner','waiting','out'][i],quantity}));
 return {coop:{id:'wood',kind:'purchase',status:'active',unit:'m³'},user:{id:'me'},member:true,now,name:id=>id,
  escape:x=>String(x).replaceAll('<','&lt;').replaceAll('>','&gt;'),data:{
   loadedAt:now,commitments,coopMembers:commitments.map(({user_id})=>({...scope,user_id})),
   purchaseProcess:[{...scope,stage,confirmation_deadline:stage==='confirming'?iso(5000):null}],
   purchaseChoice:stage==='collecting'?[]:[{...scope,offer_id:'a'}],
   purchaseOffers:[offer,{...offer,id:'b',provider_id:'second',delivery_mode:'pickup',unit_price:850,
    min_quantity:4,available_quantity:null,delivery_fee:0,valid_until:null}],
   purchaseConfirmations:stage==='confirming'?commitments.map((x,i)=>({...x,decision:['pending','confirmed','pending','declined'][i]})):[]
  }};
}
test('same projected volume as the journey, no implicit replies, price ranking or controls',()=>{
 const x=sample(),before=JSON.stringify(x),html=render(x);
 assert.equal(JSON.stringify(x),before);
 assert.match(html,/If you confirm · <strong><bdi>6 m³/);
 assert.match(html,/data-compare-group[^]*?5,370 SEK[^]*?5,100 SEK/);
 assert.match(html,/Total per unit[^]*?895 SEK[^]*?850 SEK/);
 assert.match(html,/data-compare-share[^]*?2 m³[^]*?1,790 SEK[^]*?1,700 SEK/);
 assert.match(html,/data-compare-mode="pickup"/);
 assert.ok(html.includes('data-until="'+(now+5000)+'"'));
 assert.doesNotMatch(html,/<form|<button|<input|data-demo=|data-language=|selectOffer|saving|discount/i);
 x.data.purchaseConfirmations[0].decision='confirmed';
 assert.match(render(x),/Confirmed quantity · <strong><bdi>6 m³/);
 x.data.purchaseConfirmations[0].decision='declined';
 assert.match(render(x),/Confirmed quantity · <strong><bdi>4 m³/);
 assert.doesNotMatch(render(x),/data-compare-share/);
});
test('before consent compare all member pledges once, without requiring a selected supplier',()=>{
 for(const stage of ['collecting','offer_selected']){
  const x=sample(stage);
  x.data.commitments.push({...scope,cooperation_id:'elsewhere',user_id:'me',quantity:1});
  assert.match(render(x),/Pledged quantity · <strong><bdi>9 m³/);
  assert.match(render(x),/data-compare-share[^]*?1,740 SEK/);
  x.data.commitments.shift();
  assert.match(render(x),/Pledged quantity · <strong><bdi>7 m³/);
  assert.doesNotMatch(render(x),/data-compare-share/);
 }
});
test('pending answers expire after the inclusive deadline and never become confirmed',()=>{
 const x=sample();
 x.data.purchaseProcess[0].confirmation_deadline=iso(0);
 assert.match(render(x),/If you confirm/);
 x.now++;
 const html=render(x);
 assert.match(html,/Confirmed quantity · <strong><bdi>4 m³/);
 assert.match(html,/Below minimum/);
 assert.doesNotMatch(html,/data-compare-share|If you confirm|5,370 SEK/);
 x.data.purchaseConfirmations[1].decision='pending';
 assert.equal(render(x),'');
});
test('a reduced round uses only explicitly included replies for the current version',()=>{
 const x=sample(),process=x.data.purchaseProcess[0];
 Object.assign(process,{round_size:2,round_number:2,round_subset:true,round_token:'new'});
 x.data.purchaseConfirmations=x.data.purchaseConfirmations.slice(1,3).map(a=>({...a,round_token:'new'}));
 const html=render(x);
 assert.match(html,/Confirmed quantity · <strong><bdi>4 m³/);
 assert.doesNotMatch(html,/data-compare-share|If you confirm/);
 x.user.id='waiting';
 assert.match(render(x),/data-compare-share[^]*?1,790 SEK/);
 process.round_subset=false;
 assert.equal(render(x),'');
 process.round_subset=true;
 x.data.purchaseConfirmations[0].round_token='old';
 assert.equal(render(x),'');
 x.data.purchaseConfirmations[0].round_token='new';
 x.data.purchaseConfirmations.pop();
 assert.equal(render(x),'');
});
test('more than two visible suppliers use one keyboard-accessible comparison and hide private inputs',()=>{
 const x=sample();
 x.data.purchaseOffers.push({...x.data.purchaseOffers[0],id:'c',provider_id:'third',note:'secret-note'});
 const html=render(x);
 assert.match(html,/role="region" tabindex="0"/);
 assert.equal(html.match(/<table/g).length,1);
 assert.match(html,/first[^]*?second[^]*?third/);
 assert.doesNotMatch(html,/secret-note|>owner<|>waiting</);
});
test('both fulfilment modes and separate currencies, no guessed pickup cost or conversion',()=>{
 const x=sample();
 Object.assign(x.data.purchaseOffers[1],{currency:'EUR',delivery_mode:'both',delivery_fee:60});
 const html=render(x);
 assert.match(html,/5,160 EUR[^]*?5,100 EUR/);
 assert.match(html,/860 EUR[^]*?850 EUR/);
 assert.match(html,/1,720 EUR[^]*?1,700 EUR/);
 assert.match(html,/No currency conversion/);
 assert.match(html,/1,790 SEK/);
 assert.match(html,/2026-12-14/);
 assert.doesNotMatch(html,/€|SEK\s*=|EUR\s*=/);
});
test('minimum and cap inclusive, no quote for an unavailable quantity',()=>{
 const x=sample(),[first,second]=x.data.purchaseOffers;
 first.available_quantity=6;second.min_quantity=6;
 assert.match(render(x),/1,790 SEK[^]*?1,700 SEK/);
 first.available_quantity=5.999;second.min_quantity='6.001';
 const html=render(x);
 assert.match(html,/Above maximum[^]*?Below minimum/);
 assert.match(html,/820 SEK[^]*?850 SEK/);
 assert.doesNotMatch(html,/data-compare-mode|1,790 SEK|1,700 SEK/);
});
test('quantities use thousandths, cost in cents rounds half up and cannot overflow',()=>{
 const x=sample('collecting'),a=x.data.purchaseOffers[0];
 x.data.commitments=x.data.commitments.slice(0,2);
 x.data.commitments[0].quantity='0.005';x.data.commitments[1].quantity=0.295;
 Object.assign(a,{min_quantity:0.3,available_quantity:0.3,unit_price:'201.00',delivery_fee:'0.30'});
 const html=render(x);
 assert.match(html,/0.3 m³/);
 assert.match(html,/60.6 SEK[^]*?202 SEK[^]*?1.02 SEK/);
 Object.assign(a,{unit_price:1e9,available_quantity:null});
 x.data.commitments[0].quantity=1e9;
 assert.doesNotMatch(render(x),/NaN|Infinity|1,000,000,000,000,000,000|\d+e\+/);
});
test('hidden, blocked, duplicate, foreign, invalid or expired alternatives cannot create a comparison',()=>{
 for(const change of [
  o=>o.provider_id='first',o=>o.id='a',o=>delete o.provider_id,o=>o.cooperation_id='other',
  o=>o.withdrawn_at=iso(-100),o=>o.hidden=true,o=>o.valid_until='2026-12-13',o=>o.valid_until='2027-02-31',
  o=>delete o.available_quantity,o=>o.min_quantity=0,o=>o.delivery_fee=1,o=>o.delivery_mode='free',
  o=>o.unit_price='1e7',o=>o.currency='<img>',(_,x)=>x.data.blocks=[{target_id:'second'}]
 ]){
  const x=sample();change(x.data.purchaseOffers[1],x);
  assert.equal(render(x),'',String(change));
 }
 const x=sample();
 x.data.purchaseOffers.push({...x.data.purchaseOffers[1],provider_id:'hidden',id:'third',hidden:true});
 assert.match(render(x),/data-purchase-comparison/);
 assert.doesNotMatch(render(x),/>hidden</);
});
test('partial, inconsistent, nonmember, stale and closed snapshots fail closed',()=>{
 for(const change of [
  x=>x.member=false,x=>x.data.coopMembers.shift(),x=>x.data.commitments.pop(),
  x=>x.data.purchaseConfirmations[1].quantity=9,x=>x.data.purchaseConfirmations.push(x.data.purchaseConfirmations[1]),
  x=>x.data.purchaseProcess[0].stage='ordered',x=>x.coop.status='done',x=>x.coop.kind='project',
  x=>x.data.purchaseProcess[0].confirmation_deadline='2026-02-31T12:00:00Z',x=>x.data.purchaseProcess=[],
  x=>x.data.loadedAt-=60000,x=>x.online=false,x=>x.data.partialLoad=['fk_blocks'],x=>x.data.partialLoad=['fk_purchase_offers']
 ]){
  const x=sample();change(x);assert.equal(render(x),'',String(change));
 }
 for(const change of [x=>x.data.commitments[0].quantity=false,x=>x.data.commitments[0].user_id='stranger',
  x=>x.data.commitments.push(x.data.commitments[0]),x=>x.data.purchaseConfirmations=[scope]]){
  const x=sample('collecting');change(x);assert.equal(render(x),'',String(change));
 }
});
test('all eleven technical locales have distinct headings, safe names and units, including offline examples',()=>{
 const headings=new Set();
 for(const language of ['ru','sv','en','uk','es','ku','fa','ar','so','bs','fi']){
  const x=sample();
  x.coop.unit='<svg>';x.data.purchaseOffers[1].currency='EUR';
  const html=render({...x,language,name:()=>'<img>',demo:true,online:false});
  assert.match(html,/data-purchase-comparison/);
  assert.match(html,/&lt;img&gt;/);
  assert.doesNotMatch(html,/undefined|NaN|<img|<svg/);
  headings.add(html.match(/<h3>(.*?)<\/h3>/)[1]);
 }
 assert.equal(headings.size,11);
});
test('watch stops stale estimates even when the page is left open',()=>{
 const body={},status={},card={dataset:{compareLanguage:'en',compareDemo:'false',until:now+5},querySelector:k=>k==='div'?body:status};
 let callback,delay,t=now;
 Object.assign(context,{document:{querySelector:()=>card},Date:{now:()=>t},clearTimeout:()=>{},setTimeout:(fn,ms)=>{callback=fn;delay=ms;}});
 watch();
 assert.equal(delay,6);
 t+=delay;callback();
 assert.equal(body.hidden,true);
 assert.match(status.textContent,/Refresh/);
 body.hidden=false;card.dataset.until=now+1000;context.navigator={onLine:false};
 watch();assert.equal(body.hidden,true);
});
