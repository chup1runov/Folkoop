/* Purchase confirmation history is aggregate only. The caller owns drafts,
   authorization, a fresh check at submit time and the versioned RPC. */
(() => {
'use strict';
const reasonKeys=['total','timing','volume','pickup'];
const reasonsByLanguage={
 en:'Why this supplier?|No reason given|Total including delivery|Timing|Available quantity|Convenient pickup',
 ru:'Почему этот поставщик?|Не указывать|Цена с доставкой|Подходящий срок|Нужный объём|Удобный самовывоз',
 sv:'Varför den här leverantören?|Ange inget skäl|Pris med leverans|Leveranstid|Tillgänglig mängd|Enkel hämtning',
 uk:'Чому цей постачальник?|Не вказувати|Ціна з доставкою|Зручний термін|Потрібний обсяг|Зручний самовивіз',
 es:'¿Por qué este proveedor?|Sin especificar|Precio con envío|Plazo|Cantidad disponible|Recogida cómoda',
 fi:'Miksi tämä toimittaja?|Ei perustelua|Hinta toimituksineen|Toimitusaika|Saatavilla oleva määrä|Helppo nouto',
 bs:'Zašto ovaj dobavljač?|Bez razloga|Cijena s dostavom|Rok isporuke|Dostupna količina|Praktično preuzimanje',
 ar:'لماذا هذا المورّد؟|دون تحديد سبب|السعر مع التوصيل|موعد التسليم|الكمية المتاحة|سهولة الاستلام',
 fa:'چرا این تأمین‌کننده؟|بدون ذکر دلیل|قیمت با ارسال|زمان تحویل|مقدار موجود|دریافت آسان',
 so:'Maxaa loo doortay alaab-qeybiyahan?|Ha sheegin sabab|Qiimaha iyo gaarsiinta|Waqtiga|Tirada la heli karo|Soo qaadasho fudud',
 ku:'Çima ev peydaker?|Sedemê diyar neke|Bi radestkirinê re biha|Dema radestkirinê|Mîqdara heyî|Wergirtina hêsan'
};
const reasonText=lang=>(Object.hasOwn(reasonsByLanguage,lang)?reasonsByLanguage[lang]:reasonsByLanguage.en).split('|');
function reasonSelect(lang,draft,mode){
 const labels=reasonText(lang);
 const options=['',...reasonKeys].map((k,i)=>{
  if(k==='total'&&mode==='pickup'||k==='pickup'&&mode==='delivery')return '';
  return '<option value="'+k+'"'+(k&&draft?.selectionReason===k?' selected':'')+'>'+labels[i+1]+'</option>';
 }).join('');
 return '<label>'+labels[0]+'<select name="selectionReason">'+options+'</select></label>';
}
function reasonLine(lang,value){
 const i=reasonKeys.indexOf(value),labels=reasonText(lang);
 return i<0?'':'<p data-selection-reason>'+labels[0]+' <strong>'+labels[i+2]+'</strong></p>';
}

const labels='round history selected changes price delivery pickup both minimum maximum valid deadline quantity participants confirmed pending declined reset withdrawn cancelled ordered reopened stale unavailable expired consent subset excluded invite everyone preserved due propose before now lead'.split(' ');
const copy={
 en:'Round|Previous rounds|Selected offer|Changes since round|Unit price|Delivery|Pickup|Pickup or delivery|Minimum|Available|Valid through|Reply by|Requested|Participants|Confirmed|No reply|Declined|Confirmation reset|Offer withdrawn|Purchase cancelled|Order reported|Smaller group invited|Refresh to check the current round.|Round history unavailable.|Reply deadline passed.|Each round needs a new reply. Previous answers do not carry over.|Only people who confirmed last time are included.|You are outside this round. No reply is needed.|Ask only those who confirmed to reply again|To invite everyone again, reset confirmation and review the terms.|All pledges stay on file. Everyone invited must reply again. No order is placed automatically.|New reply deadline|Start a new round|Before|Now|Lead time (days)',
 ru:'Раунд|Прошлые раунды|Выбранное предложение|Что изменилось с раунда|Цена за единицу|Доставка|Самовывоз|Самовывоз или доставка|Минимум|Доступно|Предложение действует до|Ответить до|Заявлено|Участников|Подтвердили|Без ответа|Отказались|Сбор ответов сброшен|Предложение отозвано|Закупка отменена|Организатор сообщил о заказе|Состав группы сокращён|Обнови данные, чтобы проверить текущий раунд.|История раундов недоступна.|Срок ответа истёк.|В каждом раунде нужен новый ответ. Прошлые ответы не переносятся.|В этом раунде участвуют только те, кто подтвердил в прошлый раз.|Ты не участвуешь в этом раунде. Отвечать не нужно.|Снова спросить только тех, кто подтвердил|Чтобы пригласить всех заново, сбрось подтверждения и проверь условия.|Все заявки сохранятся. Каждому приглашённому нужно ответить заново. Заказ автоматически не оформляется.|Новый срок ответа|Начать новый раунд|Было|Сейчас|Срок подготовки (дни)',
 sv:'Omgång|Tidigare omgångar|Valt erbjudande|Ändringar sedan omgång|Styckpris|Leverans|Hämtning|Hämtning eller leverans|Minst|Tillgängligt|Gäller till och med|Svara senast|Anmäld mängd|Deltagare|Tackat ja|Inget svar|Tackat nej|Svaren nollställda|Erbjudandet återkallat|Köpet avbrutet|Beställning uppgiven av samordnaren|Mindre grupp inbjuden|Uppdatera för att kontrollera aktuell omgång.|Historiken är inte tillgänglig.|Svarstiden har gått ut.|Varje omgång kräver ett nytt svar. Tidigare svar följer inte med.|Bara de som tackade ja förra gången ingår.|Du ingår inte i den här omgången. Du behöver inte svara.|Fråga bara dem som tackade ja igen|Återställ svaren och granska villkoren för att bjuda in alla igen.|Alla anmälningar finns kvar. Varje inbjuden måste svara på nytt. Ingen beställning görs automatiskt.|Ny svarstid går ut|Starta ny omgång|Tidigare|Nu|Ledtid (dagar)',
 uk:'Раунд|Попередні раунди|Вибрана пропозиція|Що змінилося з раунду|Ціна за одиницю|Доставка|Самовивіз|Самовивіз або доставка|Мінімум|Доступно|Пропозиція діє до|Відповісти до|Заявлено|Учасників|Підтвердили|Без відповіді|Відмовилися|Підтвердження скинуто|Пропозицію відкликано|Закупівлю скасовано|Організатор повідомив про замовлення|Запрошено меншу групу|Онови дані, щоб перевірити поточний раунд.|Історія раундів недоступна.|Строк відповіді минув.|У кожному раунді потрібна нова відповідь. Попередні відповіді не переносяться.|У цьому раунді беруть участь лише ті, хто підтвердив минулого разу.|Ти не береш участі в цьому раунді. Відповідати не потрібно.|Ще раз запитати лише тих, хто підтвердив|Щоб знову запросити всіх, скинь підтвердження та перевір умови.|Усі заявки збережуться. Кожен запрошений має відповісти знову. Замовлення автоматично не оформлюється.|Новий строк відповіді|Почати новий раунд|Було|Зараз|Строк підготовки (дні)',
 fi:'Kierros|Aiemmat kierrokset|Valittu tarjous|Muutokset kierroksen jälkeen|Yksikköhinta|Toimitus|Nouto|Nouto tai toimitus|Vähintään|Saatavilla|Voimassa asti|Vastaa viimeistään|Ilmoitettu määrä|Osallistujia|Vahvistanut|Ei vastausta|Kieltäytynyt|Vahvistukset nollattu|Tarjous peruttu|Osto peruttu|Järjestäjä ilmoitti tilauksesta|Pienempi ryhmä kutsuttu|Tarkista nykyinen kierros päivittämällä tiedot.|Kierrosten historia ei ole saatavilla.|Vastausaika on päättynyt.|Jokainen kierros vaatii uuden vastauksen. Aiemmat vastaukset eivät siirry.|Mukana ovat vain viimeksi vahvistaneet.|Et ole mukana tällä kierroksella. Sinun ei tarvitse vastata.|Pyydä uusi vastaus vain vahvistaneilta|Jos haluat kutsua kaikki uudelleen, nollaa vahvistukset ja tarkista ehdot.|Kaikki ilmoittautumiset säilyvät. Jokaisen kutsutun on vastattava uudelleen. Tilausta ei tehdä automaattisesti.|Uusi vastausaika päättyy|Aloita uusi kierros|Ennen|Nyt|Toimitusaika (päivää)',
 bs:'Krug|Prethodni krugovi|Odabrana ponuda|Promjene od kruga|Cijena po jedinici|Dostava|Lično preuzimanje|Lično preuzimanje ili dostava|Minimum|Dostupno|Vrijedi do|Odgovori do|Prijavljena količina|Učesnici|Potvrdili|Bez odgovora|Odbili|Potvrde poništene|Ponuda povučena|Kupovina otkazana|Organizator je prijavio narudžbu|Pozvana manja grupa|Osvježi podatke za provjeru trenutnog kruga.|Historija krugova nije dostupna.|Rok za odgovor je istekao.|Svaki krug zahtijeva novi odgovor. Prethodni odgovori se ne prenose.|Uključeni su samo oni koji su prošli put potvrdili.|Ne učestvuješ u ovom krugu. Ne trebaš odgovoriti.|Ponovo pitaj samo one koji su potvrdili|Za novi poziv svima poništi potvrde i provjeri uslove.|Sve prijave ostaju sačuvane. Svako ko dobije poziv mora ponovo odgovoriti. Narudžba se ne šalje automatski.|Novi rok za odgovor|Pokreni novi krug|Prije|Sada|Rok isporuke (dani)',
 es:'Ronda|Rondas anteriores|Oferta elegida|Cambios desde la ronda|Precio unitario|Envío|Recogida|Recogida o envío|Mínimo|Disponible|Válida hasta|Responder antes del|Cantidad solicitada|Participantes|Confirmaron|Sin respuesta|Rechazaron|Confirmaciones reiniciadas|Oferta retirada|Compra cancelada|Pedido comunicado por la organización|Se invitó a un grupo más pequeño|Actualiza los datos para comprobar la ronda actual.|El historial de rondas no está disponible.|Terminó el plazo para responder.|Cada ronda requiere una nueva respuesta. Las anteriores no se mantienen.|Solo participan quienes confirmaron la última vez.|No participas en esta ronda. No tienes que responder.|Volver a preguntar solo a quienes confirmaron|Para volver a invitar a todo el grupo, reinicia las confirmaciones y revisa las condiciones.|Se conservan todas las solicitudes. Cada persona invitada debe volver a responder. No se hace ningún pedido automáticamente.|Nuevo plazo de respuesta|Iniciar otra ronda|Antes|Ahora|Plazo de entrega (días)',
 ar:'الجولة|الجولات السابقة|العرض المختار|التغييرات منذ الجولة|سعر الوحدة|التوصيل|الاستلام الشخصي|الاستلام الشخصي أو التوصيل|الحد الأدنى|المتاح|العرض سارٍ حتى|آخر موعد للرد|الكمية المطلوبة|المشاركون|أكدوا|بلا رد|رفضوا|أُعيد ضبط التأكيدات|سُحب العرض|أُلغي الشراء|أبلغ المنظم عن تقديم الطلب|دُعيت مجموعة أصغر|حدّث البيانات للتحقق من الجولة الحالية.|سجل الجولات غير متاح.|انتهت مهلة الرد.|كل جولة تتطلب ردًا جديدًا. لا تُنقل الردود السابقة.|تقتصر هذه الجولة على من أكدوا في المرة السابقة.|لست ضمن هذه الجولة. لا يلزمك الرد.|اطلب ردًا جديدًا ممن أكدوا فقط|لدعوة الجميع مجددًا، أعد ضبط التأكيدات وراجع الشروط.|تبقى جميع طلبات المشاركة محفوظة. يجب على كل مدعو الرد من جديد. لا يتم تقديم طلب شراء تلقائيًا.|الموعد الجديد للرد|بدء جولة جديدة|سابقًا|الآن|مدة التجهيز (بالأيام)',
 fa:'دور|دورهای قبلی|پیشنهاد انتخاب‌شده|تغییرات از دور|قیمت واحد|ارسال|دریافت حضوری|دریافت حضوری یا ارسال|حداقل|موجود|معتبر تا|مهلت پاسخ|مقدار درخواستی|شرکت‌کنندگان|تأیید کردند|بی‌پاسخ|رد کردند|تأییدها بازنشانی شدند|پیشنهاد پس گرفته شد|خرید لغو شد|برگزارکننده ثبت سفارش را گزارش کرد|گروه کوچک‌تری دعوت شد|برای بررسی دور فعلی داده‌ها را به‌روز کن.|تاریخچهٔ دورها در دسترس نیست.|مهلت پاسخ تمام شد.|هر دور به پاسخ تازه نیاز دارد. پاسخ‌های قبلی منتقل نمی‌شوند.|فقط کسانی که بار قبل تأیید کردند در این دور هستند.|در این دور شرکت نداری. نیازی به پاسخ نیست.|فقط از کسانی که تأیید کردند دوباره بپرس|برای دعوت دوباره از همه، تأییدها را بازنشانی کن و شرایط را بررسی کن.|همهٔ درخواست‌ها حفظ می‌شوند. هر فرد دعوت‌شده باید دوباره پاسخ دهد. سفارشی خودکار ثبت نمی‌شود.|مهلت تازه برای پاسخ|شروع دور تازه|قبلاً|اکنون|مدت آماده‌سازی (روز)',
 so:'Wareegga|Wareegyadii hore|Soo jeedinta la doortay|Isbeddelladii ka dambeeyay wareegga|Qiimaha halkii unug|Gaarsiinta|Soo qaadasho|Soo qaadasho ama gaarsiin|Ugu yaraan|La heli karo|Wuxuu soconayaa ilaa|Ka jawaab ugu dambayn|Tirada la codsaday|Ka qaybgalayaasha|Xaqiijiyay|Aan jawaabin|Diiday|Xaqiijinnadii dib ayaa loo bilaabay|Soo jeedintii waa laga noqday|Iibka waa la joojiyay|Qabanqaabiyaha ayaa sheegay inuu dalbaday|Koox ka yar ayaa la casuumay|Cusboonaysii xogta si aad u hubiso wareegga hadda.|Taariikhda wareegyada lama heli karo.|Waqtigii jawaabtu waa dhammaaday.|Wareeg kasta wuxuu u baahan yahay jawaab cusub. Jawaabihii hore looma wareejiyo.|Keliya kuwii xaqiijiyay markii hore ayaa ku jira.|Kuma jirtid wareeggan. Uma baahnid inaad ka jawaabto.|Mar kale weydii keliya kuwii xaqiijiyay|Si aad mar kale qof walba u casuunto, dib u bilow xaqiijinta oo hubi shuruudaha.|Codsiyada oo dhan waa la haynayaa. Qof kasta oo la casuumay waa inuu mar kale ka jawaabaa. Wax si toos ah looma dalbado.|Waqtiga cusub ee jawaabta|Bilow wareeg cusub|Hore|Hadda|Waqtiga diyaarinta (maalmo)',
 ku:'Dor|Dorên berê|Pêşniyara hilbijartî|Guhertin ji dorê ve|Bihayê yekîneyê|Gihandin|Wergirtina bi xwe|Wergirtina bi xwe an gihandin|Herî kêm|Heyî|Derbasdar heta|Bersiv bide heta|Mîqdara daxwazkirî|Beşdar|Piştrast kirin|Bê bersiv|Red kirin|Piştrastkirin hatin sifirkirin|Pêşniyar hat vekişandin|Kirîn hat betalkirin|Organîzator ragihand ku sipariş kir|Komeke biçûktir hat vexwendin|Ji bo kontrolkirina dora niha daneyan nû bike.|Dîroka doran berdest nîne.|Dema bersivê qediya.|Ji bo her dorê bersiveke nû pêwîst e. Bersivên berê nayên veguhastin.|Tenê kesên ku cara berê piştrast kirin di vê dorê de ne.|Tu ne di vê dorê de yî. Ne hewce ye ku tu bersiv bidî.|Tenê ji kesên ku piştrast kirin careke din bipirse|Ji bo ku tu hemûyan dîsa vexwînî, piştrastkirinan sifir bike û şertan kontrol bike.|Hemû daxwaz tên parastin. Divê her kesê vexwendî dîsa bersiv bide. Sipariş bixweber nayê kirin.|Dema nû ya bersivê|Doreke nû dest pê bike|Berê|Niha|Dema amadekirinê (roj)'
};
const rows=(list,id)=>Array.isArray(list)?list.filter(x=>x?.cooperation_id===id):[];
const single=list=>list.length===1?list[0]:null;
const positiveInteger=x=>Number.isSafeInteger(x)&&x>0;
const reasons=['reset','withdrawn','cancelled','ordered','reopened'];
const historyFor=(data,id)=>rows(data.purchaseRounds,id).filter(r=>positiveInteger(r.round_number)&&reasons.includes(r.reason));
function localMinute(at){
 const d=new Date(at);
 return new Date(at-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
}

// The current group is the frozen response set, not the full pledge list.
// The latter can include members left out of a previous smaller round.
function current({coop,data,now=Date.now(),online,demo=false}){
 const journey=globalThis.FolkoopPurchaseJourney,id=coop.id;
 if(!id||coop.kind!=='purchase'||!['open','active'].includes(coop.status)||!Number.isFinite(now)||
    (!demo&&!journey.fresh(data,now,online)))return null;
 const process=single(rows(data.purchaseProcess,id)),choice=single(rows(data.purchaseChoice,id));
 const offer=single(rows(data.purchaseOffers,id).filter(x=>x.id===choice?.offer_id));
 if(!positiveInteger(process?.round_number))return null;
 const visible=journey.validOffer(offer,now)&&!offer.hidden&&Array.isArray(data.blocks??[])&&
  !data.blocks?.some(b=>b?.target_id===offer.provider_id)&&Array.isArray(data.partialLoad??[])&&
  !data.partialLoad?.some(k=>['blocks','fk_blocks'].includes(k));
 if(process.stage==='offer_selected')return visible?{offer}:null;
 // A simultaneous reset can make the archive newer than the live rows.
 if(process.stage!=='confirming'||!process.round_token||
    historyFor(data,id).some(r=>r.round_number>=process.round_number))return null;
 const deadline=journey.deadlineAt(process.confirmation_deadline);
 const answers=rows(data.purchaseConfirmations,id),pledges=rows(data.commitments,id),members=rows(data.coopMembers,id);
 if(!Number.isFinite(deadline)||!globalThis.FolkoopSharedProgress.purchaseSnapshot(pledges,answers,members,process))return null;
 const confirmed=answers.filter(x=>x.decision==='confirmed');
 const volume=journey.quantityTotal(confirmed),total=journey.quantityTotal(answers);
 const expired=deadline<now,pending=answers.some(x=>x.decision==='pending');
 const eligible=!demo&&Array.isArray(data.purchaseRounds)&&visible&&expired&&pending&&
  volume>=Number(offer.min_quantity)&&(offer.available_quantity===null||volume<=Number(offer.available_quantity));
 return {offer:visible?offer:null,answers,confirmed,volume,total,expired,pending,eligible,now};
}

function canReopen({coop,data,now,online,demo}){
 return !demo&&current({coop,data,now,online})?.eligible===true;
}

function render(args){
 const {coop,data,user,member,demo,owner,escape:e,formatWhen,language,draft}=args;
 if(!member||!user?.id||!coop?.id||coop.kind!=='purchase'||
    !rows(data.coopMembers,coop.id).some(x=>x.user_id===user.id))return '';
 const p=single(rows(data.purchaseProcess,coop.id));
 const history=historyFor(data,coop.id);
 const active=p?.stage==='confirming',selected=p?.stage==='offer_selected';
 if(!history.length&&!active&&!positiveInteger(p?.round_number)&&data.purchaseRounds!==null)return '';

 const lang=Object.hasOwn(copy,language)?language:'en';
 const values=copy[lang].split('|'),t=Object.fromEntries(labels.map((k,i)=>[k,e(values[i])]));
 const numbers=new Intl.NumberFormat(lang,{maximumFractionDigits:3});
 const num=x=>numbers.format(Number(x));
 const numeric=x=>['number','string'].includes(typeof x)&&/^\d+(?:\.\d+)?$/.test(String(x))&&Number.isFinite(Number(x));
 const qty=(x,unit)=>numeric(x)&&unit?`<bdi>${num(x)} ${e(unit)}</bdi>`:'—';
 const money=(x,r,perUnit=false)=>numeric(x)&&/^[A-Z]{3}$/.test(r.currency)&&(!perUnit||r.unit)
  ?`<bdi>${num(x)} ${e(r.currency)}${perUnit?' / '+e(r.unit):''}</bdi>`:'—';
 const when=x=>Number.isFinite(globalThis.FolkoopPurchaseJourney.deadlineAt(x))?`<bdi>${e(formatWhen(x))}</bdi>`:'—';
 const fields=r=>({
  price:money(r.unit_price,r,true)+(r.price_tiers?.length?' · '+globalThis.FolkoopVolumePrices.schedule(r,r.unit,lang,e):''),
  delivery:r.delivery_mode==='pickup'?t.pickup:['both','delivery'].includes(r.delivery_mode)?t[r.delivery_mode]+' '+money(r.delivery_fee,r):'—',
  minimum:qty(r.min_quantity,r.unit),maximum:qty(r.available_quantity,r.unit),
  lead:Number.isInteger(r.lead_time_days)&&r.lead_time_days>=0?num(r.lead_time_days):null,
  valid:r.valid_until?`<bdi>${e(r.valid_until)}</bdi>`:'—',
  deadline:when(r.confirmation_deadline)
 });
 const counts=(label,count)=>t[label]+' '+(Number.isSafeInteger(count)&&count>=0?num(count):'—');
 const previous=history[0];
 function closed(r){
  const f=fields(r);
  return `<li data-closed-round="${r.round_number}">
   <strong>${t.round} ${num(r.round_number)} · ${t[r.reason]}</strong> · ${when(r.closed_at)}${reasonLine(lang,r.selection_reason)}
   <p>${r.reason==='ordered'&&r.price_tiers?.length&&r.effective_unit_price!=null?'<strong data-final-price>'+money(r.effective_unit_price,r,true)+'</strong> · '+t.price+' '+f.price:f.price} · ${f.delivery}${f.lead!==null?' · '+t.lead+' '+f.lead:''} · ${t.minimum} ${f.minimum} · ${t.maximum} ${f.maximum} · ${t.valid} ${f.valid}</p>
   <p>${t.deadline} ${f.deadline} · ${counts('participants',r.round_size)} · ${t.quantity} ${qty(r.pledged_quantity,r.unit)}</p>
   <p>${counts('confirmed',r.confirmed_count)} (${qty(r.confirmed_quantity,r.unit)}) · ${counts('pending',r.pending_count)} · ${counts('declined',r.declined_count)}</p>
  </li>`;
 }
 function changes(f){
  if(!previous||previous.round_number!==p.round_number-(active?1:0))return '';
  const old=fields(previous);
  const sameDelivery=[old.delivery,f.delivery].every(v=>v.startsWith(t.delivery+' '));
  const value=(k,v)=>k==='delivery'&&sameDelivery?v.slice(t.delivery.length+1):v;
  const keys=Object.keys(f).filter(k=>(active||k!=='deadline')&&old[k]!==null&&f[k]!==null&&old[k]!==f[k]);
  if(!keys.length)return '';
  return `<details data-round-changes><summary>${t.changes} ${num(previous.round_number)} (${num(keys.length)})</summary>
   <dl>${keys.map(k=>`<div><dt>${t[k]}</dt><dd>${t.before} ${value(k,old[k])}</dd><dd>${t.now} ${value(k,f[k])}</dd></div>`).join('')}</dl></details>`;
 }
 function proposal(s){
  if(!owner||user.id!==coop.owner_id||demo||!s.expired||!s.pending)return '';
  const reset=`<p class="meta">${t.everyone}</p>`;
  if(!s.eligible)return reset;
  const volume=Math.round(s.volume*1000);
  const modes=s.offer.delivery_mode==='both'?['delivery','pickup']:[s.offer.delivery_mode];
  const prices=modes.map(mode=>{
   const unit=globalThis.FolkoopPurchaseJourney.quote(s.offer,volume,1000,mode);
   const group=globalThis.FolkoopPurchaseJourney.quote(s.offer,volume,volume,mode);
   if(!unit||!group)return '';
   const basis={...s.offer,unit:coop.unit};
   return `<p data-proposal-cost="${mode}">${t[mode]} ≈ <strong>${money(group.cents/100,basis)}</strong> · ${money(unit.cents/100,basis,true)}</p>`;
  }).join('');
  return reset+`<form id="netPurchaseReopen" class="editor" aria-labelledby="netReopenTitle">
   <strong id="netReopenTitle">${t.invite}</strong>
   <p>${counts('participants',s.confirmed.length)} / ${num(s.answers.length)} · ${t.quantity} ${qty(s.volume,coop.unit)} / ${qty(s.total,coop.unit)}</p>
   ${prices}<p id="netReopenNotice">${t.preserved}</p>
   ${reasonSelect(lang,draft,s.offer.delivery_mode)}
   <label>${t.due}<input name="deadline" type="datetime-local" required min="${localMinute(s.now+60000)}" max="${localMinute(s.now+90*86400000)}" value="${e(draft?.deadline||'')}"></label>
   <button class="button" type="submit" aria-describedby="netReopenNotice">${t.propose}</button>
  </form>`;
 }

 let html='';
 if(!Array.isArray(data.purchaseRounds)||(active&&!positiveInteger(p.round_number))||
    (positiveInteger(p?.round_number)&&!previous&&(!active||p.round_number>1)))html+=`<p class="meta">${t.unavailable}</p>`;
 if((active||selected&&previous)&&positiveInteger(p.round_number)){
  const s=current(args);
  if(!s)html+=`<p data-round-refresh>${t.stale}</p>`;
  else{
   const f=fields({...s.offer,unit:coop.unit,confirmation_deadline:p.confirmation_deadline});
   if(!s.offer)html+=`<p data-round-refresh>${t.stale}</p>`;
   if(active){
    const excluded=p.round_subset&&!s.answers.some(a=>a.user_id===user.id);
    html+=`<p data-current-round="${p.round_number}"><strong>${t.round} ${num(p.round_number)}</strong> · ${f.price} · ${t.deadline} ${f.deadline}${s.expired?' · '+t.expired:''}</p>`;
    html+=reasonLine(lang,p.selection_reason);
    if(p.round_subset)html+=`<p>${t.subset} ${counts('participants',p.round_size)} · ${qty(s.total,coop.unit)}</p>`;
    if(excluded)html+=`<p data-round-excluded><strong>${t.excluded}</strong></p>`;
   }else html+=`<p><strong>${t.selected}</strong> · ${f.price}</p>`;
   if(previous||p.round_number>1)html+=`<p class="meta">${t.consent}</p>`;
   if(s.offer)html+=changes(f);
   html+=proposal(s);
  }
 }
 if(previous)html+=`<details data-round-history><summary>${t.history} (${num(history.length)})</summary><ol>${history.map(closed).join('')}</ol></details>`;
 return html?`<section class="purchase-rounds" data-purchase-rounds aria-label="${active?t.round:t.history}">${html}</section>`:'';
}
globalThis.FolkoopPurchaseRounds=Object.freeze({render,canReopen,reasonSelect});
})();
