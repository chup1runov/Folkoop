import test from 'node:test';
import assert from 'node:assert/strict';
import {fetchOpenPlans} from '../../scripts/sources/fetch-goteborg-open-plans.mjs';
import {recoverPublishedPlans,recoverPublishedDecisions} from '../../scripts/sources/published-plans-fallback.mjs';
const now=Date.parse('2026-11-08T12:00:00Z');
const feed={schemaVersion:1,adapterVersion:'goteborg-open-plans-v1',sourceId:'goteborg_open_plans',sourceUrl:'https://goteborg.se/planochbyggprojekt',sourceName:'Göteborgs Stad',fetchedAt:'2026-11-08T10:00:00Z',effectiveDate:'2026-11-08',itemCount:0,items:[]};
const transient=new Error('TRANSIENT_HTTP_503');
const send=async()=>({ok:true,json:async()=>structuredClone(feed)});
test('source outage reuses fresh validated feed without refreshing its timestamp',async()=>{const result=await recoverPublishedPlans(transient,{send,now});assert.deepEqual(result,feed);});
test('stale cached feed cannot unlock deployment',async()=>{await assert.rejects(recoverPublishedPlans(transient,{send,now:now+86400000}),/STALE_CITY_FEED/);});
test('parse failures and authorization errors never use fallback',async()=>{for(const message of ['OPEN_PLANS_PARSE_MISMATCH','Göteborgs Stad returned 403']){let calls=0;await assert.rejects(recoverPublishedPlans(new Error(message),{send:async()=>{calls++;return send();},now}));assert.equal(calls,0);}});
test('wrong source and malformed data remain rejected',async()=>{await assert.rejects(recoverPublishedPlans(transient,{send:async()=>({ok:true,json:async()=>({...feed,sourceId:'other'})}),now}));});

test('only the official maintenance redirect can unlock a previous plan feed', async () => {
  const outage = async (url) => ({ok:true,url,text:async()=>'<h1>Avbrott</h1>'});
  await assert.rejects(fetchOpenPlans(() => outage('https://goteborg.se/avbrott')), /GOTEBORG_MAINTENANCE/);
  assert.deepEqual(await recoverPublishedPlans(new Error('GOTEBORG_MAINTENANCE'), {send,now}),feed);
  await assert.rejects(fetchOpenPlans(() => outage('https://example.org/avbrott')), /Unexpected Göteborg/);
  await assert.rejects(fetchOpenPlans(() => outage('https://goteborg.se/other')), /section not found/);
  let count=0;
  await assert.rejects(fetchOpenPlans(() => outage(++count === 1 ? 'https://goteborg.se/other' : 'https://goteborg.se/avbrott')), /section not found/);
});

test('outage recovery pins the Riksdag feed, query, document URLs, and timestamp', async () => {
  const query='https://data.riksdagen.se/dokumentlista/?doktyp=bet';
  const sourceId='riksdagen_open_data';
  const item={id:'HE01FiU1',sourceId,kind:'decided_committee_report',title:'Budget',decisionDate:'2026-11-06',sourceUrl:'https://data.riksdagen.se/dokument/HE01FiU1.html'};
  const data={schemaVersion:1,sourceId,sourceQuery:query,adapterVersion:'riksdagen-decisions-v2',fetchedAt:feed.fetchedAt,items:[item]};
  const attempt=(patch={},error=transient,override={}) => recoverPublishedDecisions(error,query,{now,send:async(url,opts)=>{
    assert.equal(url,'https://folkoop.pages.dev/data/riksdagen-decisions.json');
    assert.equal(opts.redirect,'error');
    return {ok:true,url,json:async()=>({...data,...patch}),...override};
  }});
  assert.deepEqual(await attempt({},new TypeError('fetch failed')),data);
  for (const patch of [{sourceQuery:query+'2'},{items:[]},{items:[{...item,id:'mismatch'}]},
    {items:[{...item,decisionDate:'2026-02-31'}]},{fetchedAt:'2026-11-07T09:00:00Z'},{fetchedAt:'2026-11-08T12:01:00Z'}]) {
    await assert.rejects(attempt(patch));
  }
  for(const msg of ['GOTEBORG_MAINTENANCE','Riksdagen API returned 403','invalid JSON']) await assert.rejects(attempt({},new Error(msg)));
  await assert.rejects(attempt({},transient,{url:'https://example.org/redirected'}),/UNAVAILABLE/);
});
