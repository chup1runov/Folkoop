// Public City JSON only. No account data, credentials, query strings or coordinates
// are included in cache entries or requests to third parties.
import '../../apps/web/civic-core.js';
import {loadPlans} from '../../scripts/sources/goteborg-source.mjs';
import {fetchDecisions} from '../../scripts/sources/riksdagen-source.mjs';
import {fetchBounded} from '../../scripts/sources/http.mjs';

const {cityFeeds:CITY_FEEDS,validateCityFeed}=globalThis.FolkoopCityCore;
const hour = 3600000;
const refreshAfter = data => data.omittedCount ? hour : 12*hour;
function json(data, state, status=200) {
  return Response.json(data,{status,headers:{
    'Cache-Control':'no-store','X-Folkoop-Source':state,
    ...(state==='fallback'?{'X-Folkoop-Cache':'fallback'}:{})
  }});
}
async function validated(response,source) {
  if(!response?.ok) return null;
  try {
    return validateCityFeed(await response.json(),source,{maxAgeMs:Infinity});
  } catch {return null;}
}

export async function cityResponse(context,cache,send,now=Date.now) {
  const {request,params}=context;
  const source=CITY_FEEDS.find(s=>s.file===params.file);
  if(!source || request.method!=='GET')return context.next();
  const key=new URL('/data/'+source.file,request.url);
  key.search='?validated=v3';
  const cacheKey=new Request(key.href);
  let snapshot=await validated(await context.next(),source);
  const recent=data=>data && now()-Date.parse(data.fetchedAt)<refreshAfter(data);
  if(recent(snapshot))return json(snapshot,'release');
  let saved;
  try {saved=await cache.match(cacheKey);} catch {/* cache is optional */}
  const previous=await validated(saved,source);
  if(previous && (!snapshot || Date.parse(previous.fetchedAt)>Date.parse(snapshot.fetchedAt)))snapshot=previous;
  if(recent(snapshot))return json(snapshot,'edge');
  const fallback=()=>snapshot ? json(snapshot,'fallback') : json({sourceId:source.id,error:'source_unavailable'},'unavailable',503);
  key.search='?retry=v3';
  const retryKey=new Request(key.href);
  try {if(await cache.match(retryKey))return fallback();} catch {/* continue without backoff */}
  const store=(target,data,seconds)=>{
    const headers={'Cache-Control':'public, max-age='+seconds};
    context.waitUntil(Promise.resolve().then(()=>cache.put(target,Response.json(data,{headers}))).catch(()=>{}));
  };
  try {
    const load=source.id==='goteborg_open_plans'?loadPlans:fetchDecisions;
    const updated=validateCityFeed(await load(send),source);
    store(cacheKey,updated,86400);
    return json(updated,'live');
  } catch {
    // Serve a dated snapshot with a warning and bound retries during an outage.
    // Preserve the last successful response in cache when it is newer than the build.
    store(retryKey,{error:'source_unavailable'},300);
    return fallback();
  }
}

export function onRequest(context) {
  const until=Date.now()+7500;
  const send=(url,options)=>fetchBounded(url,options,1,until-Date.now());
  return cityResponse(context,caches.default,send);
}
