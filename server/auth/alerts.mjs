// No service-role key. Every feed request runs under the linked member's JWT.
const types=['pickup','terms','price','volume','near'];
const validId=s=>typeof s==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(s);
const norm=s=>typeof s==='string'?s.normalize('NFKC').toLowerCase().trim():'';
function invalid(){throw Object.assign(Error('INVALID_ALERT_SETTINGS'),{status:400});}
export function settings(input){
 if(!Array.isArray(input?.types)||!input.types.length||input.types.some(t=>!types.includes(t))||![6,24].includes(input.hours))invalid();
 const near=input.types.includes('near');
 const place=near?norm(input.place):'',word=near?norm(input.word):'';
 if(near&&(place.length<2||place.length>80||word.length>60))invalid();
 return {types:types.filter(t=>input.types.includes(t)),place,word,hours:input.hours,lang:['sv','ru'].includes(input.lang)?input.lang:'en'};
}
export async function events(pref,uid,read){
 const out=[];
 const add=(kind,id,stamp='')=>{
  if(pref.types.includes(kind)&&validId(id))out.push({kind,id,key:[kind,id,stamp].join(':')});
 };
 if(pref.types.some(t=>['pickup','terms','volume'].includes(t))){
  const process=await read('fk_purchase_process?select=cooperation_id,stage,round_number,round_token,confirmation_deadline,pickup_end&stage=in.(confirming,distributing)');
  const replies=await read('fk_purchase_confirmations?select=cooperation_id,user_id,round_token,decision,quantity,collected_at');
  const lots=pref.types.includes('volume')?await read('fk_cooperations?select=id,target_quantity&kind=eq.purchase&status=in.(active,open)'):[];
  for(const p of process){
   const id=p.cooperation_id,stamp=p.round_token;
   if(!stamp)continue;
   const round=replies.filter(x=>x.cooperation_id===id&&x.round_token===stamp);
   const mine=round.find(x=>x.user_id===uid);
   if(!mine||mine.decision==='declined')continue;
   if(p.stage==='distributing'){
    if(mine.decision==='confirmed'&&!mine.collected_at&&(!p.pickup_end||Date.parse(p.pickup_end)>Date.now()))add('pickup',id,p.round_number);
   }else if(p.stage==='confirming'){
    if(p.round_number>1&&mine.decision==='pending'&&(!p.confirmation_deadline||Date.parse(p.confirmation_deadline)>Date.now()))add('terms',id,stamp);
    const target=lots.find(x=>x.id===id)?.target_quantity;
    const total=round.filter(x=>x.decision==='confirmed').reduce((n,x)=>n+Math.round(x.quantity*1000),0);
    if(target>0&&Number.isSafeInteger(total)&&total>=Math.round(target*1000))add('volume',id,p.round_number);
   }
  }
 }
 if(pref.types.includes('price')){
  const hits=await read('fk_purchase_price_watches?select=cooperation_id,watch_id,hit_at&hit_at=not.is.null&user_id=eq.'+uid);
  for(const x of hits)if(x.hit_at&&x.watch_id)add('price',x.cooperation_id,x.watch_id);
 }
 if(pref.types.includes('near')){
  const offers=await read('rpc/fk_purchase_opportunities',true);
  for(const o of offers)if(o.basis==='listing'&&norm(o.place).includes(pref.place)&&norm(o.title).includes(pref.word))add('near',o.id);
 }
 if(out.length>500)throw Error('ALERT_LIMIT');
 return out.sort((a,b)=>types.indexOf(a.kind)-types.indexOf(b.kind));
}
const messages={
 ru:['Началась выдача заказа','Новый раунд. Проверь условия и ответь снова','Цена достигла твоего порога','Подтверждён нужный объём','Появилась закупка по твоему фильтру','Открыть закупку','Все закупки'],
 sv:['Dags att hämta din beställning','Ny omgång. Läs villkoren och svara igen','Ditt prismål har nåtts','Målvolymen har bekräftats','Ett inköp matchar ditt filter','Visa inköpet','Alla inköp'],
 en:['Pickup has started','New round. Review the terms and respond again','Your target price was reached','The target volume was confirmed','A purchase matches your filter','Open purchase','All purchases']
};
export function message(items,lang){
 const t=messages[lang]||messages.en;
 const buttons=items.slice(0,3).map((x,i)=>[{text:(items.length>1?(i+1)+'. ':'')+t[5],web_app:{url:'https://folkoop.pages.dev/?fk_tg=buy_'+x.id}}]);
 return {text:'FOLKOOP\n'+items.slice(0,3).map((x,i)=>(items.length>1?(i+1)+'. ':'')+t[types.indexOf(x.kind)]).join('\n'),protect_content:true,reply_markup:{inline_keyboard:buttons}};
}
const rev=()=>crypto.randomUUID();
const aad=subject=>'alerts:v1:'+subject;
async function decode(open,item){return open({id:aad(item.subject),sealed:item.sealed});}
export async function alertSettings({db,body,row,open,seal,now,read,recipient}){
 const link=await db.prepare('SELECT l.subject,s.expires FROM telegram_links l JOIN sessions s ON s.id=l.sid WHERE l.user_id=?').bind(row.user_id).first();
 if(!link)return {linked:false};
 const {subject,expires:expiresAt}=link;
 if(body.op==='alertsOff'){
  await db.prepare('DELETE FROM telegram_alerts WHERE subject=?').bind(subject).run();
  return {linked:true,expiresAt,alerts:null};
 }
 const previous=await db.prepare('SELECT * FROM telegram_alerts WHERE subject=?').bind(subject).first();
 if(body.op==='status')return {linked:true,expiresAt,alerts:previous?(await decode(open,previous)).pref:null};
 if(!recipient||recipient.subject!==subject)invalid();
 const pref=settings(body.alerts);
 const seen=(await events(pref,row.user_id,read)).map(x=>x.key);
 const sealed=await seal({id:recipient.id,pref,seen},aad(subject));
 const op=previous?
  db.prepare('UPDATE telegram_alerts SET sealed=?,revision=?,due=? WHERE subject=? AND revision=?').bind(sealed,rev(),now+300,subject,previous.revision):
  db.prepare('INSERT OR IGNORE INTO telegram_alerts(subject,revision,sealed,due) VALUES(?,?,?,?)').bind(subject,rev(),sealed,now+300);
 if(!(await op.run()).meta.changes)invalid();
 return {linked:true,expiresAt,alerts:pref};
}
export function reader(upstream,access){
 return async(path,rpc=false)=>{
  const res=await upstream('/rest/v1/'+path,rpc?'POST':'GET',rpc?{}:undefined,access,rpc?undefined:'count=exact');
  if(!res.ok)throw Error('ALERT_READ');
  const data=await res.json();
  if(!Array.isArray(data)||data.length>1000)throw Error('ALERT_LIMIT');
  const count=res.headers.get('content-range')?.split('/')[1];
  if(!rpc&&(!/^\d+$/.test(count||'')||Number(count)!==data.length))throw Error('ALERT_PARTIAL');
  return data;
 };
}
export async function deliver({job,db,row,open,seal,now,read,send,env}){
 const {subject,revision}=job;
 const value=await decode(open,job);
 if(job.last_sent&&now-job.last_sent<value.pref.hours*3600)return 'quiet';
 const items=await events(value.pref,row.user_id,read);
 const newItems=items.filter(x=>!value.seen.includes(x.key)).slice(0,3);
 if(!newItems.length)return 'quiet';
 // Claim before sending. Ambiguous network failures must not produce duplicate messages.
 value.seen=[...new Set([...value.seen,...newItems.map(x=>x.key)])];
 if(value.seen.length>1500)throw Error('ALERT_HISTORY_LIMIT');
 const sealed=await seal(value,aad(subject)),next=rev();
 const claim=await db.prepare('UPDATE telegram_alerts SET revision=?,sealed=?,last_sent=?,due=? WHERE subject=? AND revision=? AND EXISTS (SELECT 1 FROM telegram_links l JOIN sessions s ON l.sid=s.id WHERE l.subject=? AND l.sid=? AND s.expires>?)')
  .bind(next,sealed,now,now+value.pref.hours*3600,subject,revision,subject,row.id,now).run();
 if(!claim.meta.changes)return 'revoked';
 const res=await send('https://api.telegram.org/bot'+env.TELEGRAM_BOT_TOKEN+'/sendMessage',{method:'POST',redirect:'manual',signal:AbortSignal.timeout(8000),headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:value.id,...message(newItems,value.pref.lang)})});
 if(res.status===403)await db.prepare('DELETE FROM telegram_alerts WHERE revision=?').bind(next).run();
 if(res.status===429){
  const wait=Number((await res.json()).parameters?.retry_after);
  await db.prepare('UPDATE telegram_alerts SET revision=?,sealed=?,last_sent=?,due=? WHERE revision=?').bind(rev(),job.sealed,job.last_sent,now+Math.max(300,Number.isSafeInteger(wait)?wait:300),next).run();
  return 'limited';
 }
 if(!res.ok||!(await res.json()).ok)throw Error('ALERT_SEND');
 return 'sent';
}
