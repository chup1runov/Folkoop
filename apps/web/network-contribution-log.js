/* Member-only overview. No additional queries, local storage or writes. */
(()=>{
'use strict';
const labels={
 ru:'Вниманию организатора|История вкладов|Все записи|Проверить вклад|Проверить работу|Ждём получения|Условия изменились|По текущим данным действий нет|Заявка|Участие подтверждено|Отметка о передаче|Раунд|Пока нет записей',
 en:'Organizer attention|Contribution history|All entries|Review contribution|Review work|Awaiting collection|Terms changed|No actions in the current data|Pledge|Participation confirmed|Handover reported|Round|No entries yet',
 sv:'För organisatören|Bidragshistorik|Alla poster|Granska bidrag|Granska arbete|Väntar på hämtning|Villkor ändrade|Inga åtgärder enligt aktuella uppgifter|Intresseanmälan|Deltagande bekräftat|Överlämning anmäld|Omgång|Inga poster ännu',
 uk:'Увага організатора|Історія внесків|Усі записи|Перевірити внесок|Перевірити роботу|Очікуємо отримання|Умови змінилися|За поточними даними дій немає|Заявка|Участь підтверджено|Передачу заявлено|Раунд|Записів поки немає',
 fi:'Järjestäjän huomio|Panoshistoria|Kaikki merkinnät|Tarkista panos|Tarkista työ|Odotetaan noutoa|Ehdot muuttuivat|Ei toimia nykyisten tietojen perusteella|Varaus|Osallistuminen vahvistettu|Luovutus ilmoitettu|Kierros|Ei merkintöjä',
 bs:'Za organizatora|Historija doprinosa|Svi zapisi|Provjeri doprinos|Provjeri rad|Čeka se preuzimanje|Uslovi promijenjeni|Trenutno nema radnji|Prijava|Učešće potvrđeno|Predaja prijavljena|Krug|Još nema zapisa',
 es:'Para el organizador|Historial de aportaciones|Todos los registros|Revisar aporte|Revisar trabajo|Pendiente de recogida|Condiciones modificadas|Sin acciones según los datos actuales|Solicitud|Participación confirmada|Entrega declarada|Ronda|Sin registros',
 ar:'للمنظم|سجل المساهمات|كل السجلات|مراجعة المساهمة|مراجعة العمل|بانتظار الاستلام|تغيرت الشروط|لا إجراءات حسب البيانات الحالية|طلب|مشاركة مؤكدة|تم الإبلاغ عن التسليم|جولة|لا سجلات بعد',
 fa:'برای برگزارکننده|تاریخچه مشارکت|همه موارد|بررسی مشارکت|بررسی کار|در انتظار دریافت|شرایط تغییر کرد|طبق اطلاعات فعلی اقدامی لازم نیست|درخواست|مشارکت تأیید شد|تحویل گزارش شد|دور|هنوز موردی نیست',
 so:'Qabanqaabiyaha|Taariikhda tabarucaadka|Dhammaan|Hubi tabaruca|Hubi shaqada|Sugaya qaadashada|Shuruuduhu way is beddeleen|Wax hawl ah hadda ma jirto|Codsi|Ka qaybgal la xaqiijiyey|Wareejin la sheegay|Wareeg|Weli waxba ma jiraan',
 ku:'Ji bo organîzator|Dîroka beşdariyê|Hemû tomar|Beşdariyê kontrol bike|Kar kontrol bike|Li benda wergirtinê|Şert guherîn|Li gorî daneyan kar tune|Daxwaz|Beşdarî hat piştrastkirin|Radestkirin hat ragihandin|Dor|Hîn tomar tune'
};
const scope=(rows,id)=>rows.filter(r=>r?.cooperation_id===id);
const validTime=(time,now)=>Number.isFinite(Date.parse(time))&&Date.parse(time)<=now;
function model({coop,data,user,now=Date.now(),online=true,demo=false}){
 if(demo||!user?.id||!coop?.id||!['purchase','project'].includes(coop.kind))return;
 const members=scope(data.coopMembers||[],coop.id);
 if(!members.some(m=>m.user_id===user.id))return;
 const owner=coop.owner_id===user.id,active=['open','active'].includes(coop.status);
 const events=[],issues=[],seen=new Set();
 const issue=(type,target,actor,title,id)=>{
  if(owner&&active)issues.push({type,target,actor,title,id});
 };
 function add(key,time,type,actor,title,reviewer){
  if(seen.has(key)||!validTime(time,now))return;
  seen.add(key);events.push({time,type,actor,title,reviewer});
 }
 const stale={stale:true};
 const partial=data.partialLoad??[];
 if(!online||!Array.isArray(partial)||!Number.isFinite(data.loadedAt)||now<data.loadedAt||now-data.loadedAt>=60000)return stale;
 if(partial.some(k=>['cooperations','cooperationMembers','coopMembers','fk_cooperations','fk_cooperation_members'].includes(k)))return stale;
 if(coop.kind==='purchase'&&!globalThis.FolkoopPurchaseJourney.fresh(data,now,online))return stale;
 if(coop.kind==='project'&&partial.some(k=>/^(fk_project_(tasks|budget)|projectTasks|projectBudget)/.test(k)))return stale;
 let until=data.loadedAt+60000;
 if(coop.kind==='project'){
  const b=data.projectBudget,B=globalThis.FolkoopBudget;
  if(!B.overviewModel(b,now,online)||!Array.isArray(b.events)||!Array.isArray(data.projectTasks))return stale;
  until=Math.min(until,b.loadedAt+60000);
  const local=x=>!x.cooperation_id||x.cooperation_id===coop.id;
  const needs=new Map(b.needs.filter(local).map(n=>[n.id,n]));
  const contributions=new Map();
  for(const item of b.contributions.filter(local)){
   const n=needs.get(item.need_id);if(!n)continue;
   const title=n.title+' · '+B.fmt(Number(item.amount),n.kind);
   contributions.set(item.id,{item,title});
   if(!n.cancelled&&item.status==='submitted'&&item.contributor_id&&item.contributor_id!==user.id)
    issue('review','budget',item.contributor_id,title,item.id);
   if(!n.cancelled&&item.status==='promised'&&item.terms_current===false)
    issue('terms','budget',item.contributor_id,title,item.id);
   add('pledge:'+item.id,item.created_at,'pledge',item.contributor_id,title);
  }
  for(const ev of b.events.filter(local)){
   if(!ev.id||!['submit','confirm','withdraw','return','reopen'].includes(ev.action))continue;
   const row=contributions.get(ev.payload?.contribution);if(!row)continue;
   const person=row.item.contributor_id;
   if(ev.action==='confirm'&&(!ev.actor_id||ev.actor_id===person))continue;
   add('event:'+ev.id,ev.created_at,ev.action,person,row.title,ev.actor_id!==person?ev.actor_id:null);
  }
  for(const task of scope(data.projectTasks,coop.id)){
   if(!task.assignee_id||!task.id)continue;
   if(task.work_stage==='submitted'&&task.assignee_id!==user.id)issue('work','tasks',task.assignee_id,task.title,task.id);
   if(task.work_stage==='verified'&&task.reviewed_by&&task.reviewed_by!==task.assignee_id)
    add('task:'+task.id,task.reviewed_at,'verified',task.assignee_id,task.title,task.reviewed_by);
  }
 }else{
  if(![data.purchaseProcess,data.purchaseConfirmations,data.commitments].every(Array.isArray))return stale;
  const processes=scope(data.purchaseProcess,coop.id);
  if(processes.length>1)return stale;
  const p=processes[0]||{stage:scope(data.purchaseChoice||[],coop.id).length?'offer_selected':'collecting'};
  const pledges=scope(data.commitments,coop.id),answers=scope(data.purchaseConfirmations,coop.id);
  const frozen=['confirming','ordered','delivered','distributing','done'].includes(p.stage);
  if(frozen&&!globalThis.FolkoopSharedProgress.purchaseSnapshot(pledges,answers,members,p))return stale;
  const quantity=x=>x.quantity+' '+coop.unit;
  for(const x of pledges)add('pledge:'+x.user_id,x.updated_at,'request',x.user_id,quantity(x));
  if(frozen){
   const deadline=globalThis.FolkoopPurchaseJourney.deadlineAt(p.confirmation_deadline);
   if(p.stage==='confirming'&&!Number.isFinite(deadline))return stale;
   if(p.stage==='confirming'&&deadline>now)until=Math.min(until,deadline);
   for(const x of answers){
    const who=x.user_id,title=quantity(x);
    if(x.decision==='pending'&&p.stage==='confirming')issue(deadline<=now?'overdue':'pending','purchase-progress',who,title);
    if(x.decision==='pending')continue;
    add('decision:'+who,x.decided_at,x.decision,who,title);
    if(x.decision!=='confirmed'||!['delivered','distributing','done'].includes(p.stage))continue;
    if(validTime(x.collected_at,now))add('receipt:'+who,x.collected_at,'collected',who,title);
    else if(p.stage==='distributing')issue('collection','purchase-progress',who,title);
   }
  }
  if(p.stage==='collecting')issue('offers','offers');
  if(p.stage==='offer_selected')issue('selected','purchase-progress');
  if(active&&owner&&p.stage!=='cancelled'&&p.stage!=='done'){
   const next=globalThis.FolkoopSharedProgress.model({coop,data,user,members,online,now}).purchaseNext;
   if(next?.refresh)return stale;
   if(next&&!issues.length)issue(next.title,next.target);
  }
 }
 events.sort((a,b)=>Date.parse(b.time)-Date.parse(a.time));
 return {issues,events,owner,active,until};
}
function render(args){
 const m=model(args);if(!m)return '';
 const {esc,name,language,lt,ot}=args,L=(labels[language]||labels.en).split('|');
 const S=globalThis.FolkoopSharedProgress.text,B=globalThis.FolkoopBudget.text;
 const refresh='<button type="button" class="text-button" data-net="refresh">'+esc(S(4))+'</button>';
 if(m.stale)return '<div class="card">'+esc(L[1])+' · '+refresh+'</div>';
 const names={review:L[3],work:L[4],collection:L[5],terms:L[6],request:L[8],confirmed:L[9],submit:L[10],
  pledge:S(31),confirm:S(32),verified:S(27),collected:S(28),withdraw:B(20),return:B(21),reopen:B(22),
  pending:lt('pending'),declined:lt('declined'),overdue:S(43),offers:ot('offers'),selected:S(13)};
 const label=x=>[names[x.type]||S(x.type),x.actor&&name(x.actor),x.title,x.reviewer&&S(33)+' '+name(x.reviewer)].filter(Boolean).map(esc).join(' · ');
 const jump=x=>'<button type="button" class="text-button" data-shared-step="'+esc(x.target)+'" data-log-row="'+esc(x.id||'')+'">'+label(x)+'</button>';
 const attention=m.owner&&m.active?'<details class="card" data-attention><summary>'+esc(L[0])+' <span class="badge">'+m.issues.length+'</span></summary>'+
  m.issues.map(jump).join('')+'<button type="button" class="text-button" data-shared-step="changes" hidden>'+esc(L[6])+'</button>'+
  (m.issues.length?'':'<p class="meta">'+esc(L[7])+'</p>')+'</details>':'';
 const rows=m.events.map(x=>'<li data-mine="'+(x.actor===args.user.id)+'"><bdi>'+label(x)+'</bdi><div class="meta">'+esc(new Date(x.time).toLocaleString(language))+'</div></li>').join('');
 return '<section class="contribution-log" data-until="'+m.until+'"><template>'+refresh+'</template>'+attention+
  '<details class="card" data-history><summary>'+esc(L[1])+' <span class="badge">'+m.events.length+'</span></summary><p class="meta">'+esc(S(21))+'</p>'+
  (rows?'<label><input type="checkbox" data-log-filter> '+esc(S(20))+'</label>':'')+
  (args.coop.kind==='purchase'?'<button type="button" class="text-button" data-shared-step="rounds" hidden>'+esc(L[11])+'</button>':'')+
  '<ol>'+rows+'</ol><p class="meta" data-empty>'+esc(L[12])+'</p><button type="button" class="text-button" data-more>'+esc(S(36))+'</button></details></section>';
}
let dispose;
function mount(host){
 dispose?.();
 const root=host.querySelector('.contribution-log');if(!root)return;
 const rounds=root.querySelector('[data-shared-step="rounds"]');
 if(rounds&&host.querySelector('[data-purchase-rounds]'))rounds.hidden=false;
 const attention=root.querySelector('[data-attention]');
 if(attention&&host.querySelector('[data-round-changes]')){
  attention.querySelector('[data-shared-step="changes"]').hidden=false;
  attention.querySelector('.badge').textContent=attention.querySelectorAll('button').length;
  attention.querySelector('p')?.remove();
 }
 const filter=root.querySelector('[data-log-filter]'),more=root.querySelector('[data-more]');
 let limit=6;
 function update(){
  let count=0;
  for(const row of root.querySelectorAll('li'))row.hidden=(filter?.checked&&row.dataset.mine!=='true')||++count>limit;
  root.querySelector('[data-history] .badge').textContent=count;
  root.querySelector('[data-empty]').hidden=count!==0;
  more.hidden=count<=limit;
 }
 filter?.addEventListener('change',()=>{limit=6;update();});
 more.onclick=()=>{limit+=6;update();};
 update();
 function expire(){
  dispose();
  if(root.isConnected)root.replaceChildren(root.querySelector('template').content.cloneNode(true));
 }
 const timer=setTimeout(expire,Math.max(0,Number(root.dataset.until)-Date.now()));
 window.addEventListener('offline',expire);
 dispose=()=>{clearTimeout(timer);window.removeEventListener('offline',expire);dispose=null;};
}
globalThis.FolkoopContributionLog=Object.freeze({model,render,mount});
})();
