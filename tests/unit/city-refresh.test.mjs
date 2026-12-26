import test from 'node:test';
import assert from 'node:assert/strict';
import {cityResponse} from '../../functions/data/[file].js';
import {CITY_FEEDS,validateCityFeed} from '../../scripts/build/city-data.mjs';
import {decisionsQuery} from '../../scripts/sources/riksdagen-source.mjs';

const hour=3600000;
const [decisions,plans]=CITY_FEEDS;
function snapshot(age=20){
 return {schemaVersion:1,sourceId:decisions.id,adapterVersion:'fixture-v1',
  fetchedAt:new Date(Date.now()-age*hour).toISOString(),
  items:[{title:'Synthetic decision',sourceUrl:'https://data.riksdagen.se/dokument/test.html'}]};
}
function edge(data,source=decisions){
 const rows=new Map();
 const ctx={params:{file:source.file},request:new Request('https://example.test/data/'+source.file+'?ignored=1'),
  next:async()=>Response.json(data),waitUntil:promise=>promise};
 const cache={match:async key=>rows.get(key.url)?.clone(),put:async(key,r)=>rows.set(key.url,r)};
 return {rows,read:send=>cityResponse(ctx,cache,send)};
}
const unavailable=async()=>{throw new TypeError('fetch failed');};

test('a fresh build reads locally, an older one checks the public source once per cache window',async()=>{
 const fresh=edge(snapshot(2));
 assert.equal((await fresh.read(unavailable)).headers.get('x-folkoop-source'),'release');
 const {read,rows}=edge(snapshot());
 const response=await read(async url=>{
  assert.equal(url,decisionsQuery);
  return Response.json({dokumentlista:{dokument:{dok_id:'test',titel:'Verified',beslutsdag:'2026-12-01'}}});
 });
 assert.equal(response.headers.get('x-folkoop-source'),'live');
 assert.equal((await response.json()).items[0].title,'Verified');
 assert.equal((await read(unavailable)).headers.get('x-folkoop-source'),'edge');
 assert.equal(rows.size,1);
 assert.ok(![...rows.keys()][0].includes('ignored='));
});

test('outage preserves the original timestamp and a first-visit failure cannot look empty',async()=>{
 const old=snapshot(50),response=await edge(old).read(unavailable);
 assert.equal(response.headers.get('x-folkoop-cache'),'fallback');
 assert.deepEqual(await response.json(),old);
 assert.throws(()=>validateCityFeed(old,decisions),/STALE_CITY_FEED/);
 const missing=await edge({error:'source_unavailable',sourceId:decisions.id}).read(unavailable);
 assert.equal(missing.status,503);
 assert.equal((await missing.json()).items,undefined);
});

test('partial consultations require at least one confirmed item and expose the gap',async()=>{
 const payload={...snapshot(1),sourceId:plans.id,sourceUrl:'https://goteborg.se/',itemCount:1,
  omittedCount:1,items:[{title:'Verified',deadline:'2099-01-02',sourceUrl:'https://goteborg.se/a'}]};
 assert.equal(validateCityFeed(payload,plans).omittedCount,1);
 assert.throws(()=>validateCityFeed({...payload,itemCount:0,items:[]},plans),/INVALID_PLAN_FEED/);
 assert.throws(()=>validateCityFeed({...payload,omittedCount:-1},plans),/INVALID_PLAN_FEED/);
});

test('a five-minute pause never shortens the life of the last verified response',async()=>{
 const {read,rows}=edge(snapshot(80));
 const previous=snapshot(14);
 const url='https://example.test/data/'+decisions.file;
 rows.set(url+'?validated=v3',Response.json(previous));
 let requests=0;
 const down=async()=>{requests++;return unavailable();};
 assert.deepEqual(await (await read(down)).json(),previous);
 assert.equal(rows.get(url+'?retry=v3').headers.get('cache-control'),'public, max-age=300');
 assert.deepEqual(await (await read(down)).json(),previous);
 assert.equal(requests,1);
 rows.delete(url+'?retry=v3');
 assert.deepEqual(await (await read(down)).json(),previous);
 assert.equal(requests,2);
});

test('a small clock offset is allowed but not a future publication beyond five minutes',()=>{
 const data=snapshot(0),now=Date.parse(data.fetchedAt);
 assert.equal(validateCityFeed(data,decisions,{now:now-300000}),data);
 assert.throws(()=>validateCityFeed(data,decisions,{now:now-300001}),/FUTURE/);
});

test('only a verified fresh empty plan list can claim no open consultations',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {runInNewContext}=await import('node:vm');
 const js=await readFile('apps/web/app.js','utf8');
 const fn=js.match(/async function hydratePlanList[\s\S]*?\n}/)[0];
 for(const [age,cached,label] of [[0,false,'empty'],[25,false,'error'],[0,true,'error']]){
  const target={isConnected:true},payload={...snapshot(age),items:[],_cached:cached};
  const render=runInNewContext('('+fn+')',{window:{FolkoopCityGoteborgPlans:{loadOpenPlans:async()=>payload}},
   sourceFreshnessMarkup:()=>'',pt:k=>k,safeGoteborgUrl:()=>null,escapeHtml:x=>x});
  await render(target);
  assert(target.innerHTML.includes('>'+label+' <a href="https://goteborg.se/planochbyggprojekt"'));
 }
});
