import {tick} from '../../../cloudflare/telegram-cron.mjs';
// Verification only. The timer holds no app credentials and cannot pick a user.
const publicKey={kty:'EC',crv:'P-256',x:'jiipVNQzx1n4fU4kHzlWWWcYJ5SMsSeAV7q2-Jj08-M',y:'kqYxFBEerKo6pTTN9JrKXbOHGJiROtxpDnQiZlgTHIk'};
export async function verifyTimer(request,key=publicKey){
 const ts=request.headers.get('X-Timer-Time'),signature=request.headers.get('X-Timer-Signature');
 if(request.method!=='POST'||!/^\d{13}$/.test(ts)||Math.abs(Date.now()-Number(ts))>90000||!/^[-a-zA-Z0-9+/]{86}==$/.test(signature))return false;
 const k=await crypto.subtle.importKey('jwk',key,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 return crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,Uint8Array.from(atob(signature),x=>x.charCodeAt(0)),new TextEncoder().encode('folkoop:alerts:'+ts));
}
async function configure(env){
 async function api(method,body={}){
  const res=await fetch('https://api.telegram.org/bot'+env.TELEGRAM_BOT_TOKEN+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'manual',signal:AbortSignal.timeout(6000)});
  const data=await res.json();
  if(!res.ok||!data.ok)throw Error('BOT_CONFIG');
  return data.result;
 }
 if((await api('getMe')).username!=='folkoopbot'||(await api('getWebhookInfo')).url!=='https://folkoop.pages.dev/api/telegram/webhook')return;
 const commands=await api('getMyCommands');
 if(!commands.some(c=>c.command==='deals'))await api('setMyCommands',{commands:[...commands,{command:'deals',description:'Group deals / Выгодные покупки'}]});
 if((await api('getMyCommands')).some(c=>c.command==='deals'))await env.SESSIONS.prepare('UPDATE telegram_timer SET commands=1 WHERE id=1').run();
}
export async function onRequest({request,env}){
 try{
  if(new URL(request.url).origin!=='https://folkoop.pages.dev'||!await verifyTimer(request))return new Response(null,{status:403});
  const time=Number(request.headers.get('X-Timer-Time'));
  const lock=await env.SESSIONS.prepare('UPDATE telegram_timer SET claimed=? WHERE id=1 AND claimed<? RETURNING commands').bind(time,time).first();
  if(!lock)return new Response(null,{status:409});
  const result=await tick(env);
  if(!lock.commands)await configure(env);
  if(result.includes('failed'))throw Error('ALERT_FAILED');
  await env.SESSIONS.prepare('UPDATE telegram_timer SET completed=? WHERE id=1 AND claimed=?').bind(time,time).run();
  return new Response(null,{status:204});
 }catch{return new Response(null,{status:503});}
}
