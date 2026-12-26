import {alertSettings} from './alerts.mjs';
// Signed Telegram launch plus an explicit private challenge. No raw initData persisted.
const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const reject=(status=403)=>{throw Object.assign(new Error('TELEGRAM_DENIED'),{status});};
async function key(raw){
 return crypto.subtle.importKey('raw',raw,{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
const mac=async(k,s)=>crypto.subtle.sign('HMAC',k,enc.encode(s));
async function identity(data,token,now){
 if(typeof token!=='string'||!/^\d{5,20}:[A-Za-z0-9_-]{30,100}$/.test(token))reject(503);
 if(typeof data!=='string'||data.length>8192)reject();
 const p=new URLSearchParams(data),hash=p.get('hash');
 if(!/^[a-f0-9]{64}$/.test(hash||'')||new Set(p.keys()).size!==p.size)reject();
 p.delete('hash');p.sort();
 const pairs=[];
 for(const [k,v] of p){
  if(!/^[a-z_]+$/.test(k)||/[\r\n]/.test(v))reject();
  pairs.push(k+'='+v);
 }
 const secret=await key(await mac(await key(enc.encode('WebAppData')),token));
 if(!await crypto.subtle.verify('HMAC',secret,Uint8Array.from(hash.match(/../g),x=>parseInt(x,16)),enc.encode(pairs.join('\n'))))reject();
 const date=Number(p.get('auth_date'));
 if(!Number.isSafeInteger(date)||now-date>300||date>now+10)reject();
 let user;
 try{user=JSON.parse(p.get('user'));}catch{reject();}
 if(!Number.isSafeInteger(user?.id)||user.id<=0||user.is_bot)reject();
 return {id:user.id,hash,ru:user.language_code?.startsWith('ru'),sv:user.language_code?.startsWith('sv')};
}
export async function telegram({db,env,send,body,now,row,sid,alias,digest,open,seal,read,oidcMatches}){
 const query=(sql,...args)=>db.prepare(sql).bind(...args);
 const op=body?.op;
 if(op==='unlink'&&row){
  await query('DELETE FROM telegram_links WHERE user_id=?',row.user_id).run();
  return {linked:false};
 }
 if(op==='status'||op==='link'){
  await query('DELETE FROM telegram_links WHERE sid IN (SELECT id FROM sessions WHERE expires<=?)',now).run();
 }
 if(row&&(op==='status'||op==='alertsOff'))return alertSettings({db,body,row,open});
 if(!['link','login','alerts','resume'].includes(op)||(op==='link'?(!row||alias):op==='login'?!!row:!row))reject();
 const {id,hash,ru,sv}=await identity(body.initData,env.TELEGRAM_BOT_TOKEN,now);
 const signing=await key(enc.encode(env.SESSION_KEY));
 const sign=async s=>hex(await mac(signing,'folkoop:tg:v1:'+s));
 const subject=await sign(String(id));
 if(op==='resume'){
  const link=await query('SELECT l.user_id FROM telegram_links l JOIN sessions s ON l.sid=s.id WHERE l.subject=? AND s.expires>?',subject,now).first();
  return {matched:link?link.user_id===row.user_id:!!(await oidcMatches?.(id))};
 }
 if(op==='alerts')return alertSettings({db,body,row,open,seal,now,read,recipient:{subject,id}});
 const link=await query('SELECT t.sid FROM telegram_links t JOIN sessions s ON t.sid=s.id WHERE t.subject=? AND s.expires>?',subject,now).first();
 if(op==='login'?!link:link)reject();
 const purpose=op+':'+(op==='link'?sid:link.sid);
 if(body.challenge===undefined){
  await query('DELETE FROM telegram_proofs WHERE created<?',now-360).run();
  const challenge=random();
  const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%100000000).padStart(8,'0');
  const result=await query('INSERT OR IGNORE INTO telegram_proofs(proof,subject,purpose,challenge,answer,created) SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM telegram_proofs WHERE subject=? AND created>?)',hash,subject,purpose,challenge,await sign(challenge+code),now,subject,now-30).run();
  if(!result.meta.changes)reject(429);
  const title=ru?(op==='link'?'Привязка Telegram':'Вход в FOLKOOP'):sv?(op==='link'?'Koppla Telegram':'Logga in i FOLKOOP'):(op==='link'?'Link Telegram':'Sign in to FOLKOOP');
  const note=ru?'Никому не сообщайте код. Введите его только в FOLKOOP.':sv?'Dela aldrig koden. Ange den bara i FOLKOOP.':'Never share this code. Enter it only in FOLKOOP.';
  const res=await send('https://api.telegram.org/bot'+env.TELEGRAM_BOT_TOKEN+'/sendMessage',{method:'POST',redirect:'manual',signal:AbortSignal.timeout(8000),headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:id,text:title+' · '+code+'\n'+note,protect_content:true})});
  if(!res.ok||!(await res.json()).ok)reject(502);
  return {challenge};
 }
 if(typeof body.challenge!=='string'||!/^[a-f0-9]{64}$/.test(body.challenge)||typeof body.code!=='string'||!/^\d{8}$/.test(body.code))reject();
 const used=await query('UPDATE telegram_proofs SET used=1 WHERE challenge=? AND proof=? AND subject=? AND purpose=? AND created>=? AND used=0 RETURNING answer',body.challenge,hash,subject,purpose,now-120).first();
 if(!used||used.answer!==await sign(body.challenge+body.code))reject();
 if(op==='link'){
  const result=await query('INSERT OR IGNORE INTO telegram_links(subject,user_id,sid) SELECT ?,user_id,id FROM sessions WHERE id=? AND expires>?',subject,sid,now).run();
  if(!result.meta.changes)reject(409);
  return {linked:true,expiresAt:row.expires};
 }
 const grant=random();
 const result=await query('UPDATE telegram_links SET grant_id=? WHERE subject=? AND sid=? AND EXISTS(SELECT 1 FROM sessions WHERE id=? AND expires>?)',await digest(grant),subject,link.sid,link.sid,now).run();
 if(!result.meta.changes)reject();
 return {grant};
}
