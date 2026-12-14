import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const ctx=vm.createContext({});
for(const file of ['network-shared-progress','network-purchase-lifecycle','network-purchase-rounds']){
 vm.runInContext(readFileSync('apps/web/'+file+'.js','utf8'),ctx);
}
const {render,canReopen}=ctx.FolkoopPurchaseRounds;
const now=Date.parse('2026-12-14T12:15:00Z');
const iso=offset=>new Date(now+offset).toISOString();
const scope={cooperation_id:'wood'};
const token='00000000-0000-4000-8000-000000000022';
test('only known selection reasons appear, with no default reason or copy from a previous round',()=>{
 const a=sample();
 a.data.purchaseRounds[0].selection_reason='total';
 a.data.purchaseProcess[0].selection_reason='volume';
 const html=render(a);
 assert.match(html,/data-current-round[^]*Why this supplier\? <strong>Available quantity/);
 assert.match(html,/data-closed-round[^]*Why this supplier\? <strong>Total including delivery/);
 assert.doesNotMatch(html,/option value="pickup"|option value="volume" selected/);
 a.data.purchaseProcess[0].selection_reason='<script>';
 assert.doesNotMatch(render(a),/<script>/);
});
test('a proposed smaller group sees the recalculated total before restarting',()=>{
 const a=sample();
 assert.match(render(a),/data-proposal-cost="delivery"[^]*5,370 SEK[^]*895 SEK \/ m³/);
 assert.doesNotMatch(render(a),/data-proposal-cost="pickup"/);
 a.data.purchaseOffers[0].delivery_mode='both';
 assert.match(render(a),/data-proposal-cost="pickup"[^]*4,920 SEK[^]*820 SEK \/ m³/);
 a.data.purchaseOffers[0].min_quantity=7;
 assert.doesNotMatch(render(a),/data-proposal-cost/);
});

function sample(){
 const commitments=[4,2,2,1].map((quantity,i)=>({...scope,user_id:['host','other','waiting','declined'][i],quantity}));
 const offer={...scope,id:'offer',provider_id:'seller',currency:'SEK',unit_price:820,min_quantity:5,available_quantity:12,
  delivery_fee:450,delivery_mode:'delivery',lead_time_days:3,valid_until:'2026-12-14'};
 return {now,owner:true,member:true,user:{id:'host'},language:'en',formatWhen:x=>x,
  escape:x=>String(x).replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),
  coop:{id:'wood',kind:'purchase',status:'active',owner_id:'host',unit:'m³',target_quantity:10},
  data:{loadedAt:now,commitments,coopMembers:commitments.map(({user_id})=>({...scope,user_id})),
   purchaseProcess:[{...scope,stage:'confirming',round_number:2,round_size:4,round_subset:false,
    round_token:token,confirmation_deadline:iso(-1)}],
   purchaseConfirmations:commitments.map((r,i)=>({...r,decision:['confirmed','confirmed','pending','declined'][i],round_token:token})),
   purchaseChoice:[{...scope,offer_id:'offer'}],purchaseOffers:[offer],
   purchaseRounds:[{...offer,unit:'m³',unit_price:900,round_number:1,reason:'reset',round_size:3,confirmed_count:1,
    pending_count:0,declined_count:2,confirmed_quantity:'2.500',pledged_quantity:7,closed_at:iso(-5000),
    confirmation_deadline:iso(-6000),started_at:null}]
  }
 };
}

test('separates the current request, aggregate history and an explicit smaller proposal',()=>{
 const a=sample(),before=JSON.stringify(a),html=render(a);
 assert.equal(JSON.stringify(a),before);
 assert.equal(canReopen(a),true);
 assert.match(html,/data-current-round="2"[^]*820 SEK \/ m³[^]*Reply deadline passed/);
 assert.match(html,/Previous answers do not carry over/);
 assert.match(html,/data-round-changes[^]*Before [^]*900 SEK [^]*Now [^]*820 SEK/);
 assert.match(html,/id="netPurchaseReopen"[^]*Participants 2 \/ 4[^]*6 m³[^]*9 m³/);
 assert.match(html,/All pledges stay on file[^]*must reply again[^]*No order is placed automatically/);
 assert.match(html,/<label>New reply deadline<input name="deadline" type="datetime-local" required/);
 const [_,min,max]=html.match(/min="([^"]+)" max="([^"]+)"/);
 assert.equal(Date.parse(min),now+60000);
 assert.equal(Date.parse(max),now+90*86400000);
 assert.match(html,/type="submit"[^]*Start a new round/);
 assert.match(html,/data-round-history[^]*data-closed-round="1"[^]*900 SEK[^]*Requested [^]*7 m³[^]*Confirmed 1 [^]*2.5 m³[^]*No reply 0[^]*Declined 2/);
 assert.doesNotMatch(html,/undefined|NaN|00000000-0000|1970-01-01/);
});

test('same numeric terms in different wire formats do not create a price change',()=>{
 const a=sample(),old=a.data.purchaseRounds[0];
 Object.assign(old,{unit_price:'820.00',delivery_fee:'450.00',min_quantity:'5.000',available_quantity:'12.000'});
 const changes=render(a).match(/data-round-changes[^]*?<\/details>/)[0];
 assert.match(changes,/Reply by/);
 assert.doesNotMatch(changes,/Unit price|Minimum|Available|Delivery/);
 a.data.purchaseProcess[0].stage='offer_selected';
 assert.doesNotMatch(render(a),/data-round-changes|netPurchaseReopen/);
 a.data.purchaseProcess[0].round_number=1;
 Object.assign(old,{unit:'kg',currency:'EUR',delivery_mode:'pickup',delivery_fee:0,min_quantity:1,available_quantity:null,valid_until:null});
 const html=render(a);
 assert.match(html,/Selected offer[^]*data-round-changes[^]*820 EUR \/ kg[^]*820 SEK \/ m³/);
 assert.match(html,/Pickup[^]*Delivery [^]*450 SEK/);
 assert.match(html,/Minimum[^]*Available[^]*Valid through/);
 assert.doesNotMatch(html,/data-current-round|netPurchaseReopen/);
});

test('lead time compares known day counts, including same-day preparation, without reconstructing older terms',()=>{
 const a=sample(),old=a.data.purchaseRounds[0];
 old.lead_time_days=0;
 const html=render(a);
 assert.match(html,/data-round-changes[^]*<dt>Lead time \(days\)<\/dt><dd>Before 0<\/dd><dd>Now 3<\/dd>/);
 assert.match(html,/data-closed-round="1"[^]*Lead time \(days\) 0/);
 delete old.lead_time_days;
 assert.doesNotMatch(render(a),/Lead time|undefined/);
 old.lead_time_days=2;
 delete a.data.purchaseOffers[0].lead_time_days;
 assert.doesNotMatch(render(a).split('data-round-history')[0],/Lead time/);
 assert.match(render(a),/data-closed-round="1"[^]*Lead time \(days\) 2/);
});

test('membership controls history, only an actual owner sees the real form, demo remains read only',()=>{
 for(const change of [a=>a.member=false,a=>a.user.id='stranger',a=>a.coop.kind='meeting',a=>a.data.coopMembers.shift()]){
  const a=sample();change(a);
  assert.equal(render(a),'');
 }
 for(const change of [a=>a.owner=false,a=>a.user.id='other',a=>{a.demo=true;delete a.data.loadedAt;}]){
  const a=sample();change(a);
  const html=render(a);
  assert.match(html,/data-round-history/);
  assert.doesNotMatch(html,/netPurchaseReopen|data-round-refresh/);
 }
});

test('only an explicit and complete subset can mark a participant outside the round',()=>{
 const a=sample(),p=a.data.purchaseProcess[0];
 a.user.id='waiting';a.owner=false;
 a.data.purchaseConfirmations.splice(2,2);
 p.confirmation_deadline=iso(3600000);
 assert.match(render(a),/data-round-refresh/);
 assert.doesNotMatch(render(a),/data-round-excluded/);
 p.round_size=2;p.round_subset=true;
 a.data.purchaseRounds[0].reason='reopened';
 a.data.purchaseConfirmations.forEach(x=>x.decision='pending');
 const html=render(a);
 assert.match(html,/Participants 2 · [^]*6 m³[^]*data-round-excluded[^]*No reply is needed/);
 assert.doesNotMatch(html,/netPurchaseReopen/);
 a.user.id='other';
 assert.doesNotMatch(render(a),/data-round-excluded/);
 assert.match(render(a),/Previous answers do not carry over/);
});

test('a late archive refresh cannot present a closed request as open',()=>{
 const a=sample();
 a.data.purchaseRounds.unshift({...a.data.purchaseRounds[0],round_number:2});
 assert.equal(canReopen(a),false);
 const html=render(a);
 assert.match(html,/data-round-refresh/);
 assert.match(html,/data-closed-round="2"/);
 assert.doesNotMatch(html,/data-current-round|netPurchaseReopen|data-round-changes/);
});

test('an expired or hidden offer cannot leak a live price or hide a known exclusion',()=>{
 for(const change of [
  a=>a.data.purchaseOffers[0].valid_until='2026-12-13',a=>a.data.purchaseOffers[0].hidden=true,
  a=>a.data.blocks=[{target_id:'seller'}],a=>a.data.purchaseOffers=[],a=>a.data.partialLoad=['fk_blocks']
 ]){
  const a=sample();change(a);
  assert.equal(canReopen(a),false);
  assert.doesNotMatch(render(a),/820|netPurchaseReopen|data-round-changes/);
  a.owner=false;a.user.id='declined';
  a.data.purchaseProcess[0].round_subset=true;
  a.data.purchaseProcess[0].round_size=3;
  a.data.purchaseConfirmations.pop();
  assert.match(render(a),/data-round-excluded/);
 }
});

test('closing a round preserves earlier aggregate data without relabeling it as a new request',()=>{
 for(const stage of ['collecting','ordered','delivered','distributing','done','cancelled']){
  const a=sample();a.data.purchaseProcess[0].stage=stage;
  const html=render(a);
  assert.match(html,/data-round-history/);
  assert.doesNotMatch(html,/data-current-round|data-round-changes|netPurchaseReopen/);
  assert.equal(canReopen(a),false);
 }
});

test('expired pending required, inclusive deadline and exact thousandths at both price bounds',()=>{
 const a=sample(),p=a.data.purchaseProcess[0],offer=a.data.purchaseOffers[0];
 p.confirmation_deadline=iso(0);
 assert.equal(canReopen(a),false);
 assert.doesNotMatch(render(a),/deadline passed|netPurchaseReopen/);
 p.confirmation_deadline=iso(-1);
 offer.min_quantity='0.300';offer.available_quantity=0.3;
 for(const rows of [a.data.purchaseConfirmations,a.data.commitments]){
  rows[0].quantity='0.100';rows[1].quantity=0.2;
 }
 assert.equal(canReopen(a),true);
 assert.match(render(a),/0.3 m³/);
 offer.available_quantity=null;
 assert.equal(canReopen(a),true);
 a.data.purchaseConfirmations[2].decision='declined';
 assert.equal(canReopen(a),false);
 assert.doesNotMatch(render(a),/netPurchaseReopen/);
});

test('partial, inconsistent, hidden, withdrawn and stale data cannot trigger a new group',()=>{
 for(const change of [
  a=>a.online=false,a=>a.data.loadedAt-=60000,a=>a.data.loadedAt++,a=>a.data.partialLoad=['fk_purchase_confirmations'],
  a=>a.coop.status='done',a=>a.coop.kind='project',a=>a.demo=true,
  a=>a.data.purchaseRounds=null,a=>a.data.purchaseProcess[0].round_size=3,
  a=>a.data.purchaseConfirmations[1].quantity++,a=>a.data.purchaseConfirmations[1].round_token='old',
  a=>a.data.purchaseConfirmations[0].decision='declined',a=>a.data.purchaseConfirmations.pop(),
  a=>a.data.purchaseProcess[0].round_token=null,a=>a.data.purchaseProcess[0].confirmation_deadline='2026-02-31T12:00:00Z',
  a=>a.data.coopMembers.pop(),a=>a.data.purchaseChoice.push(a.data.purchaseChoice[0]),
  a=>a.data.purchaseProcess.push(a.data.purchaseProcess[0]),a=>a.data.purchaseOffers[0].cooperation_id='other',
  a=>a.data.purchaseOffers[0].withdrawn_at=iso(-100),a=>a.data.purchaseOffers[0].valid_until='2026-12-13',
  a=>a.data.purchaseOffers[0].min_quantity='6.001',a=>a.data.purchaseOffers[0].available_quantity='5.999',
  a=>delete a.data.purchaseOffers[0].available_quantity,a=>a.data.purchaseOffers[0].unit_price='1e3'
 ]){
  const a=sample();change(a);
  assert.equal(canReopen(a),false,String(change));
  assert.doesNotMatch(render(a),/id="netPurchaseReopen"/,String(change));
 }
 const a=sample();a.online=false;
 assert.match(render(a),/data-round-refresh/);
 assert.doesNotMatch(render(a),/data-current-round|data-round-changes/);
});

test('no fabricated history for a first round, old client or failed request',()=>{
 const a=sample(),p=a.data.purchaseProcess[0];
 p.round_number=1;a.data.purchaseRounds=[];
 assert.match(render(a),/data-current-round="1"/);
 assert.doesNotMatch(render(a),/data-round-history|Round history unavailable/);
 a.data.purchaseRounds=null;
 assert.match(render(a),/Round history unavailable/);
 assert.doesNotMatch(render(a),/netPurchaseReopen/);
 delete p.round_number;delete p.round_token;delete a.data.purchaseRounds;
 assert.equal(canReopen(a),false);
 assert.match(render(a),/Round history unavailable/);
 assert.doesNotMatch(render(a),/data-current-round|data-closed-round|data-round-changes/);
 p.stage='collecting';
 assert.equal(render(a),'');
});

test('scope, escaping and an allowlist keep private fields out of immutable summaries',()=>{
 const a=sample(),old=a.data.purchaseRounds[0];
 Object.assign(old,{unit:'<svg>',note:'private-label',name:'private-name',user_id:'private-user',delivery_note:'private-place'});
 a.data.purchaseRounds.unshift({...old,cooperation_id:'another',unit:'private-other'});
 a.data.purchaseRounds.push({...old,reason:'private-invalid',unit:'private-bad'});
 a.draft={deadline:'"><script>'};a.formatWhen=()=>'<iframe>';
 const html=render(a);
 assert.match(html,/&lt;svg&gt;/);
 assert.match(html,/&lt;iframe&gt;/);
 assert.match(html,/&quot;&gt;&lt;script&gt;/);
 assert.doesNotMatch(html,/private-|<iframe|<script|<svg/);
 old.unit_price=old.min_quantity=old.delivery_mode=old.delivery_fee=old.confirmation_deadline=null;
 const history=render(a).split('data-round-history')[1];
 assert.doesNotMatch(history,/820|450|0 SEK|undefined|null|NaN/);
});

test('all eleven locales render translated labels for proposal, exclusion and closed rounds',()=>{
 const bundles=new Set();
 for(const language of ['ru','sv','en','uk','es','bs','fi','ar','fa','so','ku']){
  const a=sample();a.language=language;
  a.data.purchaseRounds=['reset','withdrawn','cancelled','ordered','reopened'].map((reason,i)=>({...a.data.purchaseRounds[0],reason,round_number:5-i}));
  a.data.purchaseProcess[0].round_number=6;
  const html=render(a);
  const headings=html.match(/<summary>([^<]+)<\/summary>/g);
  assert.equal(headings.length,2,language);
  assert.equal(html.match(/data-closed-round=/g).length,5);
  assert.doesNotMatch(html,/undefined|NaN|\[object|<summary><\/summary>/,language);
  if(language!=='en')assert.doesNotMatch(html,/Previous rounds|New reply deadline|Start a new round|Smaller group invited|Confirmation reset|Reply deadline passed|Lead time/);
  bundles.add(html.match(/id="netReopenTitle">([^<]+)</)[1]);
  a.user.id='declined';a.owner=false;
  a.data.purchaseProcess[0].round_subset=true;
  a.data.purchaseProcess[0].round_size=3;
  a.data.purchaseConfirmations.pop();
  const excluded=render(a);
  assert.match(excluded,/data-round-excluded><strong>[^<]+<\/strong>/);
  assert.doesNotMatch(excluded,/undefined|NaN|netPurchaseReopen/);
  if(language!=='en')assert.doesNotMatch(excluded,/You are outside this round/);
 }
 assert.equal(bundles.size,11);
});
