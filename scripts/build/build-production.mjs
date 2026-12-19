// The app may ship during a temporary source outage, never with silently stale data.
import {spawnSync} from 'node:child_process';
import {requireDatabaseCheck} from '../ci/require-database-check.mjs';
await requireDatabaseCheck();
for(const script of ['scripts/sources/fetch-riksdagen.mjs','scripts/sources/fetch-goteborg-open-plans.mjs','scripts/build/build-site.mjs','scripts/ci/audit-built-assets.mjs']){
 const result=spawnSync(process.execPath,['--dns-result-order=ipv4first',script,'--allow-outage'],{stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status||1);
}
