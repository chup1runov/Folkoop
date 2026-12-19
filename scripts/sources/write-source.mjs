import {mkdir,writeFile} from 'node:fs/promises';
import {CITY_FEEDS,validateCityFeed} from '../build/city-data.mjs';
import {loadPlans} from './goteborg-source.mjs';
import {fetchDecisions,decisionsQuery} from './riksdagen-source.mjs';
import {recoverPublishedDecisions,recoverPublishedPlans,isTemporarySourceError} from './published-plans-fallback.mjs';

export async function writeSource(id) {
  const source = CITY_FEEDS.find(s => s.id === id);
  const plans = id === 'goteborg_open_plans';
  let data;
  try {
    data = validateCityFeed(await (plans ? loadPlans() : fetchDecisions()), source);
  } catch (error) {
    // Invalid content must never fall back to a falsely empty or relabelled feed.
    if (!isTemporarySourceError(error) && error.message !== 'GOTEBORG_MAINTENANCE') throw error;
    try {
      data = await (plans ? recoverPublishedPlans(error) : recoverPublishedDecisions(error, decisionsQuery));
      console.warn('Using validated snapshot from',data.fetchedAt);
    } catch (fallback) {
      // Only the production orchestrator can package an explicit outage.
      if (!process.argv.includes('--allow-outage') || !(
        isTemporarySourceError(fallback) || ['STALE_CITY_FEED: '+source.file,'PUBLISHED_SOURCE_UNAVAILABLE','INVALID_FEED'].includes(fallback.message)
      )) throw fallback;
      data = {sourceId:id,error:'source_unavailable'};
      console.warn(source.file,'unavailable. The live endpoint will retry on demand.');
    }
  }
  await mkdir('data',{recursive:true});
  await writeFile('data/'+source.file,JSON.stringify(data,null,2)+'\n','utf8');
  console.log(source.file,data.error || (data.items.length+' verified, '+(data.omittedCount||0)+' unresolved'));
}
