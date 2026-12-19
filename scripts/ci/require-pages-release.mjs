// The static site publishes only after its SQL, Chromium and WebKit jobs pass.
// Wait for evidence from the actual public path, not a workflow with a similar name.
// No cross-host credentials and no dependency from GitHub Pages back to this gate.
const origin='https://chup1runov.github.io/Folkoop/';
const validId=value=>typeof value==='string' && /^[a-f0-9]{20}$/.test(value);
export async function requirePagesRelease(local,revision,{
 fetch:send=fetch,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),
 attempts=46,now=Date.now
}={}){
 if(!/^[a-f0-9]{40}$/.test(revision||'')||local.revision!==revision||!validId(local.commonId)||!local.version){
  throw Error('Invalid local release identity');
 }
 const deadline=now()+15*60*1000;
 async function read(file){
  const url=origin+file+'?check='+revision+'-'+now();
  const response=await send(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error('Not available');
  return response.text();
 }
 for(let i=0;i<attempts&&now()<deadline;i++){
  let remote;
  try{remote=JSON.parse(await read('release.json'));}catch{/* 404 on first rollout or transient network error */}
  if(remote?.revision===revision){
   if(remote.version!==local.version||remote.commonId!==local.commonId||remote.buildId!==local.commonId){
    throw Error('Different public shells for the same revision');
   }
   const sw=await read('sw.js').catch(()=>'');
   if(sw.includes("const BUILD_ID='"+remote.buildId+"';")){
    console.log('Verified published GitHub Pages revision and shared shell',revision,local.commonId);
    return;
   }
  }
  if(i+1<attempts){
   if(i%3===0)console.log('Waiting for the tested GitHub Pages release',revision);
   await sleep(20000);
  }
 }
 throw Error('GitHub Pages did not publish the matching release in time. Check CI before retrying Cloudflare.');
}
