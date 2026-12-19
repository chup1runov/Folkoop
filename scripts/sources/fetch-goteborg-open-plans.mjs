import {pathToFileURL} from 'node:url';
import {writeSource} from './write-source.mjs';
export {decodeEntities, extractSection, parsePlans, fetchOpenPlans} from './goteborg-source.mjs';
const SOURCE_URL = 'https://goteborg.se/planochbyggprojekt';
const PROJECT_PATH = '/wps/portal/start/goteborg-vaxer/sa-planeras-staden/plan-och-byggprojekt';
const SOURCE_NAME = 'Göteborgs Stad', SOURCE_ID = 'goteborg_open_plans';

// Historic fixture only. Production now reads the official source on every build.
// Independently checked on the four official pages. Never re-date or reuse after expiry.
export function reviewedPlans(now) {
  const fetchedAt = '2026-12-16T19:28:00Z';
  const elapsed = now - Date.parse(fetchedAt);
  if (!(elapsed >= 0 && elapsed < 86400000)) return null;
  const items = [
    ['90c56de5-bb61-40ae-82df-721b20117ab4','Örgryte - stugbebyggelse och camping vid Olbersgatan','Centrum','Granskning','2026-12-17'],
    ['5433796f-a15d-41cc-97e2-8cec91118b5b','Program - Lindholmen','Hisingen','Samråd','2026-12-22'],
    ['9342aaed-2c37-409d-beb0-fbeaab0f872d','Kungsladugård - Idrottshall, bostäder mm vid Gröna Vallen','Centrum','Samråd','2026-12-23'],
    ['0e2ee6c3-0ca2-45af-911f-fcde4eafe969','Torslanda - Bostäder och verksamheter vid Hangarvägen mfl','Hisingen','Samråd','2027-02-09']
  ].map(([uuid,title,area,stage,deadline]) => {
    const sourceUrl = 'https://goteborg.se' + PROJECT_PATH + '?projectId=' + uuid;
    return {id:sourceUrl,kind:'public_consultation',title,area,stage,deadline,sourceId:SOURCE_ID,sourceName:SOURCE_NAME,sourceUrl};
  });
  return {schemaVersion:1,sourceId:SOURCE_ID,sourceName:SOURCE_NAME,sourceUrl:SOURCE_URL,
    fetchedAt,effectiveDate:'2026-12-16',adapterVersion:'goteborg-reviewed-v1',itemCount:items.length,items};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await writeSource(SOURCE_ID);
}
