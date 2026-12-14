import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const context=vm.createContext({});
for(const file of ['network-shared-progress','network-purchase-lifecycle']){
 vm.runInContext(await readFile('apps/web/'+file+'.js','utf8'),context,{filename:file+'.js'});
}
const {receiptSummary,repeatDraft,receiptWords}=context.FolkoopPurchaseJourney;
const coop={kind:'purchase',id:'lot',owner_id:'p',unit:'kg',target_quantity:3,title:'Cocoa',status:'done',location_text:'Private collection address',description:'Do not copy'};
const owner={id:'p'},member={id:'q'};
const people=['p','q','r'].map((user_id,i)=>({user_id,cooperation_id:'lot',quantity:[0.1,0.2,0.4][i]}));
const process={cooperation_id:'lot',stage:'done',round_number:2,round_token:'new',round_size:3,round_subset:false};
const data=()=>({loadedAt:2000,coopMembers:people,commitments:people,purchaseProcess:[{...process}],
 purchaseConfirmations:people.map((p,i)=>({...p,round_token:'new',decision:i===2?'declined':'confirmed',
  note:'private',collected_note:'private',collected_at:i===0?'2026-12-15T00:01:00+00:00':null}))});
const summary=(d,user=owner)=>receiptSummary(d,coop,user,3000,true);
test('a shared result never claims receipt on behalf of the other participant',()=>{
 const d=data(),s=summary(d);
 assert.equal(s.received,1);assert.equal(s.count,2);assert.equal(s.amount,0.1);assert.equal(s.total,0.3);
 assert.equal(s.rows[0].user_id,'q');assert.doesNotMatch(JSON.stringify(s),/private/);
 assert.equal(summary(d,member).rows.length,0);assert.equal(summary(d,member).mine.received,false);
 assert.equal(summary(d,{id:'stranger'}),null);
 assert.equal(summary(d,{id:'r'}).mine,undefined);
 d.purchaseProcess[0].round_subset=true;
 d.purchaseProcess[0].round_size=2;d.purchaseConfirmations.pop();
 assert.equal(summary(d).count,2);
});
test('partial, stale, malformed, old-round and offline receipts are never totals',()=>{
 for(const change of [
  d=>d.purchaseConfirmations.pop(),d=>d.purchaseConfirmations[0].round_token='old',
  d=>d.purchaseConfirmations[0].decision='pending',d=>d.purchaseConfirmations[0].collected_at='yesterday',
  d=>delete d.purchaseConfirmations[0].collected_at,d=>d.purchaseConfirmations[2].collected_at='2026-12-15T00:01:00Z',
  d=>d.purchaseConfirmations[1].user_id='p',d=>d.partialLoad=['fk_purchase_confirmations'],
  d=>d.purchaseProcess[0].stage='ordered',d=>d.purchaseProcess[0].cooperation_id='other'
 ]){const d=data();change(d);assert.equal(summary(d),null,String(change));}
 assert.equal(receiptSummary(data(),coop,owner,62000,true),null);
 assert.equal(receiptSummary(data(),coop,owner,3000,false),null);
});
test('new purchase starts with a minimal, editable organizer draft',()=>{
 const v=repeatDraft(coop,process,owner);
 assert.deepEqual({...v},{kind:'purchase',title:'Cocoa',unit:'kg',targetQuantity:'3',description:'',location:'',repeat:true});
 assert.equal(repeatDraft(coop,process,member),null);
 assert.equal(repeatDraft(coop,{...process,cooperation_id:'unknown'},owner),null);
 assert.equal(repeatDraft({...coop,status:'active'},process,owner),null);
 assert.equal(repeatDraft({...coop,kind:'project'},process,owner),null);
 assert.equal(repeatDraft({...coop,status:'cancelled'},{...process,stage:'cancelled'},owner).unit,'kg');
});
test('eleven receipt variants have complete labels',()=>{
 const languages='ru en sv uk fi es bs ar fa so ku'.split(' ');
 assert.equal(new Set(languages.map(k=>receiptWords(k)[0])).size,11);
 for(const language of languages){const copy=receiptWords(language);assert.equal(copy.length,10);assert(copy.every(x=>x.trim()));}
});
