import {readFile} from 'node:fs/promises';
import '../../apps/web/civic-core.js';
const {cityFeeds:CITY_FEEDS,validateCityFeed}=globalThis.FolkoopCityCore;
export {CITY_FEEDS,validateCityFeed};
export async function validateCityData(directory='data',options){
 return Promise.all(CITY_FEEDS.map(async source=>{
  const payload=JSON.parse(await readFile(directory+'/'+source.file,'utf8'));
  if(options?.allowOutage && payload?.sourceId===source.id && payload.error==='source_unavailable' && Object.keys(payload).length===2){
   console.warn('CITY_SOURCE_UNAVAILABLE:',source.file);
   return {file:source.file,error:payload.error};
  }
  validateCityFeed(payload,source,options);
  return {file:source.file,fetchedAt:payload.fetchedAt,count:payload.items.length};
 }));
}
