import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync('apps/web/network-discovery.js','utf8');
function setup(lang='ru'){
 const ctx={document:{documentElement:{lang}}};
 vm.runInNewContext(source,ctx);
 return ctx.FolkoopDiscovery;
}
const discovery=setup();
const need={id:'n',owner_id:'requester',kind:'need',title:'Одолжить плиткорез на выходные',status:'open',location_text:'Olofstorp'};
const resource={id:'r',owner_id:'owner',kind:'resource',title:'ПЛИТКОРЕЗ ручной',status:'active',location_text:'Olofstorp'};
const offer={id:'o',owner_id:'helper',kind:'offer',title:'Могу одолжить плиткорез',status:'open',location_text:'Göteborg'};
const args={coop:need,items:[need,offer,resource],loadedAt:10,now:10,kindLabel:x=>x};
const ids=input=>Array.from(discovery.peerMatches(input),x=>x.id);

test('requests and supplies find each other in both directions, including active resources',()=>{
 const before=JSON.stringify(args);
 assert.deepEqual(ids(args),['r','o']);
 for(const coop of [offer,resource])assert.deepEqual(ids({...args,coop}),['n']);
 assert.equal(JSON.stringify(args),before);
 assert.match(discovery.renderPeers(args),/Может подойти/);
 assert.match(discovery.renderPeers({...args,coop:offer}),/Кому это может пригодиться/);
});

test('match count outranks area, ties are deterministic, cards are unique and capped at three',()=>{
 const coop={...need,title:'Нужен ручной плиткорез'};
 const items=[...args.items,resource,{...offer,id:'y',title:'Плиткорез ручной ручной'},{...offer,id:'a'},{...offer,id:'b'}];
 assert.deepEqual(ids({coop,items}),['r','y','a']);
 assert.deepEqual(ids({coop,items:[...items].reverse()}),['r','y','a']);
 assert.equal(discovery.renderPeers({...args,coop,items}).match(/data-peer-match /g).length,3);
});

test('same location, generic words, numbers and unrelated topics alone do not qualify',()=>{
 for(const [request,supply,place] of [
  ['Нужна помощь в субботу','Могу помочь в субботу','Olofstorp'],
  ['Помощь с ремонтом в Majorna','Помощь с фотографией в Majorna','Majorna'],
  ['Need a bike in Göteborg this weekend','Can help with painting this weekend in Göteborg',''],
  ['Kan någon hjälpa till i helgen','Kan hjälpa till över helgen',''],
  ['Нужна дрель 2026','Дрелевое сверло 2026',''],
  ['Ищу плиткорез','Плиткорезный станок',''],
  ['Около Majorna','Стол Majorna','Majorna'],
  ['Ищу детский стул','Отдам детский велосипед',''],
  ['Table in Majorna','Drill in Majorna',''],
  ['Chair for sale','Bicycle for sale',''],
  ['Продаю детскую кроватку','Продаю детскую коляску','']
 ]){
  assert.deepEqual(ids({coop:{...need,title:request,location_text:place},items:[{...offer,title:supply}]}),[]);
 }
});

test('only visible opposite cards from other unblocked owners are eligible',()=>{
 for(const patch of [{status:'done'},{status:'cancelled'},{status:'draft'},{kind:'project'},{kind:'purchase'},{kind:'need'},{id:'n'},{owner_id:'requester'}]){
  assert.deepEqual(ids({coop:need,items:[{...offer,...patch}]}),[]);
 }
 for(const patch of [{hidden:['r','o']},{hidden:['n']},{blocks:[{target_id:'owner'},{target_id:'helper'}]},{blocks:[{target_id:'requester'}]},{coop:{...need,status:'done'}}]){
  assert.equal(discovery.renderPeers({...args,...patch}),'');
 }
});

test('no suggestions for stale, offline, partial or sparse data',()=>{
 for(const patch of [{online:false},{available:false},{loadedAt:11},{now:60010},{now:NaN},{loadedAt:null},{coop:null},{items:null},{items:[null,{},'bad',{...offer,title:null},{...offer,owner_id:null}]}]){
  assert.equal(discovery.renderPeers({...args,...patch}),'');
 }
 assert.equal(discovery.renderPeers(),'');
 assert.deepEqual(ids({}),[]);
});

test('read-only suggestions never access descriptions or notes, show contacts, join, or create requests',()=>{
 const item={...offer,title:'Плиткорез "Мастер" & дрель',location_text:'PRIVATE-PLACE',
  get description(){throw Error('description read');},get note(){throw Error('note read');}};
 const items=[item,{...offer,id:'contact',title:'Плиткорез +46 (123) 456-789'},
  {...offer,id:'email',title:'Плиткорез user@example.test'},{...offer,id:'xss',title:'Плиткорез <svg onload=alert(1)>'},
  {...offer,id:'x" onclick="alert(1)'}];
 const html=discovery.renderPeers({...args,items,kindLabel:()=>'<img src=x>'});
 assert.match(html,/data-coop="open" data-peer-match data-id="o"/);
 assert.match(html,/Плиткорез &quot;Мастер&quot; &amp; дрель/);
 assert.match(html,/&lt;img src=x&gt;/);
 assert.doesNotMatch(html,/<img|<svg|onclick|PRIVATE-PLACE|helper|example\.test|456-789|join|<form|href=|data-net=/);
 assert.equal(ids({coop:need,items}).length,1);
});

test('do not repeat common contact forms even with Unicode digits or punctuation',()=>{
 for(const contact of ['070.123.45.67','۰۷۰۱۲۳۴۵۶۷','www.example.com','WwW.EXAMPLE.SE','t.me/example','example.se','０７０－１２３４５６７','a＠example.test','+46 70·123·45·67']){
  const drill={...need,title:'Drill'},reply={...resource,title:'Drill '+contact};
  assert.equal(discovery.renderPeers({...args,coop:drill,items:[reply]}),'',contact);
  assert.equal(discovery.renderPeers({...args,coop:reply,items:[drill]}),'',contact);
 }
});

test('each of the eleven locales has a subject match, a different reverse heading and a limitation',()=>{
 const labels=new Set();
 for(const [lang,subject] of Object.entries({ru:'плиткорез',en:'tile cutter',sv:'kakelskärare',uk:'драбина',fi:'porakone',bs:'ljestve',es:'escalera',ar:'دراجة',fa:'دوچرخه',so:'baaskiil',ku:'bisîklet'})){
  const d=setup(lang),a={...need,title:subject},b={...resource,title:subject},items=[a,b];
  const render=coop=>d.renderPeers({...args,items,coop});
  const html=render(a),reverse=render(b);
  assert.match(html,/<bdi>.+?<\/bdi>/);
  assert.match(html,/<p class="meta">.+?<\/p>/);
  assert.notEqual(html.match(/<h3>(.*?)<\/h3>/)[1],reverse.match(/<h3>(.*?)<\/h3>/)[1]);
  labels.add(html.match(/<p class="meta">(.*?)<\/p>/)[1]);
  assert.doesNotMatch(html,/undefined|NaN/);
 }
 assert.equal(labels.size,11);
});
