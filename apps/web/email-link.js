/* Runs before analytics and routing. Credentials stay in this page's memory. */
(() => {
 'use strict';
 const p=new URLSearchParams(location.hash.slice(1));
 // Telegram may append its own fragment. Only a public navigation hint is accepted.
 // No identity, authentication or permission is inferred from launch parameters.
 if(!p.has('access_token')&&!p.has('refresh_token')&&!p.has('error')&&!p.has('error_code')){
  const entries=new URLSearchParams(location.search||'').getAll('fk_tg');
  const target=entries.length===1?entries[0]:'';
  const lot=/^buy_([a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i.exec(target);
  if(entries.length||p.has('tgWebAppData')||p.has('tgWebAppVersion')){
   const proof=p.getAll('tgWebAppData');
   const launch=proof.length===1&&proof[0].length<=8192&&proof[0].includes('hash=')?proof[0]:null;
   if(launch)globalThis.FolkoopTelegramLaunch=()=>{delete globalThis.FolkoopTelegramLaunch;return launch;};
   const route=lot?'#/together/purchase/'+lot[1].toLowerCase():target==='deals'?'#/together/deals':launch?'#/together':'';
   if(lot||target==='deals')globalThis.FolkoopLaunchView=lot?'purchase':'deals';
   const clean=location.pathname+(route?'?intro=0'+route:'');
   try{history.replaceState(null,'',clean);}catch{location.replace(clean);return;}
  }
  return;
 }
 const now=Date.now(),seconds=Number(p.get('expires_in')),absolute=Number(p.get('expires_at'))*1000;
 const token=p.get('access_token')||'';
 const valid=!p.has('error')&&['magiclink','signup'].includes(p.get('type'))&&p.get('token_type')==='bearer'
  &&p.getAll('access_token').length===1&&token.length>=20&&token.length<=12000
  &&Number.isFinite(seconds)&&seconds>0&&seconds<=86400;
 let refresh=valid?p.get('refresh_token'):null;
 let pending=valid?{token,takeRefresh(){return refresh;},clear(){refresh=null;this.token=null;},expiresAt:Math.min(now+seconds*1000,absolute>0?absolute:Infinity)}:{error:true};
 if(pending.expiresAt<=now)pending={error:true};
 // Remove the complete callback, including refresh tokens and error descriptions.
 try{history.replaceState(null,'',location.pathname+'?intro=0#/me');}
 catch{pending={error:true};location.replace(location.pathname+'?intro=0#/me');return;}
 try{sessionStorage.setItem('folkoop-entry-mode-v1','account');}catch{}
 globalThis.FolkoopEmailLink=Object.freeze({take(){const result=pending;pending=null;return result;}});
})();
