import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync('apps/web/network-shared-progress.js','utf8');
const lifecycle=readFileSync('apps/web/network-purchase-lifecycle.js','utf8');
const now=Date.parse('2026-12-14T12:00:00Z');
const iso=offset=>new Date(now+offset).toISOString();
function setup(lang='ru'){
 const ctx={document:{documentElement:{lang}}};
 vm.runInNewContext(source,ctx);
 vm.runInNewContext(lifecycle,ctx);
 return ctx.FolkoopSharedProgress;
}
const f=setup();
const row=(a,key)=>f.model(a).steps.find(s=>s.key===key);

function purchase(){
 const commitments=[4,2,2].map((quantity,i)=>({cooperation_id:'p',user_id:'abc'[i],quantity}));
 return {
  coop:{id:'p',kind:'purchase',owner_id:'a',status:'active',target_quantity:10,unit:'m³'},
  members:commitments.map(({user_id})=>({user_id})),user:{id:'b'},name:id=>id,now,
  data:{
   loadedAt:now,commitments,
   purchaseProcess:[{cooperation_id:'p',stage:'confirming',confirmation_deadline:iso(1000)}],
   purchaseChoice:[{cooperation_id:'p',offer_id:'o',selected_by:'a'}],
   purchaseOffers:[{cooperation_id:'p',id:'o',min_quantity:5,available_quantity:12,valid_until:'2026-12-14',
    unit_price:820,currency:'SEK',delivery_mode:'delivery',delivery_fee:450}],
   purchaseConfirmations:commitments.map((x,i)=>({...x,decision:['confirmed','confirmed','declined'][i]}))
  }
 };
}

test('6 confirmed out of 8 pledged meets the seller minimum of 5 despite a group goal of 10',()=>{
 const a=purchase(),before=JSON.stringify(a);
 assert.equal(row(a,'quantity').detail,'8 / 10 m³');
 assert.equal(row(a,'quantity').state,'pending');
 assert.equal(row(a,'terms').detail,'Мин. 5 m³ · Макс. 12 m³');
 assert.equal(row(a,'consent').detail,'6 m³');
 assert.equal(row(a,'consent').state,'done');
 assert.match(f.render(a),/class="shared-progress-next"[^]*Заказ у поставщика/);
 assert.equal(JSON.stringify(a),before);
});

test('one pending answer holds the order even above minimum, two pending show the shortage and who is outstanding',()=>{
 const a=purchase(),answers=a.data.purchaseConfirmations;
 answers[2].decision='pending';
 assert.equal(row(a,'consent').state,'pending');
 assert.match(row(a,'consent').detail,/Без ответа 1/);
 answers[1].decision='pending';
 assert.equal(row(a,'consent').detail,'4 m³ · До минимума 1 m³ · Без ответа 2');
 assert.match(f.render(a),/Без ответа\s*· 2 m³/);
 assert.doesNotMatch(f.render(a),/Заказ у поставщика/);
 answers[1].decision=answers[2].decision='declined';
 assert.equal(row(a,'consent').state,'pending');
 assert.equal(row(a,'consent').detail,'4 m³ · До минимума 1 m³');
});

test('deadline is inclusive for answering, never silently rejects or approves an unanswered pledge',()=>{
 const a=purchase(),p=a.data.purchaseProcess[0],last=a.data.purchaseConfirmations[2];
 last.decision='pending';
 p.confirmation_deadline=iso(0);
 assert.doesNotMatch(f.render(a),/Срок ответа вышел/);
 p.confirmation_deadline=iso(-1);
 assert.match(f.render(a),/Срок ответа вышел/);
 assert.equal(row(a,'consent').state,'pending');
 assert.equal(last.decision,'pending');
 last.decision='declined';
 assert.equal(row(a,'consent').state,'done');
 assert.doesNotMatch(f.render(a),/Срок ответа вышел/);
 a.data.purchaseOffers[0].valid_until='2026-12-13';
 assert.equal(row(a,'consent').state,'pending');
 assert.match(f.render(a),/Предложение недоступно/);
});

test('seller cap and minimum use numeric(14,3) boundaries, null cap means no stated maximum',()=>{
 const a=purchase(),offer=a.data.purchaseOffers[0];
 offer.available_quantity=5.999;
 assert.equal(row(a,'consent').state,'pending');
 assert.match(row(a,'consent').detail,/Сверх лимита 0.001/);
 offer.available_quantity=null;
 assert.equal(row(a,'consent').state,'done');
 assert.doesNotMatch(row(a,'terms').detail,/Макс/);
 offer.min_quantity='0.300';
 offer.available_quantity='0.300';
 for(const list of [a.data.purchaseConfirmations,a.data.commitments]){
  list[0].quantity='0.100';list[1].quantity=0.2;
 }
 assert.equal(row(a,'consent').state,'done');
 assert.equal(row(a,'consent').detail,'0.3 m³');
});

test('missing, duplicate, inconsistent or nonmember replies and unknown terms never promote an order',()=>{
 for(const change of [
  a=>a.data.purchaseConfirmations.pop(),
  a=>a.data.purchaseConfirmations.push(a.data.purchaseConfirmations[1]),
  a=>a.data.purchaseConfirmations[0].quantity++,
  a=>a.data.purchaseConfirmations[2].decision='unknown',
  a=>a.members.pop(),
  a=>a.data.purchaseProcess[0].confirmation_deadline='invalid',
  a=>a.data.purchaseProcess[0].confirmation_deadline='2027-02-31T12:00:00Z',
  a=>delete a.data.purchaseProcess[0].confirmation_deadline,
  a=>delete a.data.purchaseOffers[0].valid_until,
  a=>delete a.data.purchaseOffers[0].available_quantity,
  a=>delete a.data.purchaseOffers[0].unit_price,
  a=>delete a.data.purchaseOffers[0].delivery_fee,
  a=>a.data.purchaseOffers[0].min_quantity='5.0001',
  a=>a.data.purchaseOffers[0].available_quantity='1e5',
  a=>a.data.purchaseOffers.push(a.data.purchaseOffers[0]),
  a=>a.data.purchaseChoice.push(a.data.purchaseChoice[0]),
  a=>a.data.purchaseProcess.push(a.data.purchaseProcess[0]),
  a=>{a.data.purchaseConfirmations[0].quantity=a.data.commitments[0].quantity=true;},
  a=>{a.data.purchaseConfirmations[0].quantity=a.data.commitments[0].quantity=4.0001;},
  a=>a.data.purchaseOffers[0].min_quantity=null,
  a=>a.data.purchaseOffers[0].available_quantity=3
 ]){
  const a=purchase();change(a);
  assert.equal(row(a,'consent').state,'unknown');
  assert.match(f.render(a),/data-net="refresh"/);
  assert.doesNotMatch(f.render(a),/Заказ у поставщика/);
 }
});

test('receipts remain independent of group target and of an expired offer after order, closure can leave receipts missing',()=>{
 const a=purchase(),p=a.data.purchaseProcess[0],answers=a.data.purchaseConfirmations;
 a.data.purchaseOffers[0].valid_until='2026-12-13';
 p.stage='ordered';
 assert.equal(row(a,'consent').state,'done');
 assert.match(f.render(a),/class="shared-progress-next"[^]*Доставка/);
 p.stage='distributing';answers[0].collected_at=iso(-1);answers[1].collected_at=iso(1);
 assert.equal(row(a,'collection').state,'pending');
 p.stage='done';p.result_note='Missing one receipt';
 assert.equal(row(a,'purchase-result').state,'reported');
 assert.equal(row(a,'collection').detail,'1 / 2 · Не все отметили получение');
 assert.doesNotMatch(f.render(a),/class="shared-progress-next"/);
 answers[1].collected_at=iso(0);
 assert.equal(row(a,'collection').state,'done');
 assert.equal(row(a,'collection').detail,'2 / 2');
 p.result_note='';
 assert.equal(row(a,'purchase-result').state,'reported');
 assert.match(f.render(a),/Закрыто без комментария/);
 assert.doesNotMatch(f.render(a),/Missing one receipt/);
});

test('stale or cancelled purchases do not show fresh-looking quantities, and render escapes the unit',()=>{
 const a=purchase();a.coop.unit='<svg>';
 assert.match(f.render(a),/&lt;svg&gt;/);
 assert.doesNotMatch(f.render(a),/<svg>/);
 a.data.partialLoad=['fk_purchase_confirmations'];
 assert.ok(f.model(a).steps.every(s=>s.state==='unknown'&&!s.detail&&!s.evidence.length));
 assert.equal(f.model(a).purchaseNext,null);
 a.data.partialLoad=['purchaseConfirmations'];
 assert.equal(f.model(a).available,false);
 a.data.partialLoad=[];a.coop.status='cancelled';
 assert.ok(f.model(a).steps.every(s=>s.state==='unknown'&&!s.detail));
 assert.equal(f.model(a).purchaseNext,null);
});

test('each of the eleven locales has the additional purchase labels',()=>{
 for(const lang of ['ru','en','sv','uk','fi','bs','es','ar','fa','so','ku']){
  const progress=setup(lang);
  for(let i=37;i<=48;i++)assert.ok(progress.text(i),lang+' '+i);
  assert.doesNotMatch(progress.render(purchase()),/undefined|NaN/);
 }
});
