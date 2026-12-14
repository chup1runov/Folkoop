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
 ru:'Что сделаем вместе?|Я Мура. Покажу на примерах, как мы с соседями экономим и помогаем друг другу.|Дрова с доставкой|Возможная экономия|Грузовой велосипед|Обмен растениями|Все возможности|Экскурсия с Мурой|Примеры Муры|Возможности рядом|Поиск по названию или месту|Все|Помощь|Вещи|Закупки|Проекты|Создать|Ничего не найдено|Сбросить фильтры|Люди и встречи|Городские услуги|Смотреть|Только пример • Вы ничего не заказываете|Показать ещё|За 2 м³, если соберём 8 м³|Посмотреть расчёт',
 sv:'Vad gör vi ihop?|Jag heter Mura. Se hur vi grannar sparar pengar och hjälper varandra.|Ved med leverans|Du kan spara|Lastcykel|Växtbyte|Alla möjligheter|Rundtur med Mura|Muras exempel|I närheten|Sök efter namn eller plats|Alla|Hjälp|Saker|Inköp|Projekt|Skapa|Inga träffar|Rensa filter|Folk och träffar|Kommunal service|Visa|Ett exempel • Du beställer inget|Visa fler|För 2 m³ om vi når 8 m³|Se uträkning',
 en:'What shall we do together?|I’m Mura. See how my neighbours and I save money and help each other.|Firewood with delivery|Potential savings|Cargo bike|Plant swap|Browse all opportunities|Tour with Mura|Mura’s examples|Opportunities nearby|Search by name or place|All|Help|Things|Group buys|Projects|Create|No matches|Clear filters|People and events|City services|View|Example only • No order is placed|Show more|On 2 m³ if we reach 8 m³|See calculation',
 uk:'Що зробимо разом?|Я Мура. Покажу, як ми з сусідами заощаджуємо й допомагаємо одне одному.|Дрова з доставкою|Можна заощадити|Вантажний велосипед|Обмін рослинами|Усі можливості|Екскурсія з Мурою|Приклади Мури|Можливості поруч|Шукати за назвою чи місцем|Усі|Допомога|Речі|Закупівлі|Проєкти|Створити|Нічого не знайдено|Скинути фільтри|Люди та зустрічі|Міські послуги|Переглянути|Приклад • Ви нічого не замовляєте|Показати ще|За 2 м³, якщо зберемо 8 м³|Переглянути розрахунок',
 fi:'Mitä tehdään yhdessä?|Olen Mura. Näytän, miten säästämme rahaa ja autamme toisiamme naapurustossa.|Polttopuut toimitettuna|Mahdollinen säästö|Tavarapyörä|Kasvien vaihto|Kaikki mahdollisuudet|Kierros Muran kanssa|Muran esimerkit|Lähelläsi|Hae nimellä tai paikalla|Kaikki|Apu|Tavarat|Ostot|Projektit|Luo|Ei osumia|Tyhjennä suodattimet|Ihmiset ja tapaamiset|Kaupungin palvelut|Näytä|Esimerkki • Et tee tilausta|Näytä lisää|2 m³, jos saamme kokoon 8 m³|Katso laskelma',
 bs:'Šta ćemo zajedno?|Ja sam Mura. Pogledaj kako komšije štede i pomažu jedni drugima.|Drva s dostavom|Moguća ušteda|Teretni bicikl|Razmjena biljaka|Sve mogućnosti|Obilazak s Murom|Murini primjeri|U blizini|Traži po nazivu ili mjestu|Sve|Pomoć|Stvari|Kupovine|Projekti|Kreiraj|Nema rezultata|Poništi filtere|Ljudi i susreti|Gradske usluge|Prikaži|Primjer • Ništa ne naručuješ|Još|Za 2 m³ ako skupimo 8 m³|Vidi izračun',
 es:'¿Qué hacemos juntos?|Soy Mura. Te enseño cómo ahorramos y nos ayudamos entre vecinos.|Leña a domicilio|Ahorro posible|Bici de carga|Intercambio de plantas|Ver todas las oportunidades|Recorrido con Mura|Ejemplos de Mura|Cerca de ti|Busca por nombre o lugar|Todo|Ayuda|Objetos|Compras|Proyectos|Crear|Sin resultados|Quitar filtros|Gente y encuentros|Servicios municipales|Ver|Ejemplo • No se hace ningún pedido|Ver más|Por 2 m³ si llegamos a 8 m³|Ver cálculo',
 ar:'ماذا نفعل معاً؟|أنا مورا. سأريك كيف نوفر المال ونتعاون مع جيراننا.|حطب مع التوصيل|توفير محتمل|دراجة شحن|تبادل النباتات|كل الفرص|جولة مع مورا|أمثلة مورا|فرص قريبة|ابحث بالاسم أو المكان|الكل|مساعدة|أغراض|مشتريات|مشاريع|إنشاء|لا نتائج|مسح الفلاتر|أشخاص ولقاءات|خدمات المدينة|عرض|مثال فقط • لن يتم طلب شيء|عرض المزيد|على ٢ م³ إذا وصلنا إلى ٨ م³|عرض الحساب',
 fa:'با هم چه کار کنیم؟|من مورا هستم. ببینید چطور با همسایه‌ها صرفه‌جویی می‌کنیم و به هم کمک می‌کنیم.|هیزم با تحویل|صرفه‌جویی احتمالی|دوچرخه باری|تبادل گیاهان|همه فرصت‌ها|گشت با مورا|مثال‌های مورا|فرصت‌های نزدیک|جستجو بر اساس نام یا مکان|همه|کمک|وسایل|خرید|پروژه‌ها|ایجاد|چیزی پیدا نشد|حذف فیلترها|افراد و دیدارها|خدمات شهری|دیدن|فقط مثال است • سفارشی ثبت نمی‌شود|بیشتر|برای ۲ متر مکعب اگر به ۸ برسیم|مشاهده محاسبه',
 so:'Maxaan wada samaynaa?|Waxaan ahay Mura. Eeg sida aan deriska ula kaydsado lacag oo aan isu caawinno.|Qoryo la keenayo|Kayd suurtagal ah|Baaskiil xamuul|Isweydaarsiga dhirta|Dhammaan fursadaha|Dalxiis la soco Mura|Tusaalooyinka Mura|Fursado dhow|Ku raadi magac ama goob|Dhammaan|Caawin|Alaab|Iibsi|Mashaariic|Abuur|Waxba lama helin|Ka saar shaandhada|Dadka iyo kulamada|Adeegyada magaalada|Arag|Tusaale keliya • Waxba ma dalbanaysid|Arag in ka badan|2 m³ haddii aan gaarno 8 m³|Arag xisaabta',
 ku:'Em bi hev re çi bikin?|Ez Mura me. Bibîne ka em bi cîranan re çawa pere didin alî û alîkariya hev dikin.|Dar bi radestkirinê|Teserûfa gengaz|Bisîkleta barê|Guhertina nebatan|Hemû derfet|Ger bi Mura re|Mînakên Mura|Derfetên nêzîk|Li nav an cih bigere|Hemû|Alîkarî|Tişt|Kirrîn|Proje|Çêke|Tiştek nehat dîtin|Parzûnan rake|Mirov û hevdîtin|Xizmetên bajêr|Bibîne|Tenê mînak • Tu tiştekî naxwazî|Zêdetir|Ji bo 2 m³ heke em bigihîjin 8 m³|Hesabê bibîne'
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

// Illustrative amounts come from the same frozen demo round as the detail view.
function invitation(lang,labels,estimate,escape){
 const w=words(lang),e=escape;
 const money=estimate?.amount>0?new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2}).format(estimate.amount/100)+' SEK':'';
 return ['purchase','resource','project'].map((kind,i)=>{
  const lead=i===0;
  return '<button type="button" class="entry-example tile-'+kind+'" data-entry-example="'+kind+'">'+
   '<span class="tile-type">'+glyph(kind)+e(labels[i])+'</span>'+
   '<strong>'+e(w[lead?2:i+3])+'</strong>'+
   (lead&&money?'<span class="tile-value">'+e(w[3])+'<bdi>'+e(money)+'</bdi></span><small>'+e(w[24])+'</small>':'')+
   art[kind]+'<span class="tile-go">'+(lead?e(w[25]):'')+glyph('arrow')+'</span></button>';
 }).join('')+'<button type="button" class="browse-near" data-browse-near>'+e(w[6])+glyph('arrow')+'</button>';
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
function controls(lang,demo,e){
 const w=words(lang);
 return '<div class="near-head"><h2>'+e(w[9])+'</h2>'+(demo?'<span class="near-mura">'+e(w[8])+'</span>':'')+'</div>'+
 '<label class="near-search">'+glyph('search')+'<input type="search" autocomplete="off" maxlength="96" data-near-query placeholder="'+e(w[10])+'" aria-label="'+e(w[10])+'"></label>'+
 '<div class="near-filters" role="group" aria-label="'+e(w[9])+'">'+
 '<button data-together-kind="all" type="button" aria-pressed="true">'+e(w[11])+'</button>';
}
function routes(lang,e){
 const w=words(lang);
 return '<div class="near-paths">'+[['center','project'],['city','city']].map(([r,k],i)=>'<a href="#/'+r+'">'+glyph(k)+'<span>'+e(w[i+19])+'</span>'+glyph('chevron')+'</a>').join('')+'</div>';
}
function row(x,{lang,demo,e,label,unread,status}){
 const w=words(lang),k=group(x.kind);
 const picture=demo&&({'302':'purchase','305':'resource','301':'project'})[x.id.slice(-3)]===k?art[k]:glyph(k);
 return '<button type="button" class="near-open" data-coop="open" data-id="'+e(x.id)+'">'+
 '<span class="near-art art-'+k+'">'+picture+'</span>'+
 '<span class="near-text"><small>'+e(label)+' · '+e(status)+'</small><strong>'+e(x.title)+'</strong>'+
 (x.location_text?'<span>'+glyph('pin')+e(x.location_text)+'</span>':'')+'</span>'+
 (unread?'<b class="net-count">'+e(String(unread))+'</b>':'')+'<span class="near-go"><span>'+e(w[21])+'</span>'+glyph('chevron')+'</span></button>';
}
function footer(lang,e){
 const w=words(lang);
 return '<div class="near-tail"><div data-near-empty hidden role="status">'+e(w[17])+' <button type="button" data-near-reset>'+e(w[18])+'</button></div>'+
 '<button type="button" data-near-more hidden>'+e(w[23])+'</button></div>';
}
globalThis.FolkoopNeighborhood=Object.freeze({words,centerTips,invitation,order,controls,routes,row,footer,glyph});
})();
