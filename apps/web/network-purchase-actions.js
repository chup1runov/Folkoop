// Private price watch and a read-only estimate for additional demand.
// The invitation contains only the visible lot ID. It grants no permissions.
(()=>{
'use strict';
const copy={
 ru:'Моя цена|Позвать друзей|Цена до|Один раз сообщим в FOLKOOP, когда группа подтвердит нужный объём. Цена без доставки.|Следить за ценой|Отключить|Жду цену до|Цена достигала|Проверьте текущие условия перед согласием.|Укажите цену не ниже|Общая заявка друзей|Введите количество больше нуля.|Максимум можно добавить|Дополнительная экономия|Копировать приглашение|Скопировано|Ссылка для участников FOLKOOP. Каждый сам решает, вступать ли.|Состав уже закрыт. Для друзей нужен новый раунд.|Пример Муры. Без отправки и реальной подписки.|До минимума осталось|Убрать|Мои цены|Сначала укажите свою долю, чтобы узнать личную экономию.|Открыть приглашение|Скопируйте текст вручную|Закупка недоступна|Нужен общий объём|Расчёт с друзьями|Давайте купим вместе! Посмотри условия в FOLKOOP.',
 en:'My price|Invite friends|Price up to|One alert in FOLKOOP when the group confirms enough. Delivery excluded.|Watch price|Stop watching|Watching up to|Price reached|Check current terms before agreeing.|Enter at least|How much will your friends take in total?|Enter a positive quantity.|You can add up to|Additional savings|Copy invitation|Copied|For FOLKOOP members. Everyone decides whether to join.|The group is locked. Friends can join a new round. Estimate only.|Mura’s example. No messages or real subscription.|Still needed for minimum|Dismiss|My prices|Enter your own share first to see personal savings.|Open invitation|Copy the text manually|Purchase unavailable|Group quantity needed|With friends|Let’s buy together! Check the terms in FOLKOOP.',
 sv:'Mitt pris|Bjud in vänner|Högsta pris|En avisering i FOLKOOP när gruppen bekräftar tillräcklig mängd. Frakt ingår inte.|Bevaka pris|Avsluta|Bevakar upp till|Priset nådde|Kontrollera aktuella villkor innan du godkänner.|Ange minst|Hur mycket vill dina vänner köpa totalt?|Ange en positiv mängd.|Du kan lägga till högst|Extra besparing|Kopiera inbjudan|Kopierad|För medlemmar i FOLKOOP. Alla väljer själva om de vill delta.|Gruppen är låst. Vänner kan delta i en ny omgång. Bara en beräkning.|Muras exempel. Inget skickas och ingen riktig bevakning skapas.|Kvar till minsta mängd|Ta bort|Mina priser|Ange din andel för att se din besparing.|Öppna inbjudan|Kopiera texten manuellt|Köpet är inte tillgängligt|Gruppen behöver|Med vänner|Ska vi köpa tillsammans? Se villkoren i FOLKOOP.',
 uk:'Моя ціна|Запросити друзів|Ціна до|Одне сповіщення у FOLKOOP, коли група підтвердить потрібний обсяг. Без доставки.|Стежити за ціною|Вимкнути|Чекаю ціну до|Ціна досягала|Перевірте актуальні умови перед згодою.|Вкажіть ціну від|Скільки загалом візьмуть друзі?|Вкажіть кількість більше нуля.|Можна додати до|Додаткова економія|Копіювати запрошення|Скопійовано|Для учасників FOLKOOP. Кожен вирішує сам.|Склад закрито. Друзі зможуть приєднатися в новому раунді. Лише розрахунок.|Приклад Мури. Без надсилання й реальної підписки.|До мінімуму бракує|Прибрати|Мої ціни|Вкажіть свою частку для розрахунку економії.|Відкрити запрошення|Скопіюйте текст вручну|Закупівля недоступна|Потрібний обсяг групи|Разом з друзями|Купімо разом! Умови у FOLKOOP.',
 es:'Mi precio|Invitar a amigos|Precio máximo|Un aviso en FOLKOOP cuando se confirme la cantidad necesaria. Sin envío.|Avisarme|Desactivar|Espero un precio de hasta|El precio llegó a|Comprueba las condiciones antes de aceptar.|Introduce al menos|¿Cuánto comprarán tus amigos en total?|Indica una cantidad positiva.|Puedes añadir hasta|Ahorro adicional|Copiar invitación|Copiado|Para miembros de FOLKOOP. Cada uno decide si participa.|Grupo cerrado. Tus amigos pueden entrar en otra ronda. Solo estimación.|Ejemplo de Mura. Sin envíos ni suscripción real.|Falta para el mínimo|Quitar|Mis precios|Indica tu parte para ver tu ahorro.|Abrir invitación|Copia el texto manualmente|Compra no disponible|Cantidad necesaria|Con amigos|¡Compremos juntos! Consulta las condiciones en FOLKOOP.',
 fi:'Oma hinta|Kutsu ystäviä|Enimmäishinta|Yksi ilmoitus FOLKOOPissa, kun ryhmä vahvistaa riittävän määrän. Ei toimitusta.|Seuraa hintaa|Lopeta|Tavoite enintään|Hinta oli|Tarkista nykyiset ehdot ennen hyväksyntää.|Anna vähintään|Kuinka paljon ystävät ostavat yhteensä?|Anna positiivinen määrä.|Voit lisätä enintään|Lisäsäästö|Kopioi kutsu|Kopioitu|FOLKOOPin jäsenille. Jokainen päättää liittymisestä itse.|Ryhmä on lukittu. Ystävät voivat liittyä uudella kierroksella. Vain arvio.|Muran esimerkki. Ei viestejä eikä oikeaa tilausta.|Vähimmäismäärästä puuttuu|Poista|Omat hinnat|Anna oma määrä nähdäksesi säästön.|Avaa kutsu|Kopioi teksti käsin|Osto ei ole saatavilla|Tarvittava määrä|Ystävien kanssa|Ostetaan yhdessä! Katso ehdot FOLKOOPista.',
 bs:'Moja cijena|Pozovi prijatelje|Cijena do|Jedna obavijest u FOLKOOP-u kada grupa potvrdi dovoljnu količinu. Bez dostave.|Prati cijenu|Isključi|Čekam cijenu do|Cijena je dostigla|Provjeri trenutne uslove prije pristanka.|Unesi najmanje|Koliko će prijatelji ukupno kupiti?|Unesi pozitivnu količinu.|Možeš dodati do|Dodatna ušteda|Kopiraj poziv|Kopirano|Za članove FOLKOOP-a. Svako odlučuje za sebe.|Grupa je zatvorena. Prijatelji se mogu pridružiti u novom krugu. Samo procjena.|Murin primjer. Bez slanja i stvarne pretplate.|Do minimuma nedostaje|Ukloni|Moje cijene|Unesi svoj dio za pregled uštede.|Otvori poziv|Ručno kopiraj tekst|Kupovina nije dostupna|Potrebna količina|S prijateljima|Kupujmo zajedno! Pogledaj uslove u FOLKOOP-u.',
 ar:'سعري|دعوة الأصدقاء|أقصى سعر|تنبيه واحد في FOLKOOP عند تأكيد الكمية المطلوبة. دون التوصيل.|راقب السعر|إيقاف|أنتظر سعراً حتى|بلغ السعر|تحقق من الشروط الحالية قبل الموافقة.|أدخل على الأقل|كم سيشتري أصدقاؤك إجمالاً؟|أدخل كمية موجبة.|يمكنك إضافة حتى|توفير إضافي|نسخ الدعوة|تم النسخ|لأعضاء FOLKOOP. لكل شخص حرية الانضمام.|المجموعة مغلقة. يمكن للأصدقاء الانضمام في جولة جديدة. تقدير فقط.|مثال مورا. لا إرسال ولا اشتراك فعلي.|المتبقي للحد الأدنى|إزالة|أسعاري|أدخل حصتك أولاً لمعرفة التوفير.|فتح الدعوة|انسخ النص يدوياً|الشراء غير متاح|الكمية المطلوبة|مع الأصدقاء|لنشترِ معاً! راجع الشروط في FOLKOOP.',
 fa:'قیمت من|دعوت از دوستان|حداکثر قیمت|یک اعلان در FOLKOOP پس از تأیید مقدار لازم. بدون هزینه ارسال.|پیگیری قیمت|توقف|در انتظار قیمت تا|قیمت رسید به|پیش از تأیید شرایط فعلی را بررسی کنید.|کمترین مقدار|دوستان در مجموع چقدر می‌خرند؟|مقدار مثبت وارد کنید.|حداکثر افزایش|صرفه‌جویی بیشتر|کپی دعوت|کپی شد|ویژه اعضای FOLKOOP. پیوستن به انتخاب خودشان است.|گروه بسته است. دوستان در دور جدید می‌توانند بپیوندند. فقط برآورد.|مثال مورا. بدون ارسال و اشتراک واقعی.|مانده تا حداقل|حذف|قیمت‌های من|ابتدا سهم خود را وارد کنید.|باز کردن دعوت|متن را دستی کپی کنید|خرید در دسترس نیست|مقدار لازم|با دوستان|با هم خرید کنیم! شرایط را در FOLKOOP ببینید.',
 so:'Qiimahayga|Casuum saaxiibbo|Qiimaha ugu badan|Hal ogeysiis gudaha FOLKOOP marka tirada la xaqiijiyo. Gaarsiin kuma jirto.|La soco qiimaha|Jooji|Waxaan sugayaa ilaa|Qiimuhu wuxuu gaaray|Hubi shuruudaha ka hor oggolaanshaha.|Ugu yaraan geli|Intee ayay saaxiibbadu wada iibsanayaan?|Geli tiro ka weyn eber.|Waxaad ku dari kartaa ilaa|Kayd dheeraad ah|Nuqul casuumaadda|Waa la guuriyey|Xubnaha FOLKOOP oo keliya. Qof walba isaga ayaa go’aansada.|Kooxdu way xiran tahay. Saaxiibbadu wareeg cusub ayey ku biiri karaan. Qiyaas keliya.|Tusaalaha Mura. Lama dirayo waxna lama diiwaangelinayo.|Ka dhiman tirada ugu yar|Ka saar|Qiimayaashayda|Geli qaybtaada si aad u aragto kaydka.|Fur casuumaadda|Qoraalka gacanta ku guuri|Iibsiga lama heli karo|Tirada loo baahan yahay|Saaxiibbada|Aan wada iibsanno! Shuruudaha ka eeg FOLKOOP.',
 ku:'Bihayê min|Hevalan vexwîne|Bihayê herî zêde|Dema kom mîqdara pêwîst piştrast bike, carekê li FOLKOOP agahdar bibe. Bê radestkirin.|Bihayê bişopîne|Rawestîne|Li benda bihayê heta|Biha gihîşt|Berî pejirandinê şertên niha kontrol bike.|Herî kêm binivîse|Heval bi tevahî çiqas dikirin?|Mîqdareke erênî binivîse.|Herî zêde zêde bike|Teserûfa zêde|Vexwendinê kopî bike|Hat kopîkirin|Ji bo endamên FOLKOOP. Her kes bi xwe biryar dide.|Kom girtî ye. Heval dikarin di dora nû de tevlî bibin. Tenê hesab.|Mînaka Mura. Bê şandin û abonebûna rastîn.|Heta herî kêm dimîne|Rake|Bihayên min|Beşa xwe binivîse da ku teserûfê bibînî.|Vexwendinê veke|Nivîsê bi destan kopî bike|Kirin berdest nîne|Mîqdara pêwîst|Bi hevalan|Em bi hev re bikirin! Li FOLKOOP şertan bibîne.'
};
const V=globalThis.FolkoopVolumePrices;
const words=l=>(copy[l]||copy.en).split('|');
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const digits=raw=>String(raw).trim().replace(/[\u0660-\u0669\u06f0-\u06f9]/g,x=>String(x.charCodeAt(0)%16)).replace(/[,\u066b]/g,'.');
const points=o=>[o,...o.price_tiers||[]];
function target(o,raw){
 const price=V.cents(digits(raw));
 return price&&points(o).find(t=>V.cents(t.unit_price)<=price)?price/100:null;
}
function friends(s,raw,mode){
 const extra=V.units(digits(raw));
 if(!extra||!s.modes.includes(mode))return {error:11};
 const {o,mine,volume}=s,total=volume+extra;
 const max=o.available_quantity==null?Number.MAX_SAFE_INTEGER:V.units(o.available_quantity);
 if(!Number.isSafeInteger(total)||total>max)return {error:12,remaining:max-volume};
 if(total<V.units(o.min_quantity))return {error:19,remaining:V.units(o.min_quantity)-total};
 const rate=V.rate(o,total),quote=globalThis.FolkoopPurchaseJourney.quote;
 const after=mine?quote(o,total,mine,mode):null;
 if(!rate||(mine&&!after))return {error:11};
 const result={total,rate,after};
 if(!mine||s.short)return result; // No baseline price for an ineligible order.
 const before=quote(o,volume,mine,mode);
 if(!before)return {error:11};
 return {...result,before,saving:before.cents-after.cents,goods:before.goods-after.goods,delivery:before.delivery-after.delivery};
}
function telegramInvite(id){
 return uuid.test(id)?'https://t.me/folkoopbot?start=buy_'+id.toLowerCase():'';
}
function invitation(id,href){
 if(!uuid.test(id))return '';
 const u=new URL(href);
 if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(u.hostname)))return '';
 // Discard all entry, authentication, user and tracking parameters.
 return u.origin+u.pathname+'#/together/purchase/'+id;
}
const invitationKey='folkoop-purchase-invite-v1';
let pending='',sample=null,expiry;
function capture(){
 const match=/^#\/together\/purchase\/([^/]+)$/.exec(globalThis.location?.hash||'');
 if(!match||!uuid.test(match[1]))return;
 pending=match[1].toLowerCase();
 try{sessionStorage.setItem(invitationKey,pending);}catch{}
 try{history.replaceState(history.state,'','#/together');}catch{}
}
function incoming(){
 try{pending=sessionStorage.getItem(invitationKey)||pending;}catch{}
 return uuid.test(pending)?pending:'';
}
function dismiss(){
 pending='';
 try{sessionStorage.removeItem(invitationKey);}catch{}
}
capture();
globalThis.addEventListener?.('hashchange',capture);
function fmt(lang){
 const quantity=new Intl.NumberFormat(lang,{maximumFractionDigits:3});
 const money=new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2});
 return {q:x=>quantity.format(x/1000),p:x=>(x%100?money:quantity).format(x/100)};
}
const preview=(watch,n,t)=>t[watch.hit_at?7:6]+' '+n.p(V.cents(watch.hit_at?watch.hit_price:watch.target))+' '+watch.currency+' / '+watch.unit;
function inbox({data,user,language,escape:e,demo,overview}){
 const t=words(language),n=fmt(language);
 const visible=id=>data.cooperations?.find(c=>c.id===id&&c.kind==='purchase'&&!c.hidden&&
  !data.blocks?.some(b=>b.target_id===c.owner_id)&&!data.partialLoad?.some(k=>['blocks','cooperations','fk_blocks','fk_cooperations'].includes(k)));
 const open=(id,body,attr='')=>'<button type="button" data-home="openCoop" data-id="'+e(id)+'" '+attr+'>'+body+'</button>';
 const id=!demo&&incoming(),lot=id&&visible(id);
 const ask=!id?'':'<div class="price-inbox-row" data-purchase-invitation>'+
  (lot?open(id,e(t[23])+' · '+e(lot.title),'data-open-invite'):e(t[25]))+
  '<button type="button" data-price-action="dismiss">'+e(t[20])+'</button></div>';
 const watches=demo?(sample?[sample]:[]):data.priceWatches||[];
 const alerts=watches.filter(w=>w.user_id===user.id&&(!overview||w.hit_at))
  .map(w=>{
   const c=visible(w.cooperation_id);
   if(!c)return '';
   const ended=!['open','active'].includes(c.status)||data.allProcesses?.some(x=>x.cooperation_id===c.id&&!['offer_selected','confirming'].includes(x.stage));
   const summary=ended&&!w.hit_at?t[25]:preview(w,n,t);
   return '<div class="price-inbox-row" data-price-notice="'+(w.hit_at?'hit':'waiting')+'">'+
    open(c.id,'<span>'+e(c.title)+'</span><b>'+e(summary)+'</b>'+(w.hit_at?'<small>'+e(t[8])+'</small>':''))+
    '<button type="button" data-price-action="cancel" data-id="'+e(c.id)+'" data-watch="'+e(w.watch_id)+'">'+e(t[w.hit_at?20:5])+'</button></div>';
  }).join('');
 return ask+(alerts?'<section class="price-inbox" aria-label="'+e(t[21])+'"><h3>'+e(t[21])+'</h3>'+alerts+'</section>':'');
}
function sampleWatch(user,c,o,price){
 sample=price===null?null:{user_id:user.id,cooperation_id:c.id,currency:o.currency,unit:c.unit,target:price,watch_id:'demo'};
}
function render(args){
 const {data,coop,user,language:lang,demo,escape:e}=args;
 const s=V.model(args,true);
 if(!s)return '';
 const {o,volume,mine,targets,stage}=s,t=words(lang),n=fmt(lang);
 const w=demo?(sample?.cooperation_id===coop.id?sample:null):data.priceWatches?.find(x=>x.cooperation_id===coop.id&&x.user_id===user.id);
 const watchable=demo||Array.isArray(data.priceWatches)&&o.updated_at&&(!w||w.offer_id===o.id&&w.unit===coop.unit);
 const chosen=w?Number(w.target):V.rate(o,targets[0])/100;
 const unit=e(coop.unit),currency=e(o.currency);
 const bell='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3zM10 20q2 2 4 0"/></svg>';
 const group='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 20a7 7 0 0 1 14 0M19 7v7m-3-3.5h6"/></svg>';
 const button=(key,title,icon)=>'<button type="button" data-price-action="'+key+'" aria-controls="purchase-'+key+'" aria-expanded="false">'+icon+e(title)+'</button>';
 const hint=demo?'<p>'+t[18]+'</p>':'';
 const progress=w?'<p data-watch-status role="status">'+e(preview(w,n,t))+(w.hit_at?' · '+e(t[8]):'')+(demo?' · '+t[18]:'')+'</p>':'';
 const watch=watchable?'<section id="purchase-watch" hidden><label>'+t[2]+' · '+currency+' / '+unit+
  '<input type="text" inputmode="decimal" dir="ltr" data-target-price maxlength="16" value="'+e(String(chosen))+'"></label><p data-target-hint aria-live="polite"></p>'+
  '<p>'+t[3]+'</p>'+hint+'<div class="price-ops"><button class="button" type="button" data-price-action="set">'+t[4]+'</button>'+
  (w?'<button type="button" data-price-action="cancel" data-id="'+e(coop.id)+'" data-watch="'+e(w.watch_id)+'">'+t[5]+'</button>':'')+'</div></section>':'';
 const canInvite=!demo&&stage==='offer_selected'&&(o.available_quantity===null||V.units(o.available_quantity)>volume);
 const link=canInvite&&globalThis.location?.href?invitation(coop.id,location.href):'';
 const extra=targets[0]>volume?targets[0]-volume:Math.min(mine||1000,o.available_quantity===null?Infinity:V.units(o.available_quantity)-volume);
 const c=globalThis.FolkoopPurchaseComparison.terms(lang);
 const modes=s.modes.length>1?'<label>'+c[8]+'<select data-friend-mode><option value="delivery">'+c[8]+'</option><option value="pickup">'+c[7]+'</option></select></label>':'';
 const message=link?t[28]+'\n'+link:'';
 const give=link?'<p>'+t[16]+'</p><textarea data-invite-text readonly rows="3" aria-label="'+t[1]+'">'+e(message)+'</textarea>'+
  '<div class="price-ops"><button type="button" class="button" data-price-action="copy">'+t[14]+'</button>'+
  '<a class="button secondary" data-share-telegram target="_blank" rel="noopener noreferrer" href="https://t.me/share/url?url='+encodeURIComponent(telegramInvite(coop.id))+'">Telegram</a>'+
  (typeof globalThis.navigator?.share==='function'?'<button type="button" data-price-action="share">'+t[1]+'</button>':'')+'</div><p data-copy-status role="status"></p>':'';
 return '<aside class="price-actions" data-price-tools data-lot="'+e(coop.id)+'" data-until="'+s.until+'">'+progress+
  '<div class="price-controls">'+(watch?button('watch',w?t[21]:t[0],bell):'')+button('friends',link?t[1]:t[27],group)+'</div>'+watch+
  '<section id="purchase-friends" hidden><p>'+c[s.label]+' · '+n.q(volume)+' '+unit+'</p><label>'+t[10]+' · '+unit+
  '<input type="text" dir="ltr" data-extra-volume inputmode="decimal" maxlength="16" value="'+(extra>0?extra/1000:'')+'"></label>'+modes+
  '<div class="friend-delta" role="status" data-friend-result></div><p>'+c[19]+'</p>'+
  (stage==='confirming'?'<p><b>'+t[17]+'</b></p>':'')+hint+give+'</section></aside>';
}
function mount(host,args,save){
 clearTimeout(expiry);
 const box=host.querySelector('[data-price-tools]');
 if(!box||!args)return;
 const s=V.model(args,true);
 if(!s){box.hidden=true;return;}
 const {language:lang,coop,demo}=args,t=words(lang),n=fmt(lang);
 const c=globalThis.FolkoopPurchaseComparison.terms(lang);
 const {o}=s,per=x=>n.p(x)+' '+o.currency+' / '+coop.unit;
 const q=x=>n.q(x)+' '+coop.unit,m=x=>n.p(x)+' '+o.currency;
 const el=sel=>box.querySelector(sel);
 const price=el('[data-target-price]'),extra=el('[data-extra-volume]');
 function fresh(){
  if(!box.isConnected)return false;
  if(Date.now()<=s.until&&(demo||globalThis.navigator?.onLine!==false))return true;
  box.textContent=c[21];return false;
 }
 if(Number.isFinite(s.until))expiry=setTimeout(fresh,Math.max(1,Math.min(s.until-Date.now()+1,2147483647)));
 function update(){
  if(!fresh())return;
  if(price){
   const value=target(o,price.value),row=value&&points(o).find(t=>V.cents(t.unit_price)<=V.cents(value));
   el('[data-target-hint]').textContent=row?t[26]+' · '+q(V.units(row.min_quantity))+' → '+per(V.cents(row.unit_price)):
    t[9]+' '+per(V.cents(points(o).at(-1).unit_price));
   price.setAttribute('aria-invalid',String(!value));
   el('[data-price-action=set]').disabled=!value;
  }
  const mode=el('[data-friend-mode]')?.value||s.modes[0];
  const r=friends(s,extra.value,mode);
  const out=el('[data-friend-result]');
  out.replaceChildren();
  const line=(tag,text,kind)=>{
   const node=document.createElement(tag);node.textContent=text;
   if(kind)node.dataset.friendLine=kind;
   out.append(node);
  };
  extra.setAttribute('aria-invalid',String(r.error===11||r.error===12));
  if(r.error){line('span',t[r.error]+(r.remaining!=null?' · '+q(r.remaining):''));return;}
  line('span',q(s.volume)+' → '+q(r.total)+' · '+per(r.rate),'group');
  if(!r.after){line('span',t[22]);return;}
  if(!r.before){line('strong',c[11]+' · '+m(r.after.cents));line('span',c[16]+' · '+q(s.volume));return;}
  line('strong',t[13]+' · '+m(r.saving),'saving');
  line('span',c[11]+' · '+q(s.mine)+' · '+m(r.before.cents)+' → '+m(r.after.cents),'share');
  const reasons=V.terms(lang);
  line('span',reasons[3]+' '+m(r.goods)+(mode==='delivery'?' · '+reasons[4]+' '+m(r.delivery):''),'split');
 }
 box.addEventListener('input',update);
 box.addEventListener('change',update);
 box.addEventListener('click',async event=>{
  const button=event.target.closest('button[data-price-action]');
  if(!button||button.disabled||!fresh())return;
  const action=button.dataset.priceAction;
  if(action==='cancel')return;
  event.stopPropagation();
  if(action==='friends'||action==='watch'){
   const open=button.getAttribute('aria-expanded')!=='true';
   for(const b of box.querySelectorAll('button[aria-controls]')){
    const active=b===button&&open;
    b.setAttribute('aria-expanded',String(active));el('#'+b.getAttribute('aria-controls')).hidden=!active;
   }
   update();
   if(open&&demo)globalThis.dispatchEvent(new CustomEvent('folkoop:mura-price-controls'));
   if(open)button.scrollIntoView({block:'start',behavior:'instant'});
  }else if(action==='set'){
   const value=target(o,price.value);
   if(value&&box.isConnected)save(args,o,value);
  }else if(!demo&&(action==='copy'||action==='share')&&s.stage==='offer_selected'){
   const field=el('[data-invite-text]'),status=el('[data-copy-status]');
   if(!field)return;
   try{
    if(action==='copy'){await navigator.clipboard.writeText(field.value);status.textContent=t[15];}
    else await navigator.share({text:t[28],url:invitation(coop.id,location.href)});
   }catch(error){
    if(error.name==='AbortError')return;
    field.focus();field.select();status.textContent=t[24];
   }
  }
 });
}
globalThis.addEventListener?.('offline',()=>{
 const box=globalThis.document?.querySelector('#networkPanel [data-price-tools]');
 if(box&&!box.closest('.guest-demo'))box.textContent=globalThis.FolkoopPurchaseComparison.terms(document.documentElement.lang)[21];
});
globalThis.FolkoopPurchaseActions=Object.freeze({render,mount,inbox,incoming,dismiss,sampleWatch,invitation,telegramInvite,words,friends,target});
})();
