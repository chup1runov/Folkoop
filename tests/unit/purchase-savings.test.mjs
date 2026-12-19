import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const ctx=vm.createContext({});
for(const file of ['volume-prices','purchase-lifecycle','purchase-comparison','savings']){
 vm.runInContext(readFileSync('apps/web/network-'+file+'.js','utf8'),ctx);
}
const S=ctx.FolkoopSavings,now=Date.parse('2026-12-14T06:00:00Z');
const wood={id:'a',title:'Firewood',basis:'if_confirm',quantity:2,unit:'m³',volume:6,potential:8,
 unit_price:820,currency:'SEK',min_quantity:5,available_quantity:12,price_tiers:[{min_quantity:8,unit_price:760},{min_quantity:10,unit_price:720}],
 delivery_mode:'delivery',delivery_fee:450,valid_until:null,deadline:new Date(now+1234).toISOString()};
const received={id:'b',title:'Grain',basis:'received',quantity:5,unit:'kg',volume:50,currency:'SEK',rate:32,unit_price:45};
const render=(rows,opts={})=>S.render({rows,loadedAt:now,now,lang:'en',escape:x=>String(x).replaceAll('<','&lt;').replaceAll('"','&quot;'),profile:'Profile',refresh:'Refresh',...opts});

test('same firewood share, proportional freight and exactly one reachable tier per purchase',()=>{
 const m=S.report([wood],now),x=m.groups.next[0];
 assert.equal(m.totals.received.size,0);
 assert.equal(m.totals.next.get('SEK'),15750);
 assert.deepEqual([x.before,x.after,x.goods,x.delivery,x.target,x.gap,x.label],[179000,163250,12000,3750,8000,2000,3]);
 assert.equal(m.until,now+1234);
 assert.equal(S.report([{...wood,delivery_mode:'pickup',delivery_fee:0}],now).totals.next.get('SEK'),12000);
 assert.equal(S.report([{...wood,delivery_mode:'both'}],now).totals.next.get('SEK'),15750);
});

test('ordered and received are separate, no conversion, one entry per cooperation and rounded line totals',()=>{
 const ordered={...received,id:'c',basis:'ordered'};
 const euro={...received,id:'d',currency:'EUR',quantity:0.5,unit_price:1.04,rate:1.01};
 const m=S.report([ordered,euro,received,{...received,id:'e'}],now);
 assert.equal(m.totals.received.get('SEK'),13000);
 assert.equal(m.totals.received.get('EUR'),1); // round(52) - round(50.5)
 assert.equal(m.groups.ordered[0].amount,6500);
 assert.equal(m.totals.next.size,0);
 assert.equal(S.report([received,{...ordered,id:received.id}],now),null);
 assert.equal(S.report([{...received,rate:45}],now).totals.received.get('SEK'),0);
});

test('rank by relative gap, do not add unattainable or below-minimum savings',()=>{
 const close={...wood,id:'close',title:'Apples',basis:'pledged',quantity:1,volume:7.999,potential:null};
 const short={...wood,id:'short',volume:4};
 const locked={...wood,id:'frozen',potential:7};
 const best={...wood,id:'best',volume:10,potential:10};
 const m=S.report([wood,close,short,locked,best],now);
 assert.equal(m.groups.next.length,2);
 assert.equal(m.groups.next[0].gap,1);
 assert.equal(m.groups.next[0].id,'close');
 assert.equal(m.groups.other.map(x=>x.state).join(','),'minimum,locked,best');
 assert.equal(m.totals.next.get('SEK'),15750+m.groups.next[0].amount);
 assert.equal(S.report([locked,short],now).totals.next.size,0);
});

test('no plausible totals for incomplete, expired, malformed or unsafe snapshots',()=>{
 for(const patch of [{deadline:'bad'},{deadline:new Date(now-1).toISOString()},{valid_until:'2026-12-13'},
  {quantity:0},{volume:12.1},{quantity:6.001},{potential:5.999},{currency:'sek'},{price_tiers:[{min_quantity:8,unit_price:870}]},{basis:'declined'}]){
  assert.equal(S.report([{...wood,...patch}],now),null);
 }
 for(const patch of [{rate:46},{rate:null},{quantity:5.0001},{volume:1e9,quantity:1e9,unit_price:1e9}]){
  assert.equal(S.report([{...received,...patch}],now),null);
 }
 assert.match(render(null),/Could not load/);
 assert.match(render([]),/data-savings-empty/);
 assert.doesNotMatch(render([received],{loadedAt:now-60000}),/data-savings-total/);
 assert.doesNotMatch(render(null),/data-savings-empty/);
});

test('renders escaped private cards, no public editor, identifiers, notes or implicit actions',()=>{
 const html=render([{...wood,title:'<i>demo',unit:'<x>',id:'a" bad',note:'secret-note',user_id:'secret-owner'}]);
 assert.match(html,/&lt;i>demo/);
 assert.match(html,/a&quot; bad/);
 assert.doesNotMatch(html,/<i>|<x>|secret-note|secret-owner|data-coop=|<form/);
 for(const l of 'ru sv en uk fi es bs ar fa so ku'.split(' ')){
  assert.equal(S.words(l).length,14);
  assert(!S.words(l).includes(''));
  assert.doesNotMatch(render([wood,received],{lang:l}),/undefined|NaN|Infinity/);
 }
});

test('all views count the same rounded shares as the SQL peer review fixture',()=>{
 for(const [quantity,unit_price,rate,expected] of [[1.01,10,8.5,151],[.001,15,5,1],[.5,1.04,1.01,1],[1,10,10,0]]){
  const report=S.report([1,2,3].map(id=>({...received,id:String(id),quantity,unit_price,rate})));
  assert.equal(report.groups.received[0].amount,expected);
  assert.equal(report.totals.received.get('SEK'),3*expected);
 }
});
