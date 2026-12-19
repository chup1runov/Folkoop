// The app may ship during a temporary source outage, never with silently stale data.
import {spawnSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {requirePagesRelease} from '../ci/require-pages-release.mjs';
import {requireDatabaseCheck} from '../ci/require-database-check.mjs';
await requireDatabaseCheck();
for(const script of ['scripts/sources/fetch-riksdagen.mjs','scripts/sources/fetch-goteborg-open-plans.mjs','scripts/build/build-site.mjs','scripts/ci/audit-built-assets.mjs']){
 const result=spawnSync(process.execPath,['--dns-result-order=ipv4first',script,'--allow-outage'],{stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status||1);
}
if(process.env.CF_PAGES==='1'){
 const release=JSON.parse(await readFile('_site/release.json','utf8'));
 await requirePagesRelease(release,process.env.CF_PAGES_COMMIT_SHA);
}
