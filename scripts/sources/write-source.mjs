import {mkdir,writeFile} from 'node:fs/promises';
import {CITY_FEEDS,validateCityFeed} from '../build/city-data.mjs';
import {loadPlans} from './goteborg-source.mjs';
import {fetchDecisions,decisionsQuery} from './riksdagen-source.mjs';
import {recoverPublishedDecisions,recoverPublishedPlans,isTemporarySourceError} from './published-plans-fallback.mjs';

// Strict by default. In a release, a known upstream format change may
// publish only an explicit outage, never unverified content or a false zero.
export async function collectSource(source,load,recover,allowOutage=false){
  try {
    return validateCityFeed(await load(),source);
  } catch (error) {
    if (isTemporarySourceError(error) || error.message === 'GOTEBORG_MAINTENANCE') {
      try {
        const data=await recover(error);
        console.warn('Using validated snapshot from',data.fetchedAt);
        return data;
      } catch (fallback) {
        if (!allowOutage || !(isTemporarySourceError(fallback) ||
          ['STALE_CITY_FEED: '+source.file,'PUBLISHED_SOURCE_UNAVAILABLE','INVALID_FEED'].includes(fallback.message))) throw fallback;
      }
    } else {
      const expected=source.id==='goteborg_open_plans'
        ? ['OPEN_PLANS_PARSE_MISMATCH','Open-for-comments section not found on Göteborgs Stad page',
           'Could not determine Göteborg open-plans section boundary','Göteborg open-plans section no longer contains expected consultation terminology']
        : ['INVALID_DECISION_FEED','Riksdagen API returned no decided committee reports'];
      if(!allowOutage || !expected.includes(error.message))throw error;
    }
    console.warn('::warning::'+source.file+' unavailable. Live endpoint will retry on demand.');
    return {sourceId:source.id,error:'source_unavailable'};
  }
}

export async function writeSource(id) {
  const source = CITY_FEEDS.find(s => s.id === id);
  const plans = id === 'goteborg_open_plans';
  const data=await collectSource(source,plans?loadPlans:fetchDecisions,
    error=>plans?recoverPublishedPlans(error):recoverPublishedDecisions(error,decisionsQuery),
    process.argv.includes('--allow-outage'));
  await mkdir('data',{recursive:true});
  await writeFile('data/'+source.file,JSON.stringify(data,null,2)+'\n','utf8');
  console.log(source.file,data.error || (data.items.length+' verified, '+(data.omittedCount||0)+' unresolved'));
}
