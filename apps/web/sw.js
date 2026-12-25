/* Public shell/feeds only. Never cache Auth, network profiles/posts or coordinates. */
const VERSION='0.41.0';
// Replaced with a content fingerprint by build-site, even for same-version builds.
const BUILD_ID='source';
const BASE=new URL(self.registration.scope);
const PREFIX='folkoop:'+BASE.pathname+':';
// One release-cycle compatibility cleanup for caches created before FOLKOOP became the single identity.
const RETIRED_CACHE_PREFIX='sveri'+'nav';
const CACHE=PREFIX+VERSION+':'+BUILD_ID;
const SHELL=new URL('index.html',BASE).href;
const CORE_PATHS=['folkoop-preferences.js','location-regions.json','LOCATION_DATA_LICENSE.md','network-feature-copy.js','network-budget.js','network-workshop.js','network-feedback.js','network-welcome.js','network-stories.js','network-shared-progress.js','network-contribution-log.js','network-discovery.js','network-for-you.js','network-task-basis-notices.js','email-link.js','','index.html','styles.css','compact.css','about-project.css','civic-core.js','daily-data.js','today.js','riksdagen.js','nvdb.js','goteborg-plans.js','app.js','about-copy.js','about-project.js','manifest.webmanifest','sw-register.js','icon.svg','icon-180.png','icon-192.png','icon-512.png','city.html','folkoop-core.js','folkoop-i18n-extra.js','folkoop-copy.js','first-contact-preview.js','folkoop-guide.js','folkoop-guide.css','folkoop.js','folkoop.css','folkoop-guide-please.webp','folkoop-guide-confident.webp','folkoop-guide-inspect.webp','folkoop-guide-idea.webp','folkoop-guide-searching.webp','folkoop-guide-lean-in.webp','folkoop-guide-wink.webp','folkoop-city.js','folkoop-mark.png','folkoop-icon-512.png','network-config.js','analytics.js','network-client.js','network-form-focus.js','network-activity.js','network-messaging.js','public-profile.js','person.html','action.html','action-links.js','network-profile.js','network-communities.js','network-mura-home.js','network-volume-prices.js','network-purchase-actions.js','network-savings.js','neighborhood.css','neighborhood.js','network-deals.js','network-tier-editor.js','network-purchase-lifecycle.js','network-purchase-comparison.js','network-purchase-rounds.js','network-meetings.js','network-decisions.js','network-exchange.js','network-task-work.js','network-needs.js','network-room-requests.js','network-photos.js','network-ui.js','home-welcome.js'];
const CORE=new Set(CORE_PATHS.map(p=>new URL(p,BASE).href));
const FEEDS=new Set(['data/riksdagen-decisions.json','data/goteborg-open-plans.json'].map(p=>new URL(p,BASE).href));
async function remember(request,response){try{await (await caches.open(CACHE)).put(request,response.clone());}catch{}return response;}
async function saved(request){return (await caches.open(CACHE)).match(request);}
async function dataResponse(request){
 try{const r=await fetch(request,{cache:'no-store'});if(!r.ok||! /\bjson\b/i.test(r.headers.get('content-type')||''))throw new Error('INVALID_SOURCE_RESPONSE');const body=await r.clone().json();if(body?.error)throw new Error('SOURCE_UNAVAILABLE');return await remember(request,r);}
 catch{const cached=await saved(request);if(cached){const headers=new Headers(cached.headers);headers.set('x-folkoop-cache','fallback');return new Response(await cached.arrayBuffer(),{status:200,headers});}return new Response(JSON.stringify({error:'offline',items:[]}),{status:503,headers:{'content-type':'application/json; charset=utf-8'}});}
}
// Pages follows index.html/city.html redirects during precaching. Browsers reject
// replaying that redirect metadata for a navigation whose redirect mode is manual.
// Rebuild only successful followed responses; keep actual redirects/errors intact.
function navigationSafe(response){return response.ok&&response.redirected?new Response(response.body,{status:response.status,statusText:response.statusText,headers:response.headers}):response;}
async function navigationResponse(request){const cached=await saved(SHELL);if(cached)return navigationSafe(cached);try{const r=await fetch(request);if(!r.ok)throw new Error('HTTP');return r;}catch{return new Response('Offline',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}});}}
async function coreResponse(request){return (await saved(request))||fetch(request);}
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll([...CORE])));});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();const owned=k=>k.startsWith(PREFIX)||k.startsWith(RETIRED_CACHE_PREFIX+':')||k.startsWith(RETIRED_CACHE_PREFIX+'-v');await Promise.all(keys.filter(k=>owned(k)&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})());});
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
 if(FEEDS.has(url.href)){event.respondWith(dataResponse(request));return;}
 if(request.mode==='navigate'&&(url.pathname===BASE.pathname||url.pathname===new URL('index.html',BASE).pathname)){event.respondWith(navigationResponse(request));return;}
 if(request.mode==='navigate'&&url.pathname===new URL('city.html',BASE).pathname){event.respondWith(coreResponse(new Request(new URL('city.html',BASE).href)).then(navigationSafe));return;}
 if(CORE.has(url.href))event.respondWith(coreResponse(request));
});
