(()=>{
'use strict';
const labels={
 ru:'Проект|Закупка|Открыть в FOLKOOP|Отозвать ссылку|Без контактов и адресов. Новая ссылка заменит старую.|Не хватает|Совпадает с твоими навыками|Я организую|Создать черновик по обсуждению|Без переноса переписки',
 en:'Project|Group purchase|Open in FOLKOOP|Revoke link|Omit contacts and addresses. A new link replaces the old one.|Still needed|Matches your skills|I organize|Draft from discussion|Chat stays private',
 sv:'Projekt|Samköp|Öppna i FOLKOOP|Återkalla länk|Utelämna kontaktuppgifter och adresser. Ny länk ersätter gammal.|Saknas|Matchar dina kunskaper|Jag ordnar|Utkast från samtalet|Chatten förblir privat',
 uk:'Проєкт|Закупівля|Відкрити у FOLKOOP|Відкликати посилання|Без контактів і адрес. Нове посилання замінить старе.|Бракує|Збіг навичок|Я організовую|Чернетка з обговорення|Без перенесення чату',
 fi:'Projekti|Yhteisosto|Avaa FOLKOOPissa|Peru linkki|Ei yhteystietoja tai osoitteita. Uusi linkki korvaa vanhan.|Puuttuu|Sopii taitoihisi|Järjestän|Luonnos keskustelusta|Keskustelu pysyy yksityisenä',
 bs:'Projekt|Zajednička kupovina|Otvori u FOLKOOP|Opozovi link|Bez kontakata i adresa. Novi link zamjenjuje stari.|Nedostaje|Odgovara tvojim vještinama|Organizujem|Nacrt iz razgovora|Bez kopiranja razgovora',
 es:'Proyecto|Compra colectiva|Abrir en FOLKOOP|Revocar enlace|Omite contactos y direcciones. El enlace nuevo sustituye al anterior.|Falta|Coincide con tus habilidades|Organizo|Borrador del debate|El chat sigue privado',
 ar:'مشروع|شراء جماعي|افتح في FOLKOOP|إلغاء الرابط|بدون بيانات اتصال أو عناوين. الرابط الجديد يحل محل القديم.|المطلوب|يناسب مهاراتك|أنظّم|مسودة من النقاش|تبقى المحادثة خاصة',
 fa:'پروژه|خرید گروهی|باز کردن در FOLKOOP|لغو پیوند|بدون نشانی یا اطلاعات تماس. پیوند جدید جایگزین قبلی است.|کمبود|مرتبط با مهارت شما|برگزار می‌کنم|پیش‌نویس از گفتگو|گفتگو خصوصی می‌ماند',
 so:'Mashruuc|Iib wadajir ah|Ku fur FOLKOOP|Ka noqo xiriiriyaha|Ha gelin cinwaan ama xiriir. Kan cusub ayaa beddelaya kii hore.|Waxa dhiman|Xirfadahaaga ku habboon|Waxaan abaabulaa|Qabyo ka timid doodda|Wadahadalku waa gaar',
 ku:'Proje|Kirîna hevbeş|Di FOLKOOP de veke|Lînkê betal bike|Bê navnîşan û têkilî. Lînka nû dê ya kevn biguherîne.|Kêm e|Li gorî jêhatîbûna te|Ez organîze dikim|Pêşnivîsa nîqaşê|Axaftin taybet dimîne'
};
const words=()=> (labels[document.documentElement.lang]||labels.en).split('|');
const copy=()=>globalThis.FolkoopPublicProfile.copy[document.documentElement.lang]||globalThis.FolkoopPublicProfile.copy.en;
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const key='folkoop-open-action';
function pending(){
 try{
  const x=JSON.parse(sessionStorage.getItem(key));
  if(x&&uuid.test(x.id)&&['project','purchase'].includes(x.kind)&&Date.now()<x.until)return x;
 }catch{}
}
function card(root,x){
 root.replaceChildren();
 for(const [tag,value] of [['small',words()[Number(x.kind==='purchase')]],['h2',x.headline],['p',x.invitation]]){
  const el=document.createElement(tag);el.textContent=value;el.dir='auto';root.append(el);
 }
}
function liveCard(root,o){
 const lang=document.documentElement.lang,e=globalThis.FolkoopCore.escape;
 const calc=globalThis.FolkoopShareCalc,V=globalThis.FolkoopVolumePrices;
 const v=V.terms(lang),c=globalThis.FolkoopPurchaseComparison.terms(lang),n=new Intl.NumberFormat(lang);
 const panel=document.createElement('section');panel.className='card';root.append(panel);
 const unavailable=()=>{panel.textContent=calc.words(lang)[4];};
 const volume=V.units(o?.volume),confirming=o?.stage==='confirming';
 const until=Math.min(Date.now()+60000,o?.valid_until?Date.parse(o.valid_until+'T00:00:00Z')+86400000:Infinity,
  confirming?Date.parse(o.confirmation_deadline):Infinity);
 if(!o||volume===null||!(until>Date.now())||!V.valid(o)||!['offer_selected','confirming'].includes(o.stage)||
   o.available_quantity!==null&&volume>V.units(o.available_quantity))return unavailable();
 const line=(label,value)=>{const p=document.createElement('p');p.textContent=label+' · '+value;panel.append(p);};
 const qty=q=>n.format(q/1000)+' '+o.unit,money=x=>n.format(x)+' '+o.currency;
 line(c[confirming?2:1],qty(volume));
 line(c[5],money(V.rate(o,Math.max(1,volume))/100)+' / '+o.unit);
 line(c[12],qty(V.units(o.min_quantity)));
 if(o.available_quantity!==null)line(c[13],qty(V.units(o.available_quantity)));
 if(o.delivery_mode!=='delivery')line(c[7],money(0));
 if(o.delivery_mode!=='pickup')line(c[6],money(o.delivery_fee));
 line(c[18],o.valid_until?o.valid_until+' UTC':'—');
 if(confirming)line(c[2]+' · '+c[18],new Date(o.confirmation_deadline).toLocaleString(lang));
 const next=(o.price_tiers||[]).find(x=>V.units(x.min_quantity)>volume);
 if(next)line(v[1],qty(V.units(next.min_quantity)-volume)+' → '+money(next.unit_price)+' / '+o.unit);
 const schedule=V.schedule(o,o.unit,lang,e);
 if(schedule)panel.insertAdjacentHTML('beforeend','<small>'+schedule+'</small>');
 if(!confirming)panel.insertAdjacentHTML('beforeend',calc.render(o,volume,0,o.unit,lang,until));
 setTimeout(()=>{if(panel.isConnected){
  unavailable();
  if(root.id==='publicAction'){
   const retry=document.createElement('button');retry.type='button';retry.className='button secondary';retry.textContent=c[21];retry.onclick=load;panel.append(retry);
  }else{
   const box=root.closest('[data-link-id]');if(box){box.querySelector('[data-link-op="publish"]').hidden=true;delete box.dataset.preview;}
  }
 }},until-Date.now());
}
function bind(host,api){
 host.addEventListener('click',async e=>{
  const button=e.target.closest('[data-link-op]'),box=button?.closest('[data-link-id]');
  if(!box||box.inert)return;
  const op=button.dataset.linkOp,preview=box.querySelector('article'),status=box.querySelector('output');
  const title=box.querySelector('input[required]'),body=box.querySelector('textarea'),url=box.querySelector('input[readonly]');
  const check=box.querySelector('[data-share-live]'),live=check?.checked;
  const args=[box.dataset.linkId,box.dataset.token||null,title.value.trim(),body.value.trim()];
  const publish=box.querySelector('[data-link-op="publish"]');
  const reset=()=>{publish.hidden=true;preview.replaceChildren();};
  box.oninput=ev=>{if(!preview.contains(ev.target)){reset();delete box.dataset.preview;}};
  status.textContent='';
  if(op==='preview'){
   if(!title.reportValidity()||!body.reportValidity()||title.value.trim().length<2||body.value.trim().length<2)return;
   reset();
   let snapshot;
   if(live){
    box.inert=true;status.textContent='…';
    try{
     snapshot=await api.sharePurchase(...args,null);
     if(!snapshot)throw Error();
     box.dataset.preview=JSON.stringify(snapshot);status.textContent='';
    }catch{status.textContent=globalThis.FolkoopShareCalc.words(document.documentElement.lang)[4];return;}
    finally{box.inert=false;}
   }
   card(preview,{headline:title.value.trim(),invitation:body.value.trim(),kind:box.dataset.kind});
   if(live)liveCard(preview,snapshot);
   publish.hidden=false;return;
  }
  if(op==='publish'&&(publish.hidden||live&&!box.dataset.preview))return;
  box.inert=true;status.textContent='…';
  try{
   const row=op==='publish'&&live?await api.sharePurchase(...args,JSON.parse(box.dataset.preview)):await api.manageAction(box.dataset.linkId,op,box.dataset.token||null,title.value.trim(),body.value.trim());
   reset();delete box.dataset.preview;
   if(check){
    check.checked=op==='publish'&&live;
    if(op==='read'&&row?.token){
     const visible=await api.readAction(row.token).catch(()=>null);
     check.checked=!!visible&&Object.hasOwn(visible,'live');
    }
   }
   box.dataset.token=row?.token||'';
   title.value=row?.headline||'';body.value=row?.invitation||'';
   url.hidden=box.querySelector('[data-link-op="revoke"]').hidden=!row?.token;
   url.value=row?.token?new URL('./action.html?lang='+document.documentElement.lang+'#'+row.token,location.href).href:'';
   box.querySelector('fieldset').hidden=false;button.hidden=op!=='revoke';
   status.textContent=op==='revoke'?'✓':'';
   if(url.value){box.inert=false;url.focus();url.select();}
  }catch{reset();status.textContent=live&&op==='publish'?globalThis.FolkoopShareCalc.words(document.documentElement.lang)[4]:copy()[6];box.querySelector('[data-link-op="read"]').hidden=false;}
  finally{box.inert=false;}
 });
}
function editor(c,ct){
 const p=copy(),w=words();
 const btn=(op,label,hidden=false)=>'<button class="button secondary" type="button" data-link-op="'+op+'" '+(hidden?'hidden':'')+'>'+label+'</button>';
 if(!uuid.test(c.id))return '';
 return '<details class="card" data-link-id="'+c.id+'" data-kind="'+c.kind+'"><summary>'+p[0]+'</summary>'+btn('read',p[0])+
 '<fieldset hidden class="editor"><p>'+w[4]+'</p><label>'+ct('title')+'<input required minlength="2" maxlength="100"></label><label>'+ct('description')+'<textarea required minlength="2" maxlength="400"></textarea></label>'+
 (c.kind==='purchase'?'<label><input type="checkbox" data-share-live> '+globalThis.FolkoopShareCalc.words(document.documentElement.lang)[3]+'</label>':'')+
 btn('preview',p[3])+'<article></article>'+btn('publish',p[1],true)+'<input readonly hidden aria-label="URL">'+btn('revoke',w[3],true)+'</fieldset><output role="status"></output></details>';
}
function match(skills,title){
 const tokens=s=>String(s||'').normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
 const set=new Set(tokens(skills).filter(x=>x.length>=3&&!/^\d+$/.test(x)));
 return tokens(title).find(x=>set.has(x))||'';
}
function nextTask(tasks,user,skills){
 const free=tasks.filter(x=>!x.assignee_id);
 return tasks.find(x=>x.assignee_id===user)||free.find(x=>match(skills,x.title))||free[0];
}
function gap(target,total){
 const n=Math.round(Number(target)*1000),m=Math.round(Number(total)*1000);
 return Number.isSafeInteger(n)&&Number.isSafeInteger(m)&&n>0&&m>=0?Math.max(0,n-m)/1000:null;
}
function focus({coop,data,owner,user,sum,openTasks,frozen,esc,ct,ht,ot}){
 const w=words(),budget=globalThis.FolkoopBudget;
 const go=(step,label)=>'<button type="button" class="text-button" data-shared-step="'+step+'">'+esc(label)+' →</button>';
 const badge=title=>{
  const skill=match(data.profile?.skills,title);
  return skill?' <small class="badge">'+w[6]+' · '+esc(skill)+'</small>':'';
 };
 if(navigator.onLine===false||data.partialLoad?.length||!(Date.now()-data.loadedAt>=0&&Date.now()-data.loadedAt<60000))return '';
 let body='';
 if(coop.kind==='purchase'){
  if(frozen||!globalThis.FolkoopPurchaseJourney.fresh(data))return '';
  const left=gap(coop.target_quantity,sum);
  if(left===null)return '';
  if(left)body='<p>'+w[5]+' · '+esc(left.toLocaleString(document.documentElement.lang))+' '+esc(coop.unit)+'</p>';
  const pledged=data.commitments.some(c=>c.user_id===user);
  body+=owner&&(left===0||pledged)?go('offers',ot('offers')):go('purchase-progress',ct('progress'));
 }else{
  const needs=budget.overviewModel(data.projectBudget);
  const missing=needs?.filter(x=>x.uncovered>0)||[];
  for(const x of missing)body+='<p>'+w[5]+' · '+esc(x.need.title)+' · '+esc(budget.fmt(x.uncovered,x.need.kind))+badge(x.need.title)+'</p>';
  if(missing.length)body+=go('budget',budget.text(5));
  if(owner&&!openTasks.length)body+=go('tasks',ct('newTask'));
 }
 return body?'<aside class="coop-next-step"><strong>'+esc(ht('nextStep'))+'</strong>'+body+'</aside>':'';
}
function organizer(data,user,esc,ct){
 const mine=data.cooperations.filter(x=>x.owner_id===user&&['project','purchase'].includes(x.kind)&&['open','active'].includes(x.status));
 if(!mine.length)return '';
 const counts=new Map(data.activityInbox.map(x=>[x.cooperation_id,Number(x.unread_count)||0]));
 const count=x=>counts.get(x.id)||0;
 return '<details class="card"><summary>'+words()[7]+' · '+mine.length+'</summary>'+mine.sort((a,b)=>count(b)-count(a)).map(x=>
  '<button class="button secondary" type="button" data-home="openCoop" data-id="'+esc(x.id)+'">'+esc(ct(x.kind))+' · '+esc(x.title)+(count(x)?' · '+esc(ct('updates'))+' '+count(x):'')+'</button>').join('')+'</details>';
}
function discussion(ct,esc){
 const w=words();
 return '<details class="card" data-discussion><summary>'+w[8]+'</summary><p>'+w[9]+'</p><label>'+esc(ct('title'))+'<input maxlength="120" required minlength="2"></label><div class="actions">'+['project','purchase','need'].map(k=>'<button type="button" class="button secondary" data-home="createCoop" data-kind="'+k+'">'+esc(ct(k))+' →</button>').join('')+'</div></details>';
}
globalThis.FolkoopLinks={nextTask,match,gap,focus,organizer,discussion,words,bind,editor,pending,consume(){try{sessionStorage.removeItem(key);}catch{}}};
const root=globalThis.document?.getElementById?.('publicAction');
if(!root)return;
const lang=new URLSearchParams(location.search).get('lang');
if(Object.hasOwn(labels,lang))document.documentElement.lang=lang;
document.documentElement.dir=['ar','fa'].includes(lang)?'rtl':'ltr';
let epoch=0;
async function load(){
 const n=++epoch,token=location.hash.slice(1);root.textContent='…';
 try{
  if(!uuid.test(token))throw Error();
  const x=await globalThis.FolkoopNetwork.client(globalThis.FolkoopNetworkConfig).readAction(token);
  if(n!==epoch)return;
  if(!x||!uuid.test(x.id))throw Error();
  card(root,x);
  if(Object.hasOwn(x,'live'))liveCard(root,x.live);
  const a=document.createElement('a');a.className='button';a.textContent=words()[2];
  a.href='./?intro=0#/together';
  a.onclick=()=>{try{sessionStorage.setItem('folkoop-entry-mode-v1','account');sessionStorage.setItem(key,JSON.stringify({id:x.id,kind:x.kind,until:Date.now()+1800000}));}catch{}};
  root.append(a);
 }catch{if(n===epoch)root.textContent=copy()[5];}
}
addEventListener('offline',()=>{epoch++;root.textContent=copy()[5];});
for(const event of ['online','pageshow','hashchange','focus'])addEventListener(event,load);
})();
