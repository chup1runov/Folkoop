// Derived only from the viewer's accessible purchase snapshot. No local ledger.
(()=>{
'use strict';
const copy={
 ru:'Моя выгода|Скидка по полученным заказам|Можно сэкономить ещё|Заказано, ещё не получено|До следующей цены|Скидку считаем от базовой цены поставщика за вашу долю без доставки. Учитываем только отмеченное вами получение. Оплату не проверяем.|Здесь появятся закупки, когда вы укажете свою долю и группа выберет предложение.|Не удалось загрузить расчёт. Попробуйте обновить.|Обновите данные, чтобы увидеть актуальные цены.|Открыть закупку|Другие закупки|При следующей скидке сравниваем две суммы за вашу долю. Если есть выбор, считаем с доставкой.|К закупкам|Пример Муры',
 sv:'Mina besparingar|Rabatt på mottagna varor|Möjlig extra besparing|Beställt, ännu inte mottaget|Till nästa prisnivå|Vi jämför din andel med leverantörens grundpris utan frakt. Bara varor du markerat som mottagna räknas. Betalning kontrolleras inte.|Här visas köp när du har angett din mängd och gruppen valt ett erbjudande.|Beräkningen kunde inte hämtas. Försök igen.|Uppdatera för aktuella priser.|Öppna köpet|Övriga köp|Vi jämför kostnaden för samma mängd vid nästa rabatt. Vid valfri frakt räknar vi med leverans.|Till inköpen|Muras exempel',
 en:'My savings|Discount on items received|Possible extra savings|Ordered, not received yet|To the next price break|We compare your share with the supplier’s base price before delivery. Only items you marked as received count. Payment is not verified.|Purchases appear once you enter your quantity and the group chooses an offer.|Could not load savings. Please refresh.|Refresh for current prices.|Open purchase|Other purchases|We compare the same share at the next discount. If both options exist, we include delivery.|Browse purchases|Mura’s example',
 uk:'Моя вигода|Знижка на отримане|Можна заощадити ще|Замовлено, ще не отримано|До наступної ціни|Порівнюємо вашу частку з базовою ціною постачальника без доставки. Рахуємо лише позначене вами отримання. Оплату не перевіряємо.|Закупівлі з’являться, коли ви вкажете кількість і група вибере пропозицію.|Не вдалося завантажити розрахунок. Оновіть сторінку.|Оновіть дані для актуальних цін.|Відкрити закупівлю|Інші закупівлі|Порівнюємо ту саму частку за наступною ціною. Якщо є вибір, рахуємо з доставкою.|До закупівель|Приклад Мури',
 fi:'Omat säästöt|Alennus vastaanotetuista tuotteista|Mahdollinen lisäsäästö|Tilattu, ei vielä saatu|Seuraavaan hintatasoon|Vertaamme osuuttasi toimittajan perushintaan ilman toimitusta. Vain vastaanotetuiksi merkitsemäsi tuotteet lasketaan. Maksua ei tarkisteta.|Ostot näkyvät kun olet ilmoittanut määrän ja ryhmä on valinnut tarjouksen.|Laskelmaa ei voitu ladata. Päivitä sivu.|Päivitä hinnat.|Avaa osto|Muut ostot|Vertaamme samaa osuutta seuraavaan hintaan. Jos voit valita, laskemme toimituksen mukaan.|Ostoihin|Muran esimerkki',
 es:'Mi ahorro|Descuento en lo recibido|Ahorro adicional posible|Pedido, aún sin recibir|Hasta el siguiente precio|Comparamos tu parte con el precio base del proveedor sin envío. Solo cuenta lo que marcaste como recibido. No verificamos el pago.|Verás compras al indicar tu cantidad y elegir el grupo una oferta.|No se pudo cargar el cálculo. Inténtalo otra vez.|Actualiza para ver precios vigentes.|Abrir compra|Otras compras|Comparamos tu misma cantidad con el próximo descuento. Si puedes elegir, incluimos el envío.|Ver compras|Ejemplo de Mura',
 bs:'Moja ušteda|Popust na primljenu robu|Moguća dodatna ušteda|Naručeno, još nije primljeno|Do sljedeće cijene|Vaš dio poredimo sa osnovnom cijenom dobavljača bez dostave. Računamo samo ono što ste označili kao primljeno. Ne provjeravamo uplatu.|Kupovine se prikazuju kada navedete količinu i grupa odabere ponudu.|Obračun se nije učitao. Pokušajte ponovo.|Osvježite cijene.|Otvori kupovinu|Ostale kupovine|Poredimo istu količinu uz sljedeći popust. Ako postoji izbor, uključujemo dostavu.|Na kupovine|Murin primjer',
 ar:'توفيري|الخصم على ما استلمته|توفير إضافي محتمل|طلبات لم تستلمها بعد|حتى السعر التالي|نقارن حصتك بسعر المورّد الأساسي دون التوصيل. نحسب فقط ما أكدت استلامه. لا نتحقق من الدفع.|تظهر المشتريات بعد تحديد كميتك واختيار المجموعة عرضًا.|تعذر تحميل الحساب. حاول التحديث.|حدّث لرؤية الأسعار الحالية.|فتح الشراء|مشتريات أخرى|نقارن حصتك نفسها عند الخصم التالي. نحسب التوصيل إذا أتيح الخياران.|عرض المشتريات|مثال مورا',
 fa:'صرفه‌جویی من|تخفیف کالای دریافتی|صرفه‌جویی بیشتر احتمالی|سفارش داده شده و هنوز دریافت نشده|تا قیمت بعدی|سهم شما را با قیمت پایه فروشنده بدون ارسال می‌سنجیم. فقط مواردی که دریافتشان را تأیید کرده‌اید حساب می‌شود. پرداخت بررسی نمی‌شود.|پس از تعیین مقدار و انتخاب پیشنهاد گروه، خریدها اینجا نمایش داده می‌شوند.|محاسبه بارگیری نشد. دوباره تلاش کنید.|برای قیمت جدید صفحه را تازه کنید.|باز کردن خرید|خریدهای دیگر|همان سهم را با تخفیف بعدی مقایسه می‌کنیم. اگر حق انتخاب دارید، ارسال را حساب می‌کنیم.|دیدن خریدها|نمونه مورا',
 so:'Kaydkayga|Qiimo dhimista alaabta la helay|Kayd dheeraad ah oo suurtagal ah|La dalbaday, weli lama helin|Ilaa qiimaha xiga|Waxaan saamigaaga la barbar dhignaa qiimaha aasaasiga ah ee iibiyaha oo aan gaadiid ku jirin. Waxa keliya ee aad sheegtay inaad heshay ayaa la xisaabiyaa. Lacag bixinta lama hubiyo.|Iibsiyadu waxay muuqdaan marka aad qorto tirada oo kooxdu doorato dalab.|Xisaabta lama helin. Isku day mar kale.|Cusboonaysii qiimaha.|Fur iibsiga|Iibsiyo kale|Waxaan isbarbar dhignaa saami isku mid ah marka qiimuhu dhaco. Haddii aad dooran karto, gaadiidka waan ku daraynaa.|Eeg iibsiyada|Tusaalaha Mura',
 ku:'Teserûfa min|Daxistina tiştên wergirtî|Teserûfa zêde ya gengaz|Hat ferman kirin, hêj nehatiye wergirtin|Heta bihayê din|Em para te bi bihayê bingehîn ê dabînker re bê veguhastin didin ber hev. Tenê tiştên ku te wergirtina wan piştrast kiriye tên hejmartin. Em dravdanê venakolin.|Dema ku tu mîqdarê binivîsî û kom pêşniyarekê hilbijêre, kirîn dê xuya bibin.|Hesab nehat barkirin. Dîsa biceribîne.|Ji bo bihayên nû nû bike.|Kirînê veke|Kirînên din|Em heman parê bi daxistina din re didin ber hev. Heke hilbijartin hebe, em veguhastinê jî dihesibînin.|Ber bi kirînan|Mînaka Mûra'
};
const words=lang=>(copy[lang]||copy.en).split('|');
const V=globalThis.FolkoopVolumePrices;
const route=()=>globalThis.location?.hash==='#/me/savings';

function item(row,now){
 const {id,title,unit,basis,currency}=row;
 const mine=V.units(row.quantity),volume=V.units(row.volume),base=V.cents(row.unit_price);
 if(![id,title,unit].every(v=>typeof v==='string'&&v.trim())||!mine||!volume||mine>volume||!base||typeof currency!=='string'||
    !/^[A-Z]{3}$/.test(currency))return;
 const common={id,title,unit,basis,currency,mine,volume,base};
 const quote=globalThis.FolkoopPurchaseJourney.quote;
 if(basis==='received'||basis==='ordered'){
  const rate=V.cents(row.rate);
  if(!rate||rate>base)return;
  // Round each extended amount, not the unit discount times the quantity.
  const goods=price=>quote({unit_price:price},volume,mine,'pickup')?.goods;
  const before=goods(row.unit_price),after=goods(row.rate);
  if(!before||!after)return;
  return {...common,group:basis,rate,before,after,amount:before-after};
 }
 const label={pledged:1,confirmed:2,if_confirm:3}[basis];
 if(!Number.isInteger(label)||!V.valid(row)||!['both','delivery','pickup'].includes(row.delivery_mode)||
    V.cents(row.delivery_fee)===null||row.available_quantity!==null&&volume>V.units(row.available_quantity))return;
 const expires=row.valid_until===null?Infinity:Date.parse(row.valid_until)+86400000;
 const deadline=row.deadline===null?Infinity:Date.parse(row.deadline);
 const until=Math.min(expires,deadline);
 if(!(until>now))return;
 const min=V.units(row.min_quantity),short=volume<min;
 const target=short?min:row.price_tiers?.map(t=>V.units(t.min_quantity)).find(n=>n>volume);
 const rate=V.rate(row,volume),mode=row.delivery_mode==='pickup'?'pickup':'delivery';
 const current={...common,rate,mode,until,label,group:'other'};
 if(!target)return {...current,state:'best'};
 const step={...current,target,gap:target-volume,next:V.rate(row,target)};
 if(basis!=='pledged'){
  const potential=V.units(row.potential);
  if(!potential||potential<volume)return;
  if(target>potential)return {...step,state:'locked'};
 }
 if(short)return {...step,state:'minimum'};
 const before=quote(row,volume,mine,mode),after=quote(row,target,mine,mode);
 if(!before||!after||before.cents<after.cents)return;
 return {...step,group:'next',before:before.cents,after:after.cents,amount:before.cents-after.cents,
  goods:before.goods-after.goods,delivery:before.delivery-after.delivery};
}

function report(rows,now=Date.now()){
 if(!Array.isArray(rows))return null;
 const seen=new Set(),groups={received:[],ordered:[],next:[],other:[]};
 const totals={received:new Map(),next:new Map()};
 let until=Infinity;
 for(const raw of rows){
  const r=raw&&item(raw,now);
  // A repeated lot or invalid snapshot must not turn into a plausible total.
  if(!r||seen.has(r.id))return null;
  seen.add(r.id);
  if(r.until)until=Math.min(until,r.until);
  groups[r.group].push(r);
  const sums=totals[r.group];
  if(sums){
   const sum=(sums.get(r.currency)||0)+r.amount;
   if(!Number.isSafeInteger(sum)||sum>Number.MAX_SAFE_INTEGER/100)return null;
   sums.set(r.currency,sum);
  }
 }
 // Kilograms and cubic metres cannot be sorted by absolute quantity.
 groups.next.sort((a,b)=>a.gap/a.target-b.gap/b.target||a.title.localeCompare(b.title));
 return {groups,totals,until};
}

const icon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4h8l10 10-7 7L3 10z"/><circle cx="7.5" cy="8" r="1"/></svg>';
function link(lang){
 return '<a class="savings-link" href="#/me/savings">'+icon+words(lang)[0]+'<span aria-hidden="true">›</span></a>';
}

function render({rows,loadedAt,pending='',demo,lang,escape:e,profile,refresh,now=Date.now()}){
 const t=words(lang),v=V.terms(lang),c=globalThis.FolkoopPurchaseComparison.terms(lang);
 const n=new Intl.NumberFormat(lang,{maximumFractionDigits:3});
 const m=new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2});
 const cash=(x,currency)=>'<bdi>'+(x%100?m:n).format(x/100)+' '+e(currency)+'</bdi>';
 const back='<a href="#/me"><span aria-hidden="true">‹</span> '+e(profile)+'</a>';
 const reload=demo?'<small>'+t[13]+'</small>':'<button type="button" data-net="refresh">'+e(refresh)+'</button>';
 const head='<section class="my-savings" data-savings><div class="savings-top">'+back+reload+'</div><h2>'+t[0]+'</h2>';
 const browse='<a class="savings-browse" data-savings-browse href="#/together">'+t[12]+'</a>';
 if(pending)return head+'<p data-purchase-loading role="status" aria-busy="true">'+e(pending)+'</p></section>';
 const model=report(rows,now);
 const until=demo?Infinity:Math.min(model?.until??Infinity,(loadedAt||0)+60000);
 if(!model||until<=now||!demo&&globalThis.navigator?.onLine===false)
  return head+'<p role="status">'+t[model?8:7]+'</p>'+browse+'</section>';
 if(!rows.length)return head+'<p data-savings-empty>'+t[6]+'</p>'+browse+'</section>';
 const {groups,totals}=model;
 function metric(key,label){
  const sums=[...totals[key]].map(([cc,value])=>'<strong>'+cash(value,cc)+'</strong>').join('');
  return '<div data-savings-total="'+key+'"><span>'+label+'</span>'+(sums||'<strong>—</strong>')+'</div>';
 }
 function card(r){
  const q=x=>'<bdi>'+n.format(x/1000)+' '+e(r.unit)+'</bdi>',money=x=>cash(x,r.currency);
  const arrow=(a,b)=>'<bdi dir="ltr">'+a+' → '+b+'</bdi>';
  const badge=r.amount!=null?money(r.amount):r.state==='best'?v[5]:r.state==='locked'?v[7]:c[16];
  const heading='<span class="savings-heading"><b>'+e(r.title)+'</b><strong>'+badge+'</strong></span>';
  let detail='';
  if(r.label){
   detail='<span>'+c[r.label]+' · '+q(r.volume)+(r.target?' / '+q(r.target):'')+'</span>';
   if(r.target){
    detail+='<progress aria-label="'+e(c[14])+'" max="'+r.target+'" value="'+r.volume+'"></progress>'+
     '<span class="savings-gap">'+v[1]+' '+q(r.gap)+' · '+money(r.next)+' / '+e(r.unit)+'</span>';
   }
   if(r.group==='next'){
    detail+='<span>'+c[11]+' · '+q(r.mine)+' · '+arrow(money(r.before),money(r.after))+'</span>'+
     '<small>'+v[3]+' '+money(r.goods)+' · '+(r.mode==='delivery'?v[4]+' '+money(r.delivery):c[7])+'</small>';
   }
  }else{
   detail='<span>'+q(r.mine)+' · '+arrow(money(r.base),money(r.rate))+' / '+e(r.unit)+'</span>'+
    '<small>'+c[11]+' · '+arrow(money(r.before),money(r.after))+'</small>'+
    (r.basis==='ordered'?'<small>'+v[6]+'</small>':'');
  }
  return '<button type="button" data-home="openCoop" data-id="'+e(r.id)+'" data-savings-item="'+r.group+'">'+heading+detail+
   '<span class="savings-open">'+t[9]+' <span aria-hidden="true">›</span></span></button>';
 }
 const list=(key,label)=>groups[key].length?'<section><h3>'+label+'</h3><div class="savings-list">'+groups[key].map(card).join('')+'</div></section>':'';
 return head+'<p role="status" data-savings-expired hidden>'+t[8]+'</p><div data-savings-content data-until="'+until+'">'+
  '<div class="savings-metrics">'+metric('received',t[1])+metric('next',t[2])+'</div>'+
  '<details><summary>'+v[10]+'</summary><p>'+t[5]+'</p><p>'+t[11]+' '+c[19]+'</p></details>'+
  list('next',t[4])+list('ordered',t[3])+list('received',t[1])+list('other',t[10])+'</div>'+browse+'</section>';
}
let timer;
function watch(){
 clearTimeout(timer);
 const node=globalThis.document?.querySelector('[data-savings-content]');
 if(!node||node.hidden)return;
 const until=Number(node.dataset.until);
 if(!Number.isFinite(until))return;
 if(until<=Date.now()||globalThis.navigator?.onLine===false){
  node.hidden=true;
  node.closest('[data-savings]').querySelector('[data-savings-expired]').hidden=false;
 }else timer=setTimeout(watch,until-Date.now()+1);
}
globalThis.addEventListener?.('offline',watch);
globalThis.addEventListener?.('pageshow',watch);
globalThis.document?.addEventListener?.('visibilitychange',watch);
globalThis.FolkoopSavings=Object.freeze({words,route,link,report,render,watch});
})();
