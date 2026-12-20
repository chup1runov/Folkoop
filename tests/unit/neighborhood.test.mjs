import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const context={};
runInNewContext(await readFile('apps/web/neighborhood.js','utf8'),context);
const near=context.FolkoopNeighborhood;
const escape=x=>String(x).replaceAll('<','&lt;').replaceAll('"','&quot;');
const item=(id,kind='resource',extra={})=>({id,kind,status:'open',owner_id:'local',...extra});

test('all eleven first screens use complete labels and show money only from a positive estimate',()=>{
 for(const lang of 'ru sv en uk ar fa fi bs ku so es'.split(' ')){
  assert.equal(near.words(lang).length,26);
  assert(near.words(lang).every(w=>w.trim()));
  assert.equal(near.centerTips(lang).length,4);
  const html=near.invitation(lang,['A','B','C'],{amount:15750},escape);
  assert.match(html,/SEK/);
  assert.doesNotMatch(html,/entry-gap/);
  const quote=gap=>near.invitation(lang,['A','B','C'],{amount:15750,gap},escape);
  assert.match(quote(2000),/class="entry-gap"/);
  assert.notEqual(quote(2000),quote(1500));
  for(const gap of [0,-1,Infinity,8001]) assert.doesNotMatch(quote(gap),/entry-gap/);
  assert.equal(html.split('data-entry-example=').length,4);
  assert.equal(html.split('class="scene"').length,4);
  for(const amount of [null,{amount:0},{amount:-10}])
   assert.doesNotMatch(near.invitation(lang,['A','B','C'],amount,escape),/SEK/);
 }
});

test('hidden and blocked items stay excluded, even when saved. Rotate through kinds before repeating',()=>{
 const rows=[item('old','purchase',{status:'closed'}),item('need','need'),item('help','offer'),
  item('crew','project'),item('b'),item('a'),item('p','purchase',{status:'active'}),
  item('hidden'),item('denied','offer',{owner_id:'blocked'}),item('archived','project',{hidden:true})];
 const result=near.order(rows,{saved:['a','hidden','denied','archived'],hidden:['hidden']},[{target_id:'blocked'}],false);
 assert.deepEqual(Array.from(result,x=>x.id),['p','a','crew','help','need','b','old']);
 assert.equal(rows[0].id,'old');
 assert.equal(near.order([],{hidden:[],saved:[]},[],true).length,0);
 const long=Array.from({length:127},(_,i)=>item(String(i)));
 assert.equal(new Set(near.order(long,{hidden:[],saved:[]},[],false)).size,127);
});

test('only the authored examples get illustrations, untrusted text is escaped',()=>{
 const x=item('000305','resource',{title:'<img onerror=x>',location_text:'<script>'});
 const options={lang:'ru',demo:false,e:escape,label:'<label>',status:'<a>',unread:2};
 const html=near.row(x,options);
 assert.doesNotMatch(html,/<img|<script|<label|<a>|class="scene"/);
 assert.match(html,/&lt;img/);
 assert.match(near.row(x,{...options,demo:true}),/class="scene"/);
});
