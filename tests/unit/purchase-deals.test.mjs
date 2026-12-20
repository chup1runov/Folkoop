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

vm.runInContext(readFileSync('apps/web/neighborhood.js','utf8'),ctx);
const N=ctx.FolkoopNeighborhood;
const post=(id,title,location_text='',kind='resource')=>({id,title,location_text,kind,status:'open'});
const feed=(items,opts={})=>N.personal(items,{choice:{topics:[]},preferences,now,...opts}).result;
test('personal order uses declared topics, city with country, district and explicit actions',()=>{
 const list=[post('a','Bread','London · CA'),post('b','Tools','London · GB'),post('c','Coffee','Camden · London · GB')];
 const home={city:'London',country:'GB',district:'Camden'};
 const r=feed(list,{home});
 assert.equal(r.map(x=>x.reason||'-').join(','),'district,city,-');
 assert.equal(feed(list,{home,choice:{topics:['tools']}})[0].id,'b');
 assert.equal(feed(list,{watched:['b']})[0].reason,'watch');
 const result=feed(list,{preferences:{...preferences,saved:['c']}});
 assert.equal(result.map(x=>x.id).join(''),'cab');
 assert.equal(result[1].reason,'similar');
 const pool=N.order(list,{saved:['c'],hidden:['c']},[],false);
 assert.equal(feed(pool,{preferences:{...preferences,saved:['c']}})[0].score,0);
 assert.equal(feed([post('one','Coffee','London')],{home})[0].score,0);
});
test('price benefit is a ratio, expiration and invalid deadlines never create urgency',()=>{
 const list=[post('x','Other'),post('a','Wood','','purchase')];
 const proc=ms=>[{cooperation_id:'a',confirmation_deadline:new Date(now+ms).toISOString(),stage:'confirming'}];
 const quote={...wood,deadline:null};
 const r=feed(list,{quotes:[quote]})[0];
 assert.equal(r.reason,'saving');
 assert(Math.abs(r.score-80*15750/179000)<1e-8);
 assert.equal(feed(list,{quotes:[{...quote,currency:'EUR'}]})[0].score,r.score);
 assert.equal(feed(list,{processes:proc(86400000)})[0].reason,'soon');
 assert.equal(feed(list,{processes:proc(3*86400000)})[0].score,10);
 assert.equal(feed(list,{processes:proc(3*86400000+1)})[0].score,0);
 assert.equal(feed(list,{quotes:[quote],processes:proc(0)})[0].id,'x');
 assert.equal(feed(list,{quotes:[wood],now:now+1234})[0].id,'x');
 assert.equal(feed(list,{quotes:[{...quote,unit_price:-1}]})[0].id,'x');
 assert.equal(feed([list[0],{...list[1],status:'closed'}],{watched:['a']})[0].id,'x');
});
test('smart mode and localized reasons are isolated from the example account',()=>{
 F.update('real',false,'smart');
 assert.equal(F.prefs('real',false).smart,false);
 assert.equal(F.prefs('other',false).smart,true);
 F.update('real',true,'smart');
 assert.equal(F.prefs('real',true).smart,true);
 assert.equal(F.prefs('real',false).smart,false);
 F.update('real',true,'smart');
 for(const lang of 'ru sv en uk fi es ar fa so ku bs'.split(' '))
  for(const key of 'topic saved similar watch district city soon saving'.split(' '))assert.ok(N.reason(lang,key));
});

test('in-app reminders respect elapsed periods and do not replay acknowledged IDs',()=>{
 const day=86400000,run=(state,t=now)=>N.reminderPick([post('b','Cargo bike')],{
  state:N.reminderState(state),now:t,preferences,user:'me',watched:[],quotes:[],choice:{topics:[]},processes:[]});
 assert.equal(run({days:0,query:'bike'}),undefined);
 assert.equal(N.reminderState({days:0,query:'bike'}).query,'');
 for(const days of [1,7]){
  const state={days,query:' BIKE ',last:now};
  assert.equal(run(state,now+days*day-1),undefined);
  assert.equal(run(state,now+days*day).id,'b');
  assert.equal(run({...state,seen:['b']},now+8*day),undefined);
 }
 assert.equal(run({days:1,query:'bike',last:now+1}),undefined);
 assert.equal(N.reminderState({days:2}).days,0);
 assert.equal(N.reminderState({days:1,seen:Array(200).fill('a')}).seen.length,100);
 for(const l of 'ru sv en uk fi es ar fa so ku bs'.split(' '))assert.equal(N.reminderWords(l).length,12);
});
test('reminders require accessible relevant cards and verified remaining quantity',()=>{
 const options={state:{days:1,last:0,query:'bike',seen:[]},now,user:'me',preferences,choice:{topics:[]},watched:[],quotes:[wood],processes:[],home:{city:'London',country:'GB'}};
 const offer={...post('o','Help','London · GB','offer'),created_at:new Date(now-1).toISOString()};
 const purchase=post('a','Firewood','','purchase');
 const pick=(cards,over={})=>N.reminderPick(cards,{...options,...over});
 assert.equal(pick([offer]).type,8);
 for(const patch of [{owner_id:'me'},{hidden:true},{status:'closed'},{location_text:'London · CA'},{created_at:new Date(now-7*86400000).toISOString()}])
  assert.equal(pick([{...offer,...patch}]),undefined);
 assert.equal(pick([offer,purchase]).gap,2000);
 assert.equal(pick([offer,purchase,post('b','Bike')]).type,7);
 assert.equal(pick([purchase],{preferences:{saved:[],hidden:['a']}}),undefined);
 assert.equal(pick([purchase],{now:now+1234}),undefined);
 assert.equal(pick([purchase],{quotes:[{...wood,volume:5}]}),undefined);
 assert.equal(pick([purchase],{quotes:[{...wood,basis:'group'}]}),undefined);
 assert.equal(pick([purchase],{quotes:[{...wood,basis:'group'}],watched:['a']}).type,6);
 assert.equal(pick([purchase],{processes:[{stage:'confirming',cooperation_id:'a',confirmation_deadline:new Date(now).toISOString()}]}),undefined);
});
