/* FOLKOOP shell: local drafts and profile, with the preserved City module. */
(() => {
'use strict';
const C=globalThis.FolkoopCore, I=globalThis.FolkoopCopy, $=s=>document.querySelector(s), esc=C.escape;
let storage;try{storage=localStorage;}catch{/* Memory-only mode. */}
const store=C.workspace(storage);
let lang='sv';try{const saved=storage?.getItem('folkoop-language');lang=C.LANGS.includes(saved)?saved:(navigator.language||'sv').split('-')[0];}catch{}
if(!C.LANGS.includes(lang))lang='sv';
let current=C.route(location.hash), formKind=null, scratch={}, profileScratch=null, frame=null, cityHandoff=null;
const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
const NAV_ORDER=['home','together','center','city','messages'];
// Flags are supplementary locale cues, not a claim about a speaker's nationality.
// Conventional language markers, not the participant's nationality. Native
// selects cannot render the Kurdish flag; custom pickers draw it beside ☀️.
const LANGUAGE_MARKS={sv:'🇸🇪',en:'🇬🇧',ru:'🇷🇺',uk:'🇺🇦',fi:'🇫🇮',bs:'🇧🇦 🇭🇷 🇷🇸',ar:'🇸🇦',fa:'🇮🇷',so:'🇸🇴',ku:'☀️',es:'🇪🇸'};
const LANGUAGE_NAMES=Object.fromEntries(C.LANGS.map(code=>[code,`${LANGUAGE_MARKS[code]||'🌐'} ${I.NAMES[code]}`]));
const ONBOARDING_KEY='folkoop-onboarding-v3';
const LANGUAGE_KEY='folkoop-language-choice-v1';
const ENTRY_KEY='folkoop-entry-mode-v1';
const introParam=new URL(location.href).searchParams.get('intro');
const workshopEntry=new URL(location.href).searchParams.get('demo')==='workshop';
if(workshopEntry){try{lang=storage?.getItem('folkoop-language')||sessionStorage.getItem('folkoop-workshop-language')||'ru';}catch{lang='ru';}if(!C.LANGS.includes(lang))lang='ru';}
// An explicit opt-in URL permits a side-by-side comprehension study;
// the ordinary first-contact welcome stays unchanged for everyone else.
const firstContactPreview=new URL(location.href).searchParams.get('first-contact')==='three-paths';
const firstContactGuest=new URL(location.href).searchParams.get('first-contact')==='guest-guide';
const firstContactTrial=firstContactPreview||firstContactGuest;
const onboardingSuppressed=workshopEntry||introParam==='0'||(navigator.webdriver&&introParam!=='1'&&!firstContactTrial);
let guestPathsExpanded=false;
let onboardingOpen=false,onboardingStep=0,menuOpen=false,helperOpen=false,firstVisitFlow=false,languageOnlyFlow=false,tourReturnMode=null,entryGateAfterMuraExit=false;
const onboardingSteps=[
 {id:'chapter-profile',route:'me',target:'.demo-profile-card h2',pose:'wink'},
 {id:'chapter-together',route:'together',target:'#networkPanel h2',pose:'idea'},
 {id:'chapter-center',route:'center',target:'.center-local-card h2',pose:'confident'},
 {id:'chapter-city',route:'city',target:'#cityWorkspace',pose:'searching'},
 {id:'chapter-messages',route:'messages',story:'chat',target:'#networkPanel article.card h2',pose:'lean-in'}
];
// Only authored-tour progress, never profile data or a participant's activity.
const TOUR_PROGRESS_KEY='folkoop-mura-chapters-v1';
let pendingTourStep=null;
let pendingTourStory=null;
let startQuietly=false;
const browseKey='folkoop-browse-near-v1';
function browseOnly(value){
 try{if(value)sessionStorage.setItem(browseKey,'1');else sessionStorage.removeItem(browseKey);}catch{}
}
function prefersBrowse(){try{return sessionStorage.getItem(browseKey)==='1';}catch{return false;}}
const TOUR_STORIES=[['profile','interests','skills','connections','ideas'],['together','need','offer','resource','purchase','project'],['center','communities','people','events'],['city','city-services','city-transport','center-events'],['message','direct','group','project']];
const TOUR_MAP_KEY='folkoop-mura-map-v1';
let tourMap={chapters:[],stories:[],last:null};
const validStory=(chapter,story)=>Number.isInteger(chapter)&&chapter>=0&&chapter<5&&TOUR_STORIES[chapter].slice(1).includes(story);
try{
 const saved=JSON.parse(storage?.getItem(TOUR_MAP_KEY)||'null');
 if(saved){
  tourMap.chapters=Array.isArray(saved.chapters)?[...new Set(saved.chapters.filter(x=>Number.isInteger(x)&&x>=0&&x<5))]:[];
  tourMap.stories=Array.isArray(saved.stories)?[...new Set(saved.stories.filter(x=>typeof x==='string'&&validStory(Number(x.split(':')[0]),x.split(':')[1])))]:[];
  if(saved.last&&Number.isInteger(saved.last.chapter)&&saved.last.chapter>=0&&saved.last.chapter<5&&(saved.last.story===null||validStory(saved.last.chapter,saved.last.story)))tourMap.last={chapter:saved.last.chapter,story:saved.last.story};
 }
}catch{}
function rememberTour(chapter,story=null){
 if(!Number.isInteger(chapter)||chapter<0||chapter>=5||story!==null&&!validStory(chapter,story))return;
 if(!tourMap.chapters.includes(chapter))tourMap.chapters.push(chapter);
 if(story!==null&&!tourMap.stories.includes(chapter+':'+story))tourMap.stories.push(chapter+':'+story);
 tourMap.last={chapter,story};
 try{storage?.setItem(TOUR_MAP_KEY,JSON.stringify(tourMap));}catch{}
}
let tourProgress={step:0,state:'new'};
try{
 const saved=JSON.parse(storage?.getItem(TOUR_PROGRESS_KEY)||'null');
 if(saved&&Number.isInteger(saved.step)&&saved.step>=0&&saved.step<onboardingSteps.length&&['active','paused','done'].includes(saved.state))tourProgress=saved;
}catch{/* Storage unavailable or invalid: use in-memory progress. */}
function saveTourProgress(state){
 tourProgress={step:onboardingStep,state};
 try{storage?.setItem(TOUR_PROGRESS_KEY,JSON.stringify(tourProgress));}catch{}
}

const legacyRoutes=['ansvar','rapportera','nara','beslut','om'];
let initialCityHash=legacyRoutes.includes(location.hash.slice(1))?location.hash.slice(1):'home';
if(initialCityHash!=='home'){current='city';history.replaceState(null,'','#/city');}
const GOTEBORG_FORUM_URL='https://t.me/+YlokNMBafp8wM2Vi';
const actionIcons={need:'M12 3v18M3 12h18',offer:'M12 21V3M5 10l7-7 7 7',project:'M4 19V5h16v14H4Zm4-7h8M12 8v8',purchase:'M4 6h2l2 9h9l2-6H8M10 20h.01M17 20h.01',resource:'M5 7h14v12H5V7Zm3 0V4h8v3'};
const icons={home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',people:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M15 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.9',communities:'M4 19v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2M8 7a4 4 0 1 0 8 0',together:'m8.5 12.5 2.2 2.2a2 2 0 0 0 2.8 0l5.2-5.2a2.8 2.8 0 0 0-4-4l-2 2m3 4-2.2-2.2a2 2 0 0 0-2.8 0l-5.2 5.2a2.8 2.8 0 0 0 4 4l2-2',projects:'M3 7h18v14H3ZM8 7V3h8v4M3 12h18',city:'M3 21V9h6v12M9 21V3h6v18M15 21V7h6v14',center:'M3 10 12 3l9 7M5 9v12h14V9M9 21v-7h6v7',me:'M4 21v-2a8 8 0 0 1 16 0v2',messages:'M3 3h18v14H9l-6 4Z',settings:'m9 3-.5 2-2 1L4.5 5 3 8l1.5 1.5v3L3 14l1.5 3 2-.5 2 1 .5 2h4l.5-2 2-1 2 .5 1.5-3-1.5-1.5v-3L21 8l-1.5-3-2 1-2-1-.5-2Z M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0',about:'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 11v5M12 8h.01',arrow:'M5 12h14m-6-6 6 6-6 6',plus:'M12 5v14M5 12h14'};
Object.assign(icons,{language:'M3 5h12M9 3v2M5 5c0 6 4 10 9 12M13 5c0 5-4 10-10 12M14 21l4-10 4 10M16 17h4',tasks:'m3 6 2 2 4-4M12 6h9M3 14l2 2 4-4M12 14h9M12 20h9',updates:'M4 4h16v16H4ZM8 8h8M8 12h8M8 16h4'});
Object.assign(icons,{map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16',calendar:'M4 5h16v16H4ZM8 3v4M16 3v4M4 10h16M8 14h2M14 14h2',transport:'M5 3h14v15H5ZM5 11h14M8 18l-3 3M16 18l3 3M8 15h.01M16 15h.01'});
function icon(k){const path=actionIcons[k]||icons[k]||icons.plus;return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/>${k==='people'?'<circle cx="9" cy="7" r="4"/>':k==='me'?'<circle cx="12" cy="7" r="4"/>':''}</svg>`;}
icons.phone='M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C9 21 3 15 3 5a2 2 0 0 1 2-2Z';
const t=k=>I.COPY[lang][k]||I.COPY.en[k]||k;
const selectedCity=()=>{const place=globalThis.FolkoopPreferences?.location();if(place?.city)return place.city;if(muraVisitActive||entryModeNow()==='guest')return 'Göteborg';return store.get().profile.city||'';};
const citySupported=city=>(!globalThis.FolkoopPreferences?.location()?.country||globalThis.FolkoopPreferences.location().country==='SE')&&/^(göteborg|goteborg|gothenburg|гётеборг|гетеборг)$/i.test((city||'').trim());
const CITY_HANDOFF_SOURCES=Object.freeze({
 goteborg_open_plans:Object.freeze({kind:'planning',name:'Göteborgs Stad',hosts:Object.freeze(['goteborg.se','www.goteborg.se'])}),
 riksdagen_open_data:Object.freeze({kind:'decision',name:'Sveriges riksdag',hosts:Object.freeze(['data.riksdagen.se'])})
});
function normalizeCityHandoff(value){
 if(!value||typeof value!=='object')return null;
 const sourceId=String(value.sourceId||'').trim().slice(0,80),source=CITY_HANDOFF_SOURCES[sourceId];
 if(!source)return null;
 const title=String(value.title||'').trim().slice(0,180);
 if(!title)return null;
 let url;try{url=new URL(String(value.sourceUrl||''));}catch{return null;}
 if(url.protocol!=='https:'||url.username||url.password||!source.hosts.includes(url.hostname))return null;
 return Object.freeze({kind:source.kind,title,sourceId,sourceName:source.name,sourceUrl:url.href});
}
const navText=k=>k==='city'&&selectedCity()?t('city')+' · '+selectedCity():(k==='about'?t('aboutPage'):t(k));
const MOBILE_PRIMARY=NAV_ORDER;
const CITY_SECTIONS=['city-overview','city-services','city-transport','city-nearby','city-reports','city-decisions'];
const CENTER_SECTIONS=['center','communities','center-map','people','center-events'];
const SPACE_COPY={
 ru:['Гётеборг','Службы','Транспорт','Обращения','Решения','Карта','Афиша','Открыть источник','Откроется внешний сайт. Даты, цены и доступность проверяй у организатора.','В календаре есть карта, выбор дат и фильтр бесплатных событий.'],
 en:['Gothenburg','Services','Transport','Reports','Decisions','Map','Events','Open source','Opens an external website. Check dates, prices and availability with the provider.','The calendar has a map, date selection and a free-events filter.'],
 sv:['Göteborg','Service','Resor','Anmälan','Beslut','Karta','Evenemang','Öppna källan','En extern webbplats öppnas. Kontrollera datum, priser och tillgänglighet hos arrangören.','Kalendern har karta, datumval och filter för gratis evenemang.'],
 uk:['Гетеборг','Служби','Транспорт','Звернення','Рішення','Карта','Афіша','Відкрити джерело','Відкриється зовнішній сайт. Дати, ціни й доступність перевіряй в організатора.','У календарі є карта, вибір дат і фільтр безкоштовних подій.'],
 fi:['Göteborg','Palvelut','Liikenne','Ilmoitukset','Päätökset','Kartta','Tapahtumat','Avaa lähde','Ulkoinen sivusto avautuu. Tarkista päivät, hinnat ja saatavuus järjestäjältä.','Kalenterissa on kartta, päivämäärävalinta ja maksuttomien tapahtumien suodatin.'],
 es:['Gotemburgo','Servicios','Transporte','Avisos','Decisiones','Mapa','Agenda','Abrir fuente','Se abre una web externa. Consulta fechas, precios y disponibilidad con el organizador.','El calendario tiene mapa, selección de fechas y filtro de eventos gratuitos.'],
 bs:['Göteborg','Službe','Prijevoz','Prijave','Odluke','Karta','Događaji','Otvori izvor','Otvara se vanjska stranica. Provjeri datume, cijene i dostupnost kod organizatora.','Kalendar ima kartu, izbor datuma i filter besplatnih događaja.'],
 ar:['غوتنبرغ','الخدمات','النقل','البلاغات','القرارات','الخريطة','الفعاليات','افتح المصدر','يفتح موقعًا خارجيًا. تحقق من المواعيد والأسعار والتوفر لدى المنظم.','يتضمن التقويم خريطة واختيار التواريخ ومرشحًا للفعاليات المجانية.'],
 fa:['گوتنبرگ','خدمات','حمل‌ونقل','گزارش‌ها','تصمیم‌ها','نقشه','رویدادها','باز کردن منبع','سایت خارجی باز می‌شود. تاریخ، قیمت و دسترسی را با برگزارکننده بررسی کنید.','تقویم دارای نقشه، انتخاب تاریخ و فیلتر رویدادهای رایگان است.'],
 so:['Göteborg','Adeegyada','Gaadiidka','Warbixin','Go’aamada','Khariidad','Dhacdooyin','Fur isha','Bog dibadda ah ayaa furmaya. Ka hubi qabanqaabiyaha taariikhaha, qiimaha iyo helitaanka.','Jadwalku wuxuu leeyahay khariidad, doorashada taariikhda iyo shaandhaynta dhacdooyinka bilaashka ah.'],
 ku:['Göteborg','Xizmet','Veguhestin','Rapor','Biryar','Nexşe','Bûyer','Çavkaniyê veke','Malperek derveyî vedibe. Dîrok, biha û berdestbûnê bi organîzator re kontrol bike.','Salname nexşe, hilbijartina dîrokê û parzûna bûyerên belaş heye.']
};
const spaceLabel=k=>{if(k==='city-overview')return t('city');if(k==='city-nearby')return ({ru:'Рядом',en:'Nearby',sv:'Nära',uk:'Поруч',fi:'Lähellä',es:'Cerca',bs:'U blizini',ar:'بالقرب',fa:'نزدیک',so:'Dhow',ku:'Nêzîk'})[lang];const i=['city-overview','city-services','city-transport','city-reports','city-decisions','center-map','center-events'].indexOf(k);return i<0?'':SPACE_COPY[lang][i];};
const MOBILE_CONTEXT={
 home:['me','settings'],
 together:['together','projects-overview','projects-tasks','projects-updates'],
 city:CITY_SECTIONS,
 center:CENTER_SECTIONS,
 messages:['messages-contacts','messages-calls','messages-chats'],
 me:['me','settings']
};
const mobilePrimaryFor=route=>route==='projects'?'together':['people','communities'].includes(route)?'center':['me','settings','about'].includes(route)?'home':route;
const SUBSECTION_KEY='folkoop-subsection-v1';
let subsection='';
let pendingCityScreen;
try{subsection=sessionStorage.getItem(SUBSECTION_KEY)||'';}catch{}
document.documentElement.dataset.folkoopSubsection=subsection;
const subsectionParent=k=>k?.startsWith('home-')?'home':k?.startsWith('projects-')?'projects':k?.startsWith('messages-')?'messages':CITY_SECTIONS.includes(k)?'city':['center-map','center-events'].includes(k)?'center':'';
const SUBNAV_LABELS={
 en:{'home-overview':'Overview','home-attention':'Needs attention','home-feed':'What is happening','home-actions':'Quick actions','projects-overview':'Projects','projects-mine':'Mine','projects-tasks':'Tasks','projects-updates':'Updates','messages-chats':'Chats','messages-direct':'Direct','messages-groups':'Groups','messages-invites':'Invitations'},
 sv:{'home-overview':'Översikt','home-attention':'Behöver uppmärksamhet','home-feed':'Vad händer','home-actions':'Snabbåtgärder','projects-overview':'Projekt','projects-mine':'Mina','projects-tasks':'Uppgifter','projects-updates':'Uppdateringar','messages-chats':'Chattar','messages-direct':'Direkt','messages-groups':'Grupper','messages-invites':'Inbjudningar'},
 ru:{'home-overview':'Обзор','home-attention':'Требует внимания','home-feed':'Что происходит','home-actions':'Быстрые действия','projects-overview':'Проекты','projects-mine':'Мои','projects-tasks':'Задачи','projects-updates':'Обновления','messages-chats':'Чаты','messages-direct':'Личные','messages-groups':'Групповые','messages-invites':'Приглашения'},
 es:{'home-overview':'Resumen','home-attention':'Requiere atención','home-feed':'Qué ocurre','home-actions':'Acciones rápidas','projects-overview':'Proyectos','projects-mine':'Míos','projects-tasks':'Tareas','projects-updates':'Actualizaciones','messages-chats':'Chats','messages-direct':'Directos','messages-groups':'Grupos','messages-invites':'Invitaciones'},
 uk:{'home-overview':'Огляд','home-attention':'Потребує уваги','home-feed':'Що відбувається','home-actions':'Швидкі дії','projects-overview':'Проєкти','projects-mine':'Мої','projects-tasks':'Завдання','projects-updates':'Оновлення','messages-chats':'Чати','messages-direct':'Особисті','messages-groups':'Групові','messages-invites':'Запрошення'},
 fi:{'home-overview':'Yleiskuva','home-attention':'Vaatii huomiota','home-feed':'Mitä tapahtuu','home-actions':'Pikatoiminnot','projects-overview':'Projektit','projects-mine':'Omat','projects-tasks':'Tehtävät','projects-updates':'Päivitykset','messages-chats':'Keskustelut','messages-direct':'Yksityiset','messages-groups':'Ryhmät','messages-invites':'Kutsut'},
 bs:{'home-overview':'Pregled','home-attention':'Traži pažnju','home-feed':'Šta se dešava','home-actions':'Brze radnje','projects-overview':'Projekti','projects-mine':'Moji','projects-tasks':'Zadaci','projects-updates':'Ažuriranja','messages-chats':'Razgovori','messages-direct':'Direktno','messages-groups':'Grupe','messages-invites':'Pozivi'},
 ar:{'home-overview':'نظرة عامة','home-attention':'يحتاج انتباهًا','home-feed':'ما الذي يحدث','home-actions':'إجراءات سريعة','projects-overview':'المشاريع','projects-mine':'مشاريعي','projects-tasks':'المهام','projects-updates':'التحديثات','messages-chats':'المحادثات','messages-direct':'مباشر','messages-groups':'المجموعات','messages-invites':'الدعوات'},
 fa:{'home-overview':'نمای کلی','home-attention':'نیازمند توجه','home-feed':'چه خبر است','home-actions':'کارهای سریع','projects-overview':'پروژه‌ها','projects-mine':'پروژه‌های من','projects-tasks':'وظایف','projects-updates':'به‌روزرسانی‌ها','messages-chats':'گفت‌وگوها','messages-direct':'مستقیم','messages-groups':'گروه‌ها','messages-invites':'دعوت‌ها'},
 so:{'home-overview':'Dulmar','home-attention':'U baahan fiiro','home-feed':'Waxa dhacaya','home-actions':'Tallaabooyin degdeg ah','projects-overview':'Mashaariic','projects-mine':'Kuweyga','projects-tasks':'Hawlo','projects-updates':'Cusboonaysiin','messages-chats':'Wadahadallo','messages-direct':'Toos','messages-groups':'Kooxo','messages-invites':'Casuumado'},
 ku:{'home-overview':'Nêrîna giştî','home-attention':'Pêdivî bi baldarî ye','home-feed':'Çi diqewime','home-actions':'Kiryarên bilez','projects-overview':'Proje','projects-mine':'Yên min','projects-tasks':'Kar','projects-updates':'Nûvekirin','messages-chats':'Peyamdan','messages-direct':'Rasterast','messages-groups':'Kom','messages-invites':'Dawet'}
};
const defaultSubsection={home:'home-overview',projects:'projects-overview',messages:'messages-chats',city:'city-overview'};
const HOME_PRIMARY_LABEL=Object.freeze({sv:'Mitt',en:'My',ru:'Моё',es:'Lo mío',uk:'Моє',fi:'Oma',bs:'Moje',ar:'لي',fa:'مال من',so:'Kayga',ku:'Ya min'});
const primaryLabel=k=>k==='home'?(isMuraVisit()?'Mura':(HOME_PRIMARY_LABEL[lang]||t('me'))):t(k);
const primaryIcon=k=>k==='center'?'<img class="primary-center-mark" src="./folkoop-mark.png" alt="">':icon(k==='home'?'me':k);

let entryModeMemory='';
const entryModeNow=()=>{try{return sessionStorage.getItem(ENTRY_KEY)||entryModeMemory;}catch{return entryModeMemory;}};
entryModeMemory=entryModeNow();
let muraVisitActive=entryModeNow()==='guest';
const isMuraVisit=()=>muraVisitActive||entryModeNow()==='guest'||document.body.classList.contains('guest-preview-open');
function positionContextDock(){
 const primary=$('#mobilePrimaryNav'),dock=$('#mobileContextDock');
 const active=primary?.querySelector('[aria-current="page"]'),first=dock?.querySelector('a');
 if(!active||!first||dock.hidden)return;
 const rail=primary.getBoundingClientRect(),parent=active.getBoundingClientRect();
 const group=dock.getBoundingClientRect(),item=first.getBoundingClientRect();
 if(!rail.width||!group.width)return;
 // Keep the first destination beside its parent; the middle group stays centred.
 // Measure physical geometry so RTL and resized desktop rails work the same way.
 const offset=dock.dataset.parentSection==='center'?group.width/2:item.left+item.width/2-group.left;
 const left=Math.max(rail.left+4,Math.min(parent.left+parent.width/2-offset,rail.right-4-group.width));
 dock.style.left=Math.round(left)+'px';
}
function renderMobileChrome(){
 const primary=$('#mobilePrimaryNav'),dock=$('#mobileContextDock');if(!primary||!dock)return;
 const active=mobilePrimaryFor(current);
 if(defaultSubsection[active]&&subsectionParent(subsection)!==active){subsection=defaultSubsection[active];try{sessionStorage.setItem(SUBSECTION_KEY,subsection);}catch{}}
 document.documentElement.dataset.folkoopSubsection=subsection;
 primary.dataset.activeSection=active;
 const guest=isMuraVisit();
 const personalPrimaryLabel=t('me');
 primary.innerHTML=MOBILE_PRIMARY.map(k=>{const label=k==='home'?personalPrimaryLabel:primaryLabel(k);return '<a href="#/'+k+'" data-mobile-nav="'+k+'" data-section="'+k+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"'+(active===k?' aria-current="page"':'')+'>'+primaryIcon(k)+'<span>'+esc(label)+'</span></a>';}).join('');
 // Expand work filters only inside Projects. One rail for every viewport.
 const context=active==='together'&&current!=='projects'
  ?['together','projects-overview']
  :active==='together'&&!guest
   ?['together','projects-overview','projects-mine','projects-tasks','projects-updates']
   :(MOBILE_CONTEXT[active]||[]);
 const actionNames=({ru:['Найти','Мои дела'],sv:['Hitta','Mina aktiviteter'],en:['Find','My activities'],fi:['Etsi','Oma toiminta'],es:['Buscar','Mis actividades'],uk:['Знайти','Мої справи'],ar:['بحث','أنشطتي'],fa:['جستجو','کارهای من'],bs:['Pronađi','Moje aktivnosti'],ku:['Bibîne','Karên min'],so:['Raadi','Hawlahayga']})[lang];
 dock.dataset.parentSection=active;
 dock.dataset.expand=MOBILE_PRIMARY.indexOf(active)>2?'start':'end';
 const subLabel=k=>{
  if(k==='together')return actionNames[0];
  if(k==='projects-overview'&&current!=='projects')return actionNames[1];
  const messageIndex=['messages-contacts','messages-calls','messages-chats'].indexOf(k);
  if(messageIndex>=0)return globalThis.FolkoopNetworkMessaging.copy(lang)[messageIndex];
  if(spaceLabel(k))return spaceLabel(k);
  if(k==='me')return t('me');
  return SUBNAV_LABELS[lang]?.[k]||SUBNAV_LABELS.en[k]||t(k==='about'?'aboutPage':k);
 };
 const virtualTarget=k=>subsectionParent(k)||k;
 const isVirtualSubsection=k=>subsectionParent(k)!=='';
 const selectedSubsection=['messages-direct','messages-groups','messages-invites'].includes(subsection)?'messages-chats':subsection;
 const subIcons={'city-nearby':'map','city-overview':'city','city-services':'center','city-transport':'transport','city-reports':'updates','city-decisions':'tasks','center-map':'map','center-events':'calendar','home-overview':'home','projects-overview':'projects','projects-mine':'me','projects-tasks':'tasks','projects-updates':'updates','messages-chats':'messages','messages-direct':'me','messages-groups':'communities','messages-invites':'people'};
 subIcons['messages-contacts']='people';subIcons['messages-calls']='phone';
 const language=active==='home'?'<button type="button" data-mobile-action="language">'+icon('language')+'<span>'+esc(t('language'))+'</span></button>':'';
 const items=context.map(k=>{const target=virtualTarget(k);const selected=isVirtualSubsection(k)?(target===current&&selectedSubsection===k):((target===current||k==='me'&&current==='home')&&!(k==='center'&&subsectionParent(subsection)==='center'));return '<a href="#/'+target+'" data-mobile-subnav="'+k+'" data-subsection="'+k+'" data-section="'+active+'"'+(selected?' aria-current="page"':'')+' aria-label="'+esc(subLabel(k))+'" title="'+esc(subLabel(k))+'">'+icon(subIcons[k]||k)+'<span>'+esc(subLabel(k))+'</span></a>';}).join('');
 const demo=guest?'<button class="mobile-demo-chip" type="button" data-mobile-action="demo" aria-expanded="false">'+icon('settings')+'<span>'+esc(t('settings'))+'</span></button>':'';
 const exitText=lang==='ru'?'Выйти из аккаунта Муры':lang==='sv'?'Lämna Muras konto':lang==='en'?'Leave Mura\'s account':(globalThis.FolkoopExtraCopy?.languages?.[lang]?.network?.home?.demoExit||t('me'));
 const muraPopover=lang==='ru'?'Ты внутри моего FOLKOOP. Смотри мои дела, людей, переписки, черновики и город — здесь ничего не нужно создавать.':lang==='sv'?'Du är inne i mitt FOLKOOP. Utforska mina saker, människor, samtal, utkast och staden — du behöver inte skapa något här.':lang==='en'?"You're inside my FOLKOOP. Explore my things, people, conversations, drafts and city — you don't need to create anything here.":(globalThis.FolkoopExtraCopy?.languages?.[lang]?.network?.home?.demoText||t('intro'));
 const popover=guest?'<aside class="mobile-demo-popover" hidden><strong>Mura</strong><p>'+esc(muraPopover)+'</p><button class="button secondary" type="button" data-action="tutorial">'+esc(t('repeatTutorial'))+'</button><button class="button secondary" type="button" data-mobile-action="exitmura">'+esc(exitText)+'</button></aside>':'';
 const createLabel=({ru:'Создать',en:'Create',sv:'Skapa',uk:'Створити',fi:'Luo',es:'Crear',bs:'Kreiraj',ar:'إنشاء',fa:'ایجاد',so:'Samee',ku:'Çêke'})[lang]||t('create');
 const create=active==='together'?'<button id="mobileCreateButton" class="mobile-context-create" type="button" data-mobile-action="create" aria-label="'+esc(createLabel)+'" title="'+esc(createLabel)+'" aria-expanded="false" aria-controls="globalStartMenu">'+icon('plus')+'<span>'+esc(createLabel)+'</span></button>':'';
 const saved=globalThis.FolkoopDiscovery.text(0);
 const savedButton='<button type="button" data-mobile-action="saved" aria-haspopup="dialog" aria-label="'+esc(saved)+'" title="'+esc(saved)+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 4h12v17l-6-4-6 4Z"/></svg><span>'+esc(saved)+'</span></button>';
 dock.innerHTML=items+create;
 if(active==='home'&&(guest||document.body.dataset.savedAccess==='yes'))dock.firstElementChild?.insertAdjacentHTML('afterend',savedButton);
 dock.hidden=!(guest||context.length);
 document.body.classList.toggle('mobile-context-visible',!dock.hidden);
 positionContextDock();
 globalThis.FolkoopGuide?.refresh?.();
 requestAnimationFrame(()=>{positionContextDock();globalThis.FolkoopGuide?.refresh?.();});
}
function closeMobileDemo(){
 const dock=$('#mobileContextDock'),pop=dock?.querySelector('.mobile-demo-popover'),button=dock?.querySelector('[data-mobile-action="demo"]');
 if(pop)pop.hidden=true;if(button)button.setAttribute('aria-expanded','false');
}
window.addEventListener('folkoop:saved-access',renderMobileChrome);
function closeStartMenu(){
 const menu=$('#globalStartMenu');
 if(menu)menu.hidden=true;
 document.querySelectorAll('#globalStartButton,#mobileCreateButton').forEach(button=>button.setAttribute('aria-expanded','false'));
}
function toggleStartMenu(){
 const menu=$('#globalStartMenu');if(!menu)return;
 const open=menu.hidden;menu.hidden=!open;
 document.querySelectorAll('#globalStartButton,#mobileCreateButton').forEach(button=>button.setAttribute('aria-expanded',String(open)));
}
const SEARCH_COPY={
 ru:['Поиск по FOLKOOP','Поиск в доступных данных. Незагруженные переписки и внешние городские источники не включены.','Ничего не найдено'],
 en:['Search FOLKOOP','Search available data. Unloaded conversations and external city sources are not included.','No results'],
 sv:['Sök i FOLKOOP','Sök i tillgängliga uppgifter. Oladdade samtal och externa stadskällor ingår inte.','Inga resultat'],
 uk:['Пошук у FOLKOOP','Пошук у доступних даних. Незавантажені розмови та зовнішні міські джерела не включено.','Нічого не знайдено'],
 fi:['Hae FOLKOOPista','Haku saatavilla olevista tiedoista. Lataamattomat keskustelut ja ulkoiset kaupunkilähteet eivät sisälly.','Ei tuloksia'],
 es:['Buscar en FOLKOOP','Busca en los datos disponibles. No incluye conversaciones sin cargar ni fuentes externas de la ciudad.','Sin resultados'],
 bs:['Pretraži FOLKOOP','Pretraga dostupnih podataka. Neučitani razgovori i vanjski gradski izvori nisu uključeni.','Nema rezultata'],
 ar:['البحث في FOLKOOP','البحث في البيانات المتاحة. لا يشمل المحادثات غير المحملة والمصادر الخارجية للمدينة.','لا توجد نتائج'],
 fa:['جست‌وجو در FOLKOOP','جست‌وجو در داده‌های موجود. گفت‌وگوهای بارگذاری‌نشده و منابع خارجی شهر شامل نمی‌شوند.','نتیجه‌ای یافت نشد'],
 so:['Ka raadi FOLKOOP','Raadi xogta la heli karo. Wadahadallada aan la soo rarin iyo ilaha dibadda ee magaalada kuma jiraan.','Wax natiijo ah lama helin'],
 ku:['Li FOLKOOP bigere','Di daneyên berdest de lêgerîn. Axaftinên nehatine barkirin û çavkaniyên derveyî yên bajêr ne di nav de ne.','Encam tune']
};
function openGlobalSearch(){
 closeStartMenu();closeMobileDemo();capture();
 const detail={entries:[],handled:false};
 window.dispatchEvent(new CustomEvent('folkoop:search-index',{detail}));
 // Do not fall back to the visitor's private workspace while inside Mura.
 if(!detail.handled&&!isMuraVisit())for(const draft of store.get().drafts){
  detail.entries.push({kind:t('drafts'),title:draft.title,body:draft.body,open:()=>{
   current='me';location.hash='#/me';render();requestAnimationFrame(()=>{
    const card=[...document.querySelectorAll('#workspace .draft')].find(el=>el.querySelector('[data-toggle]')?.dataset.toggle===draft.id);
    card?.scrollIntoView({block:'center',behavior:'instant'});card?.classList.add('account-search-match');
   });
  }});
 }
 const copy=[...(SEARCH_COPY[lang]||SEARCH_COPY.en)];
 if(detail.remote)copy[1]={"ru": "Серверный поиск: люди, сообщества, проекты, сообщения, задачи, обновления и документы, к которым у вас есть доступ. Внешние городские источники не включены.", "en": "Server search: accessible people, communities, projects, messages, tasks, updates and documents. External city sources are excluded.", "sv": "Serversökning: tillgängliga personer, gemenskaper, projekt, meddelanden, uppgifter, uppdateringar och dokument. Externa stadskällor ingår inte.", "uk": "Серверний пошук: доступні вам люди, спільноти, проєкти, повідомлення, завдання, оновлення й документи. Зовнішні міські джерела не включено.", "fi": "Palvelinhaku: käytettävissäsi olevat ihmiset, yhteisöt, projektit, viestit, tehtävät, päivitykset ja asiakirjat. Ulkoiset kaupunkilähteet eivät sisälly.", "es": "Búsqueda en el servidor: personas, comunidades, proyectos, mensajes, tareas, novedades y documentos accesibles. No incluye fuentes municipales externas.", "bs": "Pretraga na serveru: dostupne osobe, zajednice, projekti, poruke, zadaci, novosti i dokumenti. Vanjski gradski izvori nisu uključeni.", "ar": "بحث الخادم: الأشخاص والمجتمعات والمشاريع والرسائل والمهام والتحديثات والمستندات المتاحة لك. لا يشمل مصادر المدينة الخارجية.", "fa": "جست‌وجوی سرور: افراد، گروه‌ها، پروژه‌ها، پیام‌ها، کارها، به‌روزرسانی‌ها و اسناد در دسترس شما. منابع خارجی شهر شامل نمی‌شوند.", "so": "Raadinta server-ka: dadka, bulshooyinka, mashaariicda, farriimaha, hawlaha, wararka iyo dukumentiyada aad geli karto. Ilaha dibadda ee magaalada kuma jiraan.", "ku": "Lêgerîna serverê: kes, civak, proje, peyam, erk, nûvekirin û belgeyên ku tu dikarî bigihîjî wan. Çavkaniyên derveyî yên bajêr ne di nav de ne."}[lang]||SEARCH_COPY.en[1];
 const dialog=document.createElement('dialog');dialog.id='accountSearch';dialog.className='account-search';
 dialog.setAttribute('aria-labelledby','accountSearchTitle');
 dialog.innerHTML='<form method="dialog"><h2 id="accountSearchTitle">'+esc(copy[0])+'</h2><button class="text-button" aria-label="'+esc(t('closeMenu'))+'">×</button></form><label class="sr-only" for="accountSearchInput">'+esc(copy[0])+'</label><input id="accountSearchInput" type="search" autocomplete="off" maxlength="160" placeholder="'+esc(copy[0])+'"><p class="meta">'+esc(copy[1])+'</p><p id="accountSearchStatus" role="status" aria-live="polite"></p><div id="accountSearchResults"></div>';
 document.body.append(dialog);
 let entries=detail.entries,matches=[],openingResult=false;
 const normalize=value=>String(value||'').normalize('NFKC').toLocaleLowerCase(lang).replace(/ё/g,'е');
 const input=dialog.querySelector('input'),results=dialog.querySelector('#accountSearchResults');
 let searchVersion=0,searchTimer,next='',hasMore=false;
 const more=document.createElement('button');more.type='button';more.className='button secondary';more.textContent='↓';more.setAttribute('aria-label',copy[0]+' +');more.hidden=true;results.after(more);
 const draw=()=>{results.innerHTML=matches.map((row,i)=>'<button type="button" data-search-result="'+i+'"><small>'+esc(row.kind)+'</small><strong>'+esc(row.title)+'</strong><span>'+esc(row.body)+'</span></button>').join('');more.hidden=!hasMore;};
 const remote=async(append=false)=>{
  const v=searchVersion,q=input.value.trim();if(q.length<2)return;
  more.disabled=true;dialog.querySelector('#accountSearchStatus').textContent='…';
  try{const page=await detail.remote(q,append?next:'');if(v!==searchVersion||!dialog.open)return;
   matches=append?matches.concat(page.rows):page.rows;next=page.after;hasMore=page.hasMore;draw();
   dialog.querySelector('#accountSearchStatus').textContent=matches.length?String(matches.length)+(hasMore?'+':''):copy[2];
  }catch{if(v===searchVersion&&dialog.open){matches=[];hasMore=false;draw();dialog.querySelector('#accountSearchStatus').textContent=t('failed');}}
  finally{if(v===searchVersion)more.disabled=false;}
 };
 more.addEventListener('click',()=>remote(true));
 input.addEventListener('input',()=>{
  searchVersion++;clearTimeout(searchTimer);hasMore=false;next='';
  const terms=normalize(input.value).trim().split(/\s+/).filter(Boolean);
  if(detail.remote){matches=[];draw();dialog.querySelector('#accountSearchStatus').textContent='';searchTimer=setTimeout(()=>remote(),300);return;}
  matches=terms.length?entries.filter(row=>terms.every(term=>normalize(row.title+' '+row.body).includes(term))).slice(0,60):[];
  dialog.querySelector('#accountSearchStatus').textContent=terms.length?(matches.length?String(matches.length):copy[2]):'';draw();
 });
 results.addEventListener('click',event=>{const button=event.target.closest('[data-search-result]');if(!button)return;const row=matches[Number(button.dataset.searchResult)];openingResult=true;dialog.close();row?.open();});
 const close=()=>{if(dialog.open)dialog.close();};
 dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}},true);
 for(const name of ['hashchange','folkoop:guest-demo','folkoop:account-ready','folkoop:search-scope-changed'])window.addEventListener(name,close);
 dialog.addEventListener('close',()=>{clearTimeout(searchTimer);searchVersion++;entries=[];matches=[];dialog.remove();for(const name of ['hashchange','folkoop:guest-demo','folkoop:account-ready','folkoop:search-scope-changed'])window.removeEventListener(name,close);if(!openingResult)$('#globalSearchButton')?.focus({preventScroll:true});},{once:true});
 dialog.showModal();input.focus();
}
function startFromShell(kind){
 closeStartMenu();
 if(isMuraVisit()){entryGateAfterMuraExit=true;showEntryGate('',true);return;}
 if(kind==='project'&&current==='projects'&&subsection!=='projects-overview')openSubsection('projects-overview');
 const detail={kind,handled:false};
 window.dispatchEvent(new CustomEvent('folkoop:start-cooperation',{detail}));
 if(detail.handled)return;
 capture();formKind=kind;scratch={kind};current=kind==='project'?'projects':'together';history.pushState(null,'','#/'+current);render(true);
 requestAnimationFrame(()=>$('#draftForm input[name="title"]')?.focus({preventScroll:false}));
}

const a=(route,label,cls='button')=>`<a class="${cls}" href="#/${route}">${esc(t(label))}${icon('arrow')}</a>`;
const button=(kind,key,cls='button')=>`<button class="${cls} intent-action intent-${kind}" type="button" data-create="${kind}" data-intent="${kind}">${icon(kind)}<span>${esc(t(key))}</span></button>`;
function head(title,body){return `<header class="section-head"><p class="eyebrow">FOLKOOP / ${esc(navText(current))}</p><h1 tabindex="-1">${esc(t(title))}</h1><p>${esc(t(body))}</p></header>`;}
function capture(){
 const f=$('#draftForm');if(f)scratch={...Object.fromEntries(new FormData(f)),kind:f.elements.kind.value};
 const p=$('#profileForm');if(p)profileScratch=Object.fromEntries(new FormData(p));
}
function status(ok=true){$('#status').textContent=t(ok?(store.isPersistent()?'savedDevice':'savedMemory'):'failed');}
function drafts(kinds){
 const items=store.get().drafts.filter(d=>!kinds||kinds.includes(d.kind));
 if(!items.length)return `<div class="empty"><span class="empty-icon">${icon(current)}</span><h2>${esc(t('noDrafts'))}</h2><p>${esc(t('noDraftsText'))}</p></div>`;
 return `<div class="draft-grid">${items.map(d=>`<article class="card draft ${d.done?'complete':''}"><span class="badge">${esc(t(d.kind))}</span><h2>${esc(d.title)}</h2><p class="draft-body">${esc(d.body)}</p><p class="meta">${esc(t(d.done?'marked':'local'))}</p><div class="row"><button type="button" class="text-button" data-toggle="${d.id}">${esc(t(d.done?'undo':'done'))}</button><button type="button" class="text-button danger" data-delete="${d.id}">${esc(t('remove'))}</button></div></article>`).join('')}</div>`;
}
function form(){
 if(!formKind)return '';
 const value=scratch.kind||formKind;
 return `<form id="draftForm" class="card editor"><div class="row"><h2>${esc(t(value))}</h2><button class="text-button" type="button" data-action="cancel">${esc(t('cancel'))}</button></div><p class="meta">${esc(t('local'))}</p><label>${esc(t('kind'))}<select name="kind">${C.KINDS.map(k=>`<option value="${k}"${k===value?' selected':''}>${esc(t(k))}</option>`).join('')}</select></label><label>${esc(t('title'))}<input name="title" required maxlength="100" value="${esc(scratch.title||'')}"></label><label>${esc(t('body'))}<textarea name="body" rows="4" maxlength="1500">${esc(scratch.body||'')}</textarea></label><button class="button" type="submit">${esc(t('create'))}${icon('arrow')}</button><p class="meta">${esc(t(store.isPersistent()?'device':'memory'))}</p></form>`;
}
function firstActions(){
 return `<section class="first-actions" aria-labelledby="firstActionsTitle"><div class="first-actions-copy"><h2 id="firstActionsTitle">${esc(t('next'))}</h2></div><div class="first-actions-grid">${button('need','need','first-action')}${button('offer','offer','first-action')}${button('project','newProject','first-action')}</div></section>`;
}
function home(){
 return `<section class="hero"><div><p class="eyebrow">${esc(selectedCity()?selectedCity().toUpperCase()+' · FOLKOOP':'FOLKOOP')}</p><h1 tabindex="-1">${esc(t('hero')).replace('\n','<br>')}</h1><p>${esc(t('intro'))}</p></div><div class="hero-symbol" aria-hidden="true"><img src="./folkoop-mark.png" alt=""></div></section>${firstActions()}<section class="start secondary-actions"><div class="row"><h2>${esc(t('together'))}</h2><span class="muted">${esc(t('tagline'))}</span></div><div class="quick-grid">${['purchase','resource'].map(k=>button(k,k,'quick')).join('')}</div></section><div class="feature-grid"><article class="card city-card"><span class="small-icon">${icon('city')}</span><h2>${esc(t('city'))}</h2><p>${esc(t('cityText'))}</p>${a('city','openCity','text-link')}</article><article class="card"><span class="small-icon">${icon('projects')}</span><h2>${esc(t('projects'))}</h2><p>${esc(t('projectsText'))}</p>${a('projects','projects','text-link')}</article></div><section class="mission"><h2>${esc(t('mission'))}</h2><p>${esc(t('missionBody'))}</p></section>`;
}
function myPage(){
 const p=profileScratch||store.get().profile,draftsNow=store.get().drafts;
 const done=draftsNow.filter(d=>d.done).length;
 const kinds=[...new Set(draftsNow.map(d=>d.kind))];
 const accent=C.ACCENTS.includes(p.accent)?p.accent:'coral';
 const displayName=p.name||t('me');
 const identity=p.motto||p.about||p.skills||t('emptyProfile');
 const kindChips=kinds.length?kinds.map(k=>`<span class="my-place-chip intent-${k}">${icon(k)}<span>${esc(t(k))}</span></span>`).join(''):`<span class="muted">${esc(t('noDrafts'))}</span>`;
 return `<section class="my-place-hero my-place-${accent}" aria-labelledby="myPlaceName"><div class="my-place-avatar" aria-hidden="true">${icon('me')}</div><div class="my-place-identity"><h1 tabindex="-1" id="myPlaceName">${esc(displayName)}</h1><p class="my-place-motto">${esc(identity)}</p>${p.city?`<p class="meta">${esc(p.city)}</p>`:''}</div><button class="button secondary" type="button" data-action="toggle-my-place-editor" aria-expanded="false">${esc(t('editMyPlace'))}</button></section>
 ${draftsNow.length?`<section class="my-place-life" aria-labelledby="myActivityTitle"><div class="row"><h2 id="myActivityTitle">${esc(t('myActivity'))}</h2><span class="muted">${esc(t('local'))}</span></div><div class="my-place-stats"><article><strong>${draftsNow.length}</strong><span>${esc(t('createdByMe'))}</span></article><article><strong>${done}</strong><span>${esc(t('completedByMe'))}</span></article></div><div class="my-place-kinds"><h3>${esc(t('myKinds'))}</h3><div class="my-place-chips">${kindChips}</div></div></section>`:''}
 <div id="myPlaceEditorPanel" class="profile-grid" hidden><form id="profileForm" class="card editor" data-my-place-editor><span id="myPlaceEditor" class="anchor-target" aria-hidden="true"></span><h2>${esc(t('editMyPlace'))}</h2><div class="profile-avatar" aria-hidden="true">${icon('me')}</div><label>${esc(t('name'))}<input name="name" maxlength="60" autocomplete="nickname" value="${esc(p.name||'')}"></label><label>${esc(t('motto'))}<input name="motto" maxlength="100" value="${esc(p.motto||'')}"></label><fieldset class="my-place-accent"><legend>${esc(t('accent'))}</legend>${C.ACCENTS.map(a=>`<label class="accent-choice accent-${a}"><input type="radio" name="accent" value="${a}"${a===accent?' checked':''}><span aria-hidden="true"></span>${esc(t('accent'+a[0].toUpperCase()+a.slice(1)))}</label>`).join('')}</fieldset><label>${esc(t('cityProfile'))}<input name="city" maxlength="120" autocomplete="address-level2" value="${esc(p.city||'')}"></label><p class="meta">${esc(t('cityHelp'))}</p><label>${esc(t('skills'))}<input name="skills" maxlength="200" value="${esc(p.skills||'')}"></label><label>${esc(t('about'))}<textarea name="about" rows="4" maxlength="600">${esc(p.about||'')}</textarea></label><p class="meta">${esc(t('privacy'))}</p><button class="button" type="submit">${esc(t('saveProfile'))}</button></form><aside><div class="card"><h2>${esc(t('profileSaved'))}</h2><p>${esc(t('myText'))}</p><label class="checkbox"><input id="remember" type="checkbox"${store.isPersistent()?' checked':''}> <span>${esc(t('remember'))}</span></label><p class="meta">${esc(t(store.isPersistent()?'device':'memory'))}</p><div class="stack"><button class="button secondary" type="button" data-action="export">${esc(t('export'))}</button><button class="text-button danger" type="button" data-action="clear">${esc(t('clear'))}</button></div></div></aside></div>${firstActions()}${draftsNow.length?`<h2>${esc(t('drafts'))}</h2>${drafts()}`:''}`;
}
function center(){
 if(['center-map','center-events'].includes(subsection))return externalSpace(subsection);
 const city=selectedCity(),goteborg=citySupported(city),mura=isMuraVisit();
 const handoff=cityHandoff&&(!cityHandoff.sourceId.includes('goteborg_')||goteborg)?`<article class="card center-handoff" data-center-story="city-handoff"><span class="badge">${esc(t('city'))} → FOLKOOP</span><h2>${esc(cityHandoff.title)}</h2><p class="meta">${esc(cityHandoff.sourceName)}</p><p>${esc(t('centerCityText'))}</p><p><a class="text-link" href="${esc(cityHandoff.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(cityHandoff.sourceName)} ↗</a></p><div class="actions">${a('communities','communities','text-link')}${a('people','people','text-link')}${a('together','together','text-link')}${a('projects','projects','text-link')}</div></article>`:'';
 const tips=globalThis.FolkoopNeighborhood.centerTips(lang);
 const routeCard=(route,iconKey,index,labelKey)=>`<article class="card center-live-card" data-center-route="${esc(route)}"><span class="small-icon">${icon(iconKey)}</span><h2><a class="center-route-link" href="#/${esc(route)}" title="${esc(t(labelKey))}">${esc(tips[index])}${icon('arrow')}</a></h2></article>`;
 const local=goteborg
  ?`<article class="card center-local-card" data-center-story="local"><details><summary><h2>${esc(lang==='ru'?'О форуме Гётеборга':t('centerLocalTitle'))}</h2></summary><p>${esc(t('centerLocalText'))}</p>${mura?`<p class="meta">${esc(t('centerLocalIllustrative'))}</p>`:`<p class="meta">${esc(t('centerLocalExternalNote'))}</p><p><a class="text-link" href="${GOTEBORG_FORUM_URL}" target="_blank" rel="noopener noreferrer">${esc(t('centerLocalExternal'))} ↗</a></p>`}</details></article>`
  :`<article class="card center-local-card" data-center-story="local"><span class="badge muted-badge">${esc(t('future'))}</span><h2>${esc(t('centerOtherCityTitle'))}</h2><p>${esc(t('centerOtherCityText'))}</p>${city?'':a('me','profileLink','text-link')}</article>`;
 const future=mura?'':`<section class="center-future-grid"><article class="card center-future-card"><span class="badge muted-badge">${esc(t('future'))}</span><span class="small-icon">${icon('me')}</span><h2>${esc(t('centerHostTitle'))}</h2><p>${esc(t('centerHostText'))}</p></article><article class="card center-future-card"><span class="badge muted-badge">${esc(t('future'))}</span><span class="small-icon">${icon('center')}</span><h2>${esc(t('centerPhysicalTitle'))}</h2><p>${esc(t('centerPhysicalText'))}</p></article></section>`;
 return `<section class="center-home"><header class="center-home-hero"><img src="./folkoop-mark.png" alt="" width="58" height="58"><div><p class="eyebrow">FOLKOOP</p><h1>${esc(globalThis.FolkoopNeighborhood.words(lang)[19])}</h1></div><div class="center-home-meta"><span class="badge">${esc(mura?t('centerMuraStatus'):t('centerOnlineStatus'))}</span><span class="meta">${esc(city||'FOLKOOP')}</span></div></header>${handoff}

 <section class="center-live-grid">${routeCard('communities','communities',0,'communities')}${routeCard('people','people',1,'people')}${routeCard('city','city',2,'openCity')}<article class="card center-live-card" data-center-route="action"><span class="small-icon">${icon('project')}</span><h2>${esc(tips[3])}</h2><div class="actions">${a('together','together','text-link')}${a('projects','projects','text-link')}</div></article></section>${local}<details class="center-about"><summary>${esc(lang==='ru'?'Как работает Центр':t('centerOnlineTitle'))}</summary><p>${esc(t('centerOnlineText'))}</p>${[['centerCommunityTitle','centerCommunityText'],['centerPeopleTitle','centerPeopleText'],['centerCityTitle','centerCityText'],['centerProjectTitle','centerProjectText']].map(([title,body])=>`<h3>${esc(t(title))}</h3><p>${esc(t(body))}</p>`).join('')}${future}</details></section>`;
}
const appearanceCopy={
 ru:['Оформление','Светлое','Тёмное','Как на устройстве','Меньше анимации','Сохраняется в этом браузере'],
 en:['Appearance','Light','Dark','Use device setting','Reduce motion','Saved in this browser'],
 sv:['Utseende','Ljust','Mörkt','Följ enheten','Minska rörelser','Sparas i den här webbläsaren'],
 uk:['Оформлення','Світле','Темне','Як на пристрої','Менше анімації','Зберігається в цьому браузері'],
 fi:['Ulkoasu','Vaalea','Tumma','Laitteen asetus','Vähennä liikettä','Tallennetaan tähän selaimeen'],
 es:['Apariencia','Claro','Oscuro','Según el dispositivo','Reducir movimiento','Se guarda en este navegador'],
 bs:['Izgled','Svijetlo','Tamno','Postavka uređaja','Smanji animacije','Spremljeno u ovom pregledniku'],
 ar:['المظهر','فاتح','داكن','حسب الجهاز','تقليل الحركة','يُحفظ في هذا المتصفح'],
 fa:['ظاهر','روشن','تیره','طبق دستگاه','کاهش حرکت','در این مرورگر ذخیره می‌شود'],
 so:['Muuqaalka','Iftiin','Madow','Raac qalabka','Yaree dhaqdhaqaaqa','Waxaa lagu kaydiyaa biraawsarkan'],
 ku:['Xuyang','Ronahî','Tarî','Li gorî amûrê','Tevgerê kêm bike','Di vê gerokê de tê tomarkirin']
};
let themeChoice='light',quietMotion=false;
try{const v=storage?.getItem('folkoop-theme-v1');if(['light','dark','system'].includes(v))themeChoice=v;quietMotion=storage?.getItem('folkoop-reduce-motion-v1')==='true';}catch{}
const darkMedia=globalThis.matchMedia?.('(prefers-color-scheme: dark)');
function applyAppearance(){document.documentElement.dataset.theme=themeChoice==='system'?(darkMedia?.matches?'dark':'light'):themeChoice;document.documentElement.dataset.reduceMotion=String(quietMotion);if(frame)sendCity();}
darkMedia?.addEventListener?.('change',applyAppearance);applyAppearance();
function settingsPage(){
 const c=appearanceCopy[lang]||appearanceCopy.en;
 return '<section class="compact-settings"><h1>'+esc(t('settings'))+'</h1>'+globalThis.FolkoopPreferences.render(lang,t('save'))+'<section class="card"><h2>'+esc(c[0])+'</h2><label>'+esc(c[0])+'<select id="appearanceTheme">'+['light','dark','system'].map((v,i)=>'<option value="'+v+'"'+(v===themeChoice?' selected':'')+'>'+esc(c[i+1])+'</option>').join('')+'</select></label><label class="checkbox"><input id="appearanceMotion" type="checkbox"'+(quietMotion?' checked':'')+'>'+esc(c[4])+'</label><p class="meta">'+esc(c[5])+'</p></section><section class="card"><h2>'+esc(t('language'))+'</h2><button type="button" class="button secondary" data-mobile-action="language">'+esc(LANGUAGE_NAMES[lang])+'</button></section><section class="card"><h2>'+esc(t('repeatTutorial'))+'</h2><button class="button secondary" type="button" data-action="tutorial">'+esc(t('repeatTutorial'))+'</button>'+a('about','aboutPage','text-link')+(isMuraVisit()?'<button class="button secondary" type="button" data-mobile-action="exitmura">'+esc(lang==='ru'?'Выйти из аккаунта Муры':lang==='sv'?'Lämna Muras konto':globalThis.FolkoopExtraCopy?.languages?.[lang]?.network?.home?.demoExit||"Leave Mura’s account")+'</button>':'')+'</section></section>';
}
function legacySettingsPage(){
 return head('settingsTitle','settingsText')+`<div class="feature-grid"><article class="card"><span class="small-icon">${icon('settings')}</span><h2>${esc(t('language'))}</h2><p>${esc(I.NAMES[lang]||lang)}</p></article><article class="card"><span class="small-icon">${icon('me')}</span><h2>${esc(t('cityProfile'))}</h2><p>${esc(selectedCity()||t('cityMissingText'))}</p>${a('me','profileLink','text-link')}</article><article class="card"><span class="small-icon">${icon('about')}</span><h2>${esc(t('repeatTutorial'))}</h2><button class="button secondary" type="button" data-action="tutorial">${esc(t('repeatTutorial'))}</button></article></div>`;
}
function aboutPage(){
 const architectureUrl='https://github.com/chup1runov/Folkoop/blob/main/docs/architecture/TRUST_IDENTITY_WEB4_ARCHITECTURE.md';
 return head('aboutTitle','aboutText')+`<section class="mission"><h2>${esc(t('mission'))}</h2><p>${esc(t('missionBody'))}</p></section><section class="future-architecture" aria-labelledby="futureArchitectureTitle"><div class="row"><div><h2 id="futureArchitectureTitle">${esc(t('futureArchitectureTitle'))}</h2><p class="muted">${esc(t('futureArchitectureText'))}</p></div><span class="badge muted-badge">${esc(t('future'))}</span></div><div class="feature-grid"><article class="card"><span class="small-icon">${icon('me')}</span><h2>${esc(t('trustLayerTitle'))}</h2><p>${esc(t('trustLayerText'))}</p></article><article class="card"><span class="small-icon">${icon('together')}</span><h2>${esc(t('agentLayerTitle'))}</h2><p>${esc(t('agentLayerText'))}</p></article><article class="card"><span class="small-icon">${icon('city')}</span><h2>${esc(t('networkLayerTitle'))}</h2><p>${esc(t('networkLayerText'))}</p></article><article class="card"><span class="small-icon">${icon('center')}</span><h2>${esc(t('physicalLayerTitle'))}</h2><p>${esc(t('physicalLayerText'))}</p></article></div><aside class="notice"><p>${esc(t('futureArchitectureNote'))}</p></aside><p><a class="text-link" href="${architectureUrl}" target="_blank" rel="noopener noreferrer">${esc(t('futureArchitectureLink'))} ↗</a></p></section><div class="card"><p><strong>FOLKOOP</strong></p><p class="meta">${esc(t('tagline'))}</p></div>`;
}
const muraCityCopy={"ru":["Для встречи мне нужно понять, к кому обратиться. Открой городские услуги и найди ответственного. Что уточнить до обращения?","Собираюсь встретиться с соседями. Открой планировщик Västtrafik и попробуй подобрать дорогу. Я не обещаю актуальный рейс или стоимость.","Хочу выбраться куда-нибудь вместе. Открой афишу и найди интересное событие. Проверь дату, цену и необходимость записи у организатора.","Попробуй составить свой следующий шаг. Эти отметки остаются только на странице; заявка, билет или запись не создаются.","Источник найден","Условия уточнены","Знаю следующий шаг"],"en":["For our meeting I need to know whom to contact. Open city services and find the responsible organisation. What should we clarify first?","I’m going to meet neighbours. Open Västtrafik’s planner and try choosing a journey. I cannot promise a current departure or fare.","I’d like to go out together. Open the calendar and find an interesting event. Check its date, price and booking requirements with the organiser.","Try planning your next step. These ticks stay on this page; they create no application, ticket or booking.","Found the source","Checked the terms","Know the next step"],"sv":["Inför vår träff behöver jag veta vem jag ska kontakta. Öppna stadens tjänster och hitta ansvarig organisation. Vad behöver vi fråga?","Jag ska träffa grannar. Öppna Västtrafiks reseplanerare och prova att välja en resa. Jag lovar ingen aktuell avgång eller biljettkostnad.","Jag vill hitta något att göra tillsammans. Öppna kalendern och välj ett evenemang. Kontrollera datum, pris och anmälan hos arrangören.","Planera nästa steg. Kryssen stannar på sidan; ingen ansökan, biljett eller bokning skapas.","Hittat källan","Kontrollerat villkoren","Vet nästa steg"],"uk":["Для зустрічі потрібно знати, до кого звернутися. Відкрий міські послуги й знайди відповідальну організацію.","Їду до сусідів. Відкрий планувальник Västtrafik і спробуй обрати маршрут. Актуальний рейс чи ціну не обіцяю.","Хочу піти на подію разом. Відкрий афішу; перевір дату, ціну й запис у організатора.","Склади наступний крок. Позначки лише на сторінці, без заявок, квитків чи запису.","Джерело знайдено","Умови уточнено","Знаю наступний крок"],"fi":["Tapaamista varten etsin oikeaa organisaatiota. Avaa kaupungin palvelut ja etsi vastuutaho.","Olen menossa naapureiden luo. Avaa Västtrafikin reittiopas ja kokeile matkaa. En lupaa ajantasaista lähtöä tai hintaa.","Haluan löytää yhteistä tekemistä. Avaa tapahtumakalenteri; tarkista aika, hinta ja ilmoittautuminen järjestäjältä.","Suunnittele seuraava askel. Rastit jäävät sivulle; hakemusta, lippua tai varausta ei tehdä.","Lähde löytyi","Ehdot tarkistettu","Seuraava askel selvillä"],"bs":["Za susret tražim odgovornu organizaciju. Otvori gradske usluge i pronađi kome se obratiti.","Idem kod susjeda. Otvori Västtrafik i probaj izabrati put. Ne obećavam aktuelni polazak ili cijenu.","Želim pronaći zajednički izlazak. Otvori kalendar; provjeri datum, cijenu i prijavu kod organizatora.","Planiraj sljedeći korak. Oznake ostaju na stranici; nema zahtjeva, karte ili rezervacije.","Izvor pronađen","Uslovi provjereni","Znam sljedeći korak"],"es":["Para la reunión busco a quién dirigirme. Abre los servicios municipales y encuentra la entidad responsable.","Voy a ver a mis vecinos. Abre Västtrafik y prueba una ruta. No prometo salidas ni precios actuales.","Quiero salir en compañía. Abre la agenda y comprueba fecha, precio e inscripción con el organizador.","Planea el siguiente paso. Las marcas quedan en esta página; no crean solicitudes, billetes ni reservas.","Fuente encontrada","Condiciones comprobadas","Sé el siguiente paso"],"ar":["للقاء أبحث عن الجهة المسؤولة. افتح خدمات المدينة واعثر على جهة الاتصال.","سأزور الجيران. افتح مخطط Västtrafik وجرب اختيار الطريق. لا أضمن موعدًا أو سعرًا حاليًا.","أريد الخروج مع الآخرين. افتح الأجندة وتحقق من التاريخ والسعر والتسجيل لدى المنظم.","خطط للخطوة التالية. العلامات تبقى بالصفحة ولا تنشئ طلبًا أو تذكرة أو حجزًا.","وجدت المصدر","تحققت من الشروط","أعرف الخطوة التالية"],"fa":["برای دیدار باید مسئول مربوط را پیدا کنم. خدمات شهر را باز کن و سازمان مسئول را بیاب.","به دیدار همسایه‌ها می‌روم. Västtrafik را باز کن و مسیر را امتحان کن. زمان یا قیمت فعلی را تضمین نمی‌کنم.","می‌خواهم با دیگران بیرون بروم. تقویم را باز کن؛ تاریخ، قیمت و ثبت‌نام را با برگزارکننده بررسی کن.","گام بعدی را برنامه‌ریزی کن. علامت‌ها فقط در صفحه‌اند و درخواست، بلیت یا رزرو ایجاد نمی‌کنند.","منبع پیدا شد","شرایط بررسی شد","گام بعدی روشن است"],"so":["Kulanka waxaan u raadinayaa cidda masuulka ah. Fur adeegyada magaalada oo hel hay’adda.","Deriska ayaan booqanayaa. Fur Västtrafik oo isku day safar. Ma ballanqaadayo waqti ama qiime hadda jira.","Waxaan rabaa inaan dad la baxo. Fur jadwalka; ka hubi qabanqaabiyaha taariikhda, qiimaha iyo diiwaangelinta.","Qorshee tallaabada xigta. Calaamaduhu bogga ayay joogaan; codsi, tigidh ama boos ma sameeyaan.","Isha waan helay","Shuruudaha waan hubiyay","Tallaabada xigta waan ogahay"],"ku":["Ji bo hevdîtinê berpirsiyarê digerim. Xizmetên bajêr veke û rêxistina berpirsiyar bibîne.","Ez diçim cem cîranan. Västtrafik veke û rêyekê biceribîne. Dem an bihayê niha soz nadim.","Ez dixwazim bi hev re derkevin. Salnameyê veke; dem, biha û qeydkirinê ji organîzator bipirse.","Gava paşîn plan bike. Nîşan li rûpelê dimînin; daxwaz, bilêt an rezervasyon çênabin.","Çavkanî hat dîtin","Merc hatin kontrolkirin","Gava paşîn dizanim"]};
let muraCityStory=null;
function muraCityPractice(){
 if(!isMuraVisit()||!muraCityStory)return '';
 const keys=['city-services','city-transport','center-events'],index=keys.indexOf(muraCityStory);
 if(index<0||subsection!==muraCityStory)return '';
 const c=muraCityCopy[lang]||muraCityCopy.en;
 return '<section class="card" aria-labelledby="muraCityStoryTitle"><h2 id="muraCityStoryTitle">'+esc(spaceLabel(muraCityStory))+'</h2><p>'+esc(c[index])+'</p><p class="meta">'+esc(c[3])+'</p><fieldset><legend>'+esc(chapterText(0))+'</legend>'+c.slice(4).map(label=>'<label><input type="checkbox"> '+esc(label)+'</label>').join('')+'</fieldset><button type="button" class="text-button" data-mura-city-return>'+esc(chapterText(1))+'</button></section>';
}
function cityShell(){
 const city=selectedCity();
 if(!city)return head('cityMissingTitle','cityMissingText')+`<div class="actions">${a('me','profileLink')}</div>`;
 if(!citySupported(city))return head('cityUnsupportedTitle','cityUnsupportedText')+`<article class="card"><h2>${esc(city)}</h2><p>${esc(t('cityUnsupportedText'))}</p><div class="actions">${a('me','profileLink','button secondary')}</div></article>`;
 if(subsection==='city-transport')return externalSpace(subsection);
 return `<h1 class="city-inline-title" tabindex="-1">${esc(t('city'))}</h1>`;
}
function externalSpace(key){
 const copy=SPACE_COPY[lang],transport=key==='city-transport';
 if(!citySupported(selectedCity()))return head('cityUnsupportedTitle','cityUnsupportedText');
 const url=transport?'https://www.vasttrafik.se/reseplanering/':'https://www.goteborg.com/en/events';
 const source=transport?'Västtrafik':'goteborg.com';
 return `<section class="city-source-space"><h1>${esc(spaceLabel(key))}</h1><article class="card"><span class="small-icon">${icon(transport?'city':'center')}</span><h2>${esc(source)}</h2>${transport?'':`<p>${esc(copy[9])}</p>`}<p>${esc(copy[8])}</p><a class="button secondary" href="${url}" target="_blank" rel="noopener noreferrer">${esc(copy[7])} · ${source} ↗</a></article></section>`;
}

const tutorialCopy={
 en:{
  welcome:"Hi! I'm Mura. Let me show you FOLKOOP through my own examples — it is quicker than reading a long manual.",
  home:"This is my place. It shows who I am, what I can offer and what I am already doing. Your place starts empty and grows from real things you do.",
  together:"Look: I need a tile cutter for one weekend. I say what I need and where, and FOLKOOP helps me find a person or resource for the next step.",
  projects:"And I can help too. I know a little photography, so I can offer to photograph an item, a small event or a neighbour's project.",
  people:"Here is my plant-and-seed exchange. A simple idea can gain people, tasks and a work chat instead of getting lost among unrelated messages.",
  city:"When I need someone, I am not looking for followers. I look for a practical connection — gardening, cycling, repairs or helping nearby.",
  center:"Center now connects community, people, City and projects as an online/hybrid route. Human Host and physical-place layers remain future unless explicitly operating.",
  quick:"That's the important part. Now make your place yours: start with one real thing you need, can offer or want to do together."
 },
 ru:{
  welcome:"Привет! Я Мура. Давай я покажу всё на своих примерах — так быстрее понять FOLKOOP, чем читать длинную инструкцию.",
  home:"Это моё место. Здесь видно, кто я, чем могу помочь и что уже делаю. Твоё место начнётся пустым и будет расти из твоих настоящих дел.",
  together:"Смотри: мне на выходные нужен плиткорез. Я описываю, что нужно и где, а FOLKOOP помогает найти человека или ресурс для следующего шага.",
  projects:"А здесь наоборот: я могу помочь сама. Я немного фотографирую, поэтому могу предложить соседу снять вещь, событие или небольшой проект.",
  people:"Вот мой обмен растениями и семенами. Простая идея здесь может получить участников, задачи и рабочий чат — и не потеряться среди случайных сообщений.",
  city:"Когда нужен человек, я ищу не подписчиков, а тех, с кем есть практическое пересечение: сад, велосипед, ремонт или помощь рядом.",
  center:"Центр теперь связывает сообщества, людей, Город и проекты как онлайн/гибридный маршрут. Человеческий Host и физические площадки остаются будущими слоями, пока не запущены явно.",
  quick:"Вот и всё главное. Теперь твоё место: начни с одной настоящей вещи — что тебе нужно, чем можешь помочь или что хочешь сделать вместе."
 },
 sv:{
  welcome:"Hej! Jag är Mura. Jag visar FOLKOOP med mina egna exempel — det går snabbare än att läsa en lång instruktion.",
  home:"Det här är min plats. Här syns vem jag är, vad jag kan erbjuda och vad jag redan gör. Din plats börjar tom och växer med verkliga saker du gör.",
  together:"Titta: jag behöver en kakelskärare över en helg. Jag säger vad jag behöver och var, så hjälper FOLKOOP mig hitta en person eller resurs för nästa steg.",
  projects:"Och jag kan hjälpa till själv. Jag kan lite fotografering och kan erbjuda mig att fotografera en sak, ett litet evenemang eller en grannes projekt.",
  people:"Här är mitt växt- och fröbyte. En enkel idé kan få deltagare, uppgifter och en arbetschatt i stället för att försvinna bland andra meddelanden.",
  city:"När jag behöver någon letar jag inte efter följare. Jag letar efter en praktisk koppling — odling, cykling, reparationer eller hjälp i närheten.",
  center:"Center kopplar nu samman gemenskaper, människor, Stad och projekt som en online/hybrid väg. Mänsklig Host och fysiska platser är framtida lager tills de faktiskt drivs.",
  quick:"Det var det viktigaste. Nu är det din tur: börja med en verklig sak du behöver, kan erbjuda eller vill göra tillsammans."
 }
};
const tutorialTitles={
 en:{welcome:"Hi, I'm Mura",home:'This is my place',together:'A tool I need',projects:'What I can offer',people:'A project I started',city:'How I find people',center:'Local Center',quick:'Now make your place yours'},
 ru:{welcome:'Привет, я Мура',home:'Это моё место',together:'Что мне понадобилось',projects:'Чем я могу помочь',people:'Проект, который я начала',city:'Как я нахожу людей',center:'Локальный Центр',quick:'Теперь сделай своё место своим'},
 sv:{welcome:'Hej, jag är Mura',home:'Det här är min plats',together:'Ett verktyg jag behöver',projects:'Det jag kan erbjuda',people:'Ett projekt jag startade',city:'Så hittar jag människor',center:'Lokalt Center',quick:'Gör nu din plats till din'}
};
const entryCopy={
 en:{title:"Hi, I'm Mura",body:"I'm the FOLKOOP guide. FOLKOOP helps turn “I need”, “I can offer” or “I want to do” into relevant people, resources and a concrete next step. Come visit my place and I'll show you how it works — or sign in if you're ready to make your own place.",email:'Sign in / register',guest:"Come visit Mura",guestNote:"Mura's place is a guided learning space. The people and activities you meet there are examples used to teach FOLKOOP, not claims about real participants.",language:'Choose language'},
 ru:{title:'Привет! Я Мура',body:'Я помощница FOLKOOP. Здесь «мне нужно», «я могу предложить» или «я хочу что-то сделать» превращается в людей, ресурсы и конкретный следующий шаг. Заходи ко мне в гости — я покажу, как всё устроено. Или войди, если уже готов создать своё место.',email:'Войти / зарегистрироваться',guest:'Зайти к Муре в гости',guestNote:'Место Муры — учебное пространство. Люди и действия, которые встретятся в гостях, используются как примеры, чтобы познакомить тебя с FOLKOOP.',language:'Выбери язык'},
 sv:{title:'Hej! Jag är Mura',body:'Jag är FOLKOOP-guiden. Här kan ”jag behöver”, ”jag kan erbjuda” eller ”jag vill göra” bli människor, resurser och ett konkret nästa steg. Kom hem till mig så visar jag hur det fungerar — eller logga in om du är redo att skapa din egen plats.',email:'Logga in / registrera dig',guest:'Hälsa på hos Mura',guestNote:'Muras plats är en guidad lärmiljö. Personer och aktiviteter du möter där är exempel som visar hur FOLKOOP fungerar, inte påståenden om verkliga deltagare.',language:'Välj språk'},
 es:{title:'¡Hola! Soy Mura',body:'Soy la guía de FOLKOOP. Aquí «necesito», «puedo ofrecer» o «quiero hacer» puede convertirse en personas, recursos y un siguiente paso concreto. Ven a visitarme y te enseñaré cómo funciona, o inicia sesión para crear tu propio espacio.',email:'Entrar / registrarse',guest:'Visitar a Mura',guestNote:'El espacio de Mura es un entorno guiado de aprendizaje. Las personas y actividades que aparecen son ejemplos para explicar FOLKOOP, no afirmaciones sobre participantes reales.',language:'Elige idioma'},
 uk:{title:'Привіт! Я Мура',body:'Я помічниця FOLKOOP. Тут «мені потрібно», «я можу запропонувати» або «я хочу щось зробити» перетворюється на людей, ресурси та конкретний наступний крок. Заходь до мене в гості — я покажу, як усе працює, або увійди, щоб створити своє місце.',email:'Увійти / зареєструватися',guest:'Зайти до Мури в гості',guestNote:'Місце Мури — навчальний простір. Люди й дії тут є прикладами для знайомства з FOLKOOP, а не твердженнями про реальних учасників.',language:'Обери мову'},
 fi:{title:'Hei! Olen Mura',body:'Olen FOLKOOP-opas. Täällä ”tarvitsen”, ”voin tarjota” tai ”haluan tehdä” voi johtaa sopiviin ihmisiin, resursseihin ja konkreettiseen seuraavaan askeleeseen. Tule käymään luonani, niin näytän miten tämä toimii — tai kirjaudu luomaan oma paikkasi.',email:'Kirjaudu / rekisteröidy',guest:'Tule Muran luo kylään',guestNote:'Muran paikka on ohjattu oppimisympäristö. Siellä näkyvät ihmiset ja toiminta ovat esimerkkejä FOLKOOPin opetteluun, eivät väitteitä oikeista osallistujista.',language:'Valitse kieli'},
 bs:{title:'Zdravo! Ja sam Mura',body:'Ja sam FOLKOOP vodič. Ovdje se „treba mi“, „mogu ponuditi“ ili „želim uraditi“ može pretvoriti u ljude, resurse i konkretan sljedeći korak. Dođi mi u goste da ti pokažem kako radi, ili se prijavi da napraviš svoje mjesto.',email:'Prijava / registracija',guest:'Dođi Muri u goste',guestNote:'Murino mjesto je vođeni prostor za učenje. Ljudi i aktivnosti koje vidiš služe kao primjeri za upoznavanje FOLKOOP-a, a nisu tvrdnje o stvarnim učesnicima.',language:'Izaberi jezik'},
 ar:{title:'مرحباً! أنا مورا',body:'أنا مرشدة FOLKOOP. هنا يمكن أن تتحول «أحتاج» أو «أستطيع أن أقدم» أو «أريد أن أفعل» إلى أشخاص وموارد وخطوة تالية واضحة. تعال لزيارتي وسأريك كيف يعمل FOLKOOP، أو سجّل الدخول لإنشاء مساحتك.',email:'تسجيل الدخول / التسجيل',guest:'زيارة مورا',guestNote:'مساحة مورا بيئة تعليمية موجهة. الأشخاص والأنشطة فيها أمثلة لشرح FOLKOOP وليست ادعاءات عن مشاركين حقيقيين.',language:'اختر اللغة'},
 fa:{title:'سلام! من مورا هستم',body:'من راهنمای FOLKOOP هستم. اینجا «نیاز دارم»، «می‌توانم ارائه کنم» یا «می‌خواهم انجام دهم» می‌تواند به آدم‌ها، منابع و یک گام بعدی مشخص برسد. به دیدنم بیا تا نشان بدهم چگونه کار می‌کند، یا وارد شو و جای خودت را بساز.',email:'ورود / ثبت‌نام',guest:'به دیدن مورا برو',guestNote:'جای مورا یک فضای آموزشی هدایت‌شده است. افراد و فعالیت‌های آن نمونه‌هایی برای آشنایی با FOLKOOP هستند، نه ادعا دربارهٔ شرکت‌کنندگان واقعی.',language:'زبان را انتخاب کن'},
 so:{title:'Salaan! Waxaan ahay Mura',body:'Waxaan ahay hagaha FOLKOOP. Halkan “waxaan u baahanahay”, “waan bixin karaa” ama “waxaan rabaa inaan sameeyo” waxay kuu horseedi karaan dad, kheyraad iyo tallaabo xigta oo cad. I soo booqo si aan kuu tuso sida ay u shaqeyso, ama soo gal si aad meeshaada u samaysato.',email:'Soo gal / isdiiwaangeli',guest:'Booqo Mura',guestNote:'Meesha Mura waa goob waxbarasho oo la hago. Dadka iyo hawlaha halkaas ka muuqda waa tusaalooyin lagu baranayo FOLKOOP, ma aha sheegashooyin ku saabsan ka-qaybgalayaal dhab ah.',language:'Dooro luqad'},
 ku:{title:'Silav! Ez Mura me',body:'Ez rêbera FOLKOOP im. Li vir “pêdiviya min heye”, “ez dikarim pêşkêş bikim” an “ez dixwazim bikim” dikare bibe mirov, çavkanî û gaveke paşîn a zelal. Were mêvanê min da ku ez nîşan bidim çawa dixebite, an têkevî û cihê xwe çêke.',email:'Têketin / qeydkirin',guest:'Were mêvanê Mura',guestNote:'Cihê Mura cihê hînbûnê yê rêberkirî ye. Mirov û çalakiyên li wir nimûne ne ji bo nasîna FOLKOOP, ne îdiayên derbarê beşdarên rastîn.',language:'Ziman hilbijêre'}
};
const muraEntryCopy={
 en:{title:"Hi! I'm Mura",body:"Come in. I'll show you my FOLKOOP from the inside — the people I know, things I'm trying to do, conversations, projects and unfinished ideas.",guest:"Enter Mura's account",note:"Mura and her circle are an interactive story created to explore how FOLKOOP works.",language:"Choose language",exitTitle:"Want a FOLKOOP of your own?",exitBody:"You've seen how I use mine. Now you can sign in or create your own account — or go back and keep exploring.",exitNote:"Your account starts with your own people, ideas and things to do.",email:"Sign in / register",back:"Go back to Mura"},
 sv:{title:"Hej! Jag är Mura",body:"Kom in. Jag visar mitt FOLKOOP inifrån — människorna jag känner, saker jag försöker göra, samtal, projekt och idéer jag ännu inte hunnit med.",guest:"Gå in i Muras konto",note:"Mura och hennes omgivning är en interaktiv berättelse skapad för att utforska hur FOLKOOP fungerar.",language:"Välj språk",exitTitle:"Vill du ha ett eget FOLKOOP?",exitBody:"Du har sett hur jag använder mitt. Nu kan du logga in eller skapa ditt eget konto — eller gå tillbaka och fortsätta utforska mitt.",exitNote:"Ditt konto börjar med dina människor, idéer och verkliga saker att göra.",email:"Logga in / registrera dig",back:"Tillbaka till Mura"},
 ru:{title:"Привет! Я Мура",body:"Заходи. Я покажу свой FOLKOOP изнутри — людей, с которыми общаюсь, дела, переписки, проекты и идеи, до которых ещё не дошли руки.",guest:"Зайти в аккаунт Муры",note:"Мура и её окружение — интерактивная история, созданная для знакомства с FOLKOOP.",language:"Выбери язык",exitTitle:"Хочешь такой FOLKOOP для себя?",exitBody:"Ты уже увидел, как я пользуюсь своим. Теперь можно войти или создать собственный аккаунт — либо вернуться и продолжить смотреть мой.",exitNote:"Твой аккаунт начнётся с твоих людей, идей и реальных дел.",email:"Войти / зарегистрироваться",back:"Вернуться к Муре"},
 es:{title:"¡Hola! Soy Mura",body:"Entra. Te enseñaré mi FOLKOOP desde dentro: la gente que conozco, cosas que intento hacer, conversaciones, proyectos e ideas pendientes.",guest:"Entrar en la cuenta de Mura",note:"Mura y su entorno forman una historia interactiva creada para explorar cómo funciona FOLKOOP.",language:"Elige idioma",exitTitle:"¿Quieres un FOLKOOP propio?",exitBody:"Ya has visto cómo uso el mío. Ahora puedes iniciar sesión o crear tu cuenta, o volver y seguir explorando.",exitNote:"Tu cuenta empieza con tu propia gente, ideas y cosas reales por hacer.",email:"Entrar / registrarse",back:"Volver con Mura"},
 uk:{title:"Привіт! Я Мура",body:"Заходь. Я покажу свій FOLKOOP зсередини — людей, яких знаю, справи, розмови, проєкти та ідеї, до яких ще не дійшли руки.",guest:"Зайти в акаунт Мури",note:"Мура та її оточення — інтерактивна історія, створена для знайомства з FOLKOOP.",language:"Обери мову",exitTitle:"Хочеш власний FOLKOOP?",exitBody:"Ти вже побачив, як я користуюся своїм. Тепер можна увійти або створити власний акаунт — чи повернутися й досліджувати далі.",exitNote:"Твій акаунт почнеться з твоїх людей, ідей і реальних справ.",email:"Увійти / зареєструватися",back:"Повернутися до Мури"},
 fi:{title:"Hei! Olen Mura",body:"Tule sisään. Näytän FOLKOOPini sisältäpäin — tuntemani ihmiset, tekemiseni, keskustelut, projektit ja keskeneräiset ideat.",guest:"Siirry Muran tilille",note:"Mura ja hänen ympärillään oleva maailma ovat interaktiivinen tarina, jonka avulla voi tutkia FOLKOOPin toimintaa.",language:"Valitse kieli",exitTitle:"Haluatko oman FOLKOOPin?",exitBody:"Olet nähnyt, miten käytän omaani. Nyt voit kirjautua tai luoda oman tilin — tai palata jatkamaan tutkimista.",exitNote:"Oma tilisi alkaa omista ihmisistäsi, ideoistasi ja oikeista tekemisistäsi.",email:"Kirjaudu / rekisteröidy",back:"Takaisin Muran luo"},
 bs:{title:"Zdravo! Ja sam Mura",body:"Uđi. Pokazat ću ti svoj FOLKOOP iznutra — ljude koje poznajem, stvari koje pokušavam uraditi, razgovore, projekte i nedovršene ideje.",guest:"Uđi u Murin račun",note:"Mura i njen krug su interaktivna priča napravljena za istraživanje načina na koji FOLKOOP radi.",language:"Izaberi jezik",exitTitle:"Želiš svoj FOLKOOP?",exitBody:"Vidio/la si kako koristim svoj. Sada se možeš prijaviti ili napraviti svoj račun — ili se vratiti i nastaviti istraživati.",exitNote:"Tvoj račun počinje tvojim ljudima, idejama i stvarnim stvarima koje želiš uraditi.",email:"Prijava / registracija",back:"Nazad kod Mure"},
 ar:{title:"مرحباً! أنا مورا",body:"تفضل بالدخول. سأريك FOLKOOP الخاص بي من الداخل — الأشخاص الذين أعرفهم، ما أحاول إنجازه، المحادثات والمشاريع والأفكار التي لم أبدأ بها بعد.",guest:"ادخل إلى حساب مورا",note:"مورا ومحيطها قصة تفاعلية صُممت لاستكشاف طريقة عمل FOLKOOP.",language:"اختر اللغة",exitTitle:"هل تريد FOLKOOP خاصاً بك؟",exitBody:"لقد رأيت كيف أستخدم حسابي. يمكنك الآن تسجيل الدخول أو إنشاء حسابك، أو العودة ومواصلة الاستكشاف.",exitNote:"يبدأ حسابك بأشخاصك وأفكارك والأشياء الحقيقية التي تريد إنجازها.",email:"تسجيل الدخول / التسجيل",back:"العودة إلى مورا"},
 fa:{title:"سلام! من مورا هستم",body:"بیا داخل. FOLKOOP خودم را از درون نشانت می‌دهم — آدم‌هایی که می‌شناسم، کارهایی که دنبال می‌کنم، گفت‌وگوها، پروژه‌ها و ایده‌های نیمه‌تمام.",guest:"ورود به حساب مورا",note:"مورا و دنیای اطرافش یک داستان تعاملی برای شناخت نحوهٔ کار FOLKOOP است.",language:"زبان را انتخاب کن",exitTitle:"FOLKOOP خودت را می‌خواهی؟",exitBody:"دیدی که من چطور از حسابم استفاده می‌کنم. حالا می‌توانی وارد شوی یا حساب خودت را بسازی، یا برگردی و بیشتر بگردی.",exitNote:"حساب تو با آدم‌ها، ایده‌ها و کارهای واقعی خودت شروع می‌شود.",email:"ورود / ثبت‌نام",back:"بازگشت به مورا"},
 so:{title:"Salaan! Waxaan ahay Mura",body:"Soo gal. Waxaan ku tusayaa FOLKOOP-kayga gudaha — dadka aan aqaan, waxyaabaha aan qabanayo, wada sheekaysiga, mashaariicda iyo fikradaha aan wali dhammayn.",guest:"Gal akoonka Mura",note:"Mura iyo dadka ku xeeran waa sheeko is-dhexgal ah oo lagu sahaminayo sida FOLKOOP u shaqeeyo.",language:"Dooro luqad",exitTitle:"Ma rabtaa FOLKOOP kuu gaar ah?",exitBody:"Waxaad aragtay sida aan kayga u isticmaalo. Hadda waad geli kartaa ama samaysan kartaa akoonkaaga — ama dib ayaad ugu noqon kartaa si aad u sii sahmiso.",exitNote:"Akoonkaagu wuxuu ka bilaabmaa dadkaaga, fikradahaaga iyo waxyaabaha dhabta ah ee aad rabto inaad qabato.",email:"Soo gal / isdiiwaangeli",back:"Ku noqo Mura"},
 ku:{title:"Silav! Ez Mura me",body:"Were hundir. Ez ê FOLKOOP-a xwe ji hundir ve nîşan bidim — mirovên ku nas dikim, karên ku dixwazim bikim, axaftin, proje û ramanên ku hîn neqediyayî ne.",guest:"Bikeve hesabê Mura",note:"Mura û derdora wê çîrokeke têkildar e ku ji bo keşfkirina awayê xebata FOLKOOP hatiye çêkirin.",language:"Ziman hilbijêre",exitTitle:"FOLKOOP-a xwe dixwazî?",exitBody:"Te dît ez çawa ya xwe bikar tînim. Niha dikarî têkevî an hesabê xwe çêkî — an vegerî û keşfê bidomînî.",exitNote:"Hesabê te bi mirov, raman û karên rastîn ên te dest pê dike.",email:"Têketin / qeydkirin",back:"Vegere Mura"}
};
const muraEntrySource=()=>muraEntryCopy[lang]||muraEntryCopy.en;
const entrySource=()=>entryCopy[lang]||entryCopy.en;
// The three invitations only ever open authored Mura stories. No live membership.
const entryExamples={
 ru:'Я покажу свой FOLKOOP изнутри. С чего начнём?|Купить вместе|Сколько я заплачу за дрова с доставкой?|Взять на время|Как одолжить грузовой велосипед?|Собрать людей|Кто поможет устроить обмен растениями?|Свернуть чат|Развернуть чат|Показать расчёт',
 sv:'Jag visar dig hur jag använder FOLKOOP. Vad vill du prova?|Köpa tillsammans|Vad kostar min ved med leverans?|Låna en sak|Hur lånar jag en lastcykel?|Samla en grupp|Vem vill ordna ett växtbyte med mig?|Minimera chatten|Öppna chatten|Visa uträkningen',
 en:'Let me show you how I use FOLKOOP. What would you like to try?|Buy together|How much is my firewood with delivery?|Borrow something|How can I borrow a cargo bike?|Bring people together|Who can help me run a plant swap?|Minimize chat|Expand chat|Show the calculation',
 uk:'Покажу, як я користуюся FOLKOOP. З чого почнемо?|Купити разом|Скільки коштуватимуть дрова з доставкою?|Взяти на час|Як позичити вантажний велосипед?|Зібрати людей|Хто допоможе організувати обмін рослинами?|Згорнути чат|Розгорнути чат|Показати розрахунок',
 fi:'Näytän, miten käytän FOLKOOPia. Mistä aloitetaan?|Osta yhdessä|Mitä polttopuuni maksavat toimituksineen?|Lainaa tavara|Miten lainaan tavarapyörän?|Kokoa porukka|Kuka auttaisi järjestämään kasvien vaihtotapahtuman?|Pienennä keskustelu|Avaa keskustelu|Näytä laskelma',
 bs:'Pokazat ću ti kako koristim FOLKOOP. Odakle počinjemo?|Kupimo zajedno|Koliko koštaju moja drva s dostavom?|Posudi nešto|Kako da posudim teretni bicikl?|Okupi ljude|Ko će mi pomoći da organizujem razmjenu biljaka?|Smanji razgovor|Proširi razgovor|Prikaži obračun',
 es:'Te enseño cómo uso FOLKOOP. ¿Por dónde empezamos?|Comprar en grupo|¿Cuánto me cuesta la leña con entrega?|Pedir algo prestado|¿Cómo consigo una bici de carga prestada?|Reunir a gente|¿Quién me ayuda a organizar un intercambio de plantas?|Minimizar el chat|Ampliar el chat|Ver el cálculo',
 ar:'سأريك كيف أستخدم FOLKOOP. من أين نبدأ؟|الشراء معًا|كم أدفع مقابل الحطب مع التوصيل؟|استعارة غرض|كيف أستعير دراجة لنقل البضائع؟|جمع الناس|من يساعدني في تنظيم لقاء لتبادل النباتات؟|تصغير المحادثة|توسيع المحادثة|عرض الحساب',
 fa:'نشانت می‌دهم چطور از FOLKOOP استفاده می‌کنم. از کجا شروع کنیم؟|خرید گروهی|هیزم با هزینهٔ تحویل برایم چقدر می‌شود؟|قرض گرفتن وسیله|چطور یک دوچرخهٔ باری قرض بگیرم؟|جمع کردن افراد|چه کسی در برگزاری برنامهٔ تبادل گیاه کمکم می‌کند؟|کوچک کردن گفتگو|باز کردن گفتگو|نمایش محاسبه',
 so:'Aan ku tuso sida aan u isticmaalo FOLKOOP. Xaggee ka bilownaa?|Wada iibso|Immisa ayaan ka bixinayaa xaabada iyo keenisteeda?|Wax amaaho|Sideen u amaahan karaa baaskiil xamuul?|Dad isu keen|Yaa iga caawin kara abaabulka isdhaafsiga dhirta?|Yaree sheekada|Fur sheekada|Tus xisaabta',
 ku:'Ez ê nîşanî te bidim ka FOLKOOP çawa bi kar tînim. Em ji ku dest pê bikin?|Bi hev re bikirin|Bi radestkirinê re ez ê ji bo daran çiqas bidim?|Tiştek deyn bike|Ez çawa bisîkleteke barê deyn bikim?|Mirovan bicivîne|Kî dê di guherîna nebatan de alîkariya min bike?|Sohbetê biçûk bike|Sohbetê veke|Hesabê nîşan bide'
};
const exampleText=i=>(entryExamples[lang]||entryExamples.en).split('|')[i];
const exampleKinds=['purchase','resource','project'];
// First-contact choices only select authored stories. No profile writes.
const entryPicks={
 save:['purchase','resource','project'],
 things:['resource','need','purchase'],
 people:['people','communities','project'],
 projects:['project','offer','communities']
};
const entryInterests={
 ru:'Что тебе интересно?|Экономия|Вещи|Люди|Проекты|Гётеборг · Примеры Муры|Найти плиткорез на выходные|Помочь с фотографиями',
 sv:'Vad intresserar dig?|Spara|Prylar|Folk|Projekt|Göteborg · Muras exempel|Låna en kakelskärare i helgen|Hjälpa till med foton',
 en:'What interests you?|Savings|Things|People|Projects|Gothenburg · Mura’s examples|Borrow a tile cutter for the weekend|Help with photos',
 uk:'Що тебе цікавить?|Економія|Речі|Люди|Проєкти|Гетеборг · Приклади Мури|Знайти плиткоріз на вихідні|Допомогти з фото',
 fi:'Mikä kiinnostaa?|Säästöt|Tavarat|Ihmiset|Projektit|Göteborg · Muran esimerkit|Lainaa laattaleikkuri viikonlopuksi|Auta valokuvauksessa',
 bs:'Šta te zanima?|Ušteda|Stvari|Ljudi|Projekti|Göteborg · Murini primjeri|Posudi rezač pločica za vikend|Pomozi s fotografijama',
 es:'¿Qué te interesa?|Ahorro|Objetos|Gente|Proyectos|Gotemburgo · Ejemplos de Mura|Pedir prestado un cortador de azulejos|Ayudar con las fotos',
 ar:'ما الذي يهمك؟|التوفير|الأغراض|الناس|المشاريع|غوتنبرغ · أمثلة مورا|استعارة قاطع بلاط لعطلة الأسبوع|المساعدة في التصوير',
 fa:'به چه چیزی علاقه داری؟|پس‌انداز|وسایل|افراد|پروژه‌ها|یوتبری · نمونه‌های مورا|قرض گرفتن کاشی‌بر برای آخر هفته|کمک به عکاسی',
 so:'Maxaa ku xiisaynaya?|Kayd|Agab|Dad|Mashruucyo|Göteborg · Tusaalooyinka Mura|Amaaho qalabka jarista marmarka|Ka caawi sawirrada',
 ku:'Tu bi çi re eleqedar î?|Teserûf|Tişt|Kes|Proje|Göteborg · Mînakên Mûra|Ji bo dawiya hefteyê amûra birîna fayansê deyn bike|Ji bo wêneyan alîkarî bike'
};
function renderEntryExamples(gate,show){
 let box=gate.querySelector('.entry-examples');
 if(!box){
  box=document.createElement('div');box.className='entry-examples';
  gate.querySelector('#entryGateBody').after(box);
 }
 gate.classList.toggle('entry-benefits',show);
 box.hidden=!show;
 box.replaceChildren();
 if(!show)return;
 const n=globalThis.FolkoopNeighborhood,w=n.words(lang),tips=n.centerTips(lang);
 const c=(entryInterests[lang]||entryInterests.en).split('|');
 const title=gate.querySelector('#entryGateTitle'),body=gate.querySelector('#entryGateBody');
 gate.querySelector('#entryGateNote').textContent=w[22];
 gate.querySelector('[data-entry="guest"]').textContent=w[7];
 const quote=globalThis.FolkoopMuraQuote?.();
 const labels=exampleKinds.map((_,i)=>exampleText(i*2+1));
 const money=n.entryMoney(lang,quote);
 const options=['all',...Object.keys(entryPicks)];
 const names=[w[11],...c.slice(1,5)];
 const choices=document.createElement('div');
 choices.className='entry-interests';
 choices.setAttribute('role','group');choices.setAttribute('aria-label',c[0]);
 box.append(choices);
 const rows={
  purchase:['wood',w[2],labels[0]],resource:['bike',w[4],labels[1]],project:['plants',w[5],labels[2]],
  need:['tools',c[6],tourStoryLabel(1,'need')],offer:['repair',c[7],tourStoryLabel(1,'offer')],
  people:['omar',tips[1],tourStoryLabel(2,'people')],communities:['language',tips[0],tourStoryLabel(2,'communities')]
 };
 function select(key){
  const kinds=entryPicks[key];
  for(const button of choices.children)button.setAttribute('aria-pressed',String(button.dataset.interest===key));
  title.textContent=kinds?c[0]:w[0];
  body.textContent=kinds?c[5]:w[1];
  while(choices.nextSibling)choices.nextSibling.remove();
  if(!kinds){
   box.insertAdjacentHTML('beforeend',n.invitation(lang,labels,quote,esc));
   return;
  }
  const list=document.createElement('div');list.className='entry-matches';
  list.setAttribute('aria-live','polite');
  box.append(list);
  box.insertAdjacentHTML('beforeend',n.browseButton(lang,esc));
  list.innerHTML=kinds.map(id=>{
   const [photo,name,label]=rows[id];
   const detail=id==='purchase'&&money?w[3]+' · '+money+' · '+w[24]:label;
   return '<button type="button" class="entry-match" data-entry-example="'+id+'"><span class="entry-thumb"><span class="story-photo" data-photo="'+photo+'"></span></span><span><strong>'+esc(name)+'</strong><small>'+esc(detail)+'</small></span>'+n.glyph('arrow')+'</button>';
  }).join('');
 }
 options.forEach((key,i)=>{
  const button=document.createElement('button');button.type='button';button.dataset.interest=key;
  button.textContent=names[i];button.onclick=()=>select(key);choices.append(button);
 });
 select('all');
}
function ensureEntryGate(){
 let gate=document.getElementById('folkoopEntryGate');
 if(gate)return gate;
 gate=document.createElement('section');
 gate.id='folkoopEntryGate';gate.className='entry-gate';gate.hidden=true;
 gate.setAttribute('role','dialog');gate.setAttribute('aria-modal','true');gate.setAttribute('aria-labelledby','entryGateTitle');
 gate.innerHTML='<div class="entry-gate-backdrop"></div><div class="entry-gate-card entry-welcome-card"><div class="entry-mura"><img src="./folkoop-guide-confident.webp" alt="" width="192" height="208"></div><div class="entry-welcome-copy"><p class="eyebrow">FOLKOOP</p><h1 id="entryGateTitle"></h1><p id="entryGateBody" class="entry-gate-body"></p><p id="entryLanguageLabel" class="entry-language-label"></p><div id="entryLanguageChoices" class="entry-language-choices"></div><label id="entryGuestLanguageLabel" class="entry-guest-language" hidden><span id="entryGuestLanguageTitle"></span><select id="entryGuestLanguage" aria-labelledby="entryGuestLanguageTitle"></select></label><div id="entryThreePaths" hidden tabindex="-1"></div><div class="entry-gate-actions"><button type="button" class="button" data-entry="guest"></button><button type="button" class="button secondary" data-entry="paths" aria-controls="entryThreePaths" aria-expanded="false" hidden></button><button type="button" class="button secondary" data-entry="email"></button></div><p id="entryGateNote" class="meta entry-learning-note"></p></div></div>';
 document.body.append(gate);return gate;
}
function showEntryGate(noteOverride='',afterMuraExit=entryGateAfterMuraExit){
 if(afterMuraExit&&workshopEntry){try{sessionStorage.removeItem('folkoop-workshop-visit');}catch{}}
 const gate=ensureEntryGate(),x=muraEntrySource(),choices=gate.querySelector('#entryLanguageChoices');
 const emailButton=gate.querySelector('[data-entry="email"]'),guestButton=gate.querySelector('[data-entry="guest"]');
 const pathsButton=gate.querySelector('[data-entry="paths"]'),actions=gate.querySelector('.entry-gate-actions');
 const pickerLabel=gate.querySelector('#entryGuestLanguageLabel'),picker=gate.querySelector('#entryGuestLanguage');
 const trial=firstContactPreview&&!afterMuraExit;
 const guideTrial=firstContactGuest&&!afterMuraExit;
 const preview=(trial||guideTrial)?globalThis.FolkoopFirstContactPreview:null;
 const guide=guideTrial?preview?.guestCopy?.[lang]:null;
 if(guideTrial&&!guide)throw new Error('FIRST_CONTACT_GUEST_COPY_MISSING');
 gate.querySelector('#entryGateTitle').textContent=guideTrial?guide.title:(afterMuraExit?x.exitTitle:x.title);
 gate.querySelector('#entryGateBody').textContent=guideTrial?guide.intro:(afterMuraExit?x.exitBody:x.body);
 gate.querySelector('#entryGateNote').textContent=noteOverride||(guideTrial?guide.note:(afterMuraExit?x.exitNote:x.note));
 gate.querySelector('#entryLanguageLabel').textContent=x.language;
 gate.querySelector('#entryLanguageLabel').hidden=true;
 choices.hidden=true;
 choices.innerHTML=C.LANGS.map(code=>'<button type="button" class="entry-language-choice'+(code===lang?' is-current':'')+'" data-entry-language="'+code+'" aria-pressed="'+String(code===lang)+'"><strong>'+esc(LANGUAGE_NAMES[code])+'</strong><span>'+code.toUpperCase()+'</span></button>').join('');
 pickerLabel.hidden=true;
 if(guideTrial){
  gate.querySelector('#entryGuestLanguageTitle').textContent=guide.language;
  picker.innerHTML=C.LANGS.map(code=>'<option value="'+code+'"'+(code===lang?' selected':'')+'>'+esc(LANGUAGE_NAMES[code])+'</option>').join('');
 }
 emailButton.textContent=x.email;emailButton.hidden=!afterMuraExit;
 guestButton.textContent=guideTrial?guide.guest:(afterMuraExit?x.back:x.guest);
 guestButton.className=(trial||afterMuraExit)?'button secondary':'button';
 emailButton.className='button';
 pathsButton.hidden=!guideTrial;
 pathsButton.textContent=guideTrial?(guestPathsExpanded?guide.hide:guide.choose):'';
 pathsButton.setAttribute('aria-expanded',String(guideTrial&&guestPathsExpanded));
 const showModes=trial||(guideTrial&&guestPathsExpanded);
 const trialPanel=gate.querySelector('#entryThreePaths');
 gate.classList.toggle('entry-three-preview',trial);
 gate.classList.toggle('entry-guest-guide',guideTrial);
 gate.classList.toggle('entry-guest-options-open',guideTrial&&guestPathsExpanded);
 // B keeps the original mode-first layout. In C, choices follow the explicit opt-in.
 if(guideTrial)actions.after(trialPanel);else actions.before(trialPanel);
 trialPanel.hidden=!showModes;
 trialPanel.setAttribute('role',showModes?'region':'presentation');
 if(showModes){
  if(!preview||!globalThis.FolkoopHomeModesCopy)throw new Error('FIRST_CONTACT_PREVIEW_NOT_LOADED');
  const text=preview.copy[lang];
  if(trial){
   gate.querySelector('#entryGateTitle').textContent=text.title;
   gate.querySelector('#entryGateBody').textContent=text.intro;
  }
  trialPanel.setAttribute('aria-label',text.title);
  trialPanel.innerHTML=(guideTrial?'<p class="entry-guest-demo">'+esc(guide.demo)+'</p>':'')+
   preview.render(lang,globalThis.FolkoopHomeModesCopy,esc,icon);
  if(trial)guestButton.className='button secondary';
 }else{
  trialPanel.removeAttribute('aria-label');
  trialPanel.replaceChildren();
 }
 if(workshopEntry&&!afterMuraExit){const w=globalThis.FolkoopWorkshop.entry(lang);gate.querySelector('#entryGateTitle').textContent=w.title;gate.querySelector('#entryGateBody').textContent=w.body;gate.querySelector('#entryGateNote').textContent=w.note;guestButton.textContent=w.start;}
 renderEntryExamples(gate,!afterMuraExit&&!firstContactTrial&&!workshopEntry);
 if(gate.classList.contains('entry-benefits'))gate.querySelector('#entryGateTitle').tabIndex=-1;
 gate.dir=['ar','fa'].includes(lang)?'rtl':'ltr';
 gate.hidden=false;document.body.classList.add('entry-gate-open');
 globalThis.FolkoopGuide?.element?.().setAttribute('hidden','');globalThis.FolkoopGuide?.syncModal?.();
 if(gate.classList.contains('entry-benefits'))gate.querySelector('#entryGateTitle').focus({preventScroll:true});
}
function hideEntryGate(){
 const gate=ensureEntryGate();gate.hidden=true;document.body.classList.remove('entry-gate-open');globalThis.FolkoopGuide?.syncModal?.();
 globalThis.FolkoopGuide?.element?.().removeAttribute('hidden');
}
function setEntryMode(mode,browseRoute='',focusKind='',example=''){
 guestPathsExpanded=false;entryGateAfterMuraExit=false;entryModeMemory=mode;
 const target=mode==='guest'&&['center','together','projects'].includes(browseRoute)?browseRoute:null;
 try{sessionStorage.setItem(ENTRY_KEY,mode);if(mode==='guest')storage?.setItem(LANGUAGE_KEY,'done');}catch{}
 hideEntryGate();
 if(mode==='guest'&&!target){pendingTourStep=tourMap.last?.chapter??(tourProgress.state==='done'?0:tourProgress.step);pendingTourStory=tourMap.last?.story||null;}
 if(mode==='guest'&&!target&&example){
  const chapter=validStory(1,example)?1:2;
  if(validStory(chapter,example)){pendingTourStep=chapter;pendingTourStory=example;}
 }
 window.dispatchEvent(new CustomEvent('folkoop:guest-demo',{detail:{enabled:mode==='guest',target:mode==='guest'?(target||'tour'):mode,focusKind:target==='together'?focusKind:'',workshop:workshopEntry&&target==='projects'}}));
 if(mode==='guest'){
  if(target){current=target;location.hash='#/'+target;render();requestAnimationFrame(()=>$('#mobilePrimaryNav a[aria-current="page"]')?.focus({preventScroll:true}));return;}
  location.hash='#/me';
 }else {location.hash='#/me';setTimeout(()=>document.querySelector('#netLogin [name="email"]')?.focus(),80);}
}
const helperCopy={
 en:{name:'Mura',label:'FOLKOOP helper',open:'Open FOLKOOP guide',close:'Close',tour:'Show the full introduction again',intro:'I live here to explain what this part of FOLKOOP is for.',tips:{
  me:'Fill in only what helps cooperation: a name or nickname, city, skills and a short introduction. Directory visibility remains your choice.',
  home:'Home is the action-first overview. Start from something you need, can offer or want to build instead of scrolling for content.',
  messages:'Messages contains direct, group and cooperation work chats. The current pilot messaging is server-backed but not end-to-end encrypted.',
  people:'People helps you discover pilot participants who deliberately made their network profile visible.',
  communities:'Communities are longer-lived groups for people who want to coordinate around a place, interest or common activity.',
  together:'Together is the core cooperation area: needs, offers, shared resources and joint purchases.',
  projects:'Projects turns an idea into a team, tasks, roles, updates and a linked work chat.',
  city:'City connects you to civic information and official routes. FOLKOOP does not pretend to be the authority itself.',
  center:'Center connects community, people, City and projects online today; staffed Host and physical partner-place layers remain explicit future work.',
  settings:'Settings contains language and the button to replay the introduction.',
  about:'About explains the purpose, boundaries, current pilot state and the future architecture direction of FOLKOOP.'
 }},
 ru:{name:'Mura',label:'помощник FOLKOOP',open:'Открыть Муру',close:'Закрыть',tour:'Показать всю инструкцию ещё раз',intro:'Я живу здесь, чтобы объяснять, зачем нужен текущий раздел FOLKOOP.',tips:{
  me:'Заполни только то, что помогает кооперации: имя или ник, город, навыки и коротко о себе. Видимость сетевого профиля остаётся твоим выбором.',
  home:'Главная — обзор действий, а не лента. Начни с того, что тебе нужно, что ты можешь предложить или что хочешь сделать.',
  messages:'Сообщения — личные, групповые и рабочие чаты коопераций. В пилоте сообщения уже серверные, но пока не имеют сквозного шифрования.',
  people:'Люди помогают находить участников пилота, которые сами включили видимость своего сетевого профиля.',
  communities:'Сообщества — более постоянные группы вокруг места, интереса или общего дела.',
  together:'Вместе — ядро кооперации: потребности, предложения, общие ресурсы и совместные покупки.',
  projects:'Проекты превращают идею в команду, задачи, роли, обновления и связанный рабочий чат.',
  city:'Город связывает тебя с городской информацией и официальными маршрутами. FOLKOOP не выдаёт себя за муниципалитет или ведомство.',
  center:'Центр уже связывает сообщества, людей, Город и проекты онлайн; работающий Host и физические партнёрские площадки остаются отдельной будущей работой.',
  settings:'В Настройках меняется язык и можно заново запустить эту инструкцию.',
  about:'О нас объясняет идею FOLKOOP, границы продукта, текущее состояние пилота и направление будущей архитектуры.'
 }},
 sv:{name:'Mura',label:'FOLKOOP-hjälp',open:'Öppna FOLKOOP guide',close:'Stäng',tour:'Visa hela introduktionen igen',intro:'Jag finns här för att förklara vad den aktuella delen av FOLKOOP är till för.',tips:{
  me:'Fyll bara i sådant som hjälper samarbete: namn eller smeknamn, stad, färdigheter och en kort presentation. Synlighet i nätverkskatalogen är ditt val.',
  home:'Hem är en handlingsöversikt, inte ett oändligt flöde. Börja med något du behöver, kan erbjuda eller vill bygga.',
  messages:'Meddelanden innehåller direkt-, grupp- och arbetschattar. Pilotens meddelanden är serverbaserade men ännu inte end-to-end-krypterade.',
  people:'Människor hjälper dig hitta pilotdeltagare som själva valt att visa sin nätverksprofil.',
  communities:'Gemenskaper är mer långvariga grupper kring en plats, ett intresse eller en gemensam aktivitet.',
  together:'Tillsammans är kärnan för samarbete: behov, erbjudanden, delade resurser och gemensamma köp.',
  projects:'Projekt gör en idé till team, uppgifter, roller, uppdateringar och en kopplad arbetschatt.',
  city:'Stad kopplar dig till samhällsinformation och officiella vägar utan att låtsas vara myndigheten.',
  center:'Center kopplar redan samman gemenskaper, människor, Stad och projekt online; bemannad Host och fysiska partnerplatser är separat framtida arbete.',
  settings:'I Inställningar byter du språk och kan starta introduktionen igen.',
  about:'Om oss förklarar FOLKOOPs syfte, gränser, pilotens nuvarande läge och riktningen för den framtida arkitekturen.'
 }}
};
const onboardingActionCopy={
 en:{practice:'See it in practice',explore:"Explore Mura's account"},
 sv:{practice:'Visa i praktiken',explore:'Utforska hos Mura'},
 ru:{practice:'Посмотреть на деле',explore:'Осмотреться у Муры'},
 es:{practice:'Verlo en la práctica',explore:'Explorar la cuenta de Mura'},
 uk:{practice:'Подивитися на практиці',explore:'Оглянути акаунт Мури'},
 fi:{practice:'Katso käytännössä',explore:'Tutki Muran tiliä'},
 bs:{practice:'Pogledaj u praksi',explore:'Istraži Murin račun'},
 ar:{practice:'مشاهدته عمليًا',explore:'استكشف حساب مورا'},
 fa:{practice:'در عمل ببین',explore:'حساب مورا را بگرد'},
 so:{practice:'Ku arag sida ay u shaqayso',explore:'Sahami akoonka Mura'},
 ku:{practice:'Di pratîkê de bibîne',explore:'Hesabê Mura keşf bike'}
};
const onboardingFeedbackCopy={"en":{"next":"Done. Want to see the next connection?","finished":"Done — you've seen three key connections in my account. Now explore."},"sv":{"next":"Klart. Ska vi titta på nästa samband?","finished":"Klart — du har sett tre viktiga samband i mitt konto. Utforska gärna vidare."},"ru":{"next":"Готово. Посмотрим следующую связь?","finished":"Готово — ты уже увидел три ключевые связи в моём аккаунте. Теперь исследуй дальше."},"es":{"next":"Listo. ¿Vemos la siguiente conexión?","finished":"Listo. Ya viste tres conexiones en mi cuenta. Ahora puedes seguir explorando."},"uk":{"next":"Готово. Подивимося на наступний зв’язок?","finished":"Готово. Ти побачив три важливі зв’язки в моєму акаунті. Тепер досліджуй далі."},"fi":{"next":"Valmis. Katsotaanko seuraavaa yhteyttä?","finished":"Valmista. Näit kolme tärkeää yhteyttä tililläni. Tutustu nyt rauhassa lisää."},"bs":{"next":"Gotovo. Da pogledamo sljedeću vezu?","finished":"Gotovo. Vidio/la si tri važne veze u mom računu. Sada istraži dalje."},"ar":{"next":"تمّ. هل نرى الصلة التالية؟","finished":"تمّ. رأيت ثلاث صلات مهمة في حسابي. يمكنك الآن الاستكشاف بحرية."},"fa":{"next":"انجام شد. ارتباط بعدی را ببینیم؟","finished":"تمام شد. سه ارتباط مهم را در حساب من دیدی. حالا می‌توانی بیشتر بگردی."},"so":{"next":"Waa la dhammeeyay. Ma eegnaa xiriirka xiga?","finished":"Waa la dhammeeyay. Waxaad aragtay saddex xiriir oo muhiim ah oo akoonkayga ah. Hadda sahmi."},"ku":{"next":"Qediya. Gelo em girêdana din bibînin?","finished":"Qediya. Te sê girêdanên girîng di hesabê min de dîtin. Niha bigere."}};
// One authored story, with short scene copy and destination-specific actions.
// Translations remain pending human editorial review.
const muraStoryCopy={
 "ru": {
  "welcome": [
   "Заходи ко мне",
   "Я Мура. Хочу устроить обмен растениями с соседями. Покажу, как мы собираем его вместе?",
   "Посмотреть проект"
  ],
  "project": [
   "Одна маленькая идея",
   "Открой «Чат проекта» — покажу, как соседи помогают подготовить наш обмен растениями.",
   "Заглянуть в переписку"
  ],
  "chat": [
   "Уже не одна",
   "Anna предлагает стол и инструменты, Linnea подготовила вывеску. А вот с кофе ещё нужна помощь.",
   "А что за мной?"
  ],
  "next": [
   "Моя часть дела",
   "Мне осталось подтвердить место на субботу. Переписка рядом, а договорённость не теряется — вот моя задача.",
   "Вернуться ко мне"
  ],
  "quick": [
   "Осмотримся?",
   "Обмен ещё впереди. Пока загляни в мои другие дела, к людям или в переписки. Нажми на меня, если захочешь пройти историю снова.",
   "Осмотреться у Муры"
  ]
 },
 "en": {
  "welcome": [
   "Welcome to my place",
   "I'm Mura. I want to exchange plants with my neighbours. Want to see how we're putting it together?",
   "Open the project"
  ],
  "project": [
   "One small idea",
   "Open “Work chat” in the project. I'll show you how our neighbours are helping with the plant exchange.",
   "Read our chat"
  ],
  "chat": [
   "Not on my own",
   "Anna offers a table and tools; Linnea has made a sign. We still need someone for coffee.",
   "What's my part?"
  ],
  "next": [
   "My part of the plan",
   "I still need to confirm the table for Saturday. The chat is nearby, and here's my task so it doesn't get lost.",
   "Back to my place"
  ],
  "quick": [
   "You know the way now",
   "The exchange is still ahead. Explore my other activities, people or chats. Tap me whenever you want to see this story again.",
   "Look around with Mura"
  ]
 },
 "sv": {
  "welcome": [
   "Välkommen hem till mig",
   "Jag är Mura. Jag vill byta växter med grannarna. Vill du se hur vi ordnar det tillsammans?",
   "Öppna projektet"
  ],
  "project": [
   "En liten idé",
   "Öppna projektets arbetschatt. Jag visar hur grannarna hjälper till med växtbytet.",
   "Läs vår chatt"
  ],
  "chat": [
   "Inte ensam längre",
   "Anna erbjuder bord och verktyg, Linnea har gjort en skylt. Någon behöver fortfarande ordna kaffe.",
   "Vad ska jag göra?"
  ],
  "next": [
   "Min del av arbetet",
   "Jag behöver bekräfta bordet till lördag. Chatten finns nära, och här är min uppgift så att den inte glöms bort.",
   "Tillbaka till mig"
  ],
  "quick": [
   "Nu hittar du här",
   "Växtbytet ligger fortfarande framför oss. Titta på mina andra aktiviteter, människor eller chattar. Tryck på mig för att se berättelsen igen.",
   "Se dig omkring hos Mura"
  ]
 },
 "uk": {
  "welcome": [
   "Заходь до мене",
   "Я Мура. Хочу влаштувати обмін рослинами із сусідами. Показати, як ми готуємо його разом?",
   "Відкрити проєкт"
  ],
  "project": [
   "Одна маленька ідея",
   "Відкрий чат проєкту — покажу, як сусіди допомагають підготувати обмін рослинами.",
   "Зазирнути в листування"
  ],
  "chat": [
   "Уже не сама",
   "Anna пропонує стіл та інструменти, Linnea підготувала вивіску. А з кавою ще потрібна допомога.",
   "А що за мною?"
  ],
  "next": [
   "Моя частина справи",
   "Мені ще треба підтвердити стіл на суботу. Листування поруч, а домовленість не губиться — ось моє завдання.",
   "Повернутися до мене"
  ],
  "quick": [
   "Тепер ти знаєш дорогу",
   "Обмін ще попереду. Зазирни в інші мої справи, до людей чи в листування. Натисни на мене, щоб знову пройти цю історію.",
   "Озирнутися в Мури"
  ]
 },
 "fi": {
  "welcome": [
   "Tervetuloa luokseni",
   "Olen Mura. Haluan vaihtaa kasveja naapureiden kanssa. Katsotaanko, miten järjestämme sen yhdessä?",
   "Avaa projekti"
  ],
  "project": [
   "Pieni idea",
   "Avaa projektin työryhmäkeskustelu. Näytän, miten naapurit auttavat kasvienvaihdon valmisteluissa.",
   "Lue keskustelu"
  ],
  "chat": [
   "En enää yksin",
   "Anna tarjoaa pöydän ja työkaluja, Linnea on tehnyt kyltin. Kahvin järjestämiseen tarvitaan vielä apua.",
   "Mikä on minun osuuteni?"
  ],
  "next": [
   "Minun tehtäväni",
   "Minun pitää vielä varmistaa pöytä lauantaiksi. Keskustelu on lähellä, ja tehtäväni löytyy täältä, ettei se unohdu.",
   "Takaisin luokseni"
  ],
  "quick": [
   "Nyt tunnet reitin",
   "Kasvienvaihto on vielä edessä. Tutki muita tekemisiäni, ihmisiä tai keskusteluja. Paina minua, jos haluat nähdä tarinan uudelleen.",
   "Tutustu Muran tiliin"
  ]
 },
 "es": {
  "welcome": [
   "Bienvenido a mi espacio",
   "Soy Mura. Quiero intercambiar plantas con mis vecinos. ¿Te enseño cómo lo estamos preparando juntos?",
   "Abrir el proyecto"
  ],
  "project": [
   "Una pequeña idea",
   "Abre el chat del proyecto. Te enseñaré cómo ayudan los vecinos a preparar el intercambio de plantas.",
   "Leer nuestra conversación"
  ],
  "chat": [
   "Ya no estoy sola",
   "Anna ofrece una mesa y herramientas; Linnea ha preparado un cartel. Aún necesitamos ayuda con el café.",
   "¿Y qué me toca a mí?"
  ],
  "next": [
   "Mi parte",
   "Me falta confirmar la mesa para el sábado. La conversación está cerca y aquí queda mi tarea, para no olvidarla.",
   "Volver a mi espacio"
  ],
  "quick": [
   "Ya conoces el camino",
   "El intercambio aún está por llegar. Explora mis otras actividades, personas o conversaciones. Pulsa sobre mí para volver a ver la historia.",
   "Explorar con Mura"
  ]
 },
 "ar": {
  "welcome": [
   "أهلاً بك عندي",
   "أنا مورا. أريد تبادل النباتات مع الجيران. هل أريك كيف نستعد معاً؟",
   "افتح المشروع"
  ],
  "project": [
   "فكرة صغيرة",
   "افتح محادثة المشروع. سأريك كيف يساعد الجيران في تجهيز تبادل النباتات.",
   "اقرأ محادثتنا"
  ],
  "chat": [
   "لم أعد وحدي",
   "تعرض Anna إحضار طاولة وأدوات، وقد أعدّت Linnea لافتة. ما زلنا نحتاج من يساعد بالقهوة.",
   "وما دوري أنا؟"
  ],
  "next": [
   "مهمتي",
   "ما زال عليّ تأكيد توفر الطاولة يوم السبت. المحادثة قريبة، ومهمتي هنا كي لا أنساها.",
   "عد إلى حسابي"
  ],
  "quick": [
   "الآن تعرف الطريق",
   "التبادل لم يحدث بعد. استكشف أنشطتي الأخرى والأشخاص والمحادثات. اضغط عليّ لرؤية القصة مجدداً.",
   "استكشف حساب مورا"
  ]
 },
 "fa": {
  "welcome": [
   "به خانه‌ام خوش آمدی",
   "من مورا هستم. می‌خواهم با همسایه‌ها گیاه مبادله کنیم. نشان بدهم چطور با هم آماده‌اش می‌کنیم؟",
   "باز کردن پروژه"
  ],
  "project": [
   "یک ایدهٔ کوچک",
   "گفت‌وگوی پروژه را باز کن تا ببینی همسایه‌ها چطور برای مبادلهٔ گیاه کمک می‌کنند.",
   "خواندن گفت‌وگو"
  ],
  "chat": [
   "دیگر تنها نیستم",
   "Anna میز و ابزار پیشنهاد داده و Linnea تابلو را آماده کرده. برای قهوه هنوز کمک لازم داریم.",
   "سهم من چیست؟"
  ],
  "next": [
   "کار من",
   "هنوز باید میز شنبه را تأیید کنم. گفت‌وگو همین نزدیکی است و کار من اینجا می‌ماند تا فراموش نشود.",
   "بازگشت به حسابم"
  ],
  "quick": [
   "حالا راه را بلدی",
   "مبادله هنوز انجام نشده. کارهای دیگرم، آدم‌ها یا گفت‌وگوها را ببین. برای دیدن دوبارهٔ این داستان روی من بزن.",
   "گشتن در حساب مورا"
  ]
 },
 "so": {
  "welcome": [
   "Ku soo dhowow akoonkayga",
   "Waxaan ahay Mura. Waxaan rabaa inaan dhir la is dhaafsado deriska. Ma ku tusaa sida aan wadajir u diyaarinayno?",
   "Fur mashruuca"
  ],
  "project": [
   "Fikrad yar",
   "Fur wada sheekaysiga mashruuca. Waxaan ku tusayaa sida derisku u caawinayo diyaarinta dhir isdhaafsiga.",
   "Akhri wada sheekaysiga"
  ],
  "chat": [
   "Keligay ma ihi",
   "Anna waxay soo bandhigtay miis iyo qalab, Linnea-na waxay diyaarisay boor. Weli waxaan u baahanahay qof kafeega caawiya.",
   "Maxaa aniga ii yaal?"
  ],
  "next": [
   "Hawshayda",
   "Weli waa inaan xaqiijiyaa miiska Sabtida. Wada sheekaysigu waa dhow yahay, hawshaydiina halkan ayay taal si aan loo illoobin.",
   "Ku noqo akoonkayga"
  ],
  "quick": [
   "Hadda jidka waad taqaan",
   "Isdhaafsigu weli ma dhicin. Eeg hawlahayga kale, dadka ama wada sheekaysiga. I taabo si aad sheekadan mar kale u aragto.",
   "Sahami akoonka Mura"
  ]
 },
 "bs": {
  "welcome": [
   "Dobro došli kod mene",
   "Ja sam Mura. Želim razmijeniti biljke sa susjedima. Da pokažem kako to zajedno pripremamo?",
   "Otvori projekat"
  ],
  "project": [
   "Jedna mala ideja",
   "Otvori razgovor projekta. Pokazat ću ti kako susjedi pomažu pripremiti razmjenu biljaka.",
   "Pročitaj razgovor"
  ],
  "chat": [
   "Više nisam sama",
   "Anna nudi sto i alat, a Linnea je pripremila natpis. Za kafu nam još treba pomoć.",
   "A šta je moj dio?"
  ],
  "next": [
   "Moj dio posla",
   "Još trebam potvrditi sto za subotu. Razgovor je blizu, a moj zadatak ostaje ovdje da ga ne zaboravim.",
   "Vrati se kod mene"
  ],
  "quick": [
   "Sada znaš put",
   "Razmjena tek dolazi. Pogledaj moje druge aktivnosti, ljude ili razgovore. Pritisni me ako želiš ponovo proći ovu priču.",
   "Razgledaj kod Mure"
  ]
 },
 "ku": {
  "welcome": [
   "Bi xêr hatî cem min",
   "Ez Mura me. Dixwazim bi cîranan re nebatan biguherînim. Bila nîşan bidim ka em çawa bi hev re amade dikin?",
   "Projeyê veke"
  ],
  "project": [
   "Ramaneke biçûk",
   "Axaftina projeyê veke. Ez ê nîşan bidim ka cîran çawa alîkariya amadekirina guherandina nebatan dikin.",
   "Axaftina me bixwîne"
  ],
  "chat": [
   "Êdî ne bi tenê me",
   "Anna mase û amûran pêşniyar dike, Linnea jî levheyek amade kiriye. Ji bo qehweyê hêj alîkarî lazim e.",
   "Para min çi ye?"
  ],
  "next": [
   "Karê min",
   "Divê ez hêj maseya şemiyê piştrast bikim. Axaftin li nêzîk e û karê min li vir dimîne da ku ji bîr nebe.",
   "Vegere cem min"
  ],
  "quick": [
   "Niha tu rê dizanî",
   "Guherandin hêj pêşiya me ye. Li karên min ên din, mirovan an axaftinan binêre. Ji bo dîtina vê çîrokê careke din li min bitikîne.",
   "Li hesabê Mura bigere"
  ]
 }
};
const muraTutorialCopy={
 en:{welcome:"Come in — this is my FOLKOOP. I'll show you what is happening in my life here, then you can roam around on your own.",home:"This is my profile and my unfinished thoughts. Some things are public, some are still private drafts. They are all part of the same place.",together:"I need a tile cutter for one weekend. Instead of posting into a void, I keep the need as a concrete thing that can connect to a person or resource.",projects:"I can help too. Photography is one of the things I offer when a neighbour or project needs it.",people:"This plant-and-seed exchange started as one small idea. Now it has people, tasks, updates and its own work chat.",city:"These are people around me. I don't need followers — I need people whose skills, interests or location cross with something I'm doing.",center:"This is my Göteborg Center story: ordinary local community, people, City and projects connect here. The forum context is illustrative — no real members or messages are copied.",quick:"That's enough instruction. Now just look around my account: open anything that catches your eye and follow the connections."},
 ru:{welcome:"Заходи — это мой FOLKOOP. Я покажу, что здесь происходит в моей жизни, а потом просто походишь сама или сам и посмотришь всё, что захочется.",home:"Это мой профиль и мои незаконченные мысли. Что-то уже стало общим делом, а что-то пока лежит в личных черновиках — всё это живёт в одном месте.",together:"Мне на выходные нужен плиткорез. Вместо сообщения в пустоту я держу потребность как конкретное дело, которое может связаться с человеком или ресурсом.",projects:"А здесь наоборот — я могу помочь сама. Фотография — одна из вещей, которые я предлагаю, когда она нужна соседу или проекту.",people:"Этот обмен растениями начался с маленькой идеи. Теперь здесь есть люди, задачи, обновления и свой рабочий чат.",city:"Это люди вокруг меня. Мне не нужны подписчики — мне нужны те, чьи навыки, интересы или район пересекаются с тем, что я делаю.",center:"Это моя история Центра в Göteborg: здесь связываются обычное локальное общение, люди, Город и проекты. Контекст форума иллюстративный — реальные участники и сообщения не копируются.",quick:"На этом инструкция заканчивается. Теперь просто походи по моему аккаунту: открывай всё, что цепляет, и смотри, куда ведут связи."},
 sv:{welcome:"Kom in — det här är mitt FOLKOOP. Jag visar vad som händer i mitt liv här, sedan kan du bara gå runt och utforska själv.",home:"Det här är min profil och mina ofärdiga tankar. Vissa saker är redan gemensamma, andra ligger fortfarande som privata utkast — allt hör ihop på samma plats.",together:"Jag behöver en kakelskärare över en helg. I stället för att skriva ut i tomma intet håller jag behovet som en konkret sak som kan kopplas till en person eller resurs.",projects:"Och jag kan hjälpa till själv. Fotografering är en av sakerna jag erbjuder när en granne eller ett projekt behöver det.",people:"Det här växt- och fröbytet började som en liten idé. Nu finns människor, uppgifter, uppdateringar och en egen arbetschatt.",city:"Det här är människor runt mig. Jag behöver inte följare — jag behöver personer vars färdigheter, intressen eller område korsar något jag gör.",center:"Det här är min Center-berättelse i Göteborg: vanligt lokalt gemenskapsliv, människor, Stad och projekt kopplas ihop här. Forumkontexten är illustrativ — inga verkliga medlemmar eller meddelanden kopieras.",quick:"Det räcker som introduktion. Gå nu bara runt i mitt konto: öppna det som fångar dig och följ sambanden."}
};
const muraTutorialTitles={
 en:{welcome:"Welcome to my place",home:"What I keep here",together:"Something I need",projects:"Something I can offer",people:"An idea that grew",city:"People around me",center:"My local Center",quick:"Now explore on your own"},
 ru:{welcome:"Добро пожаловать ко мне",home:"Что я храню здесь",together:"Что мне понадобилось",projects:"Чем я могу помочь",people:"Идея, которая выросла",city:"Люди вокруг меня",center:"Мой локальный Центр",quick:"Теперь исследуй сам"},
 sv:{welcome:"Välkommen hem till mig",home:"Det jag har här",together:"Något jag behöver",projects:"Något jag kan erbjuda",people:"En idé som växte",city:"Människor runt mig",center:"Mitt lokala Center",quick:"Utforska nu själv"}
};
const muraHelperCopy={
 en:{name:"Mura",label:"from my account",open:"Open Mura",close:"Close",tour:"Walk through my account again",intro:"Ask what this part means in my own life.",tips:{home:"This is my overview. I can jump from here into the plant exchange, the firewood purchase, people I know, chats, drafts and Göteborg.",me:"This is me — Göteborg, what I can help with, things I am thinking about and activity connected to my work.",together:"This is where I keep concrete needs, offers, shared resources and things we buy together.",projects:"Projects are where an idea grows legs: people, tasks, updates and a work chat.",people:"These are people I know through something concrete. Open their connections rather than treating them as followers.",communities:"These are places I return to: neighbours, language exchange, repair and other shared interests.",messages:"Omar and I are sorting out the firewood pickup; the plant-exchange chat is where that project keeps moving.",city:"Göteborg is part of my account. I can move from a local project into useful official city information without leaving the context.",center:"This is the authored Göteborg Center context: ordinary community plus routes to people, City and projects. No real forum messages are imported."}},
 ru:{name:"Мура",label:"из моего аккаунта",open:"Открыть Муру",close:"Закрыть",tour:"Ещё раз пройтись по моему аккаунту",intro:"Если что-то непонятно — я расскажу, зачем это нужно именно в моей жизни.",tips:{home:"Это мой обзор. Отсюда я прыгаю в обмен растениями, закупку дров, людей, переписки, черновики и Göteborg.",me:"Это я: Göteborg, чем могу помочь, о чём думаю и что сейчас происходит вокруг моих дел.",together:"Здесь лежат мои конкретные потребности, предложения, общие ресурсы и совместные покупки.",projects:"В проекте идея обрастает людьми, задачами, обновлениями и рабочим чатом.",people:"Это люди, с которыми меня уже что-то связывает. Мне интереснее смотреть на связи, чем собирать подписчиков.",communities:"Это места, куда я возвращаюсь: соседи, языковой обмен, ремонт и другие общие интересы.",messages:"С Omar мы сейчас разбираемся с получением дров, а чат обмена растениями двигает мой проект дальше.",city:"Göteborg — часть моего аккаунта. Из местного дела я могу сразу перейти к полезной официальной городской информации.",center:"Это специально созданный контекст Центра Göteborg: обычное общение плюс маршруты к людям, Городу и проектам. Реальные сообщения форума не импортируются."}},
 sv:{name:"Mura",label:"från mitt konto",open:"Öppna Mura",close:"Stäng",tour:"Gå igenom mitt konto igen",intro:"Om något är oklart berättar jag varför det finns i mitt eget liv.",tips:{home:"Det här är min översikt. Härifrån går jag till växtbytet, vedköpet, människor, samtal, utkast och Göteborg.",me:"Det här är jag: Göteborg, vad jag kan hjälpa med, vad jag funderar på och vad som händer kring mina saker.",together:"Här finns mina konkreta behov, erbjudanden, delade resurser och gemensamma köp.",projects:"I projekt får en idé människor, uppgifter, uppdateringar och en arbetschatt.",people:"Det här är människor jag redan har en konkret koppling till. Sambanden är viktigare än följare.",communities:"Det här är platser jag återkommer till: grannar, språkutbyte, reparation och andra gemensamma intressen.",messages:"Omar och jag försöker lösa hämtningen av veden; chatten för växtbytet driver projektet vidare.",city:"Göteborg är en del av mitt konto. Från ett lokalt projekt kan jag gå direkt till användbar officiell stadsinformation.",center:"Det här är den skapade Göteborg Center-kontexten: vanligt gemenskapsliv plus vägar till människor, Stad och projekt. Inga verkliga forummeddelanden importeras."}}
};
const extraCopy=globalThis.FolkoopExtraCopy?.languages||{};
for(const code of C.LANGS){
 const x=extraCopy[code];
 if(x?.tutorial)tutorialCopy[code]=x.tutorial;
 if(x?.tutorialTitles)tutorialTitles[code]=x.tutorialTitles;
 if(x?.helper)helperCopy[code]=x.helper;
}
function tutorialSource(){if(isMuraVisit()||tourReturnMode!==null)return muraTutorialCopy[lang]||globalThis.FolkoopExtraCopy?.muraNarrative?.[lang]?.tutorial||muraTutorialCopy.en;return tutorialCopy[lang]||tutorialCopy.en;}
const chapterCopy={"ru":["Осмотреться самому","Продолжить с Мурой","С начала","Остаться у Муры","Я Мура, живу в Гётеборге. Люблю растения и немного фотографирую. Здесь мои интересы, люди и незавершённые идеи. Осмотрись — потом покажу наши общие дела.","Мне понадобился плиткорез на выходные, а сама я могу помочь с фотографиями. Здесь мои запросы, предложения, ресурсы и совместные покупки. В проектах — обмен растениями, участники, задачи и обновления. Останови рассказ, чтобы открыть любое дело.","Иногда хочется просто поговорить с соседями. Центр связывает сообщества, людей и местные возможности. Гётеборгский форум здесь — часть истории, а не перенесённые реальные переписки. Работающий физический центр и дежурный помощник пока не обещаны.","Для общего дела нужны и городские возможности. Здесь я ищу местную информацию и нужную организацию. Официальные сведения проверяю у источника: ссылка ещё не означает бронирование или отправленное заявление.","Помнишь обмен растениями? Анна предлагает стол и инструменты, Линнея подготовила вывеску. В чате обсуждаем, в проекте сохраняем задачи и договорённости. Здесь же мои личные разговоры и контакты. Исследуй мой аккаунт — я рядом."],"en":["Explore on my own","Continue with Mura","Start again","Stay with Mura","I’m Mura from Göteborg. I love plants and do some photography. Here are my interests, people and unfinished ideas. Look around, then let’s see what we do together.","I needed a tile cutter for a weekend; I can help with photos myself. Here are needs, offers, resources and shared purchases. Projects hold our plant exchange, people, tasks and updates. Pause to open any activity.","Sometimes I just want to talk to neighbours. Center connects communities, people and local opportunities. The Göteborg forum here is an authored story, not copied conversations. An operating venue or staffed Host is not promised.","Shared plans also need city opportunities. Here I find local information and organisations. I check official sources: a link is not a reservation or a submitted application.","Remember the plant exchange? Anna offers a table and tools; Linnea prepared a sign. We discuss in chat and keep tasks and agreements in the project. My personal conversations and contacts are here too. Explore; I’m nearby."],"sv":["Utforska själv","Fortsätt med Mura","Börja om","Stanna hos Mura","Jag är Mura från Göteborg. Jag gillar växter och fotograferar lite. Här finns mina intressen, människor och ofärdiga idéer. Sedan visar jag våra gemensamma saker.","Jag behövde en kakelskärare en helg; själv kan jag hjälpa med foton. Här finns behov, erbjudanden, resurser och gemensamma inköp. Projekt samlar vårt växtbyte, deltagare, uppgifter och uppdateringar. Pausa och öppna något.","Ibland vill jag bara prata med grannar. Center förbinder gemenskaper, människor och lokala möjligheter. Göteborgsforumet är ett skrivet exempel, inga kopierade samtal. Ingen öppen lokal eller bemannad värd utlovas.","Här hittar jag stadens information och organisationer för våra planer. Jag kontrollerar officiella källor: en länk är ingen bokning eller inskickad ansökan.","Minns du växtbytet? Anna erbjuder bord och verktyg, Linnea har gjort skylten. Vi pratar i chatten; uppgifter och överenskommelser stannar i projektet. Här finns även privata samtal och kontakter. Utforska vidare."],"uk":["Оглянутися самостійно","Продовжити з Мурою","Спочатку","Залишитися з Мурою","Я Мура з Гетеборга. Люблю рослини й фотографую. Тут мої інтереси, знайомі й незавершені ідеї. Далі покажу наші спільні справи.","Мені потрібен плиткоріз, а сама допомагаю з фото. Тут потреби, пропозиції, ресурси й спільні покупки. У проєктах — обмін рослинами, учасники, завдання й оновлення. Зупини розповідь і відкрий будь-яку справу.","Іноді просто спілкуюся із сусідами. Центр пов’язує спільноти, людей і місцеві можливості. Форум тут вигаданий приклад, не скопійовані розмови. Відкрите приміщення чи черговий помічник не обіцяні.","Тут шукаю міську інформацію й організації. Перевіряю офіційне джерело: посилання не означає бронювання або подану заяву.","Anna пропонує стіл та інструменти, Linnea підготувала вивіску. Обговорюємо в чаті, завдання й домовленості зберігаємо в проєкті. Тут також особисті розмови й контакти. Оглядайся — я поруч."],"fi":["Tutki itse","Jatka Muran kanssa","Aloita alusta","Jää Muran luo","Olen Mura Göteborgista. Pidän kasveista ja valokuvauksesta. Tässä ovat kiinnostukseni, tuttavani ja keskeneräiset ideani. Seuraavaksi yhteiset asiat.","Tarvitsin laattaleikkurin; itse autan kuvissa. Täällä ovat tarpeet, tarjoukset, resurssit ja yhteisostot. Projektit kokoavat kasvinvaihdon, ihmiset, tehtävät ja päivitykset. Keskeytä ja tutki itse.","Joskus vain juttelen naapureille. Center yhdistää yhteisöt, ihmiset ja paikalliset mahdollisuudet. Foorumi on kirjoitettu esimerkki, ei kopio keskusteluista. Avoimia tiloja tai päivystävää opasta ei luvata.","Täällä löydän kaupungin tietoa ja organisaatioita. Tarkistan virallisen lähteen: linkki ei ole varaus tai lähetetty hakemus.","Anna tarjoaa pöydän ja työkaluja, Linnea teki kyltin. Keskustelemme chatissa; tehtävät ja sopimukset säilyvät projektissa. Täällä ovat myös omat keskusteluni ja yhteystietoni. Tutki rauhassa."],"bs":["Istraži samostalno","Nastavi s Murom","Počni ispočetka","Ostani s Murom","Ja sam Mura iz Göteborga. Volim biljke i fotografiju. Ovdje su interesovanja, poznanici i nedovršene ideje. Zatim idemo na zajedničke aktivnosti.","Trebao mi je rezač pločica; ja pomažem fotografijama. Ovdje su potrebe, ponude, resursi i zajedničke kupovine. Projekti okupljaju razmjenu biljaka, ljude, zadatke i novosti. Pauziraj i istraži.","Ponekad samo razgovaram sa susjedima. Centar povezuje zajednice, ljude i lokalne mogućnosti. Forum je napisani primjer, ne kopirani razgovori. Otvorena lokacija ili dežurni domaćin nisu obećani.","Ovdje tražim gradske informacije i organizacije. Provjeravam službeni izvor: link nije rezervacija ili poslan zahtjev.","Anna nudi sto i alat, Linnea je pripremila natpis. Razgovaramo u chatu, a zadaci i dogovori ostaju u projektu. Tu su i privatni razgovori i kontakti. Nastavi istraživati."],"es":["Explorar por mi cuenta","Continuar con Mura","Empezar de nuevo","Quedarme con Mura","Soy Mura de Göteborg. Me gustan las plantas y la fotografía. Aquí están mis intereses, conocidos e ideas pendientes. Luego veremos nuestros planes.","Necesitaba un cortador de azulejos; yo ayudo con fotos. Aquí hay necesidades, ofertas, recursos y compras conjuntas. Proyectos reúne el intercambio de plantas, personas, tareas y novedades. Pausa para explorar.","A veces solo hablo con vecinos. El Centro conecta comunidades, personas y oportunidades locales. El foro es un ejemplo escrito, no conversaciones copiadas. No se promete un local abierto ni un anfitrión disponible.","Aquí busco información municipal y organizaciones. Consulto la fuente oficial: un enlace no es una reserva ni una solicitud enviada.","Anna ofrece mesa y herramientas, Linnea preparó el cartel. Hablamos en el chat; tareas y acuerdos quedan en el proyecto. Aquí están también mis conversaciones personales y contactos. Explora a tu ritmo."],"ar":["استكشف بنفسك","تابع مع مورا","ابدأ من جديد","ابق مع مورا","أنا مورا من غوتنبرغ. أحب النباتات والتصوير. هنا اهتماماتي ومعارفي وأفكاري غير المكتملة. ثم نرى أنشطتنا المشتركة.","احتجت إلى قاطع بلاط ويمكنني المساعدة بالتصوير. هنا الاحتياجات والعروض والموارد والمشتريات المشتركة. المشاريع تجمع تبادل النباتات والأشخاص والمهام والتحديثات. أوقف الشرح واستكشف.","أحيانًا أتحدث فقط مع الجيران. المركز يربط المجتمعات والأشخاص والفرص المحلية. المنتدى مثال مكتوب وليس محادثات منسوخة. لا نعد بمكان مفتوح أو مضيف متاح.","هنا أبحث عن معلومات المدينة والجهات المناسبة. أراجع المصدر الرسمي: الرابط ليس حجزًا أو طلبًا مرسلًا.","تقدم Anna طاولة وأدوات وأعدت Linnea اللافتة. نتحدث في الدردشة ونحفظ المهام والاتفاقات في المشروع. هنا أيضًا محادثاتي الشخصية وجهات الاتصال. استكشف على مهلك."],"fa":["خودم بگردم","ادامه با مورا","از اول","ماندن با مورا","من مورا از گوتنبرگ هستم. گیاهان و عکاسی را دوست دارم. اینجا علاقه‌ها، آشنایان و ایده‌های ناتمام من است. بعد کارهای مشترک را می‌بینیم.","کاشی‌بُر لازم داشتم و خودم با عکس کمک می‌کنم. اینجا نیازها، پیشنهادها، منابع و خرید مشترک است. پروژه‌ها تبادل گیاه، افراد، کارها و خبرها را جمع می‌کنند. توقف کن و بگرد.","گاهی فقط با همسایه‌ها حرف می‌زنم. مرکز اجتماع‌ها، افراد و فرصت‌های محلی را پیوند می‌دهد. انجمن نمونه نوشته‌شده است، نه گفت‌وگوهای کپی‌شده. مکان باز یا میزبان آماده وعده داده نمی‌شود.","اینجا اطلاعات شهر و سازمان‌ها را پیدا می‌کنم. منبع رسمی را بررسی می‌کنم: پیوند رزرو یا درخواست ارسال‌شده نیست.","Anna میز و ابزار پیشنهاد می‌دهد و Linnea تابلو را آماده کرده. در چت صحبت می‌کنیم و کارها و توافق‌ها در پروژه می‌مانند. گفت‌وگوهای شخصی و مخاطبانم هم اینجاست. بگرد."],"so":["Keligay ha sahamin","La sii wad Mura","Dib u bilow","La joog Mura","Waxaan ahay Mura oo Göteborg deggan. Dhirta iyo sawirrada ayaan jeclahay. Halkan waa xiisahayga, dadkayga iyo fikradaha aan dhammayn. Kadib hawlaha wadajirka ah.","Waxaan u baahday qalab gooya marmarka; sawirro ayaan ku caawiyaa. Halkan waa baahiyo, dalabyo, kheyraad iyo iibsi wadajir ah. Mashruucyadu waxay ururiyaan dhir-isweydaarsiga, dadka, hawlaha iyo wararka. Hakad geli oo sahami.","Mararka qaar deriska ayaan la sheekaystaa. Xaruntu waxay xiriirisaa bulshooyinka, dadka iyo fursadaha deegaanka. Madashu waa tusaale la qoray, ma aha sheekooyin la soo guuriyey. Goob furan ama martigeliye lama ballanqaadayo.","Halkan waxaan ka raadiyaa xogta magaalada iyo hay’adaha. Isha rasmiga ah ayaan hubiyaa: xiriir ma aha boos la qabsaday ama codsi la diray.","Anna waxay bixisaa miis iyo qalab; Linnea calaamad ayay diyaarisay. Chat-ka ayaan ku hadalnaa; hawlaha iyo heshiisyadu mashruuca ayay joogaan. Halkan waa sheekooyinkayga gaarka ah iyo xiriirradayda. Sahami."],"ku":["Bi xwe bigere","Bi Mura re bidomîne","Ji destpêkê","Li cem Mura bimîne","Ez Mura ji Göteborg me. Ez ji nebatan û wênekêşiyê hez dikim. Li vir eleqe, nas û fikrên neqediyayî yên min hene. Paşê karên hevbeş dibînin.","Amûra birîna fayansê lazim bû; ez bi wêneyan alîkarî dikim. Li vir hewcedarî, pêşniyar, çavkanî û kirînên hevbeş hene. Proje guherandina nebatan, mirov, erk û nûvekirinan kom dikin. Rawestîne û bigere.","Carinan tenê bi cîranan re diaxivim. Navend civak, mirov û derfetên herêmî girê dide. Forum nimûneya nivîsandî ye, ne axaftinên kopîkirî. Cihê vekirî an mêvandar nayê sozdan.","Li vir agahiya bajêr û rêxistinan dibînim. Çavkaniya fermî kontrol dikim: girêdan ne rezervasyon an serlêdana şandî ye.","Anna mase û amûran pêşniyar dike, Linnea tabelayê amade kiriye. Em di sohbetê de diaxivin; erk û lihevkirin di projeyê de dimînin. Axaftinên taybet û têkiliyên min jî li vir in. Bigere."]};
function chapterText(index){const text=(chapterCopy[lang]||chapterCopy.en)[index];if(index!==4)return text;return text+' '+(lang==='ru'?'Во «Вместе» покажу нашу закупку дров, в «Центре» — людей и сообщества, в «Городе» — доступные услуги и возможности.':lang==='sv'?'Under Tillsammans visar jag vårt vedinköp, under Center människor och gemenskaper, och under Stad tjänster och möjligheter.':lang==='en'?'In Together I’ll show our shared firewood purchase; Center connects people and communities; City shows services and opportunities.':'');}
function tutorialTitle(step){
 if(step.id.startsWith('chapter-'))return navText(step.route);
 if(muraStoryCopy[lang]?.[step.id])return muraStoryCopy[lang][step.id][0];
 const titles=(isMuraVisit()||tourReturnMode!==null)?(muraTutorialTitles[lang]||globalThis.FolkoopExtraCopy?.muraNarrative?.[lang]?.titles||muraTutorialTitles.en):(tutorialTitles[lang]||tutorialTitles.en);
 return titles[step.id]||navText(step.route);
}
const muraDialogue={
 ru:['Я Мура. Люблю растения и фотографирую. С чего познакомимся?','Мы с соседями закупаем дрова и делимся вещами. Что показать?','Здесь мои соседи и сообщества. С кем познакомимся?','Город тоже может помочь нашему делу. Что тебе интересно?','Договорённости начинаются с разговора. Какую переписку откроем?'],
 en:['I’m Mura. I love plants and photography. What would you like to know?','My neighbours and I buy firewood and share things. What shall I show you?','Here are my neighbours and communities. Who shall we meet?','The city can help with our plans too. What interests you?','Plans begin with a conversation. Which chat shall we open?'],
 sv:['Jag är Mura. Jag gillar växter och foto. Vad vill du veta?','Vi köper ved tillsammans och delar saker. Vad vill du se?','Här finns mina grannar och gemenskaper. Vem vill du träffa?','Staden kan också hjälpa oss. Vad är du nyfiken på?','Planer börjar med ett samtal. Vilken chatt vill du öppna?']
};
function tutorialText(step){
 if(step.id.startsWith('chapter-'))return chapterText(4+onboardingSteps.indexOf(step));
 if(muraStoryCopy[lang]?.[step.id])return muraStoryCopy[lang][step.id][1];
 const source=tutorialSource();
 return source[step.id]||source[step.route]||tutorialCopy.en[step.id]||tutorialCopy.en[step.route]||'';
}
function helperSource(){if(isMuraVisit())return muraHelperCopy[lang]||globalThis.FolkoopExtraCopy?.muraHelper?.[lang]||muraHelperCopy.en;return helperCopy[lang]||helperCopy.en;}
const tourMapCopy={
 ru:['Карта знакомства','Открыто','Ещё не открыто','Место остановки','Отметки показывают открытые истории, а не завершённые задания.'],
 en:['Tour map','Opened','Not opened yet','Stopped here','Marks show opened stories, not completed tasks.'],
 sv:['Rundturens karta','Öppnad','Inte öppnad än','Stannade här','Markeringar visar öppnade berättelser, inte slutförda uppgifter.'],
 uk:['Карта знайомства','Відкрито','Ще не відкрито','Місце зупинки','Позначки показують відкриті історії, не виконані завдання.'],
 fi:['Kierroksen kartta','Avattu','Ei vielä avattu','Pysähdyit tähän','Merkit tarkoittavat avattuja tarinoita, eivät suorituksia.'],
 bs:['Mapa obilaska','Otvoreno','Još nije otvoreno','Ovdje si stao','Oznake pokazuju otvorene priče, ne završene zadatke.'],
 es:['Mapa del recorrido','Abierto','Sin abrir','Paraste aquí','Las marcas indican historias abiertas, no tareas terminadas.'],
 ar:['خريطة الجولة','مفتوح','لم يُفتح بعد','توقفت هنا','العلامات للقصص المفتوحة وليست مهام مكتملة.'],
 fa:['نقشه گردش','بازشده','هنوز باز نشده','اینجا توقف کردی','علامت‌ها داستان‌های بازشده‌اند نه کارهای کامل‌شده.'],
 so:['Khariidadda socdaalka','La furay','Weli lama furin','Halkan ayaad joogsatay','Calaamaduhu waa sheekooyin la furay, ma aha hawlo dhammaaday.'],
 ku:['Nexşeya gerê','Vekirî','Hê ne vekirî','Li vir rawestiyî','Nîşan çîrokên vekirî ne, ne erkên qediyayî.']
};
function tourStoryLabel(chapter,story){
 const index=TOUR_STORIES[chapter].indexOf(story)-1;
 if(chapter===0)return globalThis.FolkoopMuraProfileLabels?.(lang)?.[index]||t('me');
 if(chapter===4)return globalThis.FolkoopMuraMessageLabels?.(lang)?.[index]||t('messages');
 return chapter===3||story==='events'?spaceLabel(story==='events'?'center-events':story):t(story);
}
function tourMapMarkup(){
 const c=tourMapCopy[lang]||tourMapCopy.en;
 const row=(chapter,story,label,seen)=>{
  const stopped=tourMap.last?.chapter===chapter&&tourMap.last.story===story;
  return '<button type="button" data-tour-map-chapter="'+chapter+'"'+(story?' data-tour-map-story="'+story+'"':'')+'><span>'+esc(label)+'</span><small>'+esc(stopped?c[3]:seen?c[1]:c[2])+'</small></button>';
 };
 return '<details class="mura-tour-map"><summary>'+esc(c[0])+' · '+tourMap.stories.length+'/18</summary><p class="meta">'+esc(c[4])+'</p>'+onboardingSteps.map((step,i)=>'<section>'+row(i,null,tutorialTitle(step),tourMap.chapters.includes(i))+'<div>'+TOUR_STORIES[i].slice(1).map(story=>row(i,story,tourStoryLabel(i,story),tourMap.stories.includes(i+':'+story))).join('')+'</div></section>').join('')+'</details>';
}
function openMappedStory(chapter,story){
 if(!isMuraVisit())return;
 document.getElementById('muraTourFinale')?.close();
 helperOpen=false;updateHelper();showOnboarding(chapter);
 if(validStory(chapter,story))ensureOnboarding().querySelector('[data-mura-'+TOUR_STORIES[chapter][0]+'="'+story+'"]')?.click();
}
const nextStoryCopy={
 ru:['Следующая история','Ты открыл все истории. Можно остаться у меня и смотреть дальше.'],
 en:['Next story','You have opened every story. Stay and keep exploring.'],
 sv:['Nästa berättelse','Du har öppnat alla berättelser. Stanna och utforska vidare.'],
 uk:['Наступна історія','Ти відкрив усі історії. Можна залишитися й досліджувати далі.'],
 fi:['Seuraava tarina','Olet avannut kaikki tarinat. Voit jäädä tutkimaan.'],
 bs:['Sljedeća priča','Otvorio si sve priče. Ostani i nastavi istraživati.'],
 es:['Siguiente historia','Has abierto todas las historias. Puedes seguir explorando.'],
 ar:['القصة التالية','فتحت كل القصص. يمكنك البقاء والاستكشاف.'],
 fa:['داستان بعدی','همه داستان‌ها را باز کرده‌ای. می‌توانی به گشتن ادامه بدهی.'],
 so:['Sheekada xigta','Waxaad furtay sheekooyinka oo dhan. Sii sahami.'],
 ku:['Çîroka paşîn','Te hemû çîrok vekirin. Dikare lêgerînê bidomînî.']
};
function nextUnopenedStory(){
 const all=TOUR_STORIES.flatMap((group,chapter)=>group.slice(1).map(story=>({chapter,story})));
 const position=all.findIndex(x=>x.chapter===tourMap.last?.chapter&&x.story===tourMap.last?.story);
 const ordered=position<0?all:[...all.slice(position+1),...all.slice(0,position+1)];
 return ordered.find(x=>!tourMap.stories.includes(x.chapter+':'+x.story))||null;
}
const storyProgressCopy={
 ru:['Предыдущая история','История','Ещё не открыто','Глава'],
 en:['Previous story','Story','Not opened yet','Chapter'],
 sv:['Föregående berättelse','Berättelse','Inte öppnade än','Kapitel'],
 uk:['Попередня історія','Історія','Ще не відкрито','Розділ'],
 fi:['Edellinen tarina','Tarina','Vielä avaamatta','Luku'],
 bs:['Prethodna priča','Priča','Još nije otvoreno','Poglavlje'],
 es:['Historia anterior','Historia','Sin abrir','Capítulo'],
 ar:['القصة السابقة','القصة','لم تُفتح بعد','الفصل'],
 fa:['داستان قبلی','داستان','هنوز باز نشده','فصل'],
 so:['Sheekadii hore','Sheeko','Weli lama furin','Cutub'],
 ku:['Çîroka berê','Çîrok','Hê ne vekirî','Beş']
};
function storyPosition(){
 const all=TOUR_STORIES.flatMap((group,chapter)=>group.slice(1).map(story=>({chapter,story})));
 const index=all.findIndex(x=>x.chapter===tourMap.last?.chapter&&x.story===tourMap.last?.story);
 return {all,index,previous:index>0?all[index-1]:null,remaining:all.filter(x=>!tourMap.stories.includes(x.chapter+':'+x.story)).length};
}
const tourFinaleCopy={"ru":["Спасибо, что заглянул ко мне","Теперь ты немного знаешь моих людей и наши дела. Оставайся, открывай то, что интересно. Я рядом, если захочешь пройти какую-нибудь историю ещё раз.","Остаться у Муры","Повторить историю","Завершить знакомство"],"en":["Thanks for visiting","Now you know some of my people and the things we do. Stay and explore whatever interests you. I’m nearby if you want to revisit a story.","Stay with Mura","Revisit a story","Finish the tour"],"sv":["Tack för besöket","Nu känner du några av mina människor och våra gemensamma saker. Stanna och utforska det som intresserar dig. Jag finns här om du vill återvända till en berättelse.","Stanna hos Mura","Se en berättelse igen","Avsluta rundturen"],"uk":["Дякую, що завітав","Тепер ти трохи знаєш моїх знайомих і наші справи. Залишайся й досліджуй. Я поруч, якщо захочеш повторити історію.","Залишитися з Мурою","Повторити історію","Завершити знайомство"],"fi":["Kiitos vierailusta","Tunnet nyt joitakin tuttaviani ja yhteisiä asioitamme. Jää tutkimaan. Olen täällä, jos haluat palata tarinaan.","Jää Muran luo","Katso tarina uudelleen","Päätä kierros"],"bs":["Hvala na posjeti","Sada poznaješ neke moje ljude i naše aktivnosti. Ostani i istražuj. Tu sam ako želiš ponoviti priču.","Ostani s Murom","Ponovi priču","Završi obilazak"],"es":["Gracias por venir","Ya conoces a algunas de mis personas y nuestros planes. Quédate y explora. Estoy cerca si quieres volver a una historia.","Quedarme con Mura","Repetir una historia","Terminar el recorrido"],"ar":["شكرًا لزيارتي","تعرفت على بعض معارفي وأنشطتنا. ابق واستكشف ما يهمك. أنا قريبة إن أردت إعادة قصة.","ابق مع مورا","أعد قصة","إنهاء الجولة"],"fa":["ممنون که سر زدی","حالا بعضی از آشنایان و کارهایم را می‌شناسی. بمان و بگرد. اگر خواستی داستانی را دوباره ببینی اینجا هستم.","ماندن با مورا","دیدن دوباره داستان","پایان گردش"],"so":["Waad ku mahadsan tahay booqashada","Hadda waxaad taqaan qaar dadkayga iyo hawlaheenna. Joog oo sahami. Waan joogaa haddii aad rabto sheeko kale inaad ku noqoto.","La joog Mura","Ku noqo sheeko","Dhammee socdaalka"],"ku":["Spas ji bo serdanê","Niha hin nasên min û karên me nas dikî. Bimîne û bigere. Ez li vir im heke dixwazî çîrokekê dubare bibînî.","Li cem Mura bimîne","Çîrokê dubare bibîne","Gerê biqedîne"]};
function showTourFinale(){
 if(!isMuraVisit())return;
 // Completing the introduction keeps the illustrative account active,
 // including when it was opened temporarily from another account.
 tourReturnMode=null;finishOnboarding(false);saveTourProgress('done');
 entryModeMemory='guest';
 try{sessionStorage.setItem(ENTRY_KEY,'guest');}catch{}
 const c=tourFinaleCopy[lang]||tourFinaleCopy.en;
 let dialog=document.getElementById('muraTourFinale');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='muraTourFinale';
  dialog.className='mura-tour-finale';document.body.append(dialog);
  dialog.addEventListener('close',()=>{globalThis.FolkoopGuide?.element?.().focus?.({preventScroll:true});});
 }
 dialog.setAttribute('aria-labelledby','muraFinaleTitle');
 dialog.setAttribute('aria-describedby','muraFinaleBody');
 dialog.dir=['ar','fa'].includes(lang)?'rtl':'ltr';
 dialog.innerHTML='<img src="./folkoop-guide-confident.webp" alt="" width="100" height="110"><h2 id="muraFinaleTitle">'+esc(c[0])+'</h2><p id="muraFinaleBody">'+esc(c[1])+'</p><button type="button" class="button" data-mura-stay autofocus>'+esc(c[2])+'</button><details class="mura-finale-replay"><summary>'+esc(c[3])+'</summary>'+onboardingSteps.map((step,i)=>'<section><h3>'+esc(tutorialTitle(step))+'</h3><div class="actions">'+TOUR_STORIES[i].slice(1).map(story=>'<button type="button" class="text-button" data-tour-map-chapter="'+i+'" data-tour-map-story="'+story+'">'+esc(tourStoryLabel(i,story))+'</button>').join('')+'</div></section>').join('')+'</details>';
 if(!dialog.open)dialog.show();
}
function nextStoryMarkup(){
 const c=nextStoryCopy[lang]||nextStoryCopy.en,p=storyProgressCopy[lang]||storyProgressCopy.en,next=nextUnopenedStory();
 const {all,index,previous,remaining}=storyPosition();
 const position=index>=0?p[1]+' '+(index+1)+'/'+all.length+' · '+tourStoryLabel(all[index].chapter,all[index].story):p[3]+' '+tutorialTitle(onboardingSteps[tourMap.last?.chapter??onboardingStep]);
 const back='<button type="button" class="button secondary" data-mura-previous-story'+(previous?'':' disabled')+'>'+esc(p[0])+(previous?' · '+esc(tourStoryLabel(previous.chapter,previous.story)):'')+'</button>';
 const forward=next?'<button type="button" class="button secondary" data-mura-next-story>'+esc(c[0])+' · '+esc(tourStoryLabel(next.chapter,next.story))+'</button>':'<div><p class="meta" role="status">'+esc(c[1])+'</p><button type="button" class="button" data-mura-finale>'+esc((tourFinaleCopy[lang]||tourFinaleCopy.en)[4])+'</button></div>';
 return '<nav class="mura-story-navigation" aria-label="'+esc((tourMapCopy[lang]||tourMapCopy.en)[0])+'"><p class="meta mura-story-position">'+esc(position)+'<br>'+esc(p[2])+': '+remaining+'</p><div class="mura-story-buttons">'+back+forward+'</div></nav>';
}
function attachNextStory(){
 if(!isMuraVisit())return;
 const roots=[...document.querySelectorAll('.mura-together-practice,.mura-center-practice,.mura-message-story')];
 const city=document.getElementById('muraCityStoryTitle')?.closest('section');
 if(city)roots.push(city);
 for(const root of roots){
  let footer=root.querySelector('[data-next-story-slot]');
  if(!footer){footer=document.createElement('div');footer.dataset.nextStorySlot='';root.append(footer);}
  footer.innerHTML=nextStoryMarkup();
 }
}
function helperTip(route=current){
 const source=helperSource();
 return source.tips[route]||helperCopy.en.tips[route]||source.intro;
}
function ensureHelper(){
 let shell=document.getElementById('folkoopHelperShell');
 if(shell)return shell;
 shell=document.createElement('div');
 shell.id='folkoopHelperShell';
 shell.className='folkoop-helper-shell';
 shell.innerHTML='<section id="folkoopHelperPanel" class="folkoop-helper-panel" role="dialog" aria-modal="false" aria-labelledby="folkoopHelperTitle" hidden><div class="folkoop-helper-head"><div><strong id="folkoopHelperTitle"></strong><span id="folkoopHelperLabel"></span></div><button type="button" class="text-button" data-helper="close" id="folkoopHelperClose"></button></div><p id="folkoopHelperIntro" class="meta"></p><p id="folkoopHelperBody"></p><button type="button" class="button secondary" data-helper="tour" id="folkoopHelperTour"></button></section>';
 document.body.append(shell);
 return shell;
}
// Intent selection is local. Only the explicit search button opens account search.
const muraAskCopy={
 ru:'Что хочешь сделать?|Например, купить кофе|Спросить|Найти|Показать пример|Какой вариант ближе?|Вместе дешевле? Сначала сравним цену с доставкой.|На сколько дней нужна вещь? Посмотри условия возврата.|Начнём с тех, кто готов помочь.|Здесь можно проверить условия и источник.|Попробуем найти людей или встречу?',
 en:'What would you like to do?|Try “buy coffee”|Ask|Search|Show example|Which fits best?|Compare prices including delivery.|How long do you need it? Check the return terms.|Start with people who can help.|Check the terms and source.|Looking for people or an event?',
 sv:'Vad vill du göra?|Till exempel köpa kaffe|Fråga|Sök|Visa exempel|Vad passar bäst?|Jämför priset inklusive frakt.|Hur länge behöver du den? Se returvillkoren.|Börja med dem som kan hjälpa till.|Kolla villkor och källa.|Vill du hitta folk eller en träff?',
 uk:'Що хочеш зробити?|Наприклад, купити каву|Запитати|Пошук|Показати приклад|Що тобі ближче?',
 fi:'Mitä haluat tehdä?|Esimerkiksi ostaa kahvia|Kysy|Hae|Näytä esimerkki|Mikä sopii parhaiten?',
 bs:'Šta želiš uraditi?|Na primjer kupiti kafu|Pitaj|Traži|Prikaži primjer|Šta ti odgovara?',
 es:'¿Qué quieres hacer?|Por ejemplo, comprar café|Preguntar|Buscar|Ver ejemplo|¿Qué opción prefieres?',
 ar:'ماذا تريد أن تفعل؟|مثلاً شراء القهوة|اسأل|بحث|عرض مثال|أي خيار يناسبك؟',
 fa:'چه کاری می‌خواهی انجام دهی؟|مثلاً خرید قهوه|بپرس|جستجو|نمایش نمونه|کدام گزینه بهتر است؟',
 so:'Maxaad rabtaa inaad samayso?|Tusaale iibso qaxwo|Weydii|Raadi|Tus tusaale|Kee kugu habboon?',
 ku:'Tu dixwazî çi bikî?|Mînak kirîna qehweyê|Bipirse|Bigere|Mînakê nîşan bide|Kîjan çêtir e?'
};
const muraIntents=[
 [1,'purchase',/купить|покуп|продукт|закуп|дешев|кофе|дров|groceries|livsmedel|buy|coffee|köp|kaffe|купити|osta|kupiti|comprar|شراء|خرید|iibso|kirîn/u,6],
 [1,'resource',/одолж|дрел|велосип|взять|инструмент|borrow|bike|låna|cykel|позич|lainaa|posudi|prestado|استعار|قرض|amaah|deyn/u,7],
 [1,'project',/проект|команд|организ|project|team|projekt|проєкт|hanke|proyecto|مشروع|پروژه|mashruuc|proje/u,8],
 [2,'people',/знаком|друз|людей|friend|people|vänner|träffa|друзів|ystä|prijatel|amigo|صديق|دوست|saaxiib|heval/u,10],
 [2,'events',/встреч|шведск|swedish|event|svenska|träff|зустріч|tapaht|susret|evento|لقاء|رویداد|kulan|hevdîtin/u,10],
 [3,'city-services',/город|грант|служб|city|grant|kommun|міст|kaupun|grad|ciudad|مدينة|شهر|magaal|bajar/u,9],
 [3,'city-transport',/транспорт|автобус|трамва|transport|bus|spårvagn|buss|حافلة|اتوبوس/u,9],
 [1,'offer',/предлож|могу помочь|offer|erbjuda|ofrecer/u,8],
 [4,'direct',/написать|сообщен|message|meddelande|mensaje/u,10]
];
// Only an explicitly selected topic survives closing the panel, in this page's memory.
// Never retain question text, IDs, contacts or inferred interests across accounts.
let muraTopic=null,muraSpeech=null;
function stopMuraSpeech(){
 if(muraSpeech){muraSpeech=null;window.speechSynthesis?.cancel();}
}
const muraReadLabels={ru:'Прочитать вслух',sv:'Läs upp',en:'Read aloud',uk:'Прочитати вголос',fi:'Lue ääneen',bs:'Pročitaj naglas',es:'Leer en voz alta',ar:'قراءة بصوت عالٍ',fa:'بلند بخوان',so:'Kor u akhri',ku:'Bi deng bixwîne'};
function localMuraVoice(){
 try{return window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===lang);}catch{return null;}
}
function readMura(text){
 stopMuraSpeech();
 const voice=localMuraVoice();
 if(!voice||!text||!window.SpeechSynthesisUtterance)return;
 const speech=new SpeechSynthesisUtterance(text);
 speech.voice=voice;speech.lang=voice.lang;
 speech.onend=speech.onerror=()=>{if(muraSpeech===speech)muraSpeech=null;};
 muraSpeech=speech;window.speechSynthesis.speak(speech);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMuraSpeech();});
const muraFollow={
 ru:'Вот что есть в примерах|В открытых предложениях|В этом списке совпадений нет. Попробуем другой запрос?|Запомнить тему до перезагрузки|Забыть тему|Продолжить|Список изменился. Спроси ещё раз.|Ещё темы',
 en:'In the examples|Open listings|No match in this list. Try other words?|Remember topic until reload|Forget topic|Continue|The list changed. Ask again.|More topics',
 sv:'Bland exemplen|Öppna förslag|Inga träffar här. Vill du söka igen?|Kom ihåg ämnet tills sidan laddas om|Glöm ämnet|Fortsätt|Listan har ändrats. Fråga igen.|Fler ämnen',
 uk:'У прикладах|Відкриті пропозиції|Тут збігів немає. Спробуємо інакше?|Запам’ятати тему до перезавантаження|Забути тему|Продовжити|Список змінився. Запитай ще раз.|Інші теми',
 fi:'Esimerkeissä|Avoimet ilmoitukset|Ei osumia tässä luettelossa. Kokeile muita sanoja.|Muista aihe sivun uudelleenlataukseen asti|Unohda aihe|Jatka|Luettelo muuttui. Kysy uudelleen.|Lisää aiheita',
 bs:'U primjerima|Otvorene ponude|Nema rezultata na ovoj listi. Pokušaj ponovo.|Zapamti temu do ponovnog učitavanja|Zaboravi temu|Nastavi|Lista se promijenila. Pitaj ponovo.|Više tema',
 es:'En los ejemplos|Propuestas abiertas|Sin coincidencias aquí. ¿Probamos otra búsqueda?|Recordar el tema hasta recargar|Olvidar tema|Continuar|La lista cambió. Vuelve a preguntar.|Más temas',
 ar:'ضمن الأمثلة|العروض المفتوحة|لا نتائج هنا. هل نبحث من جديد؟|تذكر الموضوع حتى إعادة تحميل الصفحة|انس الموضوع|متابعة|تغيرت القائمة. اسأل مرة أخرى.|مواضيع أخرى',
 fa:'در نمونه‌ها|پیشنهادهای باز|در این فهرست چیزی پیدا نشد. دوباره جستجو کنیم؟|به خاطر سپردن موضوع تا بارگذاری مجدد|فراموش کردن موضوع|ادامه|فهرست تغییر کرد. دوباره بپرس.|موضوعات بیشتر',
 so:'Tusaalooyinka|Soo jeedinnada furan|Liiskan waxba lagama helin. Mar kale raadi.|Xusuuso mawduuca ilaa bogga dib loo raro|Iska ilow mawduuca|Sii wad|Liiska ayaa is beddelay. Mar kale weydii.|Mawduucyo kale',
 ku:'Di nimûneyan de|Pêşniyarên vekirî|Di vê lîsteyê de tune. Dîsa bigere.|Mijarê heta barkirina nû bi bîr bîne|Mijarê ji bîr bike|Bidomîne|Lîste guherî. Dîsa bipirse.|Mijarên din'
};
function mountMuraAsk(panel){
 let box=panel.querySelector('[data-mura-ask]');
 const demo=isMuraVisit(),scope=lang+'-'+demo;
 if(helperOpen&&box?.dataset.muraAsk===scope)return;
 box?.releaseQuote?.();stopMuraSpeech();box?.remove();
 if(!helperOpen)return;
 box=document.createElement('div');box.dataset.muraAsk=scope;
 panel.querySelector('#folkoopHelperIntro').before(box);
 const w=(muraAskCopy[lang]||muraAskCopy.en).split('|');
 box.innerHTML='<form><label>'+esc(w[0])+'<input autocomplete="off" type="search" dir="auto" maxlength="160" placeholder="'+esc(w[1])+'"></label><button type="submit">'+esc(w[2])+'</button></form><div role="status"></div><div class="mura-options"></div>';
 const input=box.querySelector('input'),answer=box.querySelector('[role=status]'),options=box.lastElementChild;
 const follow=(muraFollow[lang]||muraFollow.en).split('|');
 const listings=document.createElement('div'),memory=document.createElement('div');
 listings.className='mura-listings';memory.className='mura-memory';options.before(listings);options.after(memory);
 function button(label,fn,parent=options){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;parent.append(b);
 }
 function remember(i){
  memory.replaceChildren();
  if(muraTopic!==null){
   const [chapter,story]=muraIntents[muraTopic];
   if(i==null&&!input.value.trim())button(follow[5]+' · '+tourStoryLabel(chapter,story),()=>choose(muraTopic),memory);
   button(follow[4],()=>{muraTopic=null;if(i==null)draw(false);else remember(i);},memory);
  }
  if(i!=null&&i!==muraTopic)button(follow[3],()=>{muraTopic=i;remember(i);},memory);
 }
 function suggest(story,key){
  listings.replaceChildren();
  const kind={purchase:'purchase',resource:'resource',offer:'need',project:'project',events:'project'}[story];
  if(!kind)return;
  const detail={demo};
  window.dispatchEvent(new CustomEvent('folkoop:mura-listings',{detail}));
  if(detail.unavailable){answer.textContent=follow[6];return;}
  if(!detail.rows)return;
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/ё/g,'е');
  const terms=norm(key).split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>1&&
   !/^(?:мне|на|для|нужна?|нужны|нужно|купить|закупка|взять|одолжить|хочу|выходные|могу|помочь|проект|встреча|язык|практиковать|попрактиковать|нужен|вечер|завтра|дешевле|buy|borrow|köpa|låna|in)$/u.test(x))
   .map(x=>/^шведск/u.test(x)?'шведск':/^велосипед/u.test(x)?'велосипед':/^дрел/u.test(x)?'дрел':x);
  const food=kind==='purchase'&&/продукт|groceries|livsmedel/u.test(norm(key));
  const generalFood=food&&terms.every(word=>/^(?:продукт|покуп|groceries|livsmedel)/u.test(word));
  const area=globalThis.FolkoopNeighborhood;
  const hits=detail.rows.filter(r=>{
   if(r.kind!==kind)return false;
   if(generalFood)return globalThis.FolkoopDeals.topics(r.title).includes('food');
   const place=area.placeOf(r.place,demo),text=norm(r.title+' '+(r.place||''));
   return terms.every(word=>text.includes(word)||[place.city,place.district].some(x=>area.placeKey(x)===area.placeKey(word)));
  }).slice(0,3);
  answer.textContent=hits.length?follow[demo?0:1]:follow[2];
  showHits(hits);
  return hits.length;
 }
 function showHits(hits){
  for(const row of hits)button(row.title+(row.place?' · '+row.place:'')+' →',()=>{
   if(!row.open()){listings.replaceChildren();answer.textContent=follow[6];return;}
   helperOpen=false;updateHelper();
  },listings);
 }
 function voiceButton(){
  if(localMuraVoice()&&window.SpeechSynthesisUtterance)button(muraReadLabels[lang]||muraReadLabels.en,
   ()=>readMura([answer.textContent,...Array.from(listings.children,b=>b.textContent)].join('. ')),memory);
 }
 function priceCard(){
  const card=document.querySelector('#networkPanel:not([hidden]) [data-volume-pricing]');
  if(!card||card.dataset.volumeDemo!==String(demo)||!card.querySelector('[data-volume-saving]')||
    !(Number(card.dataset.until)>=Date.now())||(!demo&&!navigator.onLine))return null;
  return card;
 }
 function explainPrice(){
  box.releaseQuote?.();
  stopMuraSpeech();options.replaceChildren();listings.replaceChildren();memory.replaceChildren();
  const card=priceCard();
  if(!card){answer.textContent=follow[6];return;}
  // Keep the explanation bound to the exact open preview. Never reuse quoted
  // numbers once the card expires, changes account or is replaced.
  const refresh=()=>{
   observer.disconnect();
   if(!box.isConnected||!helperOpen)return;
   if(priceCard()===card)explainPrice();
   else{stopMuraSpeech();answer.textContent=follow[6];options.replaceChildren();memory.replaceChildren();}
  };
  const observer=new MutationObserver(refresh);
  observer.observe(card,{childList:true,subtree:true});
  observer.observe(document.getElementById('networkPanel'),{childList:true});
  box.releaseQuote=()=>observer.disconnect();
  const value=sel=>card.querySelector(sel)?.textContent.trim()||'';
  const t=globalThis.FolkoopVolumePrices.terms(lang);
  const target=value('.volume-bracket span'),gap=value('[data-volume-gap]');
  const total=value('.volume-mine span:last-child b'),saving=value('[data-volume-saving]');
  const share=value('.volume-mine span:first-child bdi');
  const label=lang==='ru'?'При объёме '+target+' за '+share+' выйдет '+total+'. Экономия — '+saving+'.'+(gap?' До цели ещё '+gap+'.':''):
   [t[11]+' '+target,value('.volume-mine span:first-child')+' · '+total,t[2]+' '+saving,gap?t[1]+' '+gap:''].filter(Boolean).join('. ');
  answer.textContent=label+' '+value('.volume-note');
  button(t[10],()=>{
   if(priceCard()!==card){answer.textContent=follow[6];return;}
   helperOpen=false;updateHelper();const pane=card.querySelector('details');
   pane.open=true;pane.querySelector('summary').focus();
  });
  button(follow[7],()=>{input.value='';draw(true);});
  voiceButton();
 }
 function choose(i){
  box.releaseQuote?.();stopMuraSpeech();globalThis.FolkoopGuide?.react('step');
  const [chapter,story]=muraIntents[i];
  const key=input.value.trim().replace(/^(?:(?:я|хочу|мне|нужно|купить|найти|i|want|to|buy|find|jag|vill|köpa|hitta)\s+)+/iu,'').trim()||input.value.trim();
  options.replaceChildren();
  answer.textContent=w[muraIntents[i][3]]||tourStoryLabel(chapter,story);
  const hit=suggest(story,key);remember(i);
  if(hit)globalThis.FolkoopGuide?.react('done');
  const idx=exampleKinds.indexOf(story);
  const title=chapter===1&&idx>=0?exampleText(idx*2+2):tourStoryLabel(chapter,story);
  if(demo){
   let parent=options;
   if(hit){
    parent=document.createElement('details');
    const summary=document.createElement('summary');summary.textContent=w[4];
    parent.append(summary);options.append(parent);
   }
   button((hit?'':w[4]+' · ')+title,()=>openMappedStory(chapter,story),parent);
  }
  voiceButton();
  if(key)search(key);
  if(!demo||chapter===3)button(tutorialTitle(onboardingSteps[chapter]),()=>{helperOpen=false;updateHelper();location.hash='#/'+onboardingSteps[chapter].route;});
 }
 function search(query){
  button(w[3]+' «'+query+'»',()=>{
   helperOpen=false;updateHelper();openGlobalSearch();
   const target=document.getElementById('accountSearchInput');
   if(target){target.value=query;target.dispatchEvent(new Event('input',{bubbles:true}));}
  });
 }
 // Answer a place question using only the same fresh, visible candidates
 // as direct suggestions. An explicit city must not fall through to a random lot.
 function byPlace(query){
  const area=globalThis.FolkoopNeighborhood;
  const local=/^(?:что (?:есть|можно найти) в|что есть рядом с|what(?:'s| is) in|vad finns i|в|in)\s+(.+?)\s*[?!.]*$/iu.exec(query);
  const city=area.placeKey(local?.[1]||query);
  if(!city)return false;
  const detail={demo};
  window.dispatchEvent(new CustomEvent('folkoop:mura-listings',{detail}));
  if(!detail.rows&&!local)return false;
  const candidates=(detail.rows||[]).filter(row=>{
   const p=area.placeOf(row.place,demo);
   return [p.city,p.district].some(x=>area.placeKey(x)===city);
  });
  if(!local&&!candidates.length)return false;
  listings.replaceChildren();options.replaceChildren();remember(null);
  answer.textContent=detail.unavailable?follow[6]:candidates.length?follow[demo?0:1]:follow[2];
  showHits(candidates.slice(0,3));
  if(!detail.unavailable)search(local?.[1]||query);
  voiceButton();return true;
 }
 function draw(submit){
  box.releaseQuote?.();
  const q=input.value.trim().normalize('NFKC').toLowerCase();
  stopMuraSpeech();
  if(submit&&priceCard()&&/^(?:сколько(?: я)?(?: сэкономлю| стоит| выйдет| заплачу)?|цена|экономия|сколько сэкономим|how much(?: will i save)?|savings|hur mycket(?: sparar jag)?)\s*[?!.]*$/u.test(q)){explainPrice();return;}
  const matches=muraIntents.flatMap(([, ,pattern],i)=>pattern.test(q)?[i]:[]);
  if(submit&&q&&(!matches.length||/^(?:что |what|vad |в |in )/u.test(q))&&byPlace(q))return;
  if(submit&&matches.length===1){choose(matches[0]);return;}
  listings.replaceChildren();remember(null);
  options.replaceChildren();answer.textContent=submit?w[5]:'';
  if(submit&&q)search(input.value.trim());
  if(!submit&&!q&&priceCard())button(globalThis.FolkoopVolumePrices.terms(lang)[10],explainPrice);
  if(!matches.length&&!submit&&!q&&muraTopic!==null){
   button(follow[7],()=>draw(true));return;
  }
  for(const i of (matches.length?matches:submit?muraIntents.map((_,i)=>i):[0,1,4])){
   const [chapter,story]=muraIntents[i];
   button(tourStoryLabel(chapter,story),()=>choose(i));
  }
  if(!matches.length&&!submit&&!q)button(follow[7],()=>draw(true));
 }
 box.querySelector('form').onsubmit=e=>{e.preventDefault();input.blur();draw(true);};
 input.oninput=()=>draw(false);draw(false);
}
for(const event of ['folkoop:guest-demo','folkoop:account-ready','folkoop:search-scope-changed'])window.addEventListener(event,()=>{
 stopMuraSpeech();muraTopic=null;
 const box=document.querySelector('[data-mura-ask]');
 box?.releaseQuote?.();box?.remove();
 if(helperOpen){helperOpen=false;updateHelper();}
});
function updateHelper(){
 const shell=ensureHelper(),source=helperSource(),panel=shell.querySelector('#folkoopHelperPanel');
 panel.hidden=!helperOpen;
 mountMuraAsk(panel);
 globalThis.FolkoopGuide?.setExpanded(helperOpen);
 shell.querySelector('#folkoopHelperTitle').textContent=source.name;
 shell.querySelector('#folkoopHelperLabel').textContent=source.label;
 shell.querySelector('#folkoopHelperClose').textContent=source.close;
 shell.querySelector('#folkoopHelperTour').textContent=tourMap.last?chapterText(1):(tourProgress.state==='done'?chapterText(2):chapterText(1));
 let restart=shell.querySelector('[data-helper="restart"]');
 if(!restart){restart=document.createElement('button');restart.type='button';restart.className='text-button';restart.dataset.helper='restart';shell.querySelector('#folkoopHelperTour').after(restart);}
 restart.textContent=chapterText(2);restart.hidden=!tourMap.last;
 shell.querySelector('#folkoopHelperIntro').textContent=source.intro;
 shell.querySelector('#folkoopHelperBody').textContent=isMuraVisit()?((muraDialogue[lang]||[])[onboardingSteps.findIndex(s=>s.route===current)]||helperTip()):helperTip();
 let map=shell.querySelector('[data-tour-map-host]');
 if(!map){map=document.createElement('div');map.dataset.tourMapHost='';panel.append(map);}
 map.innerHTML=isMuraVisit()?nextStoryMarkup()+tourMapMarkup():'';
}
// Reuse authored, localized practice panels in the companion, not a second story model.
let activeMuraStory=null,muraPracticeMount=null;
function restoreMuraPractice(){
 if(muraPracticeMount){
  const {root,marker}=muraPracticeMount;
  if(marker.isConnected)marker.replaceWith(root);else root.remove();
  muraPracticeMount=null;
 }
 const slot=document.getElementById('muraChatStory');if(slot)slot.replaceChildren();
 document.body.classList.remove('mura-chat-story-open');
}
function storyPose(chapter,story){
 if(story==='ideas'||story==='project')return 'idea';
 if(chapter===3)return story==='city-transport'?'searching':'inspect';
 if(chapter===4)return 'wink';
 return chapter===0?'confident':'inspect';
}
function mountMuraStory(){
 if(!activeMuraStory||!onboardingOpen)return;
 const {chapter,story,choice}=activeMuraStory,dialog=ensureOnboarding();
 const selector=['.mura-profile-story','.mura-together-practice','.mura-center-practice','[aria-labelledby="muraCityStoryTitle"]','.mura-message-story:not(.mura-profile-story)'][chapter];
 const root=[...document.querySelectorAll(selector)].find(el=>!dialog.contains(el)&&!el.closest('[hidden]')&&el.getClientRects().length);
 if(!root)return;
 restoreMuraPractice();
 const marker=document.createComment('Mura practice returns here when chat is paused');root.before(marker);
 muraPracticeMount={root,marker};
 let slot=dialog.querySelector('#muraChatStory');
 if(!slot){slot=document.createElement('div');slot.id='muraChatStory';dialog.querySelector('#onboardingBody').after(slot);}
 slot.append(root);
 if(story==='purchase'&&document.querySelector('[data-purchase-journey]')){
  const price=document.createElement('button');price.type='button';price.className='text-button';
  price.dataset.muraShowPrice='';price.textContent=exampleText(9);
  const links=document.createElement('div');links.className='mura-purchase-links';links.append(price);slot.prepend(links);
  const comparison=document.querySelector('[data-coop-section="compare"] summary span');
  if(comparison){
   const offers=document.createElement('button');offers.type='button';offers.className='text-button';
   offers.dataset.muraShowOffers='';offers.textContent=lang==='ru'?'Сравнить цены':comparison.textContent;links.append(offers);
  }
 }
 dialog.dataset.chatStory='true';document.body.classList.add('mura-chat-story-open');
 dialog.querySelectorAll('#onboardingCopy > .actions,.mura-dialog-detail').forEach(el=>el.hidden=true);
 let chosen=dialog.querySelector('#muraChatChoice');
 if(!chosen){chosen=document.createElement('p');chosen.id='muraChatChoice';chosen.className='mura-user-reply';dialog.querySelector('#onboardingBody').before(chosen);}
 chosen.hidden=false;chosen.textContent=choice;
 const intro=root.querySelector(':scope > p:not(.meta),:scope > div > p');
 if(intro){intro.dataset.chatIntro='';typeMuraLine(dialog.querySelector('#onboardingBody'),intro.textContent);}
 dialog.querySelector('#onboardingTitle').textContent=tourStoryLabel(chapter,story);
 const progress=storyPosition();
 dialog.querySelector('#onboardingProgress').textContent=(progress.index+1)+' / 18';
 const previous=dialog.querySelector('[data-onboarding="back"]');previous.disabled=!progress.previous;previous.textContent=(storyProgressCopy[lang]||storyProgressCopy.en)[0];
 const next=nextUnopenedStory(),forward=dialog.querySelector('[data-onboarding="next"]');
 forward.textContent=next?(nextStoryCopy[lang]||nextStoryCopy.en)[0]:(tourFinaleCopy[lang]||tourFinaleCopy.en)[4];
 dialog.querySelector('[data-tour-map-host]').innerHTML=tourMapMarkup();
 dialog.querySelector('#onboardingCopy').scrollTop=0;
 globalThis.FolkoopGuide?.portraitPose?.(storyPose(chapter,story));
 positionOnboarding(onboardingSteps[chapter]);
}
function muraChatFeedback(text,choice){
 if(!activeMuraStory||!onboardingOpen)return;
 const dialog=ensureOnboarding();
 if(choice)dialog.querySelector('#muraChatChoice').textContent=choice;
 typeMuraLine(dialog.querySelector('#onboardingBody'),text,()=>{dialog.querySelector('#onboardingCopy').scrollTop=0;});
 globalThis.FolkoopGuide?.portraitPose?.('inspect');
 dialog.querySelector('#onboardingCopy').scrollTop=0;
}
window.addEventListener('folkoop:mura-feedback',e=>{if(isMuraVisit())muraChatFeedback(e.detail?.text||'',e.detail?.choice);});
document.addEventListener('change',e=>{
 if(!activeMuraStory||!e.target.closest('#muraChatStory'))return;
 const c=({ru:['Интересно! Можешь вернуться к этой мысли позже. Посмотрим следующую историю?','Так можно начать разговор. Здесь это проба: сообщение никому не отправлено. Пойдём дальше?','Хорошо, отметка осталась в этой истории. Она не создаёт заявку или бронь. Посмотрим дальше?'],sv:['Intressant! Du kan återvända till tanken senare. Ska vi se nästa berättelse?','Så kan ett samtal börja. Detta är en övning; inget meddelande har skickats. Fortsätter vi?','Markeringen gäller denna berättelse, inte en ansökan eller bokning. Fortsätter vi?'],en:['Interesting! You can return to that thought later. Shall we see the next story?','That could start a conversation. This is practice; no message was sent. Shall we continue?','The mark belongs to this story, not an application or booking. Shall we continue?']})[lang]||['Interesting! Shall we see the next story?','This is practice; no message was sent. Shall we continue?','This mark does not make an application or booking. Shall we continue?'];
 if(e.target.matches('textarea'))muraChatFeedback(c[activeMuraStory.chapter===4?1:0]);
 if(e.target.matches('input[type="checkbox"]'))muraChatFeedback(c[2]);
});
function foldMuraChat(dialog,folded){
 dialog.classList.toggle('is-folded',folded);
 const button=dialog.querySelector('[data-mura-fold]');
 const label=exampleText(folded?8:7);
 button.setAttribute('aria-expanded',String(!folded));
 button.setAttribute('aria-label',label);
 button.title=label;
 button.innerHTML=folded?'<span>'+esc(helperSource().name)+'</span>'+icon('arrow'):'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14"/></svg>';
 if(!folded)requestAnimationFrame(updateOnboardingScrollCue);
}
function ensureOnboarding(){
 let dialog=document.getElementById('onboarding');
 if(dialog)return dialog;
 dialog=document.createElement('div');
 dialog.id='onboarding';
 dialog.className='onboarding';
 dialog.hidden=true;
 dialog.dataset.story='true';
 dialog.innerHTML='<div class="onboarding-backdrop"></div><div id="onboardingSpotlight" class="onboarding-spotlight" aria-hidden="true"></div><section class="onboarding-card" role="dialog" aria-modal="true" aria-labelledby="onboardingTitle"><div class="onboarding-head"><div class="onboarding-guide"><img class="onboarding-portrait" src="./folkoop-guide-confident.webp" alt="" width="48" height="52"><span id="onboardingGuideName"></span></div><button type="button" class="text-button" data-onboarding="skip"></button><button type="button" data-mura-fold aria-controls="onboardingCopy"></button></div><h2 id="onboardingTitle"></h2><div class="onboarding-copy" id="onboardingCopy"><p id="onboardingBody"></p><div class="onboarding-scroll-cue" id="onboardingScrollCue" aria-hidden="true"><span>⌄</span></div></div><div class="onboarding-actions"><button type="button" class="button secondary" data-onboarding="back"></button><button type="button" id="onboardingProgress" class="onboarding-progress text-button" aria-expanded="false" aria-controls="onboardingChapter"></button><button type="button" class="button" data-onboarding="next"></button></div></section>';
 dialog.querySelector('.onboarding-guide').append(dialog.querySelector('#onboardingTitle'));
 document.body.append(dialog);
 const picker=document.createElement('select');
 picker.id='onboardingChapter';
 picker.hidden=true;
 dialog.querySelector('#onboardingProgress').addEventListener('click',()=>{
  picker.hidden=!picker.hidden;
  dialog.querySelector('#onboardingProgress').setAttribute('aria-expanded',String(!picker.hidden));
  if(!picker.hidden)picker.focus({preventScroll:true});
  positionOnboarding(onboardingSteps[onboardingStep]);
 });
 picker.addEventListener('change',()=>showOnboarding(Number(picker.value)));
 dialog.querySelector('.onboarding-head').after(picker);
 return dialog;
}
function onboardingTarget(step){
 if(menuOpen)closeMenu();
 return document.querySelector(step.target);
}
function positionOnboarding(step){
 if(!onboardingOpen)return;
 const dialog=ensureOnboarding();
 dialog.querySelector('#onboardingSpotlight').hidden=true;
 dialog.querySelector('.onboarding-card').setAttribute('aria-modal','false');
 document.querySelectorAll('.tutorial-target').forEach(x=>x.classList.remove('tutorial-target'));
 globalThis.FolkoopGuide?.syncModal?.();
}
let muraTypingTimer;
function typeMuraLine(node,text,after){
 clearTimeout(muraTypingTimer);
 node.setAttribute('aria-live','polite');
 if(quietMotion||matchMedia('(prefers-reduced-motion: reduce)').matches){node.removeAttribute('aria-busy');node.textContent=text;after?.();return;}
 node.textContent='•••';node.setAttribute('aria-busy','true');
 muraTypingTimer=setTimeout(()=>{node.textContent=text;node.removeAttribute('aria-busy');updateOnboardingScrollCue();after?.();},420);
}
function updateOnboardingScrollCue(){
 const dialog=ensureOnboarding(),copy=dialog.querySelector('#onboardingCopy'),cue=dialog.querySelector('#onboardingScrollCue');
 if(!copy||!cue)return;
 const overflow=copy.scrollHeight>copy.clientHeight+3;
 const atEnd=copy.scrollTop+copy.clientHeight>=copy.scrollHeight-3;
 cue.hidden=!overflow||atEnd;
}
function showOnboarding(step=0){
 restoreMuraPractice();activeMuraStory=null;
 const previousDialog=document.getElementById('onboarding');if(previousDialog){delete previousDialog.dataset.chatStory;previousDialog.querySelector('#muraChatChoice')?.setAttribute('hidden','');}
 onboardingOpen=true;
 onboardingStep=Math.max(0,Math.min(onboardingSteps.length-1,step));
 saveTourProgress('active');
 rememberTour(onboardingStep);
 const item=onboardingSteps[onboardingStep],dialog=ensureOnboarding(),source=helperSource();
 dialog.dataset.interactive=item.id==='project'?'chat':'';
 dialog.hidden=false;
 if(current!==item.route){current=item.route;history.replaceState(null,'','#/'+item.route);render();}
 // Select existing read-only objects, not a duplicate card inside the tour.
 window.dispatchEvent(new CustomEvent('folkoop:mura-story',{detail:{scene:item.story||'profile'}}));
 dialog.querySelector('#onboardingProgress').textContent=(onboardingStep+1)+' / '+onboardingSteps.length;
 dialog.querySelector('#onboardingProgress').title=t('tutorialProgress');
 dialog.querySelector('#onboardingGuideName').textContent=source.name;
 foldMuraChat(dialog,false);
 dialog.querySelector('#onboardingTitle').textContent=tutorialTitle(item);
 const picker=dialog.querySelector('#onboardingChapter');
 picker.hidden=true;
 dialog.querySelector('#onboardingProgress').setAttribute('aria-expanded','false');
 picker.setAttribute('aria-label',t('tutorialProgress'));
 picker.innerHTML=onboardingSteps.map((entry,index)=>`<option value="${index}">${index+1}. ${esc(tutorialTitle(entry))}</option>`).join('');
 picker.value=String(onboardingStep);
 typeMuraLine(dialog.querySelector('#onboardingBody'),(muraDialogue[lang]||[])[onboardingStep]||tutorialText(item));
 let detail=dialog.querySelector('.mura-dialog-detail');if(!detail){detail=document.createElement('details');detail.className='mura-dialog-detail';dialog.querySelector('#onboardingBody').after(detail);}
 detail.hidden=false;detail.open=false;detail.innerHTML='<summary>'+esc(({ru:'Расскажи подробнее',sv:'Berätta mer',en:'Tell me more'})[lang]||'Tell me more')+'</summary><p>'+esc(tutorialText(item))+'</p>';
 let stories=dialog.querySelector('#muraTogetherStories');
 if(!stories){stories=document.createElement('div');stories.id='muraTogetherStories';stories.className='actions';dialog.querySelector('#onboardingBody').after(stories);}
 stories.hidden=item.id!=='chapter-together';
 stories.innerHTML=item.id==='chapter-together'?['need','offer','resource','purchase','project'].map(kind=>'<button type="button" class="button secondary" data-mura-together="'+kind+'">'+esc(t(kind))+' →</button>').join(''):'';
 let centerStories=dialog.querySelector('#muraCenterStories');
 if(!centerStories){centerStories=document.createElement('div');centerStories.id='muraCenterStories';centerStories.className='actions';stories.after(centerStories);}
 centerStories.hidden=item.id!=='chapter-center';
 centerStories.innerHTML=item.id==='chapter-center'?['communities','people','events'].map(kind=>'<button type="button" class="button secondary" data-mura-center="'+kind+'">'+esc(kind==='events'?spaceLabel('center-events'):t(kind))+' →</button>').join(''):'';
 let cityStories=dialog.querySelector('#muraCityStories');
 if(!cityStories){cityStories=document.createElement('div');cityStories.id='muraCityStories';cityStories.className='actions';centerStories.after(cityStories);}
 cityStories.hidden=item.id!=='chapter-city';
 cityStories.innerHTML=item.id==='chapter-city'?['city-services','city-transport','center-events'].map(key=>'<button type="button" class="button secondary" data-mura-city="'+key+'">'+esc(spaceLabel(key))+' →</button>').join(''):'';
 let messageStories=dialog.querySelector('#muraMessageStories');
 if(!messageStories){messageStories=document.createElement('div');messageStories.id='muraMessageStories';messageStories.className='actions';cityStories.after(messageStories);}
 messageStories.hidden=item.id!=='chapter-messages';
 const messageLabels=globalThis.FolkoopMuraMessageLabels?.(lang)||[];
 messageStories.innerHTML=item.id==='chapter-messages'?['direct','group','project'].map((kind,i)=>'<button type="button" class="button secondary" data-mura-message="'+kind+'">'+esc(messageLabels[i]||t('messages'))+' →</button>').join(''):'';
 let profileStories=dialog.querySelector('#muraProfileStories');
 if(!profileStories){profileStories=document.createElement('div');profileStories.id='muraProfileStories';profileStories.className='actions';messageStories.after(profileStories);}
 profileStories.hidden=item.id!=='chapter-profile';
 const profileLabels=globalThis.FolkoopMuraProfileLabels?.(lang)||[];
 profileStories.innerHTML=item.id==='chapter-profile'?['interests','skills','connections','ideas'].map((kind,i)=>'<button type="button" class="button secondary" data-mura-profile="'+kind+'">'+esc(profileLabels[i]||t('me'))+' →</button>').join(''):'';
 for(const group of [stories,centerStories,cityStories,messageStories,profileStories])for(const button of group.querySelectorAll('button'))button.textContent=(lang==='ru'?({need:'Что тебе нужно?',offer:'Чем ты помогаешь?',resource:'Покажи общие вещи',purchase:'Как покупаете вместе?',project:'Покажи проекты'})[button.dataset.muraTogether]:null)||button.textContent.replace(/ →$/,'');
 const copy=dialog.querySelector('#onboardingCopy');if(copy){copy.scrollTop=0;copy.onscroll=updateOnboardingScrollCue;}
 let map=dialog.querySelector('[data-tour-map-host]');
 if(!map){map=document.createElement('div');map.dataset.tourMapHost='';profileStories.after(map);}
 map.innerHTML=nextStoryMarkup()+tourMapMarkup();
 requestAnimationFrame(updateOnboardingScrollCue);
 dialog.querySelector('[data-onboarding="skip"]').textContent=chapterText(0);
 const rtl=document.documentElement.dir==='rtl';
 const back=dialog.querySelector('[data-onboarding="back"]');back.textContent=(rtl?'→ ':'← ')+t('tutorialBack');back.disabled=onboardingStep===0;
 const next=dialog.querySelector('[data-onboarding="next"]');
 next.hidden=item.id==='project';
 next.textContent=onboardingStep===onboardingSteps.length-1?chapterText(3):t('tutorialNext')+' · '+tutorialTitle(onboardingSteps[onboardingStep+1]);
 positionOnboarding(item);
 if(item.id==='welcome'||item.id==='quick')requestAnimationFrame(()=>{
  window.scrollTo({top:0,behavior:'instant'});
  globalThis.FolkoopGuide?.refresh?.();
 });
 globalThis.FolkoopGuide?.portraitPose?.(['confident','inspect','wink','searching','wink'][onboardingStep]);
 globalThis.FolkoopGuide?.react?.('step');
}
function finishOnboarding(completed=false){
 restoreMuraPractice();activeMuraStory=null;
 saveTourProgress(completed?'done':'paused');
 const temporaryTour=tourReturnMode!==null;
 const explicitMuraVisit=isMuraVisit()&&!temporaryTour;
 const guestTour=isMuraVisit()||temporaryTour;
 onboardingOpen=false;
 const dialog=ensureOnboarding();dialog.hidden=true;
 globalThis.FolkoopGuide?.syncModal?.();
 if(completed)requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}));
 dialog.querySelector('#onboardingSpotlight').hidden=true;
 document.querySelectorAll('.tutorial-target').forEach(x=>x.classList.remove('tutorial-target'));
 if(menuOpen)closeMenu();
 globalThis.FolkoopGuide?.home({instant:true});
 globalThis.FolkoopGuide?.react?.('done');
 try{storage?.setItem(ONBOARDING_KEY,'done');}catch{}
 onboardingDone=true;

 // Visiting Mura is a read-only account visit, not a forced transition into
 // the visitor's own empty account. Finishing or skipping the tour keeps Mura
 // active until the visitor explicitly leaves Mura's account.
 if(explicitMuraVisit){
  if(completed)current='home';
  history.replaceState(null,'','#/'+current);
  render();
  globalThis.FolkoopGuide?.element?.().removeAttribute('hidden');
  tourReturnMode=null;
  return;
 }
 if(temporaryTour&&tourReturnMode==='guest'){
  if(completed)current='home';history.replaceState(null,'','#/'+current);render();
  globalThis.FolkoopGuide?.element?.().removeAttribute('hidden');
  tourReturnMode=null;
  return;
 }

 const returnTarget=temporaryTour&&tourReturnMode==='account'?'account':'local';
 if(guestTour){if(temporaryTour)window.dispatchEvent(new CustomEvent('folkoop:guest-demo',{detail:{enabled:false,target:returnTarget,temporary:true}}));current='home';history.replaceState(null,'','#/home');render();tourReturnMode=null;}
}
function openMenu(){
 menuOpen=true;document.body.classList.add('menu-open');
 const b=$('#mobileMenuToggle');if(b)b.setAttribute('aria-expanded','true');
}
function closeMenu(){
 menuOpen=false;document.body.classList.remove('menu-open');
 const b=$('#mobileMenuToggle');if(b)b.setAttribute('aria-expanded','false');
}
function showCity(){
 if(!citySupported(selectedCity())){$('#cityWorkspace').hidden=true;sendCity();return;}
 $('#cityWorkspace').hidden=false;
 const mura=isMuraVisit();
 if(frame&&frame.dataset.mura!==String(mura)){frame.remove();frame=null;}
 if(!frame){frame=document.createElement('iframe');frame.id='cityFrame';frame.dataset.mura=String(mura);frame.title=t('city');frame.setAttribute('allow','geolocation');frame.referrerPolicy='no-referrer';frame.src='./city.html?embedded=1'+(mura?'&mura=1':'')+'#'+initialCityHash;frame.addEventListener('load',()=>{frame.dataset.ready='true';sendCity();});$('#cityWorkspace').append(frame);}
 sendCity();
}
function sendCity(){
 // Route commands belong to explicit subsection clicks, not visibility/language updates.
 // Keeping the iframe alive must also preserve its current screen and report draft.
 const ready=frame?.dataset.ready==='true';
 frame?.contentWindow?.postMessage({type:'folkoop:city',language:lang,theme:document.documentElement.dataset.theme,reduceMotion:quietMotion,screen:ready?pendingCityScreen:undefined,visible:current==='city'&&subsection!=='city-transport'&&citySupported(selectedCity())},location.origin);
 if(ready)pendingCityScreen=undefined;
}
function render(focus=false){
 document.body.dataset.page=current;
 document.documentElement.lang=lang;document.documentElement.dir=['ar','fa'].includes(lang)?'rtl':'ltr';document.title=`${navText(current)} · FOLKOOP`;
 $('#nav').innerHTML='';
 renderMobileChrome();
 $('#nav').setAttribute('aria-label',t('select'));
  $('#mobilePrimaryNav')?.setAttribute('aria-label',t('select'));
  $('#networkPanel')?.setAttribute('aria-label','FOLKOOP · '+t('together'));$('#brandHome').setAttribute('aria-label','FOLKOOP');
 const searchButton=$('#globalSearchButton'),startButton=$('#globalStartButton');
 if(searchButton){searchButton.setAttribute('aria-label',SEARCH_COPY[lang][0]);searchButton.setAttribute('title',SEARCH_COPY[lang][0]);}
 if(startButton){startButton.setAttribute('aria-label',t('create'));startButton.setAttribute('title',t('create'));}
 document.querySelectorAll('[data-shell-label]').forEach(el=>{const key=el.dataset.shellLabel;el.textContent=t(key);});
 const messageLink=$('#messageLink');if(messageLink){messageLink.setAttribute('aria-label',t('messages'));const messageLabel=$('#messageLabel');if(messageLabel)messageLabel.textContent=t('messages');}
 $('#languageLabel').textContent=t('language');$('#language').value=lang;$('#skip').textContent=t('skip'); const sidebarTagline=$('#sidebarTagline');if(sidebarTagline)sidebarTagline.textContent=t('tagline'); const meta=document.querySelector('meta[name="description"]');if(meta)meta.setAttribute('content',t('aboutText'));
 const menuButton=$('#mobileMenuToggle');if(menuButton){menuButton.setAttribute('aria-label',menuOpen?t('closeMenu'):t('menu'));menuButton.querySelector('.sr-only').textContent=menuOpen?t('closeMenu'):t('menu');}
 const location=$('#locationLabel');if(location){const city=selectedCity();location.textContent=city;location.hidden=!city;}
 $('#pilotTitle').textContent=t('pilot');$('#pilotText').textContent=t('scope');
 const partial=!I.FULL.includes(lang);$('#translationNote').hidden=!partial;$('#translationNote').textContent=t('partial');
 const root=$('#workspace');root.lang=partial?'en':lang;root.dir=partial?'ltr':document.documentElement.dir;
 $('#cityWorkspace').hidden=true;
 let body='';
 if(current==='home')body=myPage()+form();
 if(current==='me')body=myPage()+form();
 if(current==='center')body=center();
 if(current==='settings')body=settingsPage();
 if(current==='about')body=aboutPage();
 if(current==='people')body=head('peopleTitle','peopleText')+`<div class="feature-grid"><article class="card"><span class="small-icon">${icon('me')}</span><h2>${esc(store.get().profile.name||t('me'))}</h2><p>${esc(store.get().profile.skills||t('emptyProfile'))}</p>${a('me','profileLink','text-link')}</article><article class="card"><h2>${esc(t('projects'))}</h2><p>${esc(t('nextBody'))}</p>${a('projects','projects','text-link')}</article><article class="card"><h2>${esc(t('messages'))}</h2><span class="badge muted-badge">${esc(t('future'))}</span></article></div>`;
 if(current==='communities')body=head('communities','peopleText');
 if(current==='messages')body=head('messages','messageText')+a('people','people','button secondary');
 if(current==='projects'||current==='together'){
  const kinds=current==='projects'?['project']:['need','offer','purchase','resource'];
  body=head(current+'Title',current+'Text')+`<div class="actions">${kinds.map(k=>button(k,k)).join('')}</div>`+form()+`<div id="draftList">${drafts(kinds)}</div>`;
 }
 if(current==='city')body=cityShell();
 root.innerHTML=muraCityPractice()+body;if(current==='city'&&subsection!=='city-transport'&&citySupported(selectedCity()))showCity();else sendCity();
 attachNextStory();
 updateHelper();
 if(onboardingOpen){if(activeMuraStory)requestAnimationFrame(mountMuraStory);else showOnboarding(onboardingStep);}
 if(focus)root.querySelector('h1')?.focus({preventScroll:true});
}
function changeLanguage(value){capture();lang=C.LANGS.includes(value)?value:'sv';try{storage?.setItem('folkoop-language',lang);storage?.setItem(LANGUAGE_KEY,'done');}catch{}render();if(onboardingOpen)showOnboarding(onboardingStep);}
$('#language').innerHTML=C.LANGS.map(k=>`<option value="${k}">${esc(LANGUAGE_NAMES[k])}</option>`).join('');
$('#language').addEventListener('change',e=>changeLanguage(e.target.value));
$('#globalSearchButton')?.addEventListener('click',openGlobalSearch);
$('#globalStartButton')?.addEventListener('click',e=>{e.stopPropagation();toggleStartMenu();});
$('#globalStartMenu')?.addEventListener('click',e=>{const b=e.target.closest('[data-shell-create]');if(b)startFromShell(b.dataset.shellCreate);else if(e.target.closest('[data-shell-people]'))closeStartMenu();});
document.addEventListener('click',e=>{if(!e.target.closest('#globalStartMenu,#globalStartButton,#mobileCreateButton'))closeStartMenu();});
function openSubsection(key){
 const parent=subsectionParent(key);if(!parent)return;
 subsection=key;document.documentElement.dataset.folkoopSubsection=key;try{sessionStorage.setItem(SUBSECTION_KEY,key);}catch{}
 if(parent==='city')pendingCityScreen=({'city-nearby':'nara','city-overview':'home','city-services':'ansvar','city-reports':'rapportera','city-decisions':'beslut'})[key];
 if(current!==parent){current=parent;history.replaceState(null,'','#/'+parent);}
 render();
 window.dispatchEvent(new CustomEvent('folkoop:subsection',{detail:{key,parent}}));
 const selector={
  'home-overview':'.home-dashboard','home-attention':'.home-daily, .home-section','home-feed':'.home-feed','home-actions':'.home-quick, .first-actions',
  'projects-overview':'#networkPanel, #draftList','projects-mine':'#networkPanel','projects-tasks':'#networkPanel','projects-updates':'#networkPanel',
  'messages-chats':'#networkPanel','messages-direct':'#networkPanel','messages-groups':'#networkPanel','messages-invites':'#networkPanel'
 }[key];
 // Replaced subsection pages start at the top; only in-page Home anchors scroll.
 // Scrolling a freshly replaced, short panel under the sticky header can leave
 // WebKit's fixed navigation hit region behind its painted position.
 if(parent==='projects'||parent==='messages'||key==='home-overview')window.scrollTo({top:0,behavior:'instant'});
 else{const target=selector&&document.querySelector(selector);target?.scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'start'});}
}
document.addEventListener('click',e=>{
 const link=e.target.closest?.('[data-subsection]');if(!link)return;
 const key=link.dataset.subsection;
 if(!subsectionParent(key)){if(key==='me'){subsection='home-overview';try{sessionStorage.setItem(SUBSECTION_KEY,subsection);}catch{}document.documentElement.dataset.folkoopSubsection=subsection;}if(key==='center'){subsection='';try{sessionStorage.setItem(SUBSECTION_KEY,'');}catch{}render();}return;}
 e.preventDefault();openSubsection(key);
});

window.addEventListener('folkoop:guest-demo',e=>{
 cityHandoff=null;
 muraVisitActive=!!e.detail?.enabled;
 if(!muraVisitActive)document.body.classList.remove('guest-preview-open');
 renderMobileChrome();
});
window.addEventListener('folkoop:language-picked',e=>{
 const value=e.detail?.language;
 if(!C.LANGS.includes(value))return;
 globalThis.FolkoopGuide?.hideLanguageGate();
 changeLanguage(value);
 languageOnlyFlow=false;firstVisitFlow=false;
});
window.addEventListener('folkoop:open-entry',e=>{entryGateAfterMuraExit=e.detail?.source==='guest-exit';showEntryGate(e.detail?.note||'',entryGateAfterMuraExit);});
window.addEventListener('folkoop:mura-price-controls',()=>{
 if(onboardingOpen&&activeMuraStory?.story==='purchase')foldMuraChat(ensureOnboarding(),true);
});
window.addEventListener('folkoop:network-rendered',e=>{
 attachNextStory();
 if(activeMuraStory&&onboardingOpen)requestAnimationFrame(mountMuraStory);
 if(!onboardingOpen)return;
 if(onboardingSteps[onboardingStep].id==='project'&&e.detail?.guestDemo&&e.detail?.route==='messages'&&document.querySelector('.chat-messages')){
  showOnboarding(onboardingStep+1);return;
 }
 requestAnimationFrame(()=>{if(onboardingOpen)positionOnboarding(onboardingSteps[onboardingStep]);});
});
window.addEventListener('folkoop:mura-together-return',()=>{if(isMuraVisit())showOnboarding(1);});
window.addEventListener('folkoop:mura-center-return',()=>{if(isMuraVisit())showOnboarding(2);});
window.addEventListener('folkoop:mura-message-return',()=>{if(isMuraVisit())showOnboarding(4);});
window.addEventListener('folkoop:mura-profile-return',()=>{if(isMuraVisit())showOnboarding(0);});
document.addEventListener('toggle',event=>{
 if(event.target.open&&event.target.matches?.('[data-price-estimate] details')){
  requestAnimationFrame(()=>event.target.scrollIntoView({block:'center',behavior:'instant'}));
 }
},true);
window.addEventListener('folkoop:mura-tour-ready',()=>{
 if(pendingTourStep===null)return;
 const step=pendingTourStep,story=pendingTourStory;pendingTourStep=null;pendingTourStory=null;openMappedStory(step,story);
 if(startQuietly){
  startQuietly=false;
  const dialog=ensureOnboarding();
  foldMuraChat(dialog,true);
  requestAnimationFrame(()=>{
   const card=document.querySelector('#networkPanel .coop-summary');
   if(card&&dialog.classList.contains('is-folded')){
    card.tabIndex=-1;card.focus({preventScroll:true});window.scrollTo(0,0);
   }
  });
 }
});
window.addEventListener('folkoop:helper-toggle',()=>{
 if(onboardingOpen)return;
 helperOpen=!helperOpen;updateHelper();
});
window.addEventListener('hashchange',()=>{if(onboardingOpen&&C.route(location.hash)!==(activeMuraStory?.route||onboardingSteps[onboardingStep].route)){restoreMuraPractice();activeMuraStory=null;saveTourProgress('paused');onboardingOpen=false;ensureOnboarding().hidden=true;globalThis.FolkoopGuide?.syncModal?.();}capture();current=C.route(location.hash);formKind=null;closeMenu();closeMobileDemo();closeStartMenu();render(true);window.scrollTo(0,0);});
document.addEventListener('click',e=>{
 if(onboardingOpen&&activeMuraStory&&e.target.closest('[data-peer-match]'))finishOnboarding();
 const mobileAction=e.target.closest('[data-mobile-action]');
 if(mobileAction){
  const action=mobileAction.dataset.mobileAction;
  if(action==='saved'){window.dispatchEvent(new CustomEvent('folkoop:open-saved'));return;}
  if(action==='create'){e.stopPropagation();toggleStartMenu();return;}
  if(action==='demo'){const pop=$('#mobileContextDock')?.querySelector('.mobile-demo-popover'),open=pop?.hidden!==false;if(pop)pop.hidden=!open;mobileAction.setAttribute('aria-expanded',String(open));return;}
  if(action==='exitmura'){closeMobileDemo();entryGateAfterMuraExit=true;showEntryGate('',true);return;}
  if(action==='signin'){closeMobileDemo();showEntryGate('',true);return;}
  if(action==='language'){closeMobileDemo();firstVisitFlow=false;languageOnlyFlow=true;globalThis.FolkoopGuide?.showLanguageGate(C.LANGS,LANGUAGE_NAMES,lang);return;}
 }
 const entryLanguage=e.target.closest('[data-entry-language]');
 if(entryLanguage){changeLanguage(entryLanguage.dataset.entryLanguage);showEntryGate('',entryGateAfterMuraExit);return;}
 const previewChoice=e.target.closest('[data-entry-path]');
 if(previewChoice&&!ensureEntryGate().hidden&&(firstContactPreview||(firstContactGuest&&guestPathsExpanded))){
  const choice=previewChoice.dataset.entryPath;
  if(!['center','need','offer','projects'].includes(choice))return;
  setEntryMode('guest',choice==='center'?'center':choice==='projects'?'projects':'together',choice==='need'||choice==='offer'?choice:'');
  return;
 }
 if(e.target.closest('.entry-benefits:not([hidden]) [data-browse-near]')){
  browseOnly(true);setEntryMode('guest','together');return;
 }
 if(globalThis.FolkoopLaunchView&&e.target.closest('.pilot-login-shell [data-tg-example]')){
  startQuietly=true;browseOnly(true);setEntryMode('guest','','','purchase');return;
 }
 const example=e.target.closest('.entry-benefits:not([hidden]) [data-entry-example]');
 if(example&&Object.values(entryPicks).some(ids=>ids.includes(example.dataset.entryExample))){
  startQuietly=true;browseOnly(true);
  setEntryMode('guest','','',example.dataset.entryExample);return;
 }
 const entry=e.target.closest('[data-entry]');
 if(entry){
  const action=entry.dataset.entry;
  if(action==='paths'&&firstContactGuest&&!entryGateAfterMuraExit){
   guestPathsExpanded=!guestPathsExpanded;
   showEntryGate('',false);
   if(guestPathsExpanded){
    requestAnimationFrame(()=>{
     const target=ensureEntryGate().querySelector('#entryThreePaths');
     target?.focus({preventScroll:true});
     target?.scrollIntoView({block:'nearest',behavior:'auto'});
    });
   }else ensureEntryGate().querySelector('[data-entry="paths"]')?.focus({preventScroll:true});
   return;
  }
  if(action==='guest'){
   if(entryGateAfterMuraExit){
    entryGateAfterMuraExit=false;hideEntryGate();
    try{sessionStorage.setItem(ENTRY_KEY,'guest');}catch{}
    current='home';history.replaceState(null,'','#/home');render();return;
   }
   if(workshopEntry){try{sessionStorage.setItem('folkoop-workshop-visit','active');sessionStorage.setItem('folkoop-workshop-language',lang);}catch{}setEntryMode('guest','projects');return;}
   browseOnly(false);setEntryMode('guest');return;
  }
  if(action==='email'){
   // Crossing from Mura into account access is a hard shell boundary: remove the
   // character/context immediately so sign-in cannot look like part of Mura's account.
   globalThis.FolkoopGuide?.element?.().setAttribute('hidden','');
   setEntryMode('account');return;
  }
 }
 const helper=e.target.closest('[data-helper]');
 if(helper){
  const action=helper.dataset.helper;
  if(action==='toggle'){helperOpen=!helperOpen;updateHelper();return;}
  if(action==='close'){helperOpen=false;updateHelper();return;}
  if(action==='tour'){helperOpen=false;updateHelper();startFullIntroduction();return;}
  if(action==='restart'){helperOpen=false;updateHelper();startFullIntroduction(true);return;}
 }
 const togetherStory=e.target.closest('[data-mura-together]');
 if(e.target.closest('[data-mura-finale]')){showTourFinale();return;}
 if(e.target.closest('[data-mura-stay]')){document.getElementById('muraTourFinale')?.close();return;}
 if(e.target.closest('[data-mura-previous-story]')&&isMuraVisit()){
  const previous=storyPosition().previous;
  if(previous)openMappedStory(previous.chapter,previous.story);
  return;
 }
 if(e.target.closest('[data-mura-next-story]')&&isMuraVisit()){
  const next=nextUnopenedStory();
  if(next)openMappedStory(next.chapter,next.story);
  else{attachNextStory();updateHelper();}
  return;
 }
 const mapChoice=e.target.closest('[data-tour-map-chapter]');
 if(mapChoice){openMappedStory(Number(mapChoice.dataset.tourMapChapter),mapChoice.dataset.tourMapStory||null);return;}
 const centerStory=e.target.closest('[data-mura-center]');
 const cityStory=e.target.closest('[data-mura-city]');
 const messageStory=e.target.closest('[data-mura-message]');
 const profileStory=e.target.closest('[data-mura-profile]');
 if(e.target.closest('[data-mura-city-return]')&&isMuraVisit()){
  muraCityStory=null;subsection='city-overview';pendingCityScreen='home';
  document.documentElement.dataset.folkoopSubsection=subsection;
  try{sessionStorage.setItem(SUBSECTION_KEY,subsection);}catch{}
  current='city';history.replaceState(null,'','#/city');render();showOnboarding(3);return;
 }
 if((togetherStory||centerStory||cityStory||messageStory||profileStory)&&isMuraVisit()){
  const chapter=profileStory?0:togetherStory?1:centerStory?2:cityStory?3:4;
  const story=profileStory?.dataset.muraProfile||togetherStory?.dataset.muraTogether||centerStory?.dataset.muraCenter||cityStory?.dataset.muraCity||messageStory?.dataset.muraMessage;
  rememberTour(chapter,story);
  restoreMuraPractice();
  activeMuraStory={chapter,story,choice:(profileStory||togetherStory||centerStory||cityStory||messageStory).textContent,route:null};
  onboardingStep=chapter;onboardingOpen=true;ensureOnboarding().hidden=false;saveTourProgress('active');
  if(profileStory){
   muraCityStory=null;
   window.dispatchEvent(new CustomEvent('folkoop:mura-profile-open',{detail:{kind:profileStory.dataset.muraProfile}}));
  }else if(messageStory){
   muraCityStory=null;
   window.dispatchEvent(new CustomEvent('folkoop:mura-message-open',{detail:{kind:messageStory.dataset.muraMessage}}));
  }else if(cityStory){
   const key=cityStory.dataset.muraCity;
   if(!['city-services','city-transport','center-events'].includes(key))return;
   muraCityStory=key;
   openSubsection(key);
   requestAnimationFrame(()=>{const title=document.getElementById('muraCityStoryTitle');if(title){title.tabIndex=-1;title.focus({preventScroll:true});title.scrollIntoView({block:'start',behavior:'instant'});}});
  }else{
   muraCityStory=null;
   window.dispatchEvent(new CustomEvent(centerStory?'folkoop:mura-center-open':'folkoop:mura-together-open',{detail:{kind:centerStory?centerStory.dataset.muraCenter:togetherStory.dataset.muraTogether}}));
  }
  activeMuraStory.route=C.route(location.hash);
  mountMuraStory();requestAnimationFrame(mountMuraStory);
  return;
 }
 const fold=e.target.closest('[data-mura-fold]');
 if(fold&&onboardingOpen){
  const dialog=ensureOnboarding();
  browseOnly(!dialog.classList.contains('is-folded'));
  foldMuraChat(dialog,!dialog.classList.contains('is-folded'));fold.focus({preventScroll:true});return;
 }
 if(e.target.closest('[data-volume-pick],[data-volume-mode]')&&onboardingOpen&&activeMuraStory?.story==='purchase'){
  const dialog=ensureOnboarding();
  if(!dialog.classList.contains('is-folded')){
   foldMuraChat(dialog,true);
   e.target.closest('[data-volume-pricing]')?.scrollIntoView({block:'center',behavior:'instant'});
  }
  return;
 }
 if(e.target.closest('[data-mura-show-price],[data-mura-show-offers]')&&onboardingOpen&&activeMuraStory?.story==='purchase'){
  const comparison=e.target.closest('[data-mura-show-offers]')&&document.querySelector('[data-coop-section="compare"]');
  if(comparison)comparison.open=true;
  const estimate=comparison||document.querySelector('[data-volume-pricing]')||document.querySelector('[data-price-estimate]')||document.querySelector('[data-purchase-journey]');
  if(estimate){
   foldMuraChat(ensureOnboarding(),true);
   estimate.tabIndex=-1;estimate.focus({preventScroll:true});estimate.scrollIntoView({block:'center',behavior:'instant'});
  }
  return;
 }
 const onboarding=e.target.closest('[data-onboarding]');
 if(onboarding){
  const action=onboarding.dataset.onboarding;
  if(action==='skip'){finishOnboarding();return;}
  if(activeMuraStory&&(action==='back'||action==='next')){const target=action==='back'?storyPosition().previous:nextUnopenedStory();if(target)openMappedStory(target.chapter,target.story);else if(action==='next')showTourFinale();return;}
  if(action==='back'){showOnboarding(onboardingStep-1);return;}
  if(action==='next'){
   if(onboardingStep>=onboardingSteps.length-1)showTourFinale();else showOnboarding(onboardingStep+1);return;
  }
 }
 const navLink=e.target.closest('#nav a');if(navLink){closeMenu();return;}
 const target=e.target.closest('button');if(!target)return;
 if(target.id==='mobileMenuToggle'){menuOpen?closeMenu():openMenu();return;}
 if(target.dataset.create){capture();formKind=target.dataset.create;scratch={kind:formKind};render();$('#draftForm input[name="title"]')?.focus();return;}
 if(target.dataset.toggle){status(store.toggle(target.dataset.toggle));render();return;}
 if(target.dataset.delete&&confirm(t('confirmDelete'))){status(store.remove(target.dataset.delete));render();return;}
 const action=target.dataset.action;
 if(action==='cancel'){formKind=null;scratch={};render();}
 if(action==='tutorial'){startFullIntroduction();return;}
 if(action==='toggle-my-place-editor'){
  const panel=$('#myPlaceEditorPanel'),open=panel?.hidden!==false;if(!panel)return;panel.hidden=!open;target.setAttribute('aria-expanded',String(open));
  if(open){panel.scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'start'});setTimeout(()=>panel.querySelector('input,textarea,button')?.focus({preventScroll:true}),reducedMotion?0:220);}return;
 }
 if(action==='clear'&&confirm(t('confirmClear'))){if(store.clear()){scratch={};profileScratch=null;render();$('#status').textContent=t('deleted');}else status(false);}
 if(action==='export'){
  capture();const file=new Blob([JSON.stringify(store.get(),null,2)],{type:'application/json'});const url=URL.createObjectURL(file);const link=document.createElement('a');link.href=url;link.download='folkoop-my-data.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
});
window.addEventListener('folkoop:preferences',()=>{render();});
document.addEventListener('change',e=>{
 if(e.target.id==='appearanceTheme'){themeChoice=['light','dark','system'].includes(e.target.value)?e.target.value:'system';try{storage?.setItem('folkoop-theme-v1',themeChoice);}catch{}applyAppearance();return;}
 if(e.target.id==='appearanceMotion'){quietMotion=e.target.checked;try{storage?.setItem('folkoop-reduce-motion-v1',String(quietMotion));}catch{}applyAppearance();return;}
 if(e.target.id==='entryGuestLanguage'&&firstContactGuest&&!entryGateAfterMuraExit&&!ensureEntryGate().hidden){
  const code=e.target.value;
  if(!C.LANGS.includes(code))return;
  changeLanguage(code);
  showEntryGate('',false);
  ensureEntryGate().querySelector('#entryGuestLanguage')?.focus({preventScroll:true});
  return;
 }
 if(e.target.id==='remember'){const ok=store.remember(e.target.checked);e.target.checked=store.isPersistent();capture();render();status(ok);}
});
document.addEventListener('submit',e=>{
 if(!['profileForm','draftForm'].includes(e.target.id))return;e.preventDefault();
 const values=Object.fromEntries(new FormData(e.target));
 if(e.target.id==='profileForm'){const ok=store.profile(values);profileScratch=null;render();status(ok);return;}
 const id=globalThis.crypto?.randomUUID?.()||'d-'+Date.now()+'-'+Math.random().toString(36).slice(2);
 const result=store.add({...values,id});if(!result.ok){$('#status').textContent=t('max');return;}
 formKind=null;scratch={};render();status(result.saved);
});
window.addEventListener('message',e=>{
 if(!frame||e.origin!==location.origin||e.source!==frame.contentWindow)return;
 if(e.data?.type==='folkoop:city-size'){
  const height=e.data.height;
  if(Number.isFinite(height)&&height>=1&&height<=100000)frame.style.height=Math.ceil(height)+'px';
  return;
 }
 if(e.data?.type==='folkoop:city-route'){
  const key=({home:'city-overview',nara:'city-nearby',ansvar:'city-services',rapportera:'city-reports',beslut:'city-decisions'})[e.data.screen];if(key&&current==='city'){subsection=key;try{sessionStorage.setItem(SUBSECTION_KEY,key);}catch{}renderMobileChrome();}
  if(current==='city'&&!$('#cityWorkspace').hidden)$('#cityWorkspace').scrollIntoView({block:'start',behavior:'instant'});
  return;
 }
 if(e.data?.type==='folkoop:city-language'){
  if(C.LANGS.includes(e.data.language)&&e.data.language!==lang)changeLanguage(e.data.language);
  return;
 }
 if(e.data?.type==='folkoop:city-handoff'){
  const handoff=normalizeCityHandoff(e.data.context);
  if(!handoff)return;
  cityHandoff=handoff;
  current='center';
  history.replaceState(null,'','#/center');
  render(true);
 }
});
$('#skip').addEventListener('click',e=>{
 e.preventDefault();
 const visibleMain=current==='city'&&!$('#cityWorkspace').hidden
  ?$('#cityWorkspace')
  :(!$('#networkPanel').hidden?$('#networkPanel'):$('#workspace'));
 visibleMain?.setAttribute('tabindex','-1');
 visibleMain?.focus();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#globalStartMenu')?.hidden){closeStartMenu();return;}if(!ensureEntryGate().hidden){const mode=sessionStorage.getItem(ENTRY_KEY);if(mode)hideEntryGate();return;}if(onboardingOpen)finishOnboarding();else if(helperOpen){helperOpen=false;updateHelper();}else if(menuOpen)closeMenu();}});
window.addEventListener('resize',()=>{positionContextDock();if(onboardingOpen)positionOnboarding(onboardingSteps[onboardingStep]);});
ensureHelper();
globalThis.FolkoopGuide?.home({instant:true});
render();
function startFullIntroduction(restart=false){
 browseOnly(false);
 onboardingOpen=false;
 const dialog=ensureOnboarding();dialog.hidden=true;
 helperOpen=false;updateHelper();firstVisitFlow=false;languageOnlyFlow=false;
 tourReturnMode=entryModeNow()||'local';
 pendingTourStep=restart||tourProgress.state==='done'?0:tourProgress.step;
 if(!restart&&tourMap.last){pendingTourStep=tourMap.last.chapter;pendingTourStory=tourMap.last.story;}else pendingTourStory=null;
 window.dispatchEvent(new CustomEvent('folkoop:guest-demo',{detail:{enabled:true,target:'tour',temporary:true}}));
}
function startFirstVisit(){
 onboardingOpen=false;helperOpen=false;updateHelper();languageOnlyFlow=false;firstVisitFlow=false;tourReturnMode=null;guestPathsExpanded=false;entryGateAfterMuraExit=false;showEntryGate('',false);
}
let onboardingDone=false,languageChosen=false;
try{
 onboardingDone=storage?.getItem(ONBOARDING_KEY)==='done';
 languageChosen=storage?.getItem(LANGUAGE_KEY)==='done';
}catch{}
let entryMode='';try{entryMode=sessionStorage.getItem(ENTRY_KEY)||'';}catch{}
if(workshopEntry){let resume=false;try{resume=sessionStorage.getItem('folkoop-workshop-visit')==='active'&&entryMode==='guest';}catch{}if(resume)setEntryMode('guest','projects');else setTimeout(startFirstVisit,120);}
if(!onboardingSuppressed){
 if(introParam==='1')setTimeout(startFullIntroduction,120);
 else if(!languageChosen)setTimeout(startFirstVisit,120);
 else if(!entryMode)setTimeout(()=>{entryGateAfterMuraExit=false;showEntryGate('',false);},120);
 else if(entryMode==='guest'&&prefersBrowse()){ /* A deliberate self-guided visit stays quiet on reload. */ }
 else if(entryMode==='guest'&&tourProgress.state==='active')setTimeout(()=>startFullIntroduction(),120);
 else if(entryMode==='guest'&&tourProgress.state==='new'&&!onboardingDone&&!firstContactTrial)setTimeout(()=>startFullIntroduction(),120);
}
})();
