import {mkdir,copyFile,rm,writeFile,readFile} from 'node:fs/promises';
import {sessionConfig} from './session-config.mjs';
import {releaseVersion} from './release-version.mjs';
import {BUILD_FILES} from './public-assets.mjs';
import {createHash} from 'node:crypto';
// Deploy only allowlisted public application files, never SQL/tests/private archives.
const APP_ROOT='apps/web';
const rootFiles=new Set(['LICENSE','LICENSING.md','THIRD_PARTY_NOTICES.md']);
const source=file=>rootFiles.has(file)?file:`${APP_ROOT}/${file}`;
const files=BUILD_FILES;
const pkg=JSON.parse(await readFile('package.json','utf8'));
const app=releaseVersion(await readFile(source('app.js'),'utf8'),pkg.version);
const shellOnly=process.argv.includes('--shell-only');
if(!shellOnly){const {validateCityData}=await import('./city-data.mjs');await validateCityData('data',{allowOutage:process.argv.includes('--allow-outage')});}
await rm('_site',{recursive:true,force:true});await mkdir('_site',{recursive:true});
for(const file of files)await copyFile(source(file),'_site/'+file);
await writeFile('_site/app.js',app);
await writeFile('_site/network-config.js',sessionConfig(await readFile(source('network-config.js'),'utf8')));
await copyFile(source('folkoop.html'),'_site/index.html');
const city=await readFile(source('city-source.html'),'utf8');
if(!city.includes('</body>'))throw new Error('City source missing closing body');
await writeFile('_site/city.html',city.replace('</body>','<script src="./folkoop-city.js"></script>\n</body>'));
if(!shellOnly){
 const {CITY_FEEDS}=await import('./city-data.mjs');
 await mkdir('_site/data',{recursive:true});
 for(const {file} of CITY_FEEDS)await copyFile('data/'+file,'_site/data/'+file);
}
await writeFile('_site/.nojekyll','');
// Hash the shipped shell, including generated files, not timestamps. An unchanged
// rebuild stays stable; changed JS/CSS gets an isolated offline cache atomically.
// The public shells differ only by Cloudflare's server session opt-in.
// Keep the offline cache host-specific and compare the static variant across hosts.
const fingerprint=createHash('sha256'),common=createHash('sha256');
for(const file of [...new Set([...files,'index.html','city.html'])].sort()){
 if(file==='sw.js')continue;
 const bytes=await readFile('_site/'+file);
 fingerprint.update(file+'\0').update(bytes);
 common.update(file+'\0').update(file==='network-config.js'?await readFile(source(file)):bytes);
}
const worker=await readFile(source('sw.js'),'utf8');
const buildId=fingerprint.update(worker).digest('hex').slice(0,20);
const commonId=common.update(worker).digest('hex').slice(0,20);
await writeFile('_site/sw.js',worker.replace("const BUILD_ID='source';",`const BUILD_ID='${buildId}';`));
if(!shellOnly){
 const revision=process.env.CF_PAGES==='1'?process.env.CF_PAGES_COMMIT_SHA:process.env.GITHUB_SHA;
 if(revision!==undefined&&!/^[a-f0-9]{40}$/.test(revision))throw Error('Invalid release revision');
 await writeFile('_site/release.json',JSON.stringify({revision:revision||null,version:pkg.version,commonId,buildId})+'\n');
}
console.log(shellOnly?'QA shell only: City feeds intentionally omitted; not a production artifact.':'City endpoints packaged. See source status above.');
console.log(`Prepared FOLKOOP v${pkg.version}: preserved City; network activation remains explicit.`);
