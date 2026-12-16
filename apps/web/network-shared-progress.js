/* Read-only shared progress. Existing versioned records remain authoritative. */
(() => {
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fresh=(value,now)=>Number.isFinite(value)&&now>=value&&now-value<60000;
const amount=x=>Number.isFinite(Number(x))&&Number(x)>0?Number(x):0;
const unique=(rows,key)=>[...new Map(rows.map(x=>[x[key],x])).values()];
const row=(key,title,state,target,evidence=[],detail='')=>({key,title,state,target,evidence,detail});
const positiveQuantity=x=>(typeof x==='number'||typeof x==='string')&&/^\d{1,10}(?:\.\d{1,3})?$/.test(String(x))&&Number(x)>0&&Number(x)<=1e9;
// SQL freezes one positive pledge per member. Both the shared summary and
// the cost/ordering controls must reject incomplete or inconsistent snapshots.
function purchaseSnapshot(pledges,responses,members,process={}){
 if(!Array.isArray(pledges)||!Array.isArray(responses)||!pledges.length||!responses.length)return false;
 const versioned=process.round_number!==undefined||process.round_token!==undefined;
 if(versioned){
  if(!Number.isInteger(process.round_number)||process.round_number<1||
    typeof process.round_token!=='string'||!process.round_token.trim()||
    process.round_size!==responses.length||typeof process.round_subset!=='boolean'||
    responses.some(x=>x?.round_token!==process.round_token))return false;
 }else if(responses.some(x=>x?.round_token!=null))return false;
 // A subset is explicit server state. Never treat a missing row as an opt-out.
 const subset=versioned&&process.round_subset&&process.round_number>1;
 if(!subset&&pledges.length!==responses.length)return false;
 if(members!==undefined&&!Array.isArray(members))return false;
 const id=pledges[0]?.cooperation_id;
 if(typeof id!=='string'||!id)return false;
 const allowed=members&&new Set(members.filter(x=>x&&(x.cooperation_id===undefined||x.cooperation_id===id)).map(x=>x.user_id));
 const outstanding=new Map();
 for(const x of pledges){
  if(x?.cooperation_id!==id||typeof x.user_id!=='string'||!x.user_id.trim()||outstanding.has(x.user_id)||
     (allowed&&!allowed.has(x.user_id))||!positiveQuantity(x.quantity))return false;
  outstanding.set(x.user_id,Number(x.quantity));
 }
 for(const x of responses){
  if(x?.cooperation_id!==id||!['pending','confirmed','declined'].includes(x.decision)||
     !positiveQuantity(x.quantity)||outstanding.get(x.user_id)!==Number(x.quantity))return false;
  outstanding.delete(x.user_id);
 }
 return subset||!outstanding.size;
}
function model({coop,data,user,members=[],demo=false,demoMeeting=false,now=Date.now(),online=true}){
 const partial=data.partialLoad||[],required=['cooperations','cooperationMembers','fk_cooperations','fk_cooperation_members','fk_project_tasks','fk_purchase_offers','fk_purchase_offer_choice','fk_purchase_confirmations','fk_purchase_process','fk_purchase_commitments'];
 const journey=coop.kind==='purchase'?globalThis.FolkoopPurchaseJourney:null;
 const available=demo||(online&&fresh(data.loadedAt,now)&&Array.isArray(partial)&&!partial.some(x=>required.includes(x))&&
  (!journey||journey.fresh(data,now,online)));
 const active=['open','active'].includes(coop.status),memberIds=new Set(members.map(x=>x.user_id));let steps=[],purchaseNext;
 const ownRows=rows=>Array.isArray(rows)?rows.filter(x=>x?.cooperation_id===coop.id):[];
 if(coop.kind==='purchase'){
  const processes=ownRows(data.purchaseProcess),choices=ownRows(data.purchaseChoice),p=processes[0]||{},choice=choices[0];
  const selected=ownRows(data.purchaseOffers).filter(x=>choice?.offer_id&&x.id===choice.offer_id),offer=selected[0],target=amount(coop.target_quantity);
  const pledges=ownRows(data.commitments),responses=ownRows(data.purchaseConfirmations);
  const quantities=unique(pledges.filter(x=>memberIds.has(x.user_id)),'user_id');
  const answers=unique(responses.filter(x=>memberIds.has(x.user_id)),'user_id');
  const confirmed=answers.filter(x=>x.decision==='confirmed'),collected=confirmed.filter(x=>Number.isFinite(Date.parse(x.collected_at))&&Date.parse(x.collected_at)<=now);
  const snapshot=purchaseSnapshot(pledges,responses,members,p);
  const pending=answers.filter(x=>x.decision==='pending');
  // PostgreSQL uses three decimal places. Sum thousandths so 0.1+0.2 fits a cap of 0.3.
  const total=xs=>xs.reduce((n,x)=>n+Math.round(amount(x.quantity)*1000),0)/1000;
  const promised=total(quantities),accepted=total(confirmed),minimum=amount(offer?.min_quantity),cap=offer?.available_quantity===null?null:amount(offer?.available_quantity);
  const limitsKnown=positiveQuantity(offer?.min_quantity)&&(cap===null||(positiveQuantity(offer?.available_quantity)&&cap>=minimum));
  const inRange=limitsKnown&&accepted>=minimum&&(cap===null||accepted<=cap);
  const withUnit=q=>`${q} ${coop.unit||''}`.trim();
  // SQL valid_until is an inclusive DATE (UTC database), and NULL means no expiry.
  const until=offer?.valid_until;
  const dated=typeof until==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(until)&&Number.isFinite(Date.parse(until))&&new Date(until).toISOString().slice(0,10)===until;
  const outdated=offer?.withdrawn_at||dated&&until<new Date(now).toISOString().slice(0,10);
  // A legacy summary with no commercial fields describes replies only. It
  // must never offer an order. Every priced offer needs the same check as the estimate.
  const repliesOnly=!!offer&&p.confirmation_deadline===undefined&&
   ['min_quantity','available_quantity','unit_price','currency','delivery_mode','delivery_fee'].every(key=>offer[key]===undefined);
  const singleChoice=choices.length===1&&selected.length===1&&processes.length<=1;
  const termsValid=singleChoice&&!outdated&&(until===null||dated)&&
   (repliesOnly||limitsKnown&&journey?.validOffer(offer,now)===true);
  const continuing=['ordered','delivered','distributing','done'].includes(p.stage);
  const confirming=p.stage==='confirming',deadline=journey?.deadlineAt(p.confirmation_deadline);
  // A deadline ends the right to answer, not the validity of completed replies.
  const overdue=confirming&&pending.length>0&&deadline<now;
  const validDeadline=repliesOnly||Number.isFinite(deadline);
  const agreement=!!offer&&((confirming&&termsValid&&validDeadline)||continuing);
  const complete=snapshot&&pending.length===0&&confirmed.length>0;
  const consent=agreement&&complete&&(inRange||repliesOnly);
  const received=['delivered','distributing','done'].includes(p.stage)&&complete&&collected.length===confirmed.length;
  const termsDetail=limitsKnown?[text(38)+' '+withUnit(minimum),cap!==null?text(39)+' '+withUnit(cap):''].filter(Boolean).join(' · '):'';
  const counts=[withUnit(accepted)];
  if(confirming&&snapshot){
   if(limitsKnown&&accepted<minimum)counts.push(text(40)+' '+withUnit(Number((minimum-accepted).toFixed(3))));
   if(limitsKnown&&cap!==null&&accepted>cap)counts.push(text(41)+' '+withUnit(Number((accepted-cap).toFixed(3))));
   if(pending.length)counts.push(text(42)+' '+pending.length);
   if(overdue)counts.push(text(43));
  }
  const needsRefresh=(confirming||continuing)&&(!snapshot||!singleChoice||confirming&&(!validDeadline||!outdated&&!termsValid));
  const countDetail=needsRefresh?'':(confirming||continuing)?counts.join(' · '):'';
  const receiptDetail=continuing&&confirmed.length?[`${collected.length} / ${confirmed.length}`,p.stage==='done'&&collected.length<confirmed.length?text(44):''].filter(Boolean).join(' · '):'';
  const proof=(xs,key)=>xs.map(x=>({actor:x.user_id,label:key,quantity:amount(x.quantity),unit:coop.unit}));
  steps=[
   row('terms',11,termsValid?'done':continuing&&offer?'reported':'pending','offers',choice?[{actor:choice.selected_by,label:11}]:[],termsValid||continuing?termsDetail:choice?text(45):''),
   row('quantity',37,target>0&&promised>=target?'done':'pending','purchase-progress',proof(quantities,31),`${promised} / ${withUnit(target)}`),
   row('consent',13,needsRefresh?'unknown':consent?'done':'pending','purchase-progress',snapshot?[...proof(confirmed,13),...proof(pending,42)]:[],countDetail),
   row('collection',14,!snapshot&&continuing?'unknown':received?'done':'pending','purchase-progress',snapshot?proof(collected,28):[],snapshot?receiptDetail:''),
   row('purchase-result',15,p.stage==='done'?'reported':'pending','purchase-progress',String(p.result_note||'').trim()?[{actor:coop.owner_id,title:p.result_note,label:16}]:[],
    p.stage==='done'&&!String(p.result_note||'').trim()?text(48):'')
  ];
  // Once quantities are frozen, chasing the optional group goal is not a next action.
  if(confirming||continuing){
   let nextTitle=13;
   if(needsRefresh)nextTitle=4;
   else if(continuing)nextTitle=p.stage==='ordered'?47:received?15:14;
   else if(!termsValid)nextTitle=45;
   else if(overdue)nextTitle=43;
   else if(!limitsKnown)nextTitle=11;
   else if(consent)nextTitle=46;
   purchaseNext={title:nextTitle,target:'purchase-progress',refresh:needsRefresh};
  }
 }else{
  const meeting=data.meeting,terms=meeting?.terms,taskRows=ownRows(data.projectTasks),verified=taskRows.filter(x=>x.work_stage==='verified'&&x.assignee_id&&x.reviewed_by&&x.reviewed_by!==x.assignee_id&&Number.isFinite(Date.parse(x.reviewed_at))&&Date.parse(x.reviewed_at)<=now);
  const taskStep=row('tasks',9,taskRows.length&&verified.length===taskRows.length?'done':'pending','tasks',verified.map(x=>({actor:x.assignee_id,reviewer:x.reviewed_by,title:x.title,label:27})),`${verified.length} / ${taskRows.length}`);
  if(demoMeeting){
   // Same authored story as renderMeetingReadiness. No fabricated response records.
   steps=[row('people',5,'done','meeting',[],''),row('room',6,'pending','meeting'),row('resources',7,'pending','budget'),row('outcome',8,'pending','outcome')];
  }else if(terms){
   const snapshotFresh=!meeting.error&&!meeting.stale&&fresh(meeting.loadedAt,now),current=snapshotFresh&&meeting.current===true&&Date.parse(terms.starts_at)>now;
   // Response identity is (user, role), not user alone.
   const attendees=(meeting.responses||[]).filter(x=>x.version===terms.version&&x.confirmed===true&&x.role==='attendee'&&memberIds.has(x.user_id));
   const roles=(meeting.responses||[]).filter(x=>x.version===terms.version&&x.confirmed===true&&((x.role==='facilitator'&&x.user_id===terms.facilitator_id)||(x.role==='opener'&&x.user_id===terms.opener_id))&&attendees.some(a=>a.user_id===x.user_id));
   const people=unique(attendees,'user_id').length>=Number(terms.minimum_attendees)&&roles.some(x=>x.role==='facilitator')&&roles.some(x=>x.role==='opener')&&meeting.people_confirmed===true;
   const b=meeting.budget,budgetCurrent=b?.configured===true&&b.version===terms.version;
   const needIds=new Set((b?.requirements||[]).map(x=>x.need));
   const contributions=(data.projectBudget?.contributions||[]).filter(x=>x.cooperation_id===coop.id&&needIds.has(x.need_id)&&memberIds.has(x.contributor_id)&&['promised','submitted','received'].includes(x.status));
   const roomRequest=(data.roomRequests||[]).find(x=>x.id===meeting.room?.request_id&&x.revision===meeting.room?.revision&&x.state==='agreed');
   const budgetEvidence=contributions.map(x=>{const received=x.status==='received'&&x.received_by&&x.received_by!==x.contributor_id;return {actor:x.contributor_id,reviewer:received?x.received_by:null,label:received?32:31};});
   const o=meeting.outcome,outcomeValid=snapshotFresh&&o&&!o.error&&o.version===terms.version&&o.ended===true&&Date.parse(terms.ends_at)<=now;
   const reports=outcomeValid?(o.reports||[]).filter(x=>x.version===terms.version&&x.result!=='withdrawn'):[];
   const agreed=reports.length>=2&&new Set(reports.map(x=>x.user_id)).size>=2&&reports.some(x=>x.user_id===coop.owner_id)&&reports.every(x=>x.result==='held');
   steps=[
    row('people',5,!current?'unknown':people?'done':'pending','meeting',current?unique(attendees,'user_id').map(x=>({actor:x.user_id,label:13})):[],`${current?unique(attendees,'user_id').length:'—'} / ${terms.minimum_attendees}`),
    row('room',6,!current?'unknown':meeting.room?.confirmed===true?'done':'pending','meeting',current&&meeting.room?.confirmed&&roomRequest?[{actor:roomRequest.requester_id,label:6},{actor:roomRequest.resource_owner_id,label:6}]:[]),
    row('resources',7,!current?'unknown':budgetCurrent&&b.ready===true?'done':'pending','meetingBudget',current&&budgetCurrent&&data.projectBudget&&!data.projectBudget.error&&fresh(data.projectBudget.loadedAt,now)?budgetEvidence:[]),
    ...(taskRows.length?[taskStep]:[]),
    row('outcome',8,!snapshotFresh||o?.error?'unknown':outcomeValid&&o.state==='participant_confirmed'&&agreed?'done':outcomeValid&&o.state==='unclear'?'disputed':reports.length?'reported':'pending','outcome',reports.map(x=>({actor:x.user_id,label:8,outcome:x.result})))
   ];
  }else{
   const decisions=data.decisions,done=decisions?.decisions?.filter(x=>Number.isFinite(Date.parse(x.decided_at))&&Date.parse(x.decided_at)<=now)||[];
   steps=[row('decision',10,!meeting||meeting.error||!decisions||decisions.error?'unknown':done.length?'done':'pending','decisions',done.map(x=>({actor:x.decided_by,title:x.question,label:10}))),taskStep];
  }
 }
 // Closed/cancelled projects retain records but are never presented as ready to act.
 const cancelled=coop.status==='cancelled'||ownRows(data.purchaseProcess)[0]?.stage==='cancelled';
 if(!available)steps=steps.map(s=>({...s,state:'unknown',evidence:[],detail:''}));
 if(cancelled)steps=steps.map(s=>({...s,state:'unknown',detail:''}));
 const closed=coop.kind==='purchase'&&ownRows(data.purchaseProcess)[0]?.stage==='done';
 return {steps,available,active:active&&!cancelled&&!closed,done:steps.filter(s=>s.state==='done').length,demo,user:user.id,purchaseNext:available&&!closed&&!cancelled?purchaseNext:null};
}
// Draft copy in all advertised locales; native-language review remains separate.
const copy={
ru:'Наш прогресс|Кто помог и что подтверждено|Подтверждено|Ждём следующий шаг|Нужно обновить данные|Люди и роли|Помещение согласовано|Потребности по правилам встречи|Результат встречи|Результаты задач|Принятое решение|Условия закупки|Обещанный объём|Согласия участников|Отметки о получении|Итог закупки|Со слов участника|Есть расхождения|Пока не настроено|Открыть раздел|Твой вклад|Записи участников, не внешняя проверка. Обещание не означает передачу.|Пример Муры · вымышленные данные|Проект закрыт. Можно смотреть записи.|Следующий шаг|Подтверждённые этапы|Здесь появятся подтверждения участников.|Подтверждён результат задачи|Участник отметил получение|Организатор описал итог закупки|Подтверждённая роль|Обещание|Получение подтверждено|Проверил|Условия могли измениться — согласие может понадобиться снова.|Ресурсы учитываются по правилам встречи: где-то достаточно обещания, где-то нужно получение.|Ещё записей',
en:'Our progress|Who helped and what is confirmed|Confirmed|Next step pending|Refresh data|People and roles|Room agreed|Meeting needs under its rules|Meeting outcome|Task results|Recorded decision|Purchase terms|Pledged quantity|Participant consents|Receipt reports|Purchase outcome|Participant report|Accounts differ|Not configured yet|Open section|Your contribution|Participant records, not external verification. A promise is not a delivery.|Mura example · fictional data|Project closed. Records remain available.|Next step|Confirmed steps|Participant confirmations will appear here.|Task result verified|A participant reported collection|The organiser reported the purchase outcome|Confirmed role|Promise|Receipt confirmed|Reviewed by|Terms may change and require new consent.|Resources follow meeting rules: some need promises, others confirmed receipt.|More records',
sv:'Våra framsteg|Vem hjälpte till och vad är bekräftat|Bekräftat|Nästa steg väntar|Uppdatera uppgifter|Personer och roller|Lokal överenskommen|Behov enligt mötets regler|Mötets resultat|Uppgiftsresultat|Fattat beslut|Inköpsvillkor|Utlovat antal|Deltagarnas samtycken|Uppgifter om mottagande|Inköpets resultat|Deltagarens uppgift|Uppgifterna skiljer sig|Inte inställt än|Öppna avsnitt|Ditt bidrag|Deltagarnas uppgifter, inte extern kontroll. Ett löfte är inte en leverans.|Muras exempel · påhittade uppgifter|Projektet är stängt. Uppgifterna finns kvar.|Nästa steg|Bekräftade steg|Deltagarnas bekräftelser visas här.|Uppgiftsresultatet bekräftat|En deltagare uppgav mottagande|Arrangören beskrev inköpets resultat|Bekräftad roll|Löfte|Mottagandet bekräftat|Granskat av|Villkor kan ändras och kräva nytt samtycke.|Resurser följer mötets regler: ibland räcker löften, ibland krävs mottagande.|Fler uppgifter',
uk:'Наш прогрес|Хто допоміг і що підтверджено|Підтверджено|Чекаємо наступного кроку|Онови дані|Люди й ролі|Приміщення узгоджено|Потреби за правилами зустрічі|Результат зустрічі|Результати завдань|Прийняте рішення|Умови закупівлі|Обіцяний обсяг|Згоди учасників|Відмітки про отримання|Підсумок закупівлі|Зі слів учасника|Є розбіжності|Ще не налаштовано|Відкрити розділ|Твій внесок|Записи учасників, не зовнішня перевірка. Обіцянка не є передачею.|Приклад Мури · вигадані дані|Проєкт закрито. Записи доступні.|Наступний крок|Підтверджені етапи|Тут з’являться підтвердження учасників.|Результат завдання підтверджено|Учасник відмітив отримання|Організатор описав підсумок закупівлі|Підтверджена роль|Обіцянка|Отримання підтверджено|Перевірив|Умови можуть змінитися й вимагати нової згоди.|Ресурси враховуються за правилами зустрічі: обіцянки або підтверджене отримання.|Ще записів',
fi:'Yhteinen edistyminen|Kuka auttoi ja mitä vahvistettiin|Vahvistettu|Seuraava vaihe odottaa|Päivitä tiedot|Ihmiset ja roolit|Tila sovittu|Tarpeet tapaamisen sääntöjen mukaan|Tapaamisen tulos|Tehtävien tulokset|Kirjattu päätös|Ostoehdot|Luvattu määrä|Osallistujien suostumukset|Vastaanottoilmoitukset|Oston tulos|Osallistujan ilmoitus|Tiedot eroavat|Ei vielä määritetty|Avaa osio|Oma panoksesi|Osallistujien kirjauksia, ei ulkopuolinen tarkistus. Lupaus ei ole toimitus.|Muran esimerkki · kuvitteelliset tiedot|Projekti on suljettu. Tietoja voi katsoa.|Seuraava vaihe|Vahvistetut vaiheet|Osallistujien vahvistukset näkyvät tässä.|Tehtävän tulos vahvistettu|Osallistuja ilmoitti vastaanotosta|Järjestäjä kertoi oston tuloksen|Vahvistettu rooli|Lupaus|Vastaanotto vahvistettu|Tarkistanut|Ehdot voivat muuttua ja vaatia uuden suostumuksen.|Resursseihin sovelletaan tapaamisen sääntöjä: lupaus tai vahvistettu vastaanotto.|Lisää kirjauksia',
bs:'Naš napredak|Ko je pomogao i šta je potvrđeno|Potvrđeno|Sljedeći korak se čeka|Osvježi podatke|Ljudi i uloge|Prostor dogovoren|Potrebe prema pravilima susreta|Rezultat susreta|Rezultati zadataka|Zabilježena odluka|Uslovi kupovine|Obećana količina|Saglasnosti učesnika|Prijave preuzimanja|Ishod kupovine|Navod učesnika|Postoje neslaganja|Još nije postavljeno|Otvori odjeljak|Tvoj doprinos|Zapisi učesnika, ne vanjska provjera. Obećanje nije isporuka.|Murin primjer · izmišljeni podaci|Projekat je zatvoren. Zapisi su dostupni.|Sljedeći korak|Potvrđeni koraci|Ovdje će se pojaviti potvrde učesnika.|Rezultat zadatka potvrđen|Učesnik je prijavio preuzimanje|Organizator je opisao ishod kupovine|Potvrđena uloga|Obećanje|Prijem potvrđen|Provjerio|Uslovi se mogu promijeniti i tražiti novu saglasnost.|Resursi prate pravila susreta: nekad obećanje, nekad potvrđen prijem.|Još zapisa',
es:'Nuestro progreso|Quién ayudó y qué está confirmado|Confirmado|Siguiente paso pendiente|Actualiza los datos|Personas y roles|Espacio acordado|Necesidades según las reglas del encuentro|Resultado del encuentro|Resultados de tareas|Decisión registrada|Condiciones de compra|Cantidad prometida|Consentimientos|Declaraciones de recepción|Resultado de compra|Declaración del participante|Hay discrepancias|Sin configurar|Abrir sección|Tu aportación|Registros de participantes, sin verificación externa. Prometer no es entregar.|Ejemplo de Mura · datos ficticios|Proyecto cerrado. Los registros siguen disponibles.|Siguiente paso|Etapas confirmadas|Aquí aparecerán las confirmaciones.|Resultado de tarea verificado|Alguien indicó que recogió su pedido|El organizador describió el resultado de compra|Rol confirmado|Promesa|Recepción confirmada|Revisó|Los cambios pueden requerir un nuevo consentimiento.|Los recursos siguen las reglas del encuentro: promesas o recepción confirmada.|Más registros',
ar:'تقدمنا معًا|من ساعد وما تم تأكيده|مؤكد|الخطوة التالية قيد الانتظار|حدّث البيانات|الأشخاص والأدوار|تم الاتفاق على المكان|الاحتياجات حسب قواعد اللقاء|نتيجة اللقاء|نتائج المهام|قرار مسجل|شروط الشراء|الكمية الموعودة|موافقات المشاركين|إفادات الاستلام|نتيجة الشراء|إفادة مشارك|هناك اختلافات|لم يُضبط بعد|فتح القسم|مساهمتك|سجلات المشاركين وليست تحققًا خارجيًا. الوعد ليس تسليمًا.|مثال مورا · بيانات خيالية|المشروع مغلق. السجلات متاحة.|الخطوة التالية|المراحل المؤكدة|ستظهر تأكيدات المشاركين هنا.|تم تأكيد نتيجة المهمة|أفاد مشارك بالاستلام|وصف المنظم نتيجة الشراء|دور مؤكد|وعد|تم تأكيد الاستلام|راجعه|قد تتغير الشروط وتتطلب موافقة جديدة.|الموارد حسب قواعد اللقاء: وعد أو استلام مؤكد.|سجلات إضافية',
fa:'پیشرفت مشترک ما|چه کسی کمک کرد و چه چیزی تأیید شد|تأیید شده|گام بعدی در انتظار است|داده‌ها را تازه کن|افراد و نقش‌ها|مکان توافق شد|نیازها طبق قواعد دیدار|نتیجه دیدار|نتایج کارها|تصمیم ثبت‌شده|شرایط خرید|مقدار وعده‌داده‌شده|رضایت شرکت‌کنندگان|گزارش‌های دریافت|نتیجه خرید|گزارش مشارکت‌کننده|اختلاف وجود دارد|هنوز تنظیم نشده|باز کردن بخش|مشارکت تو|ثبت مشارکت‌کنندگان، نه بررسی بیرونی. وعده تحویل نیست.|نمونه مورا · داده‌های خیالی|پروژه بسته است. سوابق در دسترس‌اند.|گام بعدی|مراحل تأییدشده|تأییدهای مشارکت‌کنندگان اینجا می‌آیند.|نتیجه کار تأیید شد|مشارکت‌کننده دریافت را گزارش کرد|برگزارکننده نتیجه خرید را شرح داد|نقش تأییدشده|وعده|دریافت تأیید شد|بررسی‌کننده|تغییر شرایط ممکن است رضایت تازه بخواهد.|منابع طبق قواعد دیدار: وعده یا دریافت تأییدشده.|سوابق بیشتر',
so:'Horumarkeenna|Yaa caawiyey maxaase la xaqiijiyey|La xaqiijiyey|Tallaabada xigta waa la sugayaa|Cusboonaysii xogta|Dadka iyo doorarka|Goobta waa lagu heshiiyey|Baahiyaha sida xeerarka kulanka|Natiijada kulanka|Natiijooyinka hawlaha|Go’aan la diiwaangeliyey|Shuruudaha iibsiga|Tirada la ballanqaaday|Oggolaanshaha ka qaybgalayaasha|Warbixinnada helitaanka|Natiijada iibsiga|Warbixinta ka qaybgalaha|Kala duwanaansho baa jira|Weli lama dejin|Fur qaybta|Wax ku biirintaada|Diiwaannada ka qaybgalayaasha, ma aha hubin dibadeed. Ballan ma aha keenis.|Tusaalaha Mura · xog mala-awaal ah|Mashruucu waa xiran yahay. Diiwaannadu way jiraan.|Tallaabada xigta|Marxaladaha la xaqiijiyey|Xaqiijinta ka qaybgalayaasha halkan ayay ka muuqan doontaa.|Natiijada hawsha waa la xaqiijiyey|Ka qaybgale ayaa sheegay inuu helay|Qabanqaabiyaha ayaa sharaxay natiijada iibsiga|Door la xaqiijiyey|Ballan|Helitaanka la xaqiijiyey|Waxaa hubiyey|Shuruuduhu way isbeddeli karaan oo oggolaansho cusub u baahnaan karaan.|Khayraadku wuxuu raacaa xeerarka kulanka: ballan ama helitaan la xaqiijiyey.|Diiwaanno kale',
ku:'Pêşketina me|Kê alîkarî kir û çi hate piştrastkirin|Piştrastkirî|Gava din li bendê ye|Daneyan nû bike|Mirov û rol|Cih lihevkirî ye|Pêdivî li gorî qaîdeyên civînê|Encama civînê|Encamên peywiran|Biryara tomarkirî|Şertên kirînê|Hejmara sozkirî|Razîbûna beşdaran|Raporên wergirtinê|Encama kirînê|Gotina beşdar|Cudahî hene|Hê nehatiye sazkirin|Beşê veke|Beşdariya te|Tomarên beşdaran, ne kontrola derveyî. Soz ne radestkirin e.|Mînaka Mura · daneyên xeyalî|Proje girtî ye. Tomar berdest in.|Gava din|Gavên piştrastkirî|Piştrastkirinên beşdaran dê li vir xuya bibin.|Encama peywirê piştrast bû|Beşdarekî wergirtin ragihand|Organîzator encama kirînê vegot|Rola piştrastkirî|Soz|Wergirtin piştrast bû|Kontrol kir|Şert dikarin biguherin û razîbûna nû bixwazin.|Çavkanî li gorî qaîdeyên civînê: soz an wergirtina piştrastkirî.|Tomarên din'
};
const purchaseCopy={
 ru:'Заявки и цель группы|Мин.|Макс.|До минимума|Сверх лимита|Без ответа|Срок ответа вышел|Не все отметили получение|Предложение недоступно|Заказ у поставщика|Доставка|Закрыто без комментария',
 en:'Pledges and group goal|Min.|Max.|Still needed|Above limit|Unanswered|Reply deadline passed|Some receipts are missing|Offer unavailable|Supplier order|Delivery|Closed without a comment',
 sv:'Anmälningar och gruppmål|Min.|Max.|Saknas till minimum|Över gränsen|Utan svar|Svarstiden har gått ut|Alla har inte bekräftat mottagandet|Erbjudandet är inte tillgängligt|Beställning hos leverantör|Leverans|Avslutat utan kommentar',
 uk:'Заявки та мета групи|Мін.|Макс.|До мінімуму|Понад ліміт|Без відповіді|Строк відповіді минув|Не всі відмітили отримання|Пропозиція недоступна|Замовлення в постачальника|Доставка|Закрито без коментаря',
 fi:'Varaukset ja ryhmän tavoite|Väh.|Enint.|Vähimmäismäärästä puuttuu|Yli enimmäismäärän|Vastaamatta|Vastausaika päättyi|Kaikki eivät ole kuitanneet vastaanottoa|Tarjous ei ole saatavilla|Tilaus toimittajalta|Toimitus|Suljettu ilman kommenttia',
 bs:'Prijave i cilj grupe|Min.|Maks.|Nedostaje do minimuma|Preko ograničenja|Bez odgovora|Rok za odgovor je istekao|Nisu svi potvrdili prijem|Ponuda nije dostupna|Narudžba kod dobavljača|Dostava|Zatvoreno bez komentara',
 es:'Solicitudes y objetivo del grupo|Mín.|Máx.|Falta para el mínimo|Exceso sobre el límite|Sin respuesta|Venció el plazo de respuesta|Faltan confirmaciones de recepción|Oferta no disponible|Pedido al proveedor|Entrega|Cerrado sin comentario',
 ar:'الطلبات وهدف المجموعة|الحد الأدنى|الحد الأقصى|المتبقي للحد الأدنى|فوق الحد الأقصى|بلا رد|انتهت مهلة الرد|لم يؤكد الجميع الاستلام|العرض غير متاح|الطلب من المورد|التوصيل|أُغلق دون تعليق',
 fa:'درخواست‌ها و هدف گروه|حداقل|حداکثر|مانده تا حداقل|بیشتر از سقف|بی‌پاسخ|مهلت پاسخ تمام شد|همه دریافت را تأیید نکرده‌اند|پیشنهاد در دسترس نیست|سفارش از تأمین‌کننده|تحویل|بدون توضیح بسته شد',
 so:'Codsiyada iyo yoolka kooxda|Ugu yaraan|Ugu badnaan|Ka dhiman xadka hoose|Ka badan xadka|Jawaab la’aan|Waqtigii jawaabtu wuu dhammaaday|Qaar weli ma xaqiijin helitaanka|Dalabkan lama heli karo|Amarka alaab-qeybiyaha|Gaarsiin|La xiray iyada oo aan faallo laga bixin',
 ku:'Daxwaz û armanca komê|Herî kêm|Herî zêde|Kêmasiya heta herî kêm|Li ser sînor|Bê bersiv|Dema bersivê qediya|Hemûyan wergirtin piştrast nekirine|Pêşniyar nayê peydakirin|Sipariş ji dabînker|Radestkirin|Bê şîrove hate girtin'
};
const text=i=>{
 const lang=globalThis.document?.documentElement?.lang;
 return i<37?(copy[lang]||copy.en).split('|')[i]:(purchaseCopy[lang]||purchaseCopy.en).split('|')[i-37];
};
function notice(type,label){return type==='task_verified'?text(27):type==='collection_changed'&&label==='collected'?text(28):type==='purchase_stage'&&label==='done'?text(29):null;}
function render(args){
 const m=model(args),tx=i=>esc(text(i)),name=id=>esc(args.name(id)),status={done:2,pending:3,unknown:4,reported:16,disputed:17},symbol={done:'✓',pending:'○',unknown:'?',reported:'◇',disputed:'!'};
 const button=s=>`<button type="button" class="text-button" data-shared-step="${s.target}">${tx(19)} →</button>`;
 const rows=s=>{
  const evidence=s.evidence.slice().sort((a,b)=>Number(b.actor===m.user)-Number(a.actor===m.user));
  return evidence.length?`<ul>${evidence.slice(0,8).map(e=>`<li><strong>${name(e.actor)}</strong>${e.actor===m.user?` <span class="badge">${tx(20)}</span>`:''} — ${tx(e.label)}${e.quantity!==undefined?` · ${esc(e.quantity)} ${esc(e.unit||'')}`:''}${e.title?`<span>${esc(e.title)}</span>`:''}${e.reviewer?`<small>${tx(33)}: ${name(e.reviewer)}</small>`:''}${e.outcome?`<span>${esc(globalThis.FolkoopMeetings.outcomeText(['held','not_held','postponed','unsure'].indexOf(e.outcome)+1))}</span>`:''}</li>`).join('')}</ul>${evidence.length>8?`<p class="meta">${tx(36)}: ${evidence.length-8}</p>`:''}`:`<p class="meta">${tx(26)}</p>`;
 };
 // The volume goal is informational once a round starts. Do not tell a closed
 // group to wait for another action when some receipts were never reported.
 const caption=s=>{
  if(s.detail&&(s.key==='quantity'||s.key==='purchase-result'||(!m.active&&s.key==='collection'&&s.state==='pending')))return esc(s.detail);
  return tx(status[s.state])+(s.detail?' · '+esc(s.detail):'');
 };
 const started=!m.demo&&Date.parse(args.data.meeting?.terms?.starts_at)<=(args.now??Date.now());
 const actionable=m.steps.filter(s=>!started||!['people','room','resources'].includes(s.key));
 const next=m.purchaseNext||actionable.find(s=>s.state==='unknown')||actionable.find(s=>s.state==='pending'||s.state==='disputed'||(s.state==='reported'&&s.key!=='purchase-result'&&s.key!=='terms'));
 // Leave the next action exposed. Show disputed or incomplete evidence immediately.
 const expand=!m.available||m.steps.some(s=>['unknown','disputed'].includes(s.state));
 return `<section class="shared-progress" aria-label="${tx(0)}" data-shared-progress>${m.demo?`<p class="meta">${tx(22)}</p>`:''}<details class="progress-breakdown"${expand?' open':''}><summary><strong>${tx(0)}</strong><span class="meta">${m.available?`${tx(25)} · ${m.done} / ${m.steps.length}`:tx(4)}</span></summary><div class="shared-progress-grid">${m.steps.map(s=>`<details data-shared-key="${s.key}" data-shared-state="${s.state}"><summary><span class="shared-step-symbol" aria-hidden="true">${symbol[s.state]}</span><span><strong>${tx(s.title)}</strong><small>${caption(s)}</small></span></summary><div class="shared-step-evidence"><p class="meta">${tx(1)}</p>${s.key==='resources'?`<p class="meta">${tx(35)}</p>`:''}${rows(s)}${button(s)}</div></details>`).join('')}</div><details class="shared-progress-note"><summary>${tx(21)}</summary><p>${tx(34)}</p></details></details>${!m.active?`<p class="meta">${tx(23)}</p>`:next?`<div class="shared-progress-next"><span>${tx(24)} · ${tx(next.title)}</span>${(!m.available||next.refresh)?`<button type="button" class="text-button" data-net="refresh">${tx(4)}</button>`:button(next)}</div>`:''}</section>`;
}
globalThis.FolkoopSharedProgress=Object.freeze({model,render,notice,text,purchaseSnapshot});
})();
