// Reuse a public snapshot only during a temporary outage. Never restamp a cached feed.
import {fetchBounded} from './http.mjs';
import {CITY_FEEDS,validateCityFeed} from '../build/city-data.mjs';

export function isTemporarySourceError(error) {
  return /^TRANSIENT_HTTP_(429|5\d\d)$/.test(error?.message || '') ||
    ['TimeoutError','AbortError'].includes(error?.name) ||
    (error?.name === 'TypeError' && error.message === 'fetch failed');
}

async function readPublished(id, {send=fetchBounded,now=Date.now()}={}) {
  const source = CITY_FEEDS.find(s => s.id === id);
  const url = 'https://folkoop.pages.dev/data/' + source.file;
  const response = await send(url, {headers:{accept:'application/json'},redirect:'error'});
  if (!response.ok || (response.url && response.url !== url)) throw new Error('PUBLISHED_SOURCE_UNAVAILABLE');
  const payload = await response.json();
  validateCityFeed(payload,source,{now});
  if (Date.parse(payload.fetchedAt) > now) throw new Error('FUTURE_PUBLISHED_SOURCE');
  return payload;
}

export async function recoverPublishedPlans(error,options) {
  if (!isTemporarySourceError(error) && error?.message !== 'GOTEBORG_MAINTENANCE') throw error;
  return readPublished('goteborg_open_plans',options);
}

export async function recoverPublishedDecisions(error,query,options) {
  if (!isTemporarySourceError(error)) throw error;
  const payload = await readPublished('riksdagen_open_data',options);
  if (payload.sourceQuery !== query || payload.items.length > 8 || payload.items.some(item =>
      item.kind !== 'decided_committee_report' || item.sourceId !== payload.sourceId ||
      !globalThis.FolkoopCityCore.dateOnly(item.decisionDate) || !item.id ||
      item.sourceUrl !== 'https://data.riksdagen.se/dokument/' + encodeURIComponent(item.id) + '.html'
  )) throw new Error('INVALID_PUBLISHED_DECISIONS');
  return payload;
}
