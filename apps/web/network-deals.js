// Purchase discovery uses explicit choices only. No location request, remote
// preference profile, browsing history, private messages or inferred interests.
(()=>{
'use strict';
const copy={
 ru:'Лента выгодных возможностей|Для меня|По скидке|Ближе к цели|Мой город|Продукты|Для дома|Сад|Инструменты|Как отбираем|Выберите интересы. Учитываем слова в названии, ваш город и закладки. Выше ставим закупки, где цена за единицу снизится сильнее в процентах и до скидки осталось собрать меньшую долю. Выбор сохраняется в этом браузере.|Цены пока не видны. Посмотрите условия закупки.|За единицу|Кофе в зёрнах|Грунт для растений|Закупок по этим условиям пока нет.|Мои интересы|Ещё закупки|Цена сейчас',
 en:'Deals for you|For me|Bigger discount|Closest to a discount|My city only|Food|Home|Garden|Tools|How we pick|Choose interests. Matching titles, your city, bookmarks and nearby price breaks rank higher. We compare percentage cuts in the unit price. Settings stay in this browser.|Prices are not visible yet. Check the purchase details.|Per unit|Coffee beans|Potting soil|No purchases match yet.|My interests|More purchases|Current price',
 sv:'Förmånliga inköp|För mig|Störst rabatt|Närmast rabatt|Bara min stad|Mat|Hem|Trädgård|Verktyg|Så väljer vi|Välj intressen. Vi prioriterar matchande rubriker, din stad, sparade inköp och nära prisgränser. Vi jämför sänkningen av styckpriset i procent. Valen sparas i webbläsaren.|Priset visas inte än. Läs villkoren för inköpet.|Per enhet|Kaffebönor|Planteringsjord|Inga inköp matchar just nu.|Mina intressen|Fler inköp|Aktuellt pris',
 uk:'Вигідні закупівлі|Для мене|Більша знижка|Ближче до знижки|Лише моє місто|Продукти|Для дому|Сад|Інструменти|Як відбираємо|Оберіть інтереси. Збіги в назві, ваше місто, закладки та близькі знижки мають перевагу. Порівнюємо зниження ціни за одиницю у відсотках. Вибір у цьому браузері.|Ціни ще не видно. Перегляньте умови закупівлі.|За одиницю|Кава в зернах|Ґрунт для рослин|Поки немає відповідних закупівель.|Мої інтереси|Ще закупівлі|Поточна ціна',
 fi:'Edulliset yhteisostot|Minulle|Suurin alennus|Lähin hintaraja|Vain oma kaupunki|Ruoka|Koti|Puutarha|Työkalut|Miten valitsemme|Valitse kiinnostuksesi. Osuvat otsikot, oma kaupunki, kirjanmerkit ja lähellä olevat alennukset nousevat listalla. Vertaamme yksikköhinnan laskua prosentteina. Valinnat jäävät selaimeen.|Hinta ei vielä näy. Tarkista ehdot.|Yksiköltä|Kahvipavut|Kukkamulta|Sopivia ostoja ei vielä ole.|Kiinnostukseni|Lisää ostoja|Nykyinen hinta',
 es:'Compras con ahorro|Para mí|Mayor descuento|Más cerca del descuento|Solo mi ciudad|Alimentos|Hogar|Jardín|Herramientas|Cómo elegimos|Elige intereses. Priorizamos títulos afines, tu ciudad, guardados y descuentos cercanos. Comparamos el porcentaje de rebaja por unidad. Las preferencias se guardan en este navegador.|Aún no se ve el precio. Consulta las condiciones.|Por unidad|Café en grano|Tierra para plantas|No hay compras que coincidan.|Mis intereses|Más compras|Precio actual',
 bs:'Povoljne kupovine|Za mene|Veći popust|Najbliži popust|Samo moj grad|Hrana|Dom|Vrt|Alat|Kako biramo|Odaberite interese. Prednost imaju slični naslovi, vaš grad, sačuvane kupovine i bliski popusti. Poredimo postotak sniženja cijene po jedinici. Izbor ostaje u pregledniku.|Cijene još nisu vidljive. Pogledajte uslove.|Po jedinici|Kafa u zrnu|Zemlja za biljke|Nema odgovarajućih kupovina.|Moji interesi|Više kupovina|Trenutna cijena',
 ar:'فرص التوفير|لي|أكبر خصم|الأقرب للخصم|مدينتي فقط|طعام|منزل|حديقة|أدوات|كيف نختار|اختر اهتماماتك. نفضل العناوين المطابقة ومدينتك والمحفوظات والخصومات القريبة. نقارن نسبة انخفاض سعر الوحدة. تُحفظ خياراتك في هذا المتصفح.|الأسعار غير ظاهرة بعد. راجع شروط الشراء.|للوحدة|حبوب القهوة|تربة للنباتات|لا توجد مشتريات مطابقة حاليًا.|اهتماماتي|مشتريات أخرى|السعر الحالي',
 fa:'فرصت‌های خرید|برای من|بیشترین تخفیف|نزدیک‌ترین تخفیف|فقط شهر من|غذا|خانه|باغ|ابزار|روش انتخاب|علایق خود را انتخاب کنید. عنوان مرتبط، شهر شما، موارد ذخیره شده و تخفیف نزدیک اولویت دارند. درصد کاهش قیمت واحد را مقایسه می‌کنیم. تنظیمات در مرورگر می‌ماند.|قیمت هنوز دیده نمی‌شود. شرایط را بررسی کنید.|هر واحد|دانه قهوه|خاک گلدان|هنوز خریدی مطابق این شرایط نیست.|علایق من|خریدهای بیشتر|قیمت فعلی',
 so:'Fursadaha kaydka|Aniga|Dhimista ugu weyn|Dhimista ugu dhow|Magaaladayda oo keliya|Cunto|Guri|Beer|Qalab|Sida loo doorto|Dooro xiisahaaga. Cinwaannada la midka ah, magaalada, kuwa kaydsan iyo qiimo dhimista dhow ayaa mudnaan leh. Waxaan isbarbardhignaa boqolkiiba dhimista halkii unug. Doorashadu waxay ku jirtaa biraawsarka.|Qiimuhu wali ma muuqdo. Eeg shuruudaha.|Halkii unug|Digirta bunka|Ciidda dhirta|Weli wax ku habboon ma jiraan.|Waxaan xiiseeyo|Iibsiyo kale|Qiimaha hadda',
 ku:'Derfetên kirînê|Ji min re|Daxistina herî mezin|Daxistina herî nêz|Tenê bajarê min|Xwarin|Mal|Baxçe|Amûr|Em çawa hilbijêrin|Eleqeyên xwe hilbijêre. Sernavên têkildar, bajarê te, tomarên te û daxistinên nêz di pêş de ne. Em rêjeya daxistina bihayê yekê didin ber hev. Vebijark di gerokê de dimînin.|Biha hê xuya nake. Mercan bibîne.|Ji bo yekê|Tovên qehwê|Axa kulîlkan|Niha kirîna guncav tune.|Eleqeyên min|Kirînên din|Bihayê niha'
};
const words=lang=>(copy[lang]||copy.en).split('|');
const V=globalThis.FolkoopVolumePrices,D=globalThis.FolkoopDiscovery;
const route=()=>globalThis.location?.hash==='#/together/deals';
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/\p{Cf}/gu,'').trim();
const tokens=s=>normalize(s).match(/[\p{L}\p{M}]+/gu)||[];
// These are display categories, not a classification of the buyer.
const categories=['food','home','garden','tools'];
const stems=[
 'кофе греч рис молок яблок мед хлеб зерн продукт овощ чай круп сыр кава гречк mjölk kaffe grönsak äppl mat bröd mjöl food coffee flour milk rice bread grain bean apple tea buckwheat kahvi ruoka maito café comida leche arroz kafa hran mlijeko قهوة القهوة حبوب طعام قهوه غذا برنج bunka cunto digirta qehwe xwarin',
 'дров дом пеллет топлив мебель одяг палив ved pellets tvätt hem möbel firewood fuel wood pellet linen furniture laundry detergent household home koti polttopuu hogar leña dom ogrjev حطب منزل خانه هیزم guri qoryo mal dar',
 'сад растен грунт семен почв цвето рослин ґрунт trädgård växt frö jord planteringsjord garden plant seed soil flower kukka puutarha tierra jardín plantas zemlj vrt biljk تربة نبات للنباتات خاک باغ گلدان ciid beer dhir axa kulîlk baxçe',
 'инструмент ремонт дрел молот крепеж інструмент verktyg borr skruv tool drill hammer screw repair työkalu herramienta taladro alat bušil أدوات مثقاب ابزار دریل qalab amûr'
].map(s=>s.split(' '));
function topics(title){
 const terms=tokens(title);
 return categories.filter((key,i)=>stems[i].some(word=>terms.some(x=>x===word||word.length>=4&&x.startsWith(word))));
}
function local(place,city){
 const name=normalize(city);
 if(!name)return false;
 const got=/^(göteborg|goteborg|gothenburg|гетеборг)$/;
 const canon=x=>got.test(x)?'göteborg':x;
 return normalize(place).split(/[,;·/]/).some(x=>canon(x.trim())===canon(name));
}

const memory=new Map(),unavailable=new Set();
function prefs(user,demo){
 const key='folkoop-deals-v1:'+(demo?'mura':user);
 let raw=memory.get(key);
 if(!unavailable.has(key))try{raw=JSON.parse(localStorage.getItem(key)||'null');}catch{unavailable.add(key);}
 return {key,smart:typeof raw?.smart==='boolean'?raw.smart:!demo,topics:categories.filter(k=>Array.isArray(raw?.topics)&&raw.topics.includes(k)),
  order:['closest','discount'].includes(raw?.order)?raw.order:'personal',near:raw?.near===true,persistent:!unavailable.has(key)};
}
function update(user,demo,action,value){
 const p=prefs(user,demo);
 if(action==='topic'&&categories.includes(value))p.topics=p.topics.includes(value)?p.topics.filter(x=>x!==value):p.topics.concat(value);
 else if(action==='order'&&['personal','discount','closest'].includes(value))p.order=value;
 else if(action==='smart')p.smart=!p.smart;
 else if(action==='near')p.near=!p.near;
 else return;
 const raw={topics:p.topics,order:p.order,near:p.near};
 if(p.smart!==!demo)raw.smart=p.smart;
 memory.set(p.key,raw);
 try{localStorage.setItem(p.key,JSON.stringify(raw));unavailable.delete(p.key);}catch{unavailable.add(p.key);}
}

function estimate(row,now){
 if(row.basis==='listing')return {until:Infinity};
 if(row.basis==='group'){
  const volume=V.units(row.volume),until=row.valid_until===null?Infinity:Date.parse(row.valid_until)+86400000;
  if(!V.valid(row)||volume===null||!(until>now)||row.available_quantity!==null&&volume>=V.units(row.available_quantity))return;
  const min=V.units(row.min_quantity),short=volume<min;
  const target=short?min:row.price_tiers?.map(x=>V.units(x.min_quantity)).find(n=>n>volume);
  const rate=short?null:V.rate(row,volume);
  return {until,label:1,volume,rate,target,gap:target&&target-volume,next:target&&V.rate(row,target),
   state:short?'minimum':!target&&row.price_tiers?.length?'best':'',group:!short&&target?'next':'other'};
 }
 // Reuse the personal quote, including the deadline, freight and roster ceiling.
 if(!['pledged','if_confirm','confirmed'].includes(row.basis))return;
 const view=globalThis.FolkoopSavings.report([row],now);
 return view&&[...view.groups.next,...view.groups.other][0];
}
function rank(rows,{choice,preferences,city,now=Date.now()}){
 const seen=new Set(),out=[];
 for(const x of rows){
  if(!x||!D.plainTitle(x.title)||!x.title.trim()||typeof x.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(x.id)||
     x.hidden||preferences.hidden.includes(x.id)||seen.has(x.id))continue;
  const nearby=local(x.place,city);
  if(choice.near&&city&&!nearby)continue;
  const p=estimate(x,now);
  if(!p||x.basis!=='listing'&&(!/^[A-Z]{3}$/.test(x.currency)||typeof x.unit!=='string'||!x.unit.trim()))continue;
  seen.add(x.id);
  const match=topics(x.title).filter(k=>choice.topics.includes(k));
  const saved=preferences.saved.includes(x.id);
  const discount=p.group==='next'?(p.rate-p.next)/p.rate:0;
  const close=discount>0?p.volume/p.target:0;
  // Bounded, dimensionless inputs. Never compare absolute money or units.
  const score=(match.length?30:0)+(nearby?15:0)+(saved?10:0)+25*Math.min(discount/.30,1)+20*close;
  out.push({id:x.id,title:x.title,unit:x.unit,currency:x.currency,nearby,match,saved,p,discount,close,score});
 }
 const order=choice.order;
 return out.sort((a,b)=>(order==='closest'?b.close-a.close:order==='discount'?b.discount-a.discount:0)
  ||b.score-a.score||a.id.localeCompare(b.id,'en'));
}

function link(lang){
 return '<a class="deals-link" href="#/together/deals"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19V5m0 14h18M6 8l5 5 4-4 6 6m-5 0h5v-5"/></svg>'+(({ru:'Выгодные покупки',sv:'Bra köp',en:'Deals',uk:'Вигідні покупки',es:'Ofertas',fi:'Edut',bs:'Povoljne kupovine',ar:'العروض',fa:'پیشنهادها',ku:'Derfet',so:'Fursado'})[lang]||words(lang)[0])+'<span aria-hidden="true">›</span></a>';
}

function render({rows,loadedAt,pending='',demo,lang,escape:e,user,city,back,refresh,limit=6,now=Date.now()}){
 const t=words(lang),c=globalThis.FolkoopPurchaseComparison.terms(lang),v=V.terms(lang);
 const a=globalThis.FolkoopSavings.words(lang),d=D.text;
 const preferences=D.read(user,demo),choice=prefs(user,demo);
 const head='<section data-deals class="my-savings deal-feed"><div class="savings-top">'+
  '<a href="#/together" data-deals-back><span aria-hidden="true">‹</span> '+e(back)+'</a>'+
  (demo?'<small>'+a[13]+'</small>':'<button type="button" data-net="refresh">'+e(refresh)+'</button>')+'</div><h2>'+t[0]+'</h2>';
 if(pending)return head+'<p data-purchase-loading role="status" aria-busy="true">'+e(pending)+'</p></section>';
 if(!Array.isArray(rows))return head+'<p role="status" data-deals-error>'+a[7]+'</p></section>';
 const ranked=rank(rows,{choice,preferences,city,now});
 const until=demo?Infinity:ranked.reduce((n,x)=>Math.min(n,x.p.until),(loadedAt||0)+60000);
 const expired=!demo&&(until<=now||globalThis.navigator?.onLine===false);
 const n=new Intl.NumberFormat(lang,{maximumFractionDigits:3});
 const m=new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2});
 const pct=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:1});
 const button=(key,value,label,pressed)=>'<button type="button" data-deal-action="'+key+'" data-value="'+e(value)+'"'+
  (pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+e(label)+'</button>';
 function card(x){
  const {p,id,unit,currency}=x;
  const q=z=>'<bdi>'+n.format(z/1000)+' '+e(unit)+'</bdi>';
  const cash=z=>'<bdi>'+(z%100?m:n).format(z/100)+' '+e(currency)+'</bdi>';
  const per=z=>cash(z)+' / '+e(unit);
  const reasons=[...x.match.map(k=>t[5+categories.indexOf(k)]),...(x.nearby?[city]:[]),...(x.saved?[d(2)]:[])];
  const why=reasons.map(s=>'<span>'+e(s)+'</span>').join('');
  const heading='<span class="savings-heading"><b>'+e(x.title)+'</b>'+
   (x.discount?'<strong dir="ltr">−'+(x.discount<.001?'&lt;'+pct.format(.001):pct.format(Math.floor(x.discount*1000)/1000))+'</strong>':'')+'</span>';
  let detail='<small>'+t[11]+'</small>';
  if(p.label){
   const state=p.state==='locked'?v[7]:p.state==='minimum'?c[16]:p.state==='best'?v[5]:'';
   const rate=p.state==='minimum'?null:p.rate;
   detail='<span>'+c[p.label]+' · '+q(p.volume)+(p.target?' / '+q(p.target):'')+'</span>';
   if(state)detail+='<small>'+state+'</small>';
   if(p.target&&p.state!=='locked'){
    detail+='<progress aria-label="'+e(c[14])+'" max="'+p.target+'" value="'+p.volume+'"></progress>'+
     '<span class="savings-gap">'+v[1]+' '+q(p.gap)+' · '+(rate?'<bdi dir="ltr">'+cash(rate)+' → '+cash(p.next)+'</bdi> / '+e(unit):per(p.next))+'</span>';
   }else if(rate)detail+='<span>'+t[18]+' · '+per(rate)+'</span>';
   if(p.amount!=null)detail+='<small>'+c[11]+' · '+q(p.mine)+' · '+a[2]+' '+cash(p.amount)+'</small>';
  }
  return '<article class="deal-card" data-deal="'+e(id)+'">'+
   '<button type="button" data-home="openCoop" data-from-deals data-id="'+e(id)+'">'+heading+
   (why?'<span class="deal-reasons">'+why+'</span>':'')+detail+
   '<span class="savings-open">'+a[9]+' <span aria-hidden="true">›</span></span></button>'+
   '<div class="deal-tools">'+button('save',id,d(x.saved?2:1),x.saved)+button('hide',id,d(3))+'</div></article>';
 }
 const filters='<div class="deal-picks" role="group" aria-label="'+t[16]+'">'+categories.map((k,i)=>button('topic',k,t[5+i],choice.topics.includes(k))).join('')+'</div>'+
  '<div class="deal-orders">'+['personal','discount','closest'].map((k,i)=>button('order',k,t[i+1],choice.order===k)).join('')+'</div>'+
  '<div class="deal-options">'+(city?button('near','',t[4]+' · '+city,choice.near):'')+
  '<details><summary>'+t[9]+'</summary><p>'+t[10]+' '+a[11]+'</p></details></div>';
 const more=ranked.length>limit?button('more','',t[17]):'';
 const hidden=rows.filter(x=>x&&preferences.hidden.includes(x.id)&&D.plainTitle(x.title));
 const restore=hidden.length?'<details data-deal-hidden><summary>'+e(d(4))+' · '+hidden.length+'</summary>'+
  hidden.map(x=>button('restore',x.id,x.title)).join('')+'</details>':'';
 return head+'<p data-deals-stale role="status"'+(expired?'':' hidden')+'>'+a[8]+'</p>'+
  '<div data-deals-content data-until="'+until+'"'+(expired?' hidden':'')+'>'+filters+
  '<p role="status" data-deals-status>'+(!choice.persistent||!preferences.persistent?e(d(11)):'')+'</p>'+
  '<div class="savings-list" data-deals-results tabindex="-1">'+(ranked.slice(0,limit).map(card).join('')||'<p data-deals-empty>'+t[15]+'</p>')+'</div>'+
  more+restore+'</div></section>';
}

let timer;
function watch(){
 clearTimeout(timer);
 const node=globalThis.document?.querySelector('[data-deals-content]');
 if(!node||node.hidden)return;
 const until=Number(node.dataset.until);
 if(!Number.isFinite(until))return;
 if(Date.now()>=until||globalThis.navigator?.onLine===false){
  node.hidden=true;
  node.closest('[data-deals]').querySelector('[data-deals-stale]').hidden=false;
 }else timer=setTimeout(watch,until-Date.now()+1);
}
globalThis.addEventListener?.('offline',watch);
globalThis.addEventListener?.('pageshow',watch);
globalThis.document?.addEventListener?.('visibilitychange',watch);

// The other two groups in Mura's example have no personal pledge yet.
// The lot detail and feed use the very same offer and quantity.
function examples(lang,{buyer,organizer,supplier}){
 const t=words(lang);
 return [[13,'Göteborg','kg',19,20,120,108],[14,'Mölndal','L',60,100,5,4]].map(([label,place,unit,volume,target,price,next],i)=>{
  const id='00000000-0000-4000-8000-00000000068'+i;
  const coop={id,owner_id:organizer,title:t[label],kind:'purchase',description:'',location_text:place,unit,status:'active',target_quantity:target,created_at:'2026-10-12T10:00:00Z'};
  const offer={id:'00000000-0000-4000-8000-00000000069'+i,cooperation_id:id,provider_id:supplier,unit_price:price,
   price_tiers:[{min_quantity:target,unit_price:next}],currency:'SEK',min_quantity:5,available_quantity:target*2,delivery_mode:'pickup',delivery_fee:0,
   valid_until:null,lead_time_days:2,note:'',updated_at:coop.created_at};
  const process={cooperation_id:id,stage:'offer_selected',round_number:0,round_size:0,round_subset:false};
  const members=[organizer,buyer].map((user_id,j)=>({cooperation_id:id,user_id,role:j?'member':'owner',joined_at:coop.created_at}));
  return {coop,offer,process,members,pledge:{cooperation_id:id,user_id:organizer,quantity:volume,note:''},
   row:{...offer,id,title:coop.title,place,unit,volume,basis:'group'}};
 });
}
globalThis.FolkoopDeals=Object.freeze({rank,link,route,render,watch,examples,words,topics,local,prefs,update});
})();
