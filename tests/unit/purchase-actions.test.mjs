import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const context=vm.createContext({URL});
for(const file of ['shared-progress','volume-prices','purchase-actions','purchase-lifecycle','purchase-rounds','purchase-comparison']){
 vm.runInContext(readFileSync('apps/web/network-'+file+'.js','utf8'),context);
}
const V=context.FolkoopVolumePrices,A=context.FolkoopPurchaseActions;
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

const id='22222222-2222-4222-8222-222222222222';
test('the target is a maximum per unit with cent precision and a reachable tier',()=>{
 const o=group().data.purchaseOffers[0];
 for(const x of ['32.01','32,01','٣٢٫٠١',' 32,01 '])assert.equal(A.target(o,x),32.01);
 for(const x of ['','24.99','0','32.000','-30','32 kr','1e2','1000000001'])assert.equal(A.target(o,x),null);
 assert.equal(A.target(o,'25'),25);
 for(const language of ['ru','sv','en','ar'])assert.equal(A.words(language).length,29);
});

test('incremental savings use both quotes for my unchanged quantity, not total group savings',()=>{
 const a=group(),o=a.data.purchaseOffers[0];
 o.delivery_mode='both';
 const before=JSON.stringify(a),s=V.model(a,true);
 const low=A.friends(s,'6,999','delivery'),hit=A.friends(s,'7','delivery');
 assert.equal(low.rate,3800);
 assert.equal(low.goods,0);
 assert.equal(hit.rate,3200);
 assert.deepEqual([hit.before.cents,hit.after.cents,hit.goods,hit.delivery,hit.saving],[20000,16860,3000,140,3140]);
 const pickup=A.friends(s,'7','pickup');
 assert.deepEqual([pickup.delivery,pickup.saving],[0,3000]);
 assert.equal(A.friends(s,'1','delivery').saving,23);
 assert.equal(A.friends(s,'0.001','pickup').saving,0);
 assert.equal(A.friends(s,'57','delivery').rate,2500);
 assert.equal(A.friends(s,'57.001','delivery').remaining,57000);
 for(const x of ['0','12.3456','-1','abc',''])assert.equal(A.friends(s,x,'delivery').error,11);
 assert.equal(A.friends(s,7,'other').error,11);
 assert.equal(JSON.stringify(a),before);
});

test('a short group or an observer cannot claim fictitious savings',()=>{
 const a=group(3),s=V.model(a,true);
 assert.equal(A.friends(s,1,'delivery').remaining,1000);
 assert.equal(A.friends(s,2,'delivery').after.goods,22500);
 assert.equal(A.friends(s,2,'delivery').saving,undefined);
 a.data.commitments.pop();
 const observer=A.friends(V.model(a,true),7,'delivery');
 assert.equal(observer.after,null);
 assert.equal(observer.saving,undefined);
 const b=group();
 b.data.purchaseOffers[0].price_tiers=[];
 assert.equal(A.friends(V.model(b,true),7,'delivery').saving,140);
});

test('private fragments are stripped and unsafe origins and malformed ids cannot be shared',()=>{
 const link=A.invitation(id,'https://alice:pwd@example.test/Folkoop/?auth=sensitive#/me');
 assert.equal(link,'https://example.test/Folkoop/#/together/purchase/'+id);
 for(const bad of ['file:///tmp/index.html','http://example.test','data:text/plain,x'])assert.equal(A.invitation(id,bad),'');
 for(const bad of ['foo',id+'?token',id+'/42'])assert.equal(A.invitation(bad,link),'');
});

test('incoming links survive a reload in the same tab, require access and can be dismissed',()=>{
 const store=new Map(),sessionStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const location={hash:'#/together/purchase/'+id};
 const reload=()=>{
  const ctx=vm.createContext({URL,location,sessionStorage,history:{replaceState:(_,__,hash)=>location.hash=hash}});
  vm.runInContext(readFileSync('apps/web/network-purchase-actions.js','utf8'),ctx);
  return ctx.FolkoopPurchaseActions;
 };
 assert.equal(reload().incoming(),id);
 assert.equal(location.hash,'#/together');
 const actions=reload(),a=group();
 a.data.cooperations=[{...a.coop,id,title:'Grain'}];
 assert.match(actions.inbox(a),/data-open-invite/);
 assert.doesNotMatch(actions.inbox({...a,demo:true}),/Grain/);
 a.data.blocks=[{target_id:'owner'}];
 assert.doesNotMatch(actions.inbox(a),/Grain|data-open-invite/);
 actions.dismiss();
 assert.equal(reload().incoming(),'');
});

test('missing watch data still permits estimates, pending alerts are private and kept off the profile',()=>{
 const a=group();
 a.data.purchaseOffers[0].updated_at=new Date(now).toISOString();
 assert.match(A.render(a),/data-friend-result/);
 assert.doesNotMatch(A.render(a),/data-target-price/);
 a.data.cooperations=[{...a.coop,title:'Grain'}];
 a.data.priceWatches=[{...scope,user_id:'someone',watch_id:'private',unit:'kg',currency:'SEK',target:32}];
 assert.match(A.render(a),/data-target-price/);
 assert.equal(A.inbox(a),'');
 const w=a.data.priceWatches[0];
 w.user_id='me';
 assert.match(A.inbox(a),/waiting/);
 assert.equal(A.inbox({...a,overview:true}),'');
 Object.assign(w,{hit_at:'2026-12-14T06:00:00Z',hit_price:31.99});
 assert.match(A.inbox({...a,overview:true}),/Price reached 31.99 SEK/);
 assert.equal(A.render({...a,now:now+60000}),'');
});
test('Telegram invites carry only the lot UUID, no user or tracking data',()=>{
 const id='12345678-1234-4123-a123-123456789abc';
 assert.equal(A.telegramInvite(id),'https://t.me/folkoopbot?start=buy_'+id);
 assert.equal(A.telegramInvite(id+'&token=private'),'');
});
