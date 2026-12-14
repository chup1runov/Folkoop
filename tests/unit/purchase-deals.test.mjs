import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const storage=new Map();
const ctx=vm.createContext({document:{documentElement:{lang:'en'}},localStorage:{
 getItem:key=>storage.get(key),setItem:(key,v)=>storage.set(key,v)
}});
for(const file of ['volume-prices','purchase-lifecycle','purchase-comparison','savings','discovery','deals']){
 vm.runInContext(readFileSync('apps/web/network-'+file+'.js','utf8'),ctx);
}
const F=ctx.FolkoopDeals,now=Date.parse('2026-12-14T06:00:00Z');
const [coffee,soil]=F.examples('en',{}).map(x=>x.row);
const wood={id:'a',title:'Firewood',basis:'if_confirm',quantity:2,unit:'m³',volume:6,potential:8,
 unit_price:820,currency:'SEK',min_quantity:5,available_quantity:12,price_tiers:[{min_quantity:8,unit_price:760}],
 delivery_mode:'delivery',delivery_fee:450,valid_until:null,deadline:new Date(now+1234).toISOString()};
const rows=[soil,coffee,wood],preferences={saved:[],hidden:[]};
const rank=(items=rows,options={},o={})=>F.rank(items,{now,preferences,city:'Göteborg',choice:{topics:[],...options},...o});
const render=(items,opts={})=>F.render({rows:items,user:'viewer',now,loadedAt:now,city:'',lang:'en',back:'Back',refresh:'Update',escape:String,...opts});
test('explicit interests, saved IDs, local city and reversible hiding',()=>{
 assert.equal(rank()[0].id,coffee.id);
 assert.equal(rank(rows,{topics:['garden']})[0].id,soil.id);
 assert.equal(rank(rows,{near:true}).length,1);
 assert.equal(rank(rows,{near:true},{city:''}).length,3);
 const saved=rank(rows,{}, {preferences:{saved:[soil.id],hidden:[wood.id]}});
 assert.equal(saved.find(x=>x.id===soil.id).score,rank([soil])[0].score+10);
 assert.equal(saved[0].id,coffee.id);
 assert.equal(rank(rows,{}, {preferences:{saved:[coffee.id],hidden:[coffee.id]}}).length,2);
 assert(F.local('Gothenburg, SE','Гётеборг'));
 assert(!F.local('Not Göteborg','Göteborg'));
 assert(F.topics('Кофе в зёрнах').includes('food'));
 assert(!F.topics('steam').includes('food'));
});
test('percentage and fraction ordering are independent of currency, absolute gap and money size',()=>{
 const top=rank(rows,{order:'discount'})[0];
 assert.equal(top.id,soil.id);
 assert.equal(top.discount,.2);
 assert.equal(top.close,.6);
 assert.equal(top.p.amount,undefined);
 assert.equal(rank(rows,{order:'closest'})[0].id,coffee.id);
 const alt={...coffee,currency:'JPY',unit_price:12000,price_tiers:[{min_quantity:20,unit_price:10800}]};
 assert.equal(rank([alt])[0].score,rank([coffee])[0].score);
 const tiny={...coffee,id:'tiny',volume:19.999};
 assert.equal(rank([tiny])[0].p.gap,1);
 const tie=[{...coffee,id:'b'},{...coffee,id:'a'}];
 assert.equal(rank(tie)[0].id,'a');
 assert.equal(rank(tie.reverse())[0].id,'a');
});
test('personal share includes freight, no promised discount below minimum or outside a frozen roster',()=>{
 const personal=rank([wood])[0];
 assert.equal(personal.p.amount,15750);
 assert.equal(personal.p.gap,2000);
 assert.equal(personal.p.until,now+1234);
 for(const x of [{...wood,potential:7},{...coffee,volume:2},{...coffee,volume:20}]){
  const one=rank([x])[0];
  assert.equal(one.discount,0);assert.equal(one.close,0);
  assert.equal(one.p.amount,undefined);
 }
});
test('expired, full, blocked, malformed, duplicate and closed rows do not supply a deal',()=>{
 const invalid=[null,{...wood,basis:'received'},{...coffee,volume:40},{...coffee,title:'Call +1234567890'},
  {...coffee,title:'<script>'},{...coffee,hidden:true},{...coffee,id:'"><'},{...coffee,volume:-1},
  {...coffee,valid_until:'2026-12-13'},{...wood,deadline:new Date(now).toISOString()}];
 for(const row of invalid)assert.equal(rank([row]).length,0);
 assert.equal(rank([wood,wood]).length,1);
});
test('no estimated volume, price or percentage from listings, and no stale or empty fallback on RPC error',()=>{
 const listed={...coffee,basis:'listing'};
 assert.doesNotMatch(render([listed]),/SEK|<progress|43000|120 |10%/);
 assert.equal(rank([listed])[0].discount,0);
 assert.match(render([],{}),/data-deals-empty/);
 assert.match(render(null),/data-deals-error/);
 assert.doesNotMatch(render(null),/data-deals-empty/);
 assert.match(render([coffee],{loadedAt:now-60000}),/data-deals-content [^>]+ hidden>/);
 assert.match(render([wood]),new RegExp('data-until="'+(now+1234)+'"'));
 const many=Array.from({length:7},(_,i)=>({...listed,id:'p'+i}));
 assert.equal(render(many).split('data-from-deals').length,7);
 assert.match(render(many),/data-deal-action="more"/);
 assert.doesNotMatch(render(many,{limit:12}),/data-deal-action="more"/);
});
test('preferences store only local codes, separate users and Mura, tolerate unavailable storage',()=>{
 F.update('a',false,'topic','food');F.update('a',false,'topic','private notes');
 F.update('a',false,'order','closest');F.update('a',false,'near','');
 assert.equal(F.prefs('a',false).topics.join(','),'food');
 assert.equal(F.prefs('a',true).topics.length,0);
 assert.equal(F.prefs('b',false).order,'personal');
 assert.deepEqual(Object.keys(JSON.parse(storage.get(F.prefs('a',false).key))).sort(),['near','order','topics']);
 assert.doesNotMatch([...storage.values()].join(''),/private|Göteborg|Coffee|SEK/);
 ctx.localStorage.setItem=()=>{throw new Error('unavailable');};
 F.update('c',false,'topic','tools');
 assert.equal(F.prefs('c',false).topics.join(','),'tools');
 assert.equal(F.prefs('c',false).persistent,false);
});
