// Read-only scenarios. No offer changes, new replies or exchange rates.
(()=>{
'use strict';
const copy={
 en:'Compare suppliers|Pledged quantity|Confirmed quantity|If you confirm|Supplier|Item per unit|Delivery fee|Pickup|Delivery|Group total|Total per unit|Your share|Minimum|Maximum|Group quantity|Within limits|Below minimum|Above maximum|Valid through|Estimates only. Delivery is split by quantity. Pickup excludes your own travel.|No currency conversion.|Refresh to compare current offers.',
 ru:'Сравнить поставщиков|По заявкам|Подтверждено|Если вы подтвердите|Поставщик|Товар за единицу|Плата за доставку|Самовывоз|Доставка|Всего для группы|Итого за единицу|Ваша доля|Минимум|Максимум|Объём группы|В пределах условий|Меньше минимума|Больше максимума|Действует по|Расчёт примерный. Доставка делится по объёму. При самовывозе ваша поездка не учтена.|Без пересчёта валют.|Обновите данные для сравнения.',
 sv:'Jämför leverantörer|Anmäld mängd|Bekräftad mängd|Om du bekräftar|Leverantör|Varupris per enhet|Leveransavgift|Hämtning|Leverans|Totalt för gruppen|Totalt per enhet|Din andel|Minsta mängd|Största mängd|Gruppens mängd|Inom gränserna|För liten mängd|För stor mängd|Gäller till och med|Uppskattning. Leveransavgiften delas efter mängd. Egen resa vid hämtning ingår inte.|Ingen valutaomräkning.|Uppdatera för att jämföra aktuella erbjudanden.',
 uk:'Порівняти постачальників|За заявками|Підтверджено|Якщо ви підтвердите|Постачальник|Товар за одиницю|Плата за доставку|Самовивіз|Доставка|Разом для групи|Разом за одиницю|Ваша частка|Мінімум|Максимум|Обсяг групи|У межах умов|Менше мінімуму|Більше максимуму|Чинна до|Орієнтовний розрахунок. Доставку ділимо за обсягом. Вашу поїздку при самовивозі не враховано.|Без перерахунку валют.|Оновіть дані для порівняння.',
 es:'Comparar proveedores|Cantidad solicitada|Cantidad confirmada|Si confirmas|Proveedor|Precio por unidad|Gastos de envío|Recogida|Envío|Total del grupo|Total por unidad|Tu parte|Mínimo|Máximo|Cantidad del grupo|Dentro de los límites|Por debajo del mínimo|Por encima del máximo|Válido hasta|Estimación. El envío se reparte según la cantidad. La recogida excluye tu desplazamiento.|Sin conversión de divisas.|Actualiza para comparar las ofertas vigentes.',
 fi:'Vertaa toimittajia|Ilmoitettu määrä|Vahvistettu määrä|Jos vahvistat|Toimittaja|Tuotteen yksikköhinta|Toimitusmaksu|Nouto|Toimitus|Ryhmä yhteensä|Yhteensä yksikköä kohti|Oma osuutesi|Vähintään|Enintään|Ryhmän määrä|Rajojen sisällä|Alle vähimmäismäärän|Yli enimmäismäärän|Voimassa asti|Arvio. Toimitusmaksu jaetaan määrän mukaan. Nouto ei sisällä matkakulujasi.|Ei valuuttamuunnosta.|Päivitä tiedot vertaillaksesi voimassa olevia tarjouksia.',
 bs:'Uporedi dobavljače|Prijavljena količina|Potvrđena količina|Ako potvrdite|Dobavljač|Cijena po jedinici|Trošak dostave|Preuzimanje|Dostava|Ukupno za grupu|Ukupno po jedinici|Vaš dio|Minimum|Maksimum|Količina grupe|U granicama|Ispod minimuma|Iznad maksimuma|Važi do|Procjena. Trošak dostave dijeli se prema količini. Put do mjesta preuzimanja nije uračunat.|Bez preračunavanja valuta.|Osvježite podatke za poređenje važećih ponuda.',
 ar:'مقارنة المورّدين|الكمية المطلوبة|الكمية المؤكدة|إذا أكدت مشاركتك|المورّد|سعر السلعة للوحدة|رسوم التوصيل|استلام شخصي|توصيل|إجمالي المجموعة|الإجمالي للوحدة|حصتك|الحد الأدنى|الحد الأقصى|كمية المجموعة|ضمن الحدود|أقل من الحد الأدنى|أكثر من الحد الأقصى|ساري حتى|تقدير فقط. تُقسّم رسوم التوصيل حسب الكمية. لا يشمل الاستلام الشخصي تكاليف تنقلك.|دون تحويل العملات.|حدّث البيانات لمقارنة العروض السارية.',
 fa:'مقایسهٔ تأمین‌کنندگان|مقدار درخواستی|مقدار تأییدشده|اگر تأیید کنید|تأمین‌کننده|قیمت کالا برای هر واحد|هزینهٔ ارسال|تحویل حضوری|ارسال|جمع کل گروه|جمع هر واحد|سهم شما|حداقل|حداکثر|مقدار گروه|در محدوده|کمتر از حداقل|بیشتر از حداکثر|معتبر تا|برآورد اولیه است. هزینهٔ ارسال به نسبت مقدار تقسیم می‌شود. در تحویل حضوری هزینهٔ رفت‌وآمد شما لحاظ نشده است.|بدون تبدیل ارز.|برای مقایسهٔ پیشنهادهای معتبر، اطلاعات را تازه کنید.',
 so:'Isbarbar dhig alaab-qeybiyeyaasha|Tirada la codsaday|Tirada la xaqiijiyay|Haddii aad xaqiijiso|Alaab-qeybiye|Qiimaha halkii unug|Kharashka keenista|Soo qaadasho|Keenis|Wadarta kooxda|Wadarta halkii unug|Qaybtaada|Ugu yaraan|Ugu badnaan|Tirada kooxda|Xadka gudihiisa|Ka yar inta ugu yar|Ka badan inta ugu badan|Wuxuu dhacayaa|Waa qiyaas. Kharashka keenista waxaa loo qaybiyaa hadba tirada. Kharashka safarkaaga kuma jiro soo qaadashada.|Lacagaha lama kala beddelin.|Cusboonaysii si aad u barbar dhigto dalabyada jira.',
 ku:'Pêşkêşkeran berawird bike|Mîqdara daxwazkirî|Mîqdara pejirandî|Heke tu bipejirînî|Pêşkêşker|Bihayê her yekeyê|Mesrefa gihandinê|Xwehilgirtin|Gihandin|Tevahiya komê|Tevahî ji bo her yekeyê|Para te|Herî kêm|Herî zêde|Mîqdara komê|Di nav sînoran de|Kêmtir ji herî kêm|Zêdetir ji herî zêde|Derbasdar e heta|Ev texmîn e. Mesrefa gihandinê li gorî mîqdarê tê parvekirin. Di xwehilgirtinê de mesrefa rêya te ne di nav de ye.|Bê guhartina diravan.|Ji bo berawirdkirina pêşniyarên heyî nû bike.'
};
const difference={ru:'Разница для вас',en:'Difference for you',sv:'Skillnad för dig',uk:'Різниця для вас',fi:'Hintaero sinulle',es:'Diferencia para ti',bs:'Razlika za vas',ar:'الفرق في حصتك',fa:'تفاوت سهم شما',so:'Farqiga qaybtaada',ku:'Cudahiya para te'};
const units=x=>Math.round(Number(x)*1000);
const cents=x=>Math.round(Number(x)*100);
const id=x=>typeof x==='string'&&x.trim()!=='';
const distinct=(rows,key)=>new Set(rows.map(x=>x[key])).size===rows.length;
function basis({coop,data,user,member,demo,now,online},single=false){
 const journey=globalThis.FolkoopPurchaseJourney;
 if(!journey||!data||!Number.isFinite(now)||!member||!id(user?.id)||!id(coop?.id)||!id(coop.unit)||coop.kind!=='purchase'||!['active','open'].includes(coop.status))return;
 if(!demo&&(!journey.fresh(data,now,online)||data.partialLoad?.some(x=>['blocks','fk_blocks'].includes(x))))return;
 if(![data.purchaseProcess,data.purchaseOffers,data.commitments,data.coopMembers,data.purchaseConfirmations,data.blocks??[]].every(Array.isArray))return;
 const own=rows=>Array.isArray(rows)?rows.filter(x=>x?.cooperation_id===coop.id):[];
 const processes=own(data.purchaseProcess),process=processes[0],members=own(data.coopMembers);
 if(processes.length!==1||!members.some(x=>x.user_id===user.id)||!distinct(members,'user_id'))return;
 const blocked=new Set((data.blocks||[]).map(x=>x?.target_id));
 const offers=own(data.purchaseOffers).filter(o=>id(o.id)&&id(o.provider_id)&&!blocked.has(o.provider_id)&&!o.hidden&&journey.validOffer(o,now));
 if(offers.length<(single?1:2)||!distinct(offers,'provider_id')||!distinct(offers,'id'))return;
 const pledges=own(data.commitments),answers=own(data.purchaseConfirmations);
 let rows=pledges,label=1,until=demo?Infinity:data.loadedAt+59999;
 if(process.stage==='confirming'){
  const deadline=journey.deadlineAt(process.confirmation_deadline);
  if(!Number.isFinite(deadline)||!globalThis.FolkoopSharedProgress?.purchaseSnapshot?.(pledges,answers,members,process))return;
  // Preview the viewer’s own possible reply only. No pending peers are added.
  if(own(data.purchaseRounds||[]).some(r=>r.round_number>=process.round_number))return;
  const selected=own(data.purchaseChoice||[])[0]?.offer_id;
  const tiered=offers.some(o=>o.id===selected&&o.price_tiers?.length);
  const projected=x=>x.user_id===user.id&&now<=deadline&&(x.decision==='pending'||(tiered&&x.decision==='declined'));
  rows=answers.filter(x=>x.decision==='confirmed'||projected(x));
  label=rows.some(projected)?3:2;
  if(label===3)until=Math.min(until,deadline);
 }else{
  const users=new Set(members.map(x=>x.user_id));
  if(!['collecting','offer_selected'].includes(process.stage)||answers.length||
     !pledges.every(x=>id(x.user_id)&&users.delete(x.user_id)&&journey.quantityTotal([x])>0))return;
 }
 for(const o of offers)if(o.valid_until!==null)until=Math.min(until,Date.parse(o.valid_until)+86400000-1);
 const volume=rows.reduce((n,x)=>n+units(x.quantity),0);
 if((!volume&&!single)||!Number.isSafeInteger(volume))return;
 return {volume,mine:units(rows.find(x=>x.user_id===user.id)?.quantity||0),offers,label,until};
}
function render({coop,data,user,member,demo=false,language='en',name,escape:e,now=Date.now(),online=globalThis.navigator?.onLine!==false}){
 const scenario=basis({coop,data,user,member,demo,now,online});
 if(!scenario)return '';
 const {volume,mine,offers,label,until}=scenario;
 const lang=Object.hasOwn(copy,language)?language:'en',t=copy[lang].split('|'),fmt=new Intl.NumberFormat(lang);
 const qty=q=>'<bdi>'+fmt.format(q/1000)+' '+e(coop.unit)+'</bdi>';
 const money=(o,n)=>Number.isSafeInteger(n)&&n<=Number.MAX_SAFE_INTEGER/100?'<bdi>'+fmt.format(n/100)+' '+e(o.currency)+'</bdi>':'—';
 const range=o=>volume<units(o.min_quantity)?16:o.available_quantity!==null&&volume>units(o.available_quantity)?17:15;
 const row=(title,cell,attr='')=>'<tr'+attr+'><th scope="row">'+title+'</th>'+offers.map(o=>'<td>'+cell(o)+'</td>').join('')+'</tr>';
 function amount(o,key,mode){
  const quantity=key==='share'?mine:key==='unit'?1000:volume;
  return globalThis.FolkoopPurchaseJourney.quote(o,volume,quantity,mode)?.cents??null;
 }
 function costs(o,key){
  if(range(o)!==15)return '—';
  const modes=o.delivery_mode==='both'?['delivery','pickup']:[o.delivery_mode];
  return modes.map(mode=>{
   const pickup=mode==='pickup',total=amount(o,key,mode);
   if(total===null)return '—';
   const prefix=modes.length===1?'':'<small>'+t[pickup?7:8]+'</small> ';
   return '<span data-compare-mode="'+mode+'">'+prefix+money(o,total)+'</span>';
  }).join('');
 }
 const mixed=new Set(offers.map(x=>x.currency)).size>1;
 // Only compare two available options with the same unambiguous mode.
 let delta='';
 if(mine&&!mixed&&offers.length===2&&offers[0].delivery_mode!=='both'&&
    offers.every(o=>range(o)===15&&o.delivery_mode===offers[0].delivery_mode)){
  const shares=offers.map(o=>amount(o,'share',o.delivery_mode));
  if(shares.every(n=>Number.isSafeInteger(n)&&n<=Number.MAX_SAFE_INTEGER/100))
   delta='<p data-compare-difference>'+difference[lang]+' · <strong>'+money(offers[0],Math.abs(shares[0]-shares[1]))+'</strong></p>';
 }
 const columns=offers.map(o=>'<th scope="col"><bdi>'+e(name(o.provider_id)||'—')+'</bdi></th>').join('');
 const rows=row(t[5],o=>money(o,o.price_tiers?.length?(range(o)===15?globalThis.FolkoopVolumePrices.rate(o,volume):null):cents(o.unit_price)))+
  row(t[6],o=>o.delivery_mode==='pickup'?t[7]:money(o,cents(o.delivery_fee))+(o.delivery_mode==='both'?'<br>'+t[7]:''))+
  row(t[9],o=>costs(o,'group'),' data-compare-group')+row(t[10],o=>costs(o,'unit'))+
  (mine?row(t[11]+' · '+qty(mine),o=>costs(o,'share'),' data-compare-share'):'')+
  row(t[12],o=>qty(units(o.min_quantity)))+row(t[13],o=>o.available_quantity===null?'—':qty(units(o.available_quantity)))+
  row(t[14],o=>t[range(o)])+row(t[18],o=>o.valid_until?'<bdi>'+e(o.valid_until)+'</bdi>':'—');
 return '<section class="purchase-comparison" data-purchase-comparison data-until="'+until+'" data-compare-demo="'+String(!!demo)+'" data-compare-language="'+lang+'">'+
  '<h3>'+t[0]+'</h3><span role="status"></span><div><p>'+t[label]+' · <strong>'+qty(volume)+'</strong></p>'+delta+
  '<div class="comparison-table"'+(offers.length>2?' role="region" tabindex="0" aria-label="'+e(t[0])+'"':'')+'>'+
  '<table aria-label="'+e(t[0])+'"><thead><tr><th scope="col">'+t[4]+'</th>'+columns+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+
  '<p class="meta">'+t[19]+(mixed?' '+t[20]:'')+'</p></div></section>';
}
let timer;
function watch(){
 clearTimeout(timer);
 const card=globalThis.document?.querySelector?.('#networkPanel [data-purchase-comparison]');
 if(!card)return;
 const left=Number(card.dataset.until)-Date.now();
 if(left>=0&&(card.dataset.compareDemo==='true'||globalThis.navigator?.onLine!==false)){
  if(Number.isFinite(left))timer=setTimeout(watch,Math.min(left+1,2147483647));
  return;
 }
 card.querySelector('div').hidden=true;
 card.querySelector('[role="status"]').textContent=copy[card.dataset.compareLanguage].split('|')[21];
}
globalThis.addEventListener?.('offline',watch);
globalThis.addEventListener?.('pageshow',watch);
globalThis.document?.addEventListener?.('visibilitychange',watch);
globalThis.FolkoopPurchaseComparison=Object.freeze({render,watch,basis,terms:language=>(copy[language]||copy.en).split('|'),label:language=>(copy[language]||copy.en).split('|')[0]});
})();
