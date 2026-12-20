// Original inline illustrations. Decorative only, no data URLs or remote assets.
(()=>{
'use strict';
const svg=(body,view='0 0 220 140')=>'<svg aria-hidden="true" focusable="false" class="scene" viewBox="'+view+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
function pine(x,y,s,color){
 return '<path transform="translate('+x+' '+y+') scale('+s+')" fill="'+color+'" d="M-2 0v-7h-13l9-15h-6l8-14h-5l9-19 9 19H4l8 14H6l9 15H2v7Z"/>';
}
function log(x,y,s){
 return '<g transform="translate('+x+' '+y+') scale('+s+')">'+
 '<path fill="#8b402d" d="M-6-16 60-33q16-2 19 14t-9 19L5 17z"/><path fill="#c06635" d="M-4-17 58-34q11-3 19 10L11-5Z"/>'+
 '<path d="M15-13 39-20m5 5 27-7M19 4l29-8m10-8 12-3" stroke="#572e27" stroke-width="2" stroke-linecap="round"/>'+
 '<ellipse rx="17" ry="18" fill="#ffcf82" stroke="#6b392a" stroke-width="3"/><ellipse rx="11" ry="12" fill="none" stroke="#e7974c" stroke-width="1.8"/>'+
 '<ellipse rx="5" ry="6" fill="#f3a55a"/><path d="m-4 18 2-8m13-22-5 5" stroke="#844129" stroke-width="2"/></g>';
}
const wood=svg('<circle cx="158" cy="73" r="52" fill="#ffdb83"/>'+
 '<path fill="#7ebba0" d="M32 98q38-55 82-33t65-5 58-3v94H2Z"/>'+
 '<path fill="#438473" d="M42 138q70-66 106-45 26-21 79-19v68Z"/>'+
 pine(93,92,.94,'#235b4c')+pine(68,108,1.35,'#408a71')+pine(45,133,1.25,'#265b4d')+pine(200,111,1.8,'#114a40')+
 '<path fill="#b14e38" d="M122 91V63l18-16 19 17v27z"/><path fill="#843a30" d="M159 64h21v27h-21z"/>'+
 '<path fill="#24453d" d="M140 47h25l21 18h-27zM164 39h6v16h-6z"/><path stroke="#fff1ce" stroke-width="4" fill="none" d="m117 67 22-21 21 21"/>'+
 '<path fill="#ffdb8d" d="M132 68h5v9h-5zm8 0h5v9h-5zm25 1h7v8h-7z"/><path stroke="#173b39" stroke-width="1.7" fill="none" stroke-linecap="round" d="M110 27q5-2 8 2 2-6 7-6m-34 2q4-1 6 2 1-4 5-5"/>'+
 '<path fill="#103f35" d="M0 140q65-4 112-33t108-25v58Z"/>'+
 pine(186,134,1.25,'#266552')+log(99,123,.93)+log(136,122,.98)+log(116,94,.95)+log(79,98,.94)+log(61,124,1)+log(98,69,.96)+
 '<path fill="#a2c479" d="M34 140q-19-4-24-21 18 3 21 13-7-22 5-31 6 13 0 31 8-18 17-14-2 11-19 22m155 0q-20-9-17-24 13 6 16 16-5-18 7-27 4 11-2 26 9-14 21-14-3 16-25 23"/>','0 0 220 140');
const wheel=(x,r)=>'<g transform="translate('+x+' 99)"><circle r="'+r+'" fill="#fffdf3" stroke="#123b47" stroke-width="6"/><path stroke="#9bbdc5" d="M-'+r+' 0h'+2*r+'M0-'+r+'v'+2*r+'m-16-5 33 11M-15 12 16-12m-26 29 20-34m-16-2 11 36"/><circle r="4" fill="#123b47"/></g>';
const bike=svg('<ellipse fill="#a4cbd0" cx="110" cy="129" rx="104" ry="6"/>'+wheel(41,29)+wheel(183,22)+
 '<g stroke-linecap="round" stroke-linejoin="round" fill="none"><path stroke="#12695e" stroke-width="6" d="m41 99 30-42 9 42H41M70 57h35L80 99m103 0-15-39-21 46h-45L101 39"/>'+
 '<path stroke="#193d48" stroke-width="5" d="M70 59 65 43m34-4-1-12-11 1M150 103l18-43"/><path stroke="#66372a" stroke-width="9" d="M54 43h23"/>'+
 '<path fill="#275f54" d="M129 65q-18-44-11-46 12-2 15 37 1-49 14-46 11 6-7 54Z"/>'+
 '<path d="m155 60 11-34" stroke="#c67439" stroke-width="12"/><path d="m159 32 10 5m-13 4 10 6" stroke="#ffdb86" stroke-width="3"/>'+
 '<path fill="#ef9355" stroke="#98492a" stroke-width="2" d="M111 51h62l-24 44h-34Z"/><path d="M115 60h52m-51 25h38" stroke="#f8c17a" stroke-width="4"/><circle cx="80" cy="99" r="9" fill="#245869"/><path stroke="#1b3642" stroke-width="4" d="m80 99 5 12h8"/></g>');
const plants=svg('<ellipse fill="#e5b693" cx="110" cy="130" rx="98" ry="5"/>'+
 '<g fill="none" stroke="#28594a" stroke-width="4"><path d="M81 93Q81 38 114 14M80 81 49 34m38 39 40-30M159 108Q164 60 143 37m17 39 27-35"/></g>'+
 '<path fill="#21735a" d="M85 62Q47 58 38 18q34-1 47 44m9-14Q95 9 132 4q-3 34-38 44M72 81Q20 78 13 49q42-3 59 32m87-12q-23-4-25-47 30 12 25 47"/>'+
 '<path fill="#80a747" d="M84 76q8-30 52-39-2 27-52 39m74 15q8-30 46-28-4 21-46 28m-3 3q-25-1-37-23 32-1 37 23m6-24q-2-29 27-46 6 25-27 46M77 36Q54 18 71 1q14 15 6 35"/>'+
 '<path fill="#c75633" d="M46 81h67l-10 48H57Z"/><path fill="#f08245" d="M41 78h77v13H41z"/><path fill="#ffda91" d="M131 92h56l-7 37h-41Z"/><path fill="#ed9738" d="M128 90h62v8h-62z"/>'+
 '<path fill="none" stroke="#fdbd78" stroke-width="4" d="m61 104 4 14m11-14 3 14m13-14-1 14"/>');
const art={purchase:wood,project:plants,resource:bike};
const copy={
 ru:'Вместе дешевле|Гётеборг · Пример Муры. Выбери свою долю и узнай, сколько сэкономишь.|Дрова с доставкой|Возможная экономия|Грузовой велосипед|Обмен растениями|Все возможности|Экскурсия с Мурой|Примеры Муры|Возможности рядом|Поиск по названию или месту|Все|Помощь|Взять на время|Купить вместе|Проекты|Создать|Ничего не найдено|Сбросить фильтры|Люди и встречи|Городские услуги|Смотреть|Только пример • Вы ничего не заказываете|Показать ещё|За 2 м³, если соберём 8 м³|Посмотреть расчёт',
 sv:'Billigare tillsammans|Göteborg · Muras exempel. Välj din andel och se hur mycket du kan spara.|Ved med leverans|Du kan spara|Lastcykel|Växtbyte|Alla möjligheter|Rundtur med Mura|Muras exempel|I närheten|Sök efter namn eller plats|Alla|Hjälp|Saker|Inköp|Projekt|Skapa|Inga träffar|Rensa filter|Folk och träffar|Kommunal service|Visa|Ett exempel • Du beställer inget|Visa fler|För 2 m³ om vi når 8 m³|Se uträkning',
 en:'Spend less together|Gothenburg · Mura’s example. Pick your share to see what you could save.|Firewood with delivery|Potential savings|Cargo bike|Plant swap|Browse all opportunities|Tour with Mura|Mura’s examples|Opportunities nearby|Search by name or place|All|Help|Things|Group buys|Projects|Create|No matches|Clear filters|People and events|City services|View|Example only • No order is placed|Show more|On 2 m³ if we reach 8 m³|See calculation',
 uk:'Разом дешевше|Гетеборг · Приклад Мури. Обери свою частку й дізнайся, скільки заощадиш.|Дрова з доставкою|Можна заощадити|Вантажний велосипед|Обмін рослинами|Усі можливості|Екскурсія з Мурою|Приклади Мури|Можливості поруч|Шукати за назвою чи місцем|Усі|Допомога|Речі|Закупівлі|Проєкти|Створити|Нічого не знайдено|Скинути фільтри|Люди та зустрічі|Міські послуги|Переглянути|Приклад • Ви нічого не замовляєте|Показати ще|За 2 м³, якщо зберемо 8 м³|Переглянути розрахунок',
 fi:'Yhdessä edullisemmin|Göteborg · Muran esimerkki. Valitse osuutesi ja katso, paljonko voit säästää.|Polttopuut toimitettuna|Mahdollinen säästö|Tavarapyörä|Kasvien vaihto|Kaikki mahdollisuudet|Kierros Muran kanssa|Muran esimerkit|Lähelläsi|Hae nimellä tai paikalla|Kaikki|Apu|Tavarat|Ostot|Projektit|Luo|Ei osumia|Tyhjennä suodattimet|Ihmiset ja tapaamiset|Kaupungin palvelut|Näytä|Esimerkki • Et tee tilausta|Näytä lisää|2 m³, jos saamme kokoon 8 m³|Katso laskelma',
 bs:'Zajedno je jeftinije|Göteborg · Murin primjer. Odaberi svoj dio i vidi koliko možeš uštedjeti.|Drva s dostavom|Moguća ušteda|Teretni bicikl|Razmjena biljaka|Sve mogućnosti|Obilazak s Murom|Murini primjeri|U blizini|Traži po nazivu ili mjestu|Sve|Pomoć|Stvari|Kupovine|Projekti|Kreiraj|Nema rezultata|Poništi filtere|Ljudi i susreti|Gradske usluge|Prikaži|Primjer • Ništa ne naručuješ|Još|Za 2 m³ ako skupimo 8 m³|Vidi izračun',
 es:'Juntos ahorramos|Gotemburgo · Ejemplo de Mura. Elige tu parte y calcula cuánto ahorrarías.|Leña a domicilio|Ahorro posible|Bici de carga|Intercambio de plantas|Ver todas las oportunidades|Recorrido con Mura|Ejemplos de Mura|Cerca de ti|Busca por nombre o lugar|Todo|Ayuda|Objetos|Compras|Proyectos|Crear|Sin resultados|Quitar filtros|Gente y encuentros|Servicios municipales|Ver|Ejemplo • No se hace ningún pedido|Ver más|Por 2 m³ si llegamos a 8 m³|Ver cálculo',
 ar:'معاً نوفر المال|غوتنبرغ · مثال مورا. اختر حصتك لتعرف كم يمكنك أن توفّر.|حطب مع التوصيل|توفير محتمل|دراجة شحن|تبادل النباتات|كل الفرص|جولة مع مورا|أمثلة مورا|فرص قريبة|ابحث بالاسم أو المكان|الكل|مساعدة|أغراض|مشتريات|مشاريع|إنشاء|لا نتائج|مسح الفلاتر|أشخاص ولقاءات|خدمات المدينة|عرض|مثال فقط • لن يتم طلب شيء|عرض المزيد|على ٢ م³ إذا وصلنا إلى ٨ م³|عرض الحساب',
 fa:'با هم ارزان‌تر|یوتبری · مثال مورا. سهمت را انتخاب کن و ببین چقدر می‌توانی پس‌انداز کنی.|هیزم با تحویل|صرفه‌جویی احتمالی|دوچرخه باری|تبادل گیاهان|همه فرصت‌ها|گشت با مورا|مثال‌های مورا|فرصت‌های نزدیک|جستجو بر اساس نام یا مکان|همه|کمک|وسایل|خرید|پروژه‌ها|ایجاد|چیزی پیدا نشد|حذف فیلترها|افراد و دیدارها|خدمات شهری|دیدن|فقط مثال است • سفارشی ثبت نمی‌شود|بیشتر|برای ۲ متر مکعب اگر به ۸ برسیم|مشاهده محاسبه',
 so:'Wadajir ayaa ka jaban|Göteborg · Tusaalaha Mura. Dooro qaybtaada oo arag inta aad kaydsan karto.|Qoryo la keenayo|Kayd suurtagal ah|Baaskiil xamuul|Isweydaarsiga dhirta|Dhammaan fursadaha|Dalxiis la soco Mura|Tusaalooyinka Mura|Fursado dhow|Ku raadi magac ama goob|Dhammaan|Caawin|Alaab|Iibsi|Mashaariic|Abuur|Waxba lama helin|Ka saar shaandhada|Dadka iyo kulamada|Adeegyada magaalada|Arag|Tusaale keliya • Waxba ma dalbanaysid|Arag in ka badan|2 m³ haddii aan gaarno 8 m³|Arag xisaabta',
 ku:'Bi hev re erzantir e|Göteborg · Mînaka Mûra. Para xwe hilbijêre û bibîne çiqas dikarî teserûf bikî.|Dar bi radestkirinê|Teserûfa gengaz|Bisîkleta barê|Guhertina nebatan|Hemû derfet|Ger bi Mura re|Mînakên Mura|Derfetên nêzîk|Li nav an cih bigere|Hemû|Alîkarî|Tişt|Kirrîn|Proje|Çêke|Tiştek nehat dîtin|Parzûnan rake|Mirov û hevdîtin|Xizmetên bajêr|Bibîne|Tenê mînak • Tu tiştekî naxwazî|Zêdetir|Ji bo 2 m³ heke em bigihîjin 8 m³|Hesabê bibîne'
};
const words=lang=>(copy[lang]||copy.en).split('|');
const centerCopy={
 ru:'Найти свою группу|Познакомиться с соседями|Найти услугу или место|Начать общее дело',
 sv:'Hitta en grupp|Lär känna grannarna|Hitta en tjänst eller plats|Starta något ihop',
 en:'Find a group|Meet your neighbours|Find a service or venue|Start something together',
 fi:'Etsi ryhmä|Tutustu naapureihin|Etsi palvelu tai tila|Aloita yhteinen projekti',
 uk:'Знайти свою групу|Познайомитися з сусідами|Знайти послугу чи місце|Почати спільну справу',
 ar:'ابحث عن مجموعة|تعرّف على جيرانك|ابحث عن خدمة أو مكان|ابدأ مشروعًا مشتركًا',
 fa:'گروهی پیدا کن|با همسایه‌ها آشنا شو|خدمات یا مکانی پیدا کن|کاری را با هم شروع کنید',
 bs:'Pronađi grupu|Upoznaj susjede|Pronađi uslugu ili mjesto|Pokreni zajednički projekt',
 so:'Raadi koox|Baro deriskaaga|Raadi adeeg ama goob|Wada bilaaba mashruuc',
 es:'Encuentra un grupo|Conoce a tus vecinos|Busca un servicio o un lugar|Empieza un proyecto en grupo',
 ku:'Komekê bibîne|Bi cîranan re nas bibe|Xizmetek an cîhekî bibîne|Bi hev re dest pê bikin'
};
const centerTips=lang=>(centerCopy[lang]||centerCopy.en).split('|');
const paths={
 arrow:'M4 12h16m-6-6 6 6-6 6',chevron:'m9 6 6 6-6 6',search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
 purchase:'M2 4h3l3 12h11l3-9H6M11 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0m8 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 resource:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M8 5l9 5',
 project:'M12 12a4 4 0 1 1 0-8 4 4 0 1 1 0 8zm-8 9v-1a8 5 0 0 1 16 0v1M4 5a4 4 0 0 0 0 7m16-7a4 4 0 0 1 0 7',
 help:'M20 5a5 5 0 0 0-8 1 5 5 0 0 0-8 6l8 9 8-9a5 5 0 0 0 0-7Z',
 city:'M2 21h20M4 21V8h5v13m0-16 7-3v19m0-10h4v10M12 8v1m0 4v1',
 plus:'M4 12h16M12 4v16',pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0zm-5 0a2 2 0 1 0-4 0 2 2 0 1 0 4 0'
};
const glyph=k=>'<svg class="near-icon i-'+k+'" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';

// Fictional story only. Never resolve a person from a display name or a partial ID.
const scenes=new Map([[2,'anna'],[3,'omar'],[4,'linnea'],[5,'johan'],[6,'sara'],[7,'fatima'],[301,'plants'],[302,'wood'],[305,'bike'],[306,'repair'],[307,'tools'],[310,'language']]
 .map(([n,key])=>['00000000-0000-4000-8000-'+String(n).padStart(12,'0'),key]));
function storyPhoto(demo,id){
 const key=demo&&scenes.get(id);
 return key?'<span class="story-photo" data-photo="'+key+'" aria-hidden="true"></span>':'';
}
const entryScenes=['wood','bike','plants'];
// Illustrative amounts come from the same frozen demo round as the detail view.
const joinCopy={
 ru:'Ещё # до скидки|Выбрать долю',
 sv:'# kvar till rabatt|Välj andel',
 en:'# to the discount|Pick my share',
 uk:'Ще # до знижки|Обрати частку',
 fi:'Alennukseen vielä #|Valitse osuus',
 bs:'Još # do popusta|Odaberi dio',
 es:'Faltan # para el descuento|Elegir mi parte',
 ar:'ينقصنا # للخصم|اختر حصتك',
 fa:'# تا تخفیف|انتخاب سهم',
 so:'# ayaa ka dhiman qiimo-dhimista|Dooro qaybta',
 ku:'Ji bo erzanbûnê # maye|Parê hilbijêre'
};
const entryMoney=(lang,estimate)=>estimate?.amount>0?new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2}).format(estimate.amount/100)+' SEK':'';
const browseButton=(lang,e)=>'<button type="button" class="browse-near" data-browse-near>'+e(words(lang)[6])+glyph('arrow')+'</button>';
function invitation(lang,labels,estimate,escape){
 const [remaining,choose]=(joinCopy[lang]||joinCopy.en).split('|');
 const gap=estimate?.gap;
 const hint=Number.isSafeInteger(gap)&&gap>0&&gap<=8000
  ?remaining.replace('#',new Intl.NumberFormat(lang).format(gap/1000)+(lang==='ru'||lang==='uk'?' м³':' m³')):'';
 const w=words(lang),e=escape;
 const money=entryMoney(lang,estimate);
 return ['purchase','resource','project'].map((kind,i)=>{
  const lead=i===0;
  return '<button type="button" class="entry-example tile-'+kind+'" data-entry-example="'+kind+'">'+
   '<span class="tile-type">'+glyph(kind)+e(labels[i])+(lead&&money&&hint?'<span class="entry-gap">'+e(hint)+'</span>':'')+'</span>'+
   '<strong>'+e(w[lead?2:i+3])+'</strong>'+
   (lead&&money?'<span class="tile-value">'+e(w[3])+'<bdi>'+e(money)+'</bdi></span><small>'+e(w[24])+'</small>':'')+
   '<span class="tile-scene" aria-hidden="true">'+art[kind]+'<span class="story-photo" data-photo="'+entryScenes[i]+'"></span></span><span class="tile-go">'+(lead?e(money?choose:w[25]):'')+glyph('arrow')+'</span></button>';
 }).join('')+browseButton(lang,e);
}
const canon=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/ё/g,'е').trim();
const group=k=>k==='need'||k==='offer'?'help':k;
function order(rows,prefs,blocks,demo){
 const exclude=new Set(blocks.map(x=>x.target_id)),hide=new Set(prefs.hidden),saved=new Set(prefs.saved);
 const pool=rows.filter(x=>!x.hidden&&!hide.has(x.id)&&!exclude.has(x.owner_id));
 // Keep inactive rows reachable below active ones. Interleave available kinds
 // before repeating one type. Within a type, retain server order after saves.
 const featured=['302','305','301'];
 const priority=x=>demo&&featured.includes(x.id.slice(-3))?3:saved.has(x.id)?2:x.kind==='need'?0:1;
 const active=pool.filter(x=>['active','open'].includes(x.status)).sort((a,b)=>priority(b)-priority(a));
 const lanes=['purchase','resource','project','offer','need'].map(k=>active.filter(x=>x.kind===k));
 const result=[];
 for(let i=0;i<Math.max(...lanes.map(l=>l.length));i++)for(const lane of lanes)if(lane[i])result.push(lane[i]);
 return result.concat(pool.filter(x=>!['active','open'].includes(x.status)));
}
// Only receives the already visible, block-checked pool. Scores are dimensionless.
function personal(rows,{choice,preferences,home,demo,watched=[],quotes=[],processes=[],now=Date.now()}){
 const deals=globalThis.FolkoopDeals;
 const saved=new Set(preferences.saved),tracking=new Set(watched);
 const prices=new Map(deals.rank(quotes,{choice:{topics:[]},preferences,now}).map(x=>[x.id,x]));
 const deadlines=new Map(processes.filter(p=>p.stage==='confirming').map(p=>[p.cooperation_id,Date.parse(p.confirmation_deadline)]));
 const affinity=new Set();
 for(const x of rows)if(saved.has(x.id)||tracking.has(x.id))for(const tag of deals.topics(x.title))affinity.add(tag);
 const day=86400000;
 let until=Infinity;
 const result=rows.map(x=>{
  const signals=[];
  const add=(reason,points)=>signals.push({reason,points});
  const active=['active','open'].includes(x.status);
  if(active){
   const tags=deals.topics(x.title);
   if(tags.some(k=>choice.topics.includes(k)))add('topic',32);
   if(saved.has(x.id))add('saved',20);
   else if(tags.some(k=>affinity.has(k)))add('similar',8);
   if(tracking.has(x.id))add('watch',22);
   const p=placeOf(x.location_text,demo);
   if(home?.city&&placeKey(p.city)===placeKey(home.city)&&p.country&&p.country===home.country){
    if(p.district&&placeKey(p.district)===placeKey(home.district))add('district',20);
    else add('city',10);
   }
   if(x.kind==='purchase'){
    const deal=prices.get(x.id),end=deadlines.get(x.id);
    // A past confirmation is not an urgent invitation or a current discount.
    if(end===undefined||end>now){
     const close=Math.min(end??Infinity,deal?.p.until??Infinity);
     if(close>now&&close-now<=3*day){add('soon',close-now<=day?20:10);until=Math.min(until,close);}
     if(deal?.p.group==='next'){
      const q=deal.p;
      const ratio=q.before>0?q.amount/q.before:deal.discount;
      if(Number.isFinite(ratio)&&ratio>0&&ratio<=1){
       add('saving',Math.min(24,ratio*80));
       until=Math.min(until,q.until);
      }
     }
    }
   }
  }
  signals.sort((a,b)=>b.points-a.points);
  return {id:x.id,active,score:signals.reduce((n,s)=>n+s.points,0),reason:signals[0]?.reason};
 });
 result.sort((a,b)=>Number(b.active)-Number(a.active)||b.score-a.score);
 return {result,until};
}
const reasons={
 ru:'По интересам|Сохранено|Похоже на твой выбор|Следишь за ценой|Твой район|Твой город|Срок до 3 дней|Возможна экономия',
 en:'Your interests|Saved|Similar to your picks|Price watch|Your area|Your city|Due within 3 days|Potential savings',
 sv:'Dina intressen|Sparat|Liknar dina val|Prisbevakning|Ditt område|Din stad|Inom 3 dagar|Möjlig besparing',
 uk:'За інтересами|Збережено|Схоже на твій вибір|Стежиш за ціною|Твій район|Твоє місто|До 3 днів|Можна заощадити',
 fi:'Kiinnostuksesi|Tallennettu|Kuten valintasi|Hintavahti|Alueesi|Kaupunkisi|3 päivän sisällä|Voit säästää',
 es:'Tus intereses|Guardado|Similar a tus elecciones|Alerta de precio|Tu barrio|Tu ciudad|Vence en 3 días o menos|Posible ahorro',
 bs:'Tvoji interesi|Sačuvano|Slično tvom izboru|Pratiš cijenu|Tvoje naselje|Tvoj grad|Rok do 3 dana|Moguća ušteda',
 ar:'اهتماماتك|محفوظ|مشابه لاختياراتك|متابعة السعر|حيّك|مدينتك|خلال ٣ أيام|توفير محتمل',
 fa:'علاقه‌های تو|ذخیره شده|مثل انتخاب‌هایت|پیگیری قیمت|محله تو|شهر تو|تا ۳ روز دیگر|امکان صرفه‌جویی',
 so:'Danahaaga|Kaydsan|Sida doorashadaada|La socodka qiimaha|Xaafaddaada|Magaaladaada|3 maalmood gudahood|Kayd suurtagal ah',
 ku:'Eleqeyên te|Tomarkirî|Wek hilbijartina te|Şopandina bihayî|Taxa te|Bajarê te|Di 3 rojan de|Teserûfa gengaz'
};
function reason(lang,key){
 return (reasons[lang]||reasons.en).split('|')[['topic','saved','similar','watch','district','city','soon','saving'].indexOf(key)];
}
// Compact discovery, purchase practice and account entry. Only public locality
// labels from available cards are used here, never coordinates or a profile.
const quickCopy={
 ru:'Везде|Рядом|Город|Страна|Искать везде|Попросить|Предложить|За долю|Попробовать без заказа|Измени долю кнопками − или +|Теперь выбери другой объём группы|Ещё раз|Вход или регистрация|Код нужен только в первый раз|Указать город|Все возможности|Где искать|Экономия|Без заказа|Район или город',
 en:'Everywhere|Nearby|City|Country|Search everywhere|Ask|Offer|Your total|Try without ordering|Change the share with − or +|Now pick another group volume|Try again|Sign in or join|Code required on first visit only|Add city|All opportunities|Search area|Savings|No order|Area or city',
 sv:'Överallt|Nära|Stad|Land|Sök överallt|Be om hjälp|Erbjud|Din summa|Testa utan att beställa|Ändra andelen med − eller +|Välj nu en annan gruppvolym|Försök igen|Logga in eller gå med|Kod behövs bara första gången|Ange stad|Alla möjligheter|Sökområde|Besparing|Ingen beställning|Område eller stad',
 uk:'Усюди|Поруч|Місто|Країна|Шукати всюди|Попросити|Запропонувати|Ваша сума|Спробувати без замовлення|Змініть частку кнопками − або +|Тепер виберіть інший обсяг групи|Ще раз|Вхід або реєстрація|Код лише для першого входу|Вказати місто|Усі можливості|Де шукати|Економія|Без замовлення|Район або місто',
 fi:'Kaikkialla|Lähellä|Kaupunki|Maa|Hae kaikkialta|Pyydä|Tarjoa|Yhteensä|Kokeile tilaamatta|Muuta osuutta painikkeilla − tai +|Valitse toinen ryhmän määrä|Uudelleen|Kirjaudu tai liity|Koodi tarvitaan vain ensimmäisellä kerralla|Lisää kaupunki|Kaikki mahdollisuudet|Hakualue|Säästö|Ei tilausta|Alue tai kaupunki',
 es:'En todas partes|Cerca|Ciudad|País|Buscar en todas partes|Pedir|Ofrecer|Tu total|Probar sin pedir|Cambia tu parte con − o +|Elige otro volumen del grupo|Otra vez|Entrar o registrarse|Código solo para el primer acceso|Añadir ciudad|Oportunidades|Zona de búsqueda|Ahorro|Sin pedido|Zona o ciudad',
 bs:'Svuda|U blizini|Grad|Država|Traži svuda|Zatraži|Ponudi|Tvoj iznos|Probaj bez narudžbe|Promijeni udio pomoću − ili +|Sad izaberi drugu količinu grupe|Ponovo|Prijava ili registracija|Kod je potreban samo prvi put|Dodaj grad|Sve mogućnosti|Područje pretrage|Ušteda|Bez narudžbe|Naselje ili grad',
 ar:'كل الأماكن|بالقرب|المدينة|البلد|ابحث في كل مكان|اطلب|قدّم|مجموعك|جرّب دون طلب|غيّر حصتك باستخدام − أو +|اختر الآن كمية أخرى للمجموعة|مرة أخرى|دخول أو تسجيل|الرمز مطلوب للمرة الأولى فقط|إضافة المدينة|كل الفرص|نطاق البحث|التوفير|دون طلب|المنطقة أو المدينة',
 fa:'همه جا|نزدیک|شهر|کشور|جستجو در همه جا|درخواست|پیشنهاد|جمع شما|بدون سفارش امتحان کنید|سهم را با − یا + تغییر دهید|حالا حجم دیگری برای گروه انتخاب کنید|دوباره|ورود یا ثبت نام|کد فقط برای ورود اول لازم است|افزودن شهر|همه فرصت‌ها|محدوده جستجو|صرفه‌جویی|بدون سفارش|محله یا شهر',
 so:'Meel kasta|Dhow|Magaalo|Dal|Meel kasta ka raadi|Codso|Soo jeedi|Wadartaada|Tijaabi dalab la’aan|Saamiga ku beddel − ama +|Hadda dooro mug kale oo kooxda ah|Mar kale|Gal ama isdiiwaangeli|Koodhka waxaa loo baahan yahay marka ugu horreysa keliya|Ku dar magaalada|Dhammaan fursadaha|Aagga raadinta|Kaydka|Dalab la’aan|Degmo ama magaalo',
 ku:'Her der|Nêzîk|Bajar|Welat|Li her derê bigere|Bixwaze|Pêşniyar bike|Tevahiya te|Bê siparîş biceribîne|Para xwe bi − an + biguherîne|Niha qaseke din ji bo komê hilbijêre|Dîsa|Têkeve an tomar bibe|Kod tenê cara yekem lazim e|Bajar zêde bike|Hemû derfet|Qada lêgerînê|Teserûf|Bê siparîş|Herêm an bajar',
};
const shortSearch={ru:'Что или где?',sv:'Vad eller var?',en:'What or where?',uk:'Що або де?',ar:'ماذا أو أين؟',fa:'چی یا کجا؟',fi:'Mitä tai missä?',es:'¿Qué o dónde?',bs:'Šta ili gdje?',so:'Maxaa ama halkee?',ku:'Çi an li ku?'};
const quick=lang=>(quickCopy[lang]||quickCopy.en).split('|');

function swipe(node,move){
 if(!node)return;
 let origin;
 node.addEventListener('touchstart',ev=>{
  origin=ev.touches.length===1&&!ev.target.closest('button,a,input,select,summary,textarea')?ev.touches[0]:null;
 },{passive:true});
 node.addEventListener('touchcancel',()=>{origin=null;},{passive:true});
 node.addEventListener('touchend',ev=>{
  const from=origin;origin=null;
  const to=ev.changedTouches[0];
  if(!from||!to||from.identifier!==to.identifier||ev.touches.length)return;
  const dx=from.clientX-to.clientX,dy=from.clientY-to.clientY;
  if(Math.abs(dx)>=48&&Math.abs(dx)>2*Math.abs(dy))move(Math.sign(dx)*(getComputedStyle(node).direction==='rtl'?-1:1));
 },{passive:true});
}

// Format for a user-selected place is [district · ]city · ISO country.
// Preserve older plain labels for exact searches. Never infer their country.
const placeKey=value=>canon(value).replace(/^(goteborg|гетеборг|gothenburg)$/u,'göteborg')
 .replace(/^(molndal|мельндаль|мельндале)$/u,'mölndal').replace(/^гетеборге$/u,'göteborg')
 .replace(/^(олофсторп|олофсторпе)$/u,'olofstorp');
function placeOf(raw,demo=false){
 const text=String(raw||'').trim();
 const key=placeKey(text);
 if(demo&&key==='olofstorp')return {city:'Göteborg',district:text,country:'SE'};
 if(demo&&['göteborg','mölndal'].includes(key))return {city:text,country:'SE'};
 const parts=text.split('·').map(x=>x.trim());
 if((parts.length===2||parts.length===3)&&parts.every(Boolean)&&/^[A-Z]{2}$/.test(parts.at(-1)))
  return {city:parts.at(-2),district:parts.length===3?parts[0]:'',country:parts.at(-1)};
 return {city:text,country:''};
}
function places(rows,home,lang){
 const t=quick(lang),list=new Map();
 function add(place){
  if(!place?.city)return;
  const {country,city,district}=place,key=placeKey(city);
  const cityID=JSON.stringify([key,country||'']);
  if(district)list.set('near:'+JSON.stringify([cityID,placeKey(district)]),{
   label:district+' · '+t[1]+' · '+city,
   matches:p=>placeKey(p.district)===placeKey(district)&&placeKey(p.city)===key&&p.country===country
  });
  const here=placeKey(home?.city)===key&&country===home?.country;
  list.set('city:'+cityID,{
   label:city+(here?' · '+t[2]:country?' · '+country:''),
   matches:p=>placeKey(p.city)===key&&(p.country===country||!!country&&!p.country&&here)
  });
  if(country)list.set('country:'+country,{label:t[3]+' · '+country,matches:p=>p.country===country});
 }
 add(home);rows.filter(p=>p.country||!home?.country||placeKey(p.city)!==placeKey(home.city)).forEach(add);
 return list;
}
function placeButton(lang,e){
 const loc=globalThis.FolkoopPreferences?.location?.();
 if(!loc?.city||!loc.country)return '';
 const tag=loc.city+' · '+loc.country;
 if(tag.length>120||loc.city.includes('·'))return '';
 return '<button type="button" class="location-tag" data-place-tag="'+e(tag)+'">'+glyph('pin')+e(quick(lang)[14])+' · '+e(tag)+'</button>';
}

function controls(lang,demo,e){
 const w=words(lang);
 return '<div class="near-head"><h2>'+e(quick(lang)[15])+'</h2>'+(demo?'<span class="near-mura">'+e(w[8])+'</span>':'')+'</div>'+
 '<div class="near-find"><label class="near-search">'+glyph('search')+'<input type="search" autocomplete="off" maxlength="96" data-near-query placeholder="'+e(shortSearch[lang]||w[10])+'" aria-label="'+e(w[10])+'"></label>'+
 '<select data-near-area aria-label="'+e(quick(lang)[16])+'"></select></div>'+
 '<div class="near-categories"><div id="nearKinds" class="near-filters" role="group" aria-label="'+e(quick(lang)[15])+'">'+
 '<button data-together-kind="all" type="button" aria-pressed="true">'+e(w[11])+'</button>';
}
function routes(lang,e){
 const w=words(lang);
 return '<div class="near-paths">'+[['center','project'],['city','city']].map(([r,k],i)=>'<a href="#/'+r+'">'+glyph(k)+'<span>'+e(w[i+19])+'</span>'+glyph('chevron')+'</a>').join('')+'</div>';
}
function row(x,{lang,demo,e,label,unread,status,estimate}){
 const w=words(lang),k=group(x.kind);
 const show=demo&&x.kind==='purchase'&&estimate?.id===x.id&&estimate.amount>0;
 const saving=show?new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2}).format(estimate.amount/100):'';
 const gap=show?new Intl.NumberFormat(lang,{maximumFractionDigits:3}).format(estimate.gap/1000):'';
 const preview=show?'<span class="near-benefit">'+e(w[3])+' <bdi>'+e(saving)+' '+e(estimate.currency)+'</bdi></span>'+
  '<span>'+e(globalThis.FolkoopVolumePrices.terms(lang)[1])+' <bdi>'+e(gap)+' '+e(estimate.unit)+'</bdi></span>':'';
 const picture=demo&&({'302':'purchase','305':'resource','301':'project'})[x.id.slice(-3)]===k?art[k]:glyph(k);
 return '<button type="button" class="near-open" data-coop="open" data-id="'+e(x.id)+'">'+
 '<span class="near-art art-'+k+'">'+picture+storyPhoto(demo,x.id)+'</span>'+
 '<span class="near-text" data-place="'+e(x.location_text||'')+'"><small>'+e(label)+' · '+e(status)+'</small><strong>'+e(x.title)+'</strong>'+
 preview+(x.location_text?'<span>'+glyph('pin')+e(x.location_text)+'</span>':'')+'</span>'+
 (unread?'<b class="net-count">'+e(String(unread))+'</b>':'')+'<span class="near-go"><span>'+e(show?w[25]:w[21])+'</span>'+glyph('chevron')+'</span></button>';
}
function footer(lang,e){
 const w=words(lang);
 return '<div class="near-tail"><div data-near-empty hidden role="status">'+e(w[17])+' <button type="button" data-near-expand hidden>'+e(quick(lang)[4])+'</button> <button type="button" data-near-reset>'+e(w[18])+'</button></div>'+
 '<button type="button" data-near-more hidden>'+e(w[23])+'</button></div>';
}
// Optional in-app reminders. No messages, browser push or automatic subscriptions.
const reminderCopy={
 ru:'Сводка в ленте|Выкл.|Раз в сутки|Раз в неделю|Что ищешь? Например, велосипед|Сохранить|До скидки осталось|По твоему запросу|Помощь в твоём городе|Скрыть|Сохранено в этом браузере|Не удалось сохранить',
 en:'Feed digest|Off|Daily|Weekly|Looking for something? E.g. bike|Save|Left until discount|Matches your request|Help in your city|Dismiss|Saved in this browser|Could not save',
 sv:'Tips i flödet|Av|Dagligen|Varje vecka|Vad söker du? T.ex. cykel|Spara|Kvar till rabatt|Matchar din sökning|Hjälp i din stad|Dölj|Sparat i webbläsaren|Kunde inte spara',
 uk:'Зведення у стрічці|Вимк.|Раз на добу|Щотижня|Що шукаєш? Наприклад, велосипед|Зберегти|До знижки залишилось|За твоїм запитом|Допомога у твоєму місті|Сховати|Збережено в браузері|Не вдалося зберегти',
 fi:'Vinkit syötteessä|Pois|Päivittäin|Viikoittain|Mitä etsit? Esim. pyörä|Tallenna|Alennukseen puuttuu|Vastaa hakuasi|Apua kaupungissasi|Piilota|Tallennettu selaimeen|Tallennus epäonnistui',
 es:'Resumen en el inicio|No|Diario|Semanal|¿Qué buscas? Por ejemplo, bici|Guardar|Falta para el descuento|Coincide con tu búsqueda|Ayuda en tu ciudad|Ocultar|Guardado en este navegador|No se pudo guardar',
 bs:'Sažetak u prikazu|Isključeno|Dnevno|Sedmično|Šta tražiš? Npr. bicikl|Sačuvaj|Do popusta nedostaje|Odgovara pretrazi|Pomoć u tvom gradu|Sakrij|Sačuvano u pregledniku|Nije sačuvano',
 ar:'ملخص في الخلاصة|إيقاف|يومياً|أسبوعياً|ما الذي تبحث عنه؟ مثل دراجة|حفظ|المتبقي للخصم|يطابق طلبك|مساعدة في مدينتك|إخفاء|تم الحفظ في المتصفح|تعذر الحفظ',
 fa:'خلاصه در فهرست|خاموش|روزانه|هفتگی|دنبال چه می‌گردی؟ مثلاً دوچرخه|ذخیره|تا تخفیف مانده|مطابق درخواستت|کمک در شهر تو|پنهان کردن|در مرورگر ذخیره شد|ذخیره نشد',
 so:'Warbixinta liiska|Dami|Maalinle|Toddobaadle|Maxaad raadinaysaa? Tusaale baaskiil|Kaydi|Inta ka dhiman qiimo-dhimista|Ku habboon raadintaada|Caawimo magaaladaada|Qari|Lagu kaydiyey biraawsarka|Lama kaydin',
 ku:'Kurte di lîsteyê de|Girtî|Rojane|Heftane|Tu li çi digerî? Mînak bisîklet|Tomar bike|Ji bo erzanbûnê maye|Li gor daxwaza te|Alîkarî li bajarê te|Veşêre|Di gerokê de hat tomarkirin|Nehat tomarkirin'
};
const reminderWords=lang=>(reminderCopy[lang]||reminderCopy.en).split('|');
const period=86400000;
function reminderState(raw){
 const days=[1,7].includes(raw?.days)?raw.days:0;
 return {days,query:days&&typeof raw.query==='string'?raw.query.trim().slice(0,60):'',
  last:Number.isSafeInteger(raw?.last)&&raw.last>0?raw.last:0,
  seen:Array.isArray(raw?.seen)?raw.seen.filter(x=>typeof x==='string'&&x.length<=100).slice(-100):[]};
}
function reminderPick(rows,{state,now,user,demo,home,preferences,choice,watched,quotes,processes},currentId){
 if(!state.days||!currentId&&state.last&&now-state.last<state.days*period)return;
 const deals=globalThis.FolkoopDeals;
 const prices=new Map(deals.rank(quotes,{choice:{topics:[]},preferences,now}).map(x=>[x.id,x]));
 const query=canon(state.query);
 let best;
 for(const x of rows){
  if(x.hidden||x.owner_id===user||preferences.hidden.includes(x.id)||!['active','open'].includes(x.status)||
     (currentId?currentId!==x.id:state.seen.includes(x.id)))continue;
  const age=now-Date.parse(x.created_at);
  const recent=demo||age>=0&&age<7*period;
  let pick;
  if(query&&['resource','offer'].includes(x.kind)&&canon(x.title).includes(query)){
   pick={type:7,priority:3};
  }else if(x.kind==='purchase'){
   const price=prices.get(x.id),q=price?.p;
   const process=processes.find(p=>p.cooperation_id===x.id);
   if(process?.stage==='confirming'&&!(Date.parse(process.confirmation_deadline)>now))continue;
   if(q?.group!=='next'||!(q.gap>0&&q.gap<=q.target/4&&q.next<q.rate))continue;
   if(!q.mine&&!preferences.saved.includes(x.id)&&!watched.includes(x.id)&&!deals.topics(x.title).some(k=>choice.topics.includes(k)))continue;
   pick={type:6,priority:2,gap:q.gap,unit:price.unit,until:Math.min(q.until,process?.stage==='confirming'?Date.parse(process.confirmation_deadline):Infinity)};
  }else if(recent&&x.kind==='offer'&&home?.country&&home.city){
   const place=placeOf(x.location_text,demo);
   if(place.country===home.country&&placeKey(place.city)===placeKey(home.city))pick={type:8,priority:1};
  }
  if(pick&&(!best||best.priority<pick.priority))best={...pick,id:x.id,title:x.title};
 }
 return best;
}
globalThis.FolkoopNeighborhood=Object.freeze({reminderWords,reminderPick,reminderState,words,quick,placeOf,places,placeButton,placeKey,swipe,centerTips,entryMoney,browseButton,invitation,order,personal,reason,controls,routes,row,footer,glyph,storyPhoto});
})();
