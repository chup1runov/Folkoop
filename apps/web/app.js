const view = document.getElementById('view');
const aboutButton = document.getElementById('aboutButton');
const languageButton = document.getElementById('languageButton');
const languageCode = document.getElementById('languageCode');
const languageSheet = document.getElementById('languageSheet');
const languageOptions = document.getElementById('languageOptions');
const closeLanguageButton = document.getElementById('closeLanguageButton');
const languageBackdrop = document.getElementById('languageBackdrop');
let deferredPrompt;
let currentScreen = 'home';
const params = new URL(location.href).searchParams;
const MURA_MODE = params.get('mura') === '1';
const EMBEDDED_MODE = params.get('embedded') === '1';

const supportedLanguages = ['sv', 'en', 'ar', 'so', 'fa', 'fi', 'bs', 'ku', 'es', 'ru', 'uk'];
const rtlLanguages = new Set(['ar', 'fa']);

const messages = {
  sv: {
    continueFolkoop:"Fortsätt i FOLKOOP",
    tagline:'Samhället. Enklare.', pilot:'PILOT', language:'Språk',
    eyebrow:'Göteborg · tidig prototyp', heroTitle:'Vad behöver du hjälp med?',
    heroText:'Hitta rätt väg i det offentliga Sverige utan att först behöva förstå organisationen bakom.',
    status:'Öppen samhällstjänst · inga riktiga ärenden skickas ännu',
    responsibility:'Vem ansvarar?', responsibilitySub:'Beskriv problemet så hjälper vi dig hitta rätt aktör.',
    report:'Rapportera', reportSub:'Fel på gata, belysning, miljö eller offentlig plats.',
    near:'Nära mig', nearSub:'Planer, störningar och samhällsinformation i närheten.',
    decisions:'Beslut', decisionsSub:'Förstå beslut och gå vidare till originalkällan.',
    installTitle:'Lägg FOLKOOP på hemskärmen', installText:'Fungerar som en app direkt från webbläsaren.', install:'Installera',
    navHome:'Hem', navNear:'Nära', navReport:'Rapportera', navDecisions:'Beslut', back:'← Hem',
    responsibilityTitle:'Vem ansvarar?',
    responsibilityHelp:'Beskriv problemet med vanliga ord. I en riktig version ska svaret alltid verifieras mot officiell källa.',
    issuePlaceholder:'Exempel: Det är en stor vattenpöl på vägen utanför huset...',
    findResponsible:'Hitta ansvarig',
    actorDefault:'Kommunen eller väghållaren',
    reasonDefault:'För en riktig bedömning behöver plats och ansvarig aktör kontrolleras mot officiell källa.',
    actorHealth:'Regionen / vårdgivaren', reasonHealth:'Hälso- och sjukvård ligger normalt på regional nivå.',
    actorRail:'Trafikverket eller trafikoperatören', reasonRail:'Ansvar beror på om frågan gäller infrastrukturen eller själva trafiktjänsten.',
    actorWaste:'Kommunen / kommunalt avfallsbolag', reasonWaste:'Hushållsavfall hanteras normalt kommunalt.',
    actorRoad:'Väghållaren', reasonRoad:'Nästa version ska använda NVDB för att avgöra om vägen är statlig, kommunal eller enskild.',
    demoNotVerified:'DEMO — ingen myndighetskontroll har gjorts.',
    reportTitle:'Rapportera',
    reportHelp:'FOLKOOP hjälper dig att samla uppgifterna och hitta rätt mottagare för din anmälan.',
    addPhoto:'Lägg till foto (demo)', place:'Plats eller adress', reportPlaceholder:'Beskriv problemet', preview:'Förhandsgranska',
    noRealReport:'Ingen riktig felanmälan skickas ännu.', earlyPrototype:'Det här är en tidig produktprototyp.',
    nearTitle:'Nära mig', nearHelp:'I piloten ska detta hämtas från öppna och officiella datakällor.',
    roadwork:'Vägarbete', roadworkText:'Demodata: planerat arbete i närområdet.',
    consultation:'Samråd', consultationText:'Demodata: ett planförslag är öppet för synpunkter.',
    air:'Luftkvalitet', airText:'Här ska senare visas öppen miljödata från officiell källa.',
    demoLiveLater:'Demo — livekälla kopplas in senare', demo:'Demo',
    decisionsTitle:'Beslut',
    decisionsHelp:'Sammanfattningar ska vara källbelagda och tydligt skilja fakta från politiska ståndpunkter.',
    nationalDecision:'Beslut i riksdagen',
    nationalDecisionText:'Här kommer en kort och neutral sammanfattning med länk till originaldokumentet.',
    nationalDecisionSource:'Demo — Riksdagens API planeras först',
    localDecision:'Lokalt beslut',
    localDecisionText:'Här kan användaren senare se kommunala beslut som berör det valda området.'
  },
  en: {
    continueFolkoop:"Continue in FOLKOOP",
    tagline:'Society. Simpler.', pilot:'PILOT', language:'Language',
    eyebrow:'Gothenburg · early prototype', heroTitle:'What do you need help with?',
    heroText:'Find the right path through Sweden’s public sector without first having to understand which organisation is responsible.',
    status:'Open civic service · no real official cases are submitted yet',
    responsibility:'Who is responsible?', responsibilitySub:'Describe the problem and we will help you find the right authority.',
    report:'Report', reportSub:'Problems with streets, lighting, the environment or public spaces.',
    near:'Near me', nearSub:'Plans, disruptions and civic information nearby.',
    decisions:'Decisions', decisionsSub:'Understand public decisions and always continue to the original source.',
    installTitle:'Add FOLKOOP to your home screen', installText:'Works like an app directly from your browser.', install:'Install',
    navHome:'Home', navNear:'Nearby', navReport:'Report', navDecisions:'Decisions', back:'← Home',
    responsibilityTitle:'Who is responsible?',
    responsibilityHelp:'Describe the problem in ordinary words. In the real version, the answer must always be verified against an official source.',
    issuePlaceholder:'Example: There is a large pool of water on the road outside my home...',
    findResponsible:'Find the right authority',
    actorDefault:'The municipality or road authority',
    reasonDefault:'A real assessment requires the location and responsible authority to be checked against an official source.',
    actorHealth:'The region / healthcare provider', reasonHealth:'Healthcare is normally a regional responsibility.',
    actorRail:'Trafikverket or the train operator', reasonRail:'Responsibility depends on whether the issue concerns infrastructure or the transport service.',
    actorWaste:'The municipality / municipal waste company', reasonWaste:'Household waste is normally handled at municipal level.',
    actorRoad:'The road authority', reasonRoad:'The next version will use NVDB to determine whether the road is state, municipal or private.',
    demoNotVerified:'DEMO — no authority check has been performed.',
    reportTitle:'Report',
    reportHelp:'Gather the details of your report and find out where to send it.',
    addPhoto:'Add photo (demo)', place:'Location or address', reportPlaceholder:'Describe the problem', preview:'Preview',
    noRealReport:'No real fault report is submitted yet.', earlyPrototype:'This is an early product prototype.',
    nearTitle:'Near me', nearHelp:'In the pilot, this will be retrieved from open and official data sources.',
    roadwork:'Roadworks', roadworkText:'Demo data: planned work in the nearby area.',
    consultation:'Public consultation', consultationText:'Demo data: a planning proposal is open for comments.',
    air:'Air quality', airText:'Official open environmental data will be shown here later.',
    demoLiveLater:'Demo — live source will be connected later', demo:'Demo',
    decisionsTitle:'Decisions',
    decisionsHelp:'Summaries must be source-based and clearly separate facts from political positions.',
    nationalDecision:'Decision in the Riksdag',
    nationalDecisionText:'A short, neutral summary will appear here with a link to the original document.',
    nationalDecisionSource:'Demo — the Riksdag API is planned first',
    localDecision:'Local decision',
    localDecisionText:'Later, users will be able to see municipal decisions affecting the selected area.'
  },
  ar: {
    continueFolkoop:"تابع في FOLKOOP",
    tagline:'المجتمع. ببساطة.', pilot:'تجريبي', language:'اللغة',
    eyebrow:'غوتنبرغ · نموذج أولي مبكر', heroTitle:'ما الذي تحتاج إلى مساعدة بشأنه؟',
    heroText:'اعثر على الطريق الصحيح في القطاع العام السويدي دون الحاجة أولاً إلى معرفة الجهة المسؤولة.',
    status:'خدمة مجتمعية مفتوحة · لا يتم إرسال أي بلاغات رسمية حقيقية بعد',
    responsibility:'من المسؤول؟', responsibilitySub:'صف المشكلة وسنساعدك في العثور على الجهة المسؤولة.',
    report:'الإبلاغ', reportSub:'مشكلات في الشوارع أو الإضاءة أو البيئة أو الأماكن العامة.',
    near:'بالقرب مني', nearSub:'خطط واضطرابات ومعلومات مجتمعية قريبة منك.',
    decisions:'القرارات', decisionsSub:'افهم القرارات وانتقل دائماً إلى المصدر الأصلي.',
    installTitle:'أضف FOLKOOP إلى الشاشة الرئيسية', installText:'يعمل كتطبيق مباشرة من المتصفح.', install:'تثبيت',
    navHome:'الرئيسية', navNear:'بالقرب', navReport:'إبلاغ', navDecisions:'القرارات', back:'→ الرئيسية',
    responsibilityTitle:'من المسؤول؟',
    responsibilityHelp:'صف المشكلة بكلمات بسيطة. في النسخة الفعلية يجب دائماً التحقق من الإجابة من مصدر رسمي.',
    issuePlaceholder:'مثال: توجد بركة مياه كبيرة على الطريق خارج المنزل...',
    findResponsible:'ابحث عن الجهة المسؤولة',
    actorDefault:'البلدية أو الجهة المسؤولة عن الطريق',
    reasonDefault:'يتطلب التقييم الفعلي التحقق من الموقع والجهة المسؤولة عبر مصدر رسمي.',
    actorHealth:'الإقليم / مقدم الرعاية الصحية', reasonHealth:'تكون الرعاية الصحية عادة من مسؤولية الإقليم.',
    actorRail:'Trafikverket أو مشغل القطار', reasonRail:'تعتمد المسؤولية على ما إذا كانت المشكلة تتعلق بالبنية التحتية أو خدمة النقل.',
    actorWaste:'البلدية / شركة النفايات البلدية', reasonWaste:'تُدار النفايات المنزلية عادة على مستوى البلدية.',
    actorRoad:'الجهة المسؤولة عن الطريق', reasonRoad:'ستستخدم النسخة التالية NVDB لتحديد ما إذا كان الطريق تابعاً للدولة أو البلدية أو جهة خاصة.',
    demoNotVerified:'تجريبي — لم يتم إجراء تحقق رسمي.',
    reportTitle:'الإبلاغ',
    reportHelp:'سيساعدك FOLKOOP في جمع المعلومات الصحيحة ثم إرشادك إلى الجهة الرسمية المناسبة.',
    addPhoto:'إضافة صورة (تجريبي)', place:'الموقع أو العنوان', reportPlaceholder:'صف المشكلة', preview:'معاينة',
    noRealReport:'لا يتم إرسال بلاغ حقيقي بعد.', earlyPrototype:'هذا نموذج أولي مبكر للمنتج.',
    nearTitle:'بالقرب مني', nearHelp:'في النسخة التجريبية ستُجلب هذه المعلومات من مصادر بيانات مفتوحة ورسمية.',
    roadwork:'أعمال طرق', roadworkText:'بيانات تجريبية: أعمال مخططة في المنطقة القريبة.',
    consultation:'مشاورة عامة', consultationText:'بيانات تجريبية: مقترح تخطيط مفتوح لإبداء الملاحظات.',
    air:'جودة الهواء', airText:'ستظهر هنا لاحقاً بيانات بيئية مفتوحة من مصدر رسمي.',
    demoLiveLater:'تجريبي — سيتم ربط مصدر مباشر لاحقاً', demo:'تجريبي',
    decisionsTitle:'القرارات',
    decisionsHelp:'يجب أن تستند الملخصات إلى المصادر وأن تفصل بوضوح بين الحقائق والمواقف السياسية.',
    nationalDecision:'قرار في البرلمان السويدي',
    nationalDecisionText:'سيظهر هنا ملخص قصير ومحايد مع رابط إلى الوثيقة الأصلية.',
    nationalDecisionSource:'تجريبي — سيتم البدء بواجهة Riksdagen',
    localDecision:'قرار محلي',
    localDecisionText:'سيتمكن المستخدم لاحقاً من رؤية قرارات البلدية التي تؤثر في المنطقة المختارة.'
  },
  so: {
    continueFolkoop:"Ku sii wad FOLKOOP",
    tagline:'Bulshada. Si fudud.', pilot:'TIJAABO', language:'Luqad',
    eyebrow:'Göteborg · nooc tijaabo hore', heroTitle:'Maxaad u baahan tahay in lagaa caawiyo?',
    heroText:'Hel jidka saxda ah ee adeegyada dadweynaha Sweden adigoon marka hore garanayn hay’adda masuulka ka ah.',
    status:'Adeeg bulsho oo furan · weli wax dacwad ama warbixin rasmi ah lama dirayo',
    responsibility:'Yaa mas’uul ka ah?', responsibilitySub:'Sharax dhibaatada, annaguna waxaan kaa caawinaynaa inaad hesho hay’adda saxda ah.',
    report:'Soo sheeg', reportSub:'Dhibaato waddo, nalal, deegaan ama goob dadweyne.',
    near:'Agteyda', nearSub:'Qorshayaal, carqalado iyo macluumaad bulsho oo kuu dhow.',
    decisions:'Go’aanno', decisionsSub:'Faham go’aannada oo mar walba u gudub isha asalka ah.',
    installTitle:'Ku dar FOLKOOP shaashadda guriga', installText:'Waxay u shaqaysaa sida app si toos ah browser-ka.', install:'Ku rakib',
    navHome:'Bogga hore', navNear:'Agteyda', navReport:'Soo sheeg', navDecisions:'Go’aanno', back:'← Bogga hore',
    responsibilityTitle:'Yaa mas’uul ka ah?',
    responsibilityHelp:'Dhibaatada ku sharax erayo caadi ah. Nooca dhabta ah jawaabta mar walba waa in lagu xaqiijiyaa il rasmi ah.',
    issuePlaceholder:'Tusaale: Waxaa waddada guriga hortiisa yaal biyo badan...',
    findResponsible:'Hel hay’adda mas’uulka ah',
    actorDefault:'Degmada ama maamulka waddada',
    reasonDefault:'Qiimeyn dhab ah waxay u baahan tahay in goobta iyo hay’adda mas’uulka ah laga hubiyo il rasmi ah.',
    actorHealth:'Gobolka / bixiyaha daryeelka caafimaadka', reasonHealth:'Daryeelka caafimaadku caadi ahaan waa mas’uuliyad gobol.',
    actorRail:'Trafikverket ama shirkadda tareenka', reasonRail:'Mas’uuliyaddu waxay ku xiran tahay in arrintu khusayso kaabayaasha ama adeegga gaadiidka.',
    actorWaste:'Degmada / shirkadda qashinka degmada', reasonWaste:'Qashinka guryaha badanaa waxaa maamula degmada.',
    actorRoad:'Maamulka waddada', reasonRoad:'Nooca xiga wuxuu adeegsan doonaa NVDB si loo ogaado in waddadu tahay dowladeed, degmo ama gaar loo leeyahay.',
    demoNotVerified:'TIJAABO — wax xaqiijin rasmi ah lama samayn.',
    reportTitle:'Soo sheeg',
    reportHelp:'FOLKOOP wuxuu kaa caawin doonaa ururinta xogta saxda ah kadibna wuxuu ku geyn doonaa hay’adda rasmiga ah ee ku habboon.',
    addPhoto:'Ku dar sawir (tijaabo)', place:'Goob ama cinwaan', reportPlaceholder:'Sharax dhibaatada', preview:'Horudhac',
    noRealReport:'Weli warbixin dhab ah lama dirayo.', earlyPrototype:'Kani waa nooc hore oo tijaabo ah.',
    nearTitle:'Agteyda', nearHelp:'Tijaabada, xogtan waxaa laga soo qaadi doonaa ilo furan oo rasmi ah.',
    roadwork:'Shaqo waddo', roadworkText:'Xog tijaabo ah: shaqo la qorsheeyay oo ka socota agagaarka.',
    consultation:'La-tashi dadweyne', consultationText:'Xog tijaabo ah: qorshe ayaa u furan fikrado iyo faallooyin.',
    air:'Tayada hawada', airText:'Xog deegaan oo furan oo rasmi ah ayaa halkan ka muuqan doonta mustaqbalka.',
    demoLiveLater:'Tijaabo — il toos ah ayaa lagu xiri doonaa dambe', demo:'Tijaabo',
    decisionsTitle:'Go’aanno',
    decisionsHelp:'Soo koobiddu waa inay ku salaysnaataa ilo oo ay si cad u kala saartaa xaqiiqooyinka iyo mowqifyada siyaasadeed.',
    nationalDecision:'Go’aan baarlamaanka Sweden',
    nationalDecisionText:'Halkan waxaa ka muuqan doona soo koobid gaaban oo dhexdhexaad ah iyo xiriir dukumentiga asalka ah.',
    nationalDecisionSource:'Tijaabo — Riksdagen API ayaa la qorsheeyay marka hore',
    localDecision:'Go’aan maxalli ah',
    localDecisionText:'Mustaqbalka isticmaaluhu wuxuu arki karaa go’aannada degmada ee saameeya aagga la doortay.'
  },
  fa: {
    continueFolkoop:"ادامه در FOLKOOP",
    tagline:'جامعه. ساده‌تر.', pilot:'آزمایشی', language:'زبان',
    eyebrow:'یوتبری · نمونه اولیه', heroTitle:'در چه موردی به کمک نیاز دارید؟',
    heroText:'بدون اینکه ابتدا ساختار سازمان‌های دولتی سوئد را بشناسید، مسیر درست را پیدا کنید.',
    status:'خدمت عمومی باز · هنوز هیچ درخواست رسمی واقعی ارسال نمی‌شود',
    responsibility:'چه کسی مسئول است؟', responsibilitySub:'مشکل را توضیح دهید تا به شما کمک کنیم نهاد مسئول را پیدا کنید.',
    report:'گزارش مشکل', reportSub:'مشکل در خیابان، روشنایی، محیط زیست یا فضای عمومی.',
    near:'اطراف من', nearSub:'طرح‌ها، اختلال‌ها و اطلاعات عمومی در نزدیکی شما.',
    decisions:'تصمیم‌ها', decisionsSub:'تصمیم‌ها را بهتر بفهمید و همیشه به منبع اصلی دسترسی داشته باشید.',
    installTitle:'FOLKOOP را به صفحه اصلی اضافه کنید', installText:'مستقیماً از مرورگر مانند یک اپ کار می‌کند.', install:'نصب',
    navHome:'خانه', navNear:'اطراف من', navReport:'گزارش', navDecisions:'تصمیم‌ها', back:'→ خانه',
    responsibilityTitle:'چه کسی مسئول است؟',
    responsibilityHelp:'مشکل را با زبان ساده توضیح دهید. در نسخه واقعی، پاسخ همیشه باید با منبع رسمی تأیید شود.',
    issuePlaceholder:'مثال: جلوی خانه روی جاده آب زیادی جمع شده است...',
    findResponsible:'پیدا کردن نهاد مسئول',
    actorDefault:'شهرداری یا مسئول نگهداری راه',
    reasonDefault:'برای ارزیابی واقعی باید مکان و نهاد مسئول با یک منبع رسمی بررسی شود.',
    actorHealth:'استان / ارائه‌دهنده خدمات درمانی', reasonHealth:'خدمات درمانی معمولاً در سطح منطقه‌ای اداره می‌شود.',
    actorRail:'Trafikverket یا شرکت بهره‌بردار قطار', reasonRail:'مسئولیت بستگی دارد به اینکه موضوع مربوط به زیرساخت باشد یا خود سرویس حمل‌ونقل.',
    actorWaste:'شهرداری / شرکت پسماند شهرداری', reasonWaste:'پسماند خانگی معمولاً در سطح شهرداری مدیریت می‌شود.',
    actorRoad:'مسئول نگهداری راه', reasonRoad:'نسخه بعدی از NVDB استفاده می‌کند تا مشخص شود راه دولتی، شهرداری یا خصوصی است.',
    demoNotVerified:'آزمایشی — هیچ بررسی رسمی انجام نشده است.',
    reportTitle:'گزارش مشکل',
    reportHelp:'FOLKOOP به شما کمک می‌کند اطلاعات لازم را جمع کنید و سپس به دریافت‌کننده رسمی درست هدایت شوید.',
    addPhoto:'افزودن عکس (آزمایشی)', place:'مکان یا نشانی', reportPlaceholder:'مشکل را توضیح دهید', preview:'پیش‌نمایش',
    noRealReport:'هنوز هیچ گزارش واقعی ارسال نمی‌شود.', earlyPrototype:'این یک نمونه اولیه محصول است.',
    nearTitle:'اطراف من', nearHelp:'در نسخه آزمایشی این اطلاعات از منابع داده باز و رسمی دریافت خواهد شد.',
    roadwork:'عملیات راه', roadworkText:'داده آزمایشی: عملیات برنامه‌ریزی‌شده در نزدیکی.',
    consultation:'مشورت عمومی', consultationText:'داده آزمایشی: یک پیشنهاد طرح برای دریافت نظرها باز است.',
    air:'کیفیت هوا', airText:'بعداً داده‌های محیط‌زیستی باز از منبع رسمی در اینجا نمایش داده می‌شود.',
    demoLiveLater:'آزمایشی — منبع زنده بعداً متصل می‌شود', demo:'آزمایشی',
    decisionsTitle:'تصمیم‌ها',
    decisionsHelp:'خلاصه‌ها باید مبتنی بر منبع باشند و واقعیت‌ها را به‌روشنی از مواضع سیاسی جدا کنند.',
    nationalDecision:'تصمیم در پارلمان سوئد',
    nationalDecisionText:'اینجا یک خلاصه کوتاه و بی‌طرفانه همراه با پیوند به سند اصلی نمایش داده خواهد شد.',
    nationalDecisionSource:'آزمایشی — ابتدا Riksdagen API برنامه‌ریزی شده است',
    localDecision:'تصمیم محلی',
    localDecisionText:'بعداً کاربر می‌تواند تصمیم‌های شهرداری را که بر منطقه انتخاب‌شده اثر می‌گذارند ببیند.'
  },
  fi: {
    continueFolkoop:"Jatka FOLKOOPissa",
    tagline:'Yhteiskunta. Helpommin.', pilot:'PILOTTI', language:'Kieli',
    eyebrow:'Göteborg · varhainen prototyyppi', heroTitle:'Missä tarvitset apua?',
    heroText:'Löydä oikea reitti Ruotsin julkisissa palveluissa ilman että sinun täytyy ensin tuntea vastuussa oleva organisaatio.',
    status:'Avoin yhteiskuntapalvelu · oikeita viranomaisasioita ei vielä lähetetä',
    responsibility:'Kuka vastaa?', responsibilitySub:'Kuvaile ongelma, niin autamme löytämään oikean tahon.',
    report:'Ilmoita ongelmasta', reportSub:'Katuun, valaistukseen, ympäristöön tai julkiseen tilaan liittyvä ongelma.',
    near:'Lähellä minua', nearSub:'Suunnitelmat, häiriöt ja yhteiskuntatieto lähelläsi.',
    decisions:'Päätökset', decisionsSub:'Ymmärrä päätökset ja siirry aina alkuperäiseen lähteeseen.',
    installTitle:'Lisää FOLKOOP aloitusnäyttöön', installText:'Toimii sovelluksen tavoin suoraan selaimessa.', install:'Asenna',
    navHome:'Etusivu', navNear:'Lähellä', navReport:'Ilmoita', navDecisions:'Päätökset', back:'← Etusivu',
    responsibilityTitle:'Kuka vastaa?',
    responsibilityHelp:'Kuvaile ongelma tavallisilla sanoilla. Oikeassa versiossa vastaus tarkistetaan aina virallisesta lähteestä.',
    issuePlaceholder:'Esimerkki: Taloni edessä tiellä on suuri vesilammikko...',
    findResponsible:'Etsi vastuullinen taho',
    actorDefault:'Kunta tai tienpitäjä',
    reasonDefault:'Todellinen arvio edellyttää sijainnin ja vastuullisen tahon tarkistamista virallisesta lähteestä.',
    actorHealth:'Alue / terveydenhuollon palveluntuottaja', reasonHealth:'Terveydenhuolto on yleensä alueellinen vastuu.',
    actorRail:'Trafikverket tai junaliikenteen harjoittaja', reasonRail:'Vastuu riippuu siitä, koskeeko asia infrastruktuuria vai liikennepalvelua.',
    actorWaste:'Kunta / kunnallinen jäteyhtiö', reasonWaste:'Kotitalousjätteestä vastaa yleensä kunta.',
    actorRoad:'Tienpitäjä', reasonRoad:'Seuraava versio käyttää NVDB:tä selvittämään, onko tie valtion, kunnan vai yksityinen.',
    demoNotVerified:'DEMO — viranomaislähdettä ei ole tarkistettu.',
    reportTitle:'Ilmoita ongelmasta',
    reportHelp:'FOLKOOP auttaa kokoamaan oikeat tiedot ja ohjaa sen jälkeen oikealle viralliselle vastaanottajalle.',
    addPhoto:'Lisää kuva (demo)', place:'Paikka tai osoite', reportPlaceholder:'Kuvaile ongelma', preview:'Esikatselu',
    noRealReport:'Oikeaa vikailmoitusta ei vielä lähetetä.', earlyPrototype:'Tämä on varhainen tuoteprototyyppi.',
    nearTitle:'Lähellä minua', nearHelp:'Pilotissa tiedot haetaan avoimista ja virallisista tietolähteistä.',
    roadwork:'Tietyö', roadworkText:'Demodata: lähialueelle suunniteltu työ.',
    consultation:'Kuuleminen', consultationText:'Demodata: kaavaehdotus on avoinna kommenteille.',
    air:'Ilmanlaatu', airText:'Virallista avointa ympäristödataa näytetään tässä myöhemmin.',
    demoLiveLater:'Demo — reaaliaikainen lähde liitetään myöhemmin', demo:'Demo',
    decisionsTitle:'Päätökset',
    decisionsHelp:'Yhteenvetojen tulee perustua lähteisiin ja erottaa tosiasiat selvästi poliittisista kannoista.',
    nationalDecision:'Valtiopäivien päätös',
    nationalDecisionText:'Tähän tulee lyhyt ja neutraali yhteenveto sekä linkki alkuperäiseen asiakirjaan.',
    nationalDecisionSource:'Demo — Riksdagen API liitetään ensin',
    localDecision:'Paikallinen päätös',
    localDecisionText:'Myöhemmin käyttäjä voi nähdä valittua aluetta koskevia kunnallisia päätöksiä.'
  },
  bs: {
    continueFolkoop:"Nastavi u FOLKOOP-u",
    tagline:'Društvo. Jednostavnije.', pilot:'PILOT', language:'Jezik',
    eyebrow:'Göteborg · rani prototip', heroTitle:'Kako vam možemo pomoći?',
    heroText:'Pronađite pravi put kroz švedske javne službe bez potrebe da unaprijed znate koja je institucija nadležna.',
    status:'Otvorena društvena usluga · stvarni službeni predmeti se još ne šalju',
    responsibility:'Ko je nadležan?', responsibilitySub:'Opišite problem i pomoći ćemo vam da pronađete nadležnu instituciju.',
    report:'Prijavi problem', reportSub:'Problem s ulicom, rasvjetom, okolišem ili javnim prostorom.',
    near:'U blizini', nearSub:'Planovi, smetnje i društvene informacije u vašoj blizini.',
    decisions:'Odluke', decisionsSub:'Razumijte odluke i uvijek otvorite izvorni službeni izvor.',
    installTitle:'Dodajte FOLKOOP na početni ekran', installText:'Radi kao aplikacija direktno iz preglednika.', install:'Instaliraj',
    navHome:'Početna', navNear:'U blizini', navReport:'Prijavi', navDecisions:'Odluke', back:'← Početna',
    responsibilityTitle:'Ko je nadležan?',
    responsibilityHelp:'Opišite problem običnim riječima. U stvarnoj verziji odgovor će se uvijek provjeravati prema službenom izvoru.',
    issuePlaceholder:'Primjer: Na cesti ispred kuće nalazi se velika lokva vode...',
    findResponsible:'Pronađi nadležnu instituciju',
    actorDefault:'Općina/grad ili upravitelj ceste',
    reasonDefault:'Za stvarnu procjenu potrebno je provjeriti lokaciju i nadležnu instituciju prema službenom izvoru.',
    actorHealth:'Regija / pružatelj zdravstvene zaštite', reasonHealth:'Zdravstvena zaštita je u pravilu regionalna odgovornost.',
    actorRail:'Trafikverket ili željeznički prijevoznik', reasonRail:'Nadležnost ovisi o tome odnosi li se problem na infrastrukturu ili uslugu prijevoza.',
    actorWaste:'Općina/grad ili komunalno poduzeće za otpad', reasonWaste:'Kućni otpad u pravilu je odgovornost općine/grada.',
    actorRoad:'Upravitelj ceste', reasonRoad:'Sljedeća verzija koristit će NVDB kako bi utvrdila je li cesta državna, općinska ili privatna.',
    demoNotVerified:'DEMO — nije izvršena službena provjera.',
    reportTitle:'Prijavi problem',
    reportHelp:'FOLKOOP će vam pomoći prikupiti potrebne podatke i zatim vas usmjeriti pravom službenom primatelju.',
    addPhoto:'Dodaj fotografiju (demo)', place:'Lokacija ili adresa', reportPlaceholder:'Opišite problem', preview:'Pregled',
    noRealReport:'Stvarna prijava još se ne šalje.', earlyPrototype:'Ovo je rani prototip proizvoda.',
    nearTitle:'U blizini', nearHelp:'U pilot-verziji podaci će se preuzimati iz otvorenih i službenih izvora.',
    roadwork:'Radovi na cesti', roadworkText:'Demo podaci: planirani radovi u blizini.',
    consultation:'Javno savjetovanje', consultationText:'Demo podaci: planski prijedlog otvoren je za komentare.',
    air:'Kvaliteta zraka', airText:'Ovdje će se kasnije prikazivati službeni otvoreni podaci o okolišu.',
    demoLiveLater:'Demo — izvor uživo bit će povezan kasnije', demo:'Demo',
    decisionsTitle:'Odluke',
    decisionsHelp:'Sažeci trebaju imati izvore i jasno odvajati činjenice od političkih stavova.',
    nationalDecision:'Odluka u Riksdagu',
    nationalDecisionText:'Ovdje će biti kratak i neutralan sažetak s poveznicom na izvorni dokument.',
    nationalDecisionSource:'Demo — prvo je planiran Riksdagen API',
    localDecision:'Lokalna odluka',
    localDecisionText:'Kasnije će korisnik moći vidjeti odluke općine/grada koje se odnose na odabrano područje.'
  },
  ku: {
    continueFolkoop:"Di FOLKOOP de bidomîne",
    tagline:'Civak. Hêsantir.', pilot:'PÎLOT', language:'Ziman',
    eyebrow:'Göteborg · prototîpa destpêkê', heroTitle:'Hûn di çi mijarê de alîkariyê dixwazin?',
    heroText:'Bê ku pêşî hûn sazûmana berpirsiyar nas bikin, di xizmetên giştî yên Swêdê de rêya rast bibînin.',
    status:'Xizmeta civakî ya vekirî · hêj daxwazên fermî yên rast nayên şandin',
    responsibility:'Kî berpirsiyar e?', responsibilitySub:'Pirsgirêkê rave bikin, em ê alîkariya we bikin ku saziya berpirsiyar bibînin.',
    report:'Raport bike', reportSub:'Pirsgirêka rê, ronahî, jîngeh an cihê giştî.',
    near:'Li nêzî min', nearSub:'Plan, asteng û agahiyên civakî yên li nêzî we.',
    decisions:'Biryar', decisionsSub:'Biryarên giştî fam bikin û her dem biçin çavkaniya orîjînal.',
    installTitle:'FOLKOOP li ekrana destpêkê zêde bikin', installText:'Rasterast ji gerokê wekî sepan dixebite.', install:'Saz bike',
    navHome:'Destpêk', navNear:'Nêzî', navReport:'Raport', navDecisions:'Biryar', back:'← Destpêk',
    responsibilityTitle:'Kî berpirsiyar e?',
    responsibilityHelp:'Pirsgirêkê bi peyvên hêsan rave bikin. Di guhertoya rast de divê bersiv her dem bi çavkaniyek fermî were piştrastkirin.',
    issuePlaceholder:'Mînak: Li ser rêya li ber malê gelek av kom bûye...',
    findResponsible:'Saziya berpirsiyar bibîne',
    actorDefault:'Şaredarî an berpirsiyarê rê',
    reasonDefault:'Ji bo nirxandineke rast, divê cih û saziya berpirsiyar bi çavkaniyek fermî bêne kontrolkirin.',
    actorHealth:'Herêm / peydakirê xizmeta tenduristiyê', reasonHealth:'Xizmeta tenduristiyê bi gelemperî berpirsiyariya herêmî ye.',
    actorRail:'Trafikverket an operatorê trênê', reasonRail:'Berpirsiyarî girêdayî ye ku pirsgirêk derbarê binesaziyê ye an xizmeta veguhestinê.',
    actorWaste:'Şaredarî / pargîdaniya çopê ya şaredariyê', reasonWaste:'Çopa malan bi gelemperî ji aliyê şaredariyê ve tê birêvebirin.',
    actorRoad:'Berpirsiyarê rê', reasonRoad:'Guhertoya din dê NVDB bikar bîne da ku diyar bike rê dewletî, şaredarî an taybet e.',
    demoNotVerified:'DEMO — kontrola fermî nehatiye kirin.',
    reportTitle:'Raport bike',
    reportHelp:'FOLKOOP dê alîkariya we bike ku agahiyên rast berhev bikin û paşê we ber bi wergirê fermî yê rast ve bibe.',
    addPhoto:'Wêne zêde bike (demo)', place:'Cih an navnîşan', reportPlaceholder:'Pirsgirêkê rave bikin', preview:'Pêşdîtin',
    noRealReport:'Hêj raporteke rast nayê şandin.', earlyPrototype:'Ev prototîpeke destpêkê ya hilberê ye.',
    nearTitle:'Li nêzî min', nearHelp:'Di pîlotê de ev agahî dê ji çavkaniyên vekirî û fermî werin girtin.',
    roadwork:'Karê rê', roadworkText:'Daneyên demo: karê plansazkirî li nêzî.',
    consultation:'Şêwirmendiya giştî', consultationText:'Daneyên demo: pêşniyarek planê ji bo nerînan vekirî ye.',
    air:'Kalîteya hewayê', airText:'Daneyên vekirî yên jîngehê ji çavkaniya fermî dê paşê li vir xuya bibin.',
    demoLiveLater:'Demo — çavkaniya zindî paşê tê girêdan', demo:'Demo',
    decisionsTitle:'Biryar',
    decisionsHelp:'Kurte divê li ser çavkaniyan bin û rastiyan ji helwestên siyasî bi eşkere veqetînin.',
    nationalDecision:'Biryar li Riksdagê',
    nationalDecisionText:'Li vir kurteyek kurt û bêalî bi girêdana belgeya orîjînal dê xuya bibe.',
    nationalDecisionSource:'Demo — Riksdagen API pêşî tê plansazkirin',
    localDecision:'Biryarê herêmî',
    localDecisionText:'Paşê bikarhêner dikare biryarên şaredariyê yên ku bandorê li herêma hilbijartî dikin bibîne.'
  },
  es: {
    continueFolkoop:"Continuar en FOLKOOP",
    tagline:'La sociedad. Más fácil.', pilot:'PILOTO', language:'Idioma',
    eyebrow:'Gotemburgo · prototipo inicial', heroTitle:'¿En qué necesitas ayuda?',
    heroText:'Encuentra el camino correcto por los servicios públicos de Suecia sin tener que saber de antemano qué organismo es responsable.',
    status:'Servicio cívico abierto · todavía no se envían trámites oficiales reales',
    responsibility:'¿Quién es responsable?', responsibilitySub:'Describe el problema y te ayudaremos a encontrar el organismo adecuado.',
    report:'Reportar', reportSub:'Problemas con calles, iluminación, medioambiente o espacios públicos.',
    near:'Cerca de mí', nearSub:'Planes, incidencias e información pública cerca de ti.',
    decisions:'Decisiones', decisionsSub:'Comprende las decisiones públicas y accede siempre a la fuente original.',
    installTitle:'Añade FOLKOOP a la pantalla de inicio', installText:'Funciona como una app directamente desde el navegador.', install:'Instalar',
    navHome:'Inicio', navNear:'Cerca', navReport:'Reportar', navDecisions:'Decisiones', back:'← Inicio',
    responsibilityTitle:'¿Quién es responsable?',
    responsibilityHelp:'Describe el problema con palabras normales. En la versión real, la respuesta deberá verificarse siempre con una fuente oficial.',
    issuePlaceholder:'Ejemplo: Hay una gran acumulación de agua en la carretera frente a mi casa...',
    findResponsible:'Buscar organismo responsable',
    actorDefault:'El municipio o la autoridad responsable de la vía',
    reasonDefault:'Para una evaluación real hay que comprobar la ubicación y el organismo responsable con una fuente oficial.',
    actorHealth:'La región / proveedor sanitario', reasonHealth:'La atención sanitaria suele ser una responsabilidad regional.',
    actorRail:'Trafikverket o el operador ferroviario', reasonRail:'La responsabilidad depende de si el problema afecta a la infraestructura o al servicio de transporte.',
    actorWaste:'El municipio / empresa municipal de residuos', reasonWaste:'Los residuos domésticos suelen gestionarse a nivel municipal.',
    actorRoad:'La autoridad responsable de la vía', reasonRoad:'La próxima versión utilizará NVDB para determinar si la vía es estatal, municipal o privada.',
    demoNotVerified:'DEMO — no se ha realizado ninguna comprobación oficial.',
    reportTitle:'Reportar',
    reportHelp:'FOLKOOP te ayudará a reunir la información correcta y después te dirigirá al destinatario oficial adecuado.',
    addPhoto:'Añadir foto (demo)', place:'Lugar o dirección', reportPlaceholder:'Describe el problema', preview:'Vista previa',
    noRealReport:'Todavía no se envía ningún reporte real.', earlyPrototype:'Este es un prototipo inicial del producto.',
    nearTitle:'Cerca de mí', nearHelp:'En el piloto, esta información se obtendrá de fuentes de datos abiertas y oficiales.',
    roadwork:'Obras viales', roadworkText:'Datos de demostración: obras previstas en la zona.',
    consultation:'Consulta pública', consultationText:'Datos de demostración: una propuesta de planificación está abierta a comentarios.',
    air:'Calidad del aire', airText:'Más adelante se mostrarán aquí datos ambientales abiertos de una fuente oficial.',
    demoLiveLater:'Demo — la fuente en vivo se conectará más adelante', demo:'Demo',
    decisionsTitle:'Decisiones',
    decisionsHelp:'Los resúmenes deben basarse en fuentes y separar claramente los hechos de las posiciones políticas.',
    nationalDecision:'Decisión del Riksdag',
    nationalDecisionText:'Aquí aparecerá un resumen breve y neutral con un enlace al documento original.',
    nationalDecisionSource:'Demo — primero se conectará la API del Riksdag',
    localDecision:'Decisión local',
    localDecisionText:'Más adelante se podrán ver las decisiones municipales que afectan a la zona seleccionada.'
  },
  ru: {
    continueFolkoop:"Продолжить в FOLKOOP",
    tagline:'Общество. Проще.', pilot:'ПИЛОТ', language:'Язык',
    eyebrow:'Гётеборг · ранний прототип', heroTitle:'С чем вам нужна помощь?',
    heroText:'Найдите нужный путь в системе государственных и муниципальных услуг Швеции, не разбираясь заранее, кто именно отвечает за вопрос.',
    status:'Открытый общественный сервис · реальные обращения пока не отправляются',
    responsibility:'Кто отвечает?', responsibilitySub:'Опишите проблему, и мы поможем найти ответственную организацию.',
    report:'Сообщить о проблеме', reportSub:'Проблемы с дорогами, освещением, окружающей средой или общественными местами.',
    near:'Рядом со мной', nearSub:'Планы, нарушения и общественная информация поблизости.',
    decisions:'Решения', decisionsSub:'Понимайте решения и всегда переходите к первоисточнику.',
    installTitle:'Добавить FOLKOOP на главный экран', installText:'Работает как приложение прямо из браузера.', install:'Установить',
    navHome:'Главная', navNear:'Рядом', navReport:'Сообщить', navDecisions:'Решения', back:'← Главная',
    responsibilityTitle:'Кто отвечает?',
    responsibilityHelp:'Опишите проблему обычными словами. В реальной версии ответ всегда должен проверяться по официальному источнику.',
    issuePlaceholder:'Например: на дороге перед домом образовалась большая лужа...',
    findResponsible:'Найти ответственную организацию',
    actorDefault:'Муниципалитет или организация, отвечающая за дорогу',
    reasonDefault:'Для реального ответа нужно проверить местоположение и ответственную организацию по официальному источнику.',
    actorHealth:'Регион / поставщик медицинских услуг', reasonHealth:'Здравоохранение в Швеции обычно относится к ответственности региона.',
    actorRail:'Trafikverket или железнодорожный оператор', reasonRail:'Ответственность зависит от того, относится ли вопрос к инфраструктуре или к транспортной услуге.',
    actorWaste:'Муниципалитет / муниципальная компания по отходам', reasonWaste:'Бытовые отходы обычно относятся к ответственности муниципалитета.',
    actorRoad:'Организация, отвечающая за дорогу', reasonRoad:'Следующая версия будет использовать NVDB, чтобы определить, является дорога государственной, муниципальной или частной.',
    demoNotVerified:'ДЕМО — официальная проверка не выполнялась.',
    reportTitle:'Сообщить о проблеме',
    reportHelp:'FOLKOOP поможет собрать нужную информацию, а затем направит к правильному официальному получателю.',
    addPhoto:'Добавить фото (демо)', place:'Место или адрес', reportPlaceholder:'Опишите проблему', preview:'Предпросмотр',
    noRealReport:'Реальное сообщение пока не отправляется.', earlyPrototype:'Это ранний прототип продукта.',
    nearTitle:'Рядом со мной', nearHelp:'В пилотной версии эти данные будут поступать из открытых официальных источников.',
    roadwork:'Дорожные работы', roadworkText:'Демо-данные: поблизости запланированы дорожные работы.',
    consultation:'Общественное обсуждение', consultationText:'Демо-данные: предложение по планированию открыто для комментариев.',
    air:'Качество воздуха', airText:'Позже здесь будут отображаться открытые экологические данные из официального источника.',
    demoLiveLater:'Демо — живой источник будет подключён позже', demo:'Демо',
    decisionsTitle:'Решения',
    decisionsHelp:'Краткие объяснения должны опираться на источники и чётко отделять факты от политических позиций.',
    nationalDecision:'Решение Риксдага',
    nationalDecisionText:'Здесь появится краткое нейтральное объяснение со ссылкой на оригинальный документ.',
    nationalDecisionSource:'Демо — первым планируется API Риксдага',
    localDecision:'Местное решение',
    localDecisionText:'Позже пользователь сможет видеть муниципальные решения, которые затрагивают выбранную территорию.'
  },
  uk: {
    continueFolkoop:"Продовжити у FOLKOOP",
    tagline:'Суспільство. Простіше.', pilot:'ПІЛОТ', language:'Мова',
    eyebrow:'Гетеборг · ранній прототип', heroTitle:'З чим вам потрібна допомога?',
    heroText:'Знайдіть правильний шлях у системі державних і муніципальних послуг Швеції, не з’ясовуючи заздалегідь, яка саме установа відповідає за питання.',
    status:'Відкритий суспільний сервіс · реальні офіційні звернення поки не надсилаються',
    responsibility:'Хто відповідає?', responsibilitySub:'Опишіть проблему, і ми допоможемо знайти відповідальну установу.',
    report:'Повідомити про проблему', reportSub:'Проблеми з дорогами, освітленням, довкіллям або громадськими місцями.',
    near:'Поруч зі мною', nearSub:'Плани, порушення та суспільна інформація поблизу.',
    decisions:'Рішення', decisionsSub:'Розумійте рішення та завжди переходьте до першоджерела.',
    installTitle:'Додати FOLKOOP на головний екран', installText:'Працює як застосунок безпосередньо з браузера.', install:'Встановити',
    navHome:'Головна', navNear:'Поруч', navReport:'Повідомити', navDecisions:'Рішення', back:'← Головна',
    responsibilityTitle:'Хто відповідає?',
    responsibilityHelp:'Опишіть проблему звичайними словами. У реальній версії відповідь завжди має перевірятися за офіційним джерелом.',
    issuePlaceholder:'Наприклад: на дорозі перед будинком утворилася велика калюжа...',
    findResponsible:'Знайти відповідальну установу',
    actorDefault:'Муніципалітет або організація, відповідальна за дорогу',
    reasonDefault:'Для реальної оцінки потрібно перевірити місце та відповідальну установу за офіційним джерелом.',
    actorHealth:'Регіон / надавач медичних послуг', reasonHealth:'Охорона здоров’я у Швеції зазвичай є відповідальністю регіону.',
    actorRail:'Trafikverket або залізничний оператор', reasonRail:'Відповідальність залежить від того, чи стосується питання інфраструктури або транспортної послуги.',
    actorWaste:'Муніципалітет / муніципальна компанія з відходів', reasonWaste:'Побутові відходи зазвичай належать до відповідальності муніципалітету.',
    actorRoad:'Організація, відповідальна за дорогу', reasonRoad:'Наступна версія використовуватиме NVDB, щоб визначити, чи є дорога державною, муніципальною або приватною.',
    demoNotVerified:'ДЕМО — офіційна перевірка не виконувалася.',
    reportTitle:'Повідомити про проблему',
    reportHelp:'FOLKOOP допоможе зібрати потрібну інформацію, а потім спрямує до правильного офіційного отримувача.',
    addPhoto:'Додати фото (демо)', place:'Місце або адреса', reportPlaceholder:'Опишіть проблему', preview:'Попередній перегляд',
    noRealReport:'Реальне повідомлення поки не надсилається.', earlyPrototype:'Це ранній прототип продукту.',
    nearTitle:'Поруч зі мною', nearHelp:'У пілотній версії ці дані надходитимуть із відкритих офіційних джерел.',
    roadwork:'Дорожні роботи', roadworkText:'Демо-дані: поблизу заплановані дорожні роботи.',
    consultation:'Громадське обговорення', consultationText:'Демо-дані: пропозиція щодо планування відкрита для коментарів.',
    air:'Якість повітря', airText:'Пізніше тут відображатимуться відкриті екологічні дані з офіційного джерела.',
    demoLiveLater:'Демо — живе джерело буде підключено пізніше', demo:'Демо',
    decisionsTitle:'Рішення',
    decisionsHelp:'Короткі пояснення мають спиратися на джерела та чітко відокремлювати факти від політичних позицій.',
    nationalDecision:'Рішення Риксдагу',
    nationalDecisionText:'Тут з’явиться коротке нейтральне пояснення з посиланням на оригінальний документ.',
    nationalDecisionSource:'Демо — першим планується API Риксдагу',
    localDecision:'Місцеве рішення',
    localDecisionText:'Пізніше користувач зможе бачити муніципальні рішення, що стосуються вибраної території.'
  }
};

const planMessages = {
  sv:{title:'Påverka i Göteborg just nu',intro:'Planer som just nu är öppna för synpunkter hos Göteborgs Stad.',open:'Öppen för synpunkter',deadline:'Sista dag',source:'Göteborgs Stad',empty:'Just nu hittades inga planer med en pågående synpunktsperiod.',error:'Kunde inte hämta aktuella planer just nu.',all:'Öppna hos Göteborgs Stad',area:'Område'},
  en:{title:'Have your say in Gothenburg now',intro:'Plans currently open for public comments at the City of Gothenburg.',open:'Open for comments',deadline:'Deadline',source:'City of Gothenburg',empty:'No plans with an active comment period were found right now.',error:'Current plans could not be loaded right now.',all:'Visit the City of Gothenburg website',area:'Area'},
  ar:{title:'شارك برأيك في غوتنبرغ الآن',intro:'خطط مفتوحة حالياً لتقديم الملاحظات لدى بلدية غوتنبرغ.',open:'مفتوح للملاحظات',deadline:'آخر موعد',source:'بلدية غوتنبرغ',empty:'لا توجد حالياً خطط ذات فترة ملاحظات مفتوحة.',error:'تعذر تحميل الخطط الحالية الآن.',all:'افتح لدى بلدية غوتنبرغ',area:'المنطقة'},
  so:{title:'Fikradaada ka dhiibo Göteborg hadda',intro:'Qorshayaal hadda u furan fikrado dadweyne oo ka socda Göteborgs Stad.',open:'U furan fikrado',deadline:'Maalinta ugu dambaysa',source:'Göteborgs Stad',empty:'Hadda lama helin qorshe leh wakhti fikrado oo furan.',error:'Qorshayaasha hadda jira lama soo qaadi karin.',all:'Ka fur Göteborgs Stad',area:'Aagga'},
  fa:{title:'همین حالا درباره طرح‌های یوتبری نظر بدهید',intro:'طرح‌هایی که اکنون در شهرداری یوتبری برای دریافت نظر عمومی باز هستند.',open:'باز برای نظر',deadline:'آخرین مهلت',source:'شهرداری یوتبری',empty:'در حال حاضر طرحی با مهلت فعال برای نظر پیدا نشد.',error:'فعلاً دریافت طرح‌های جاری ممکن نیست.',all:'باز کردن در شهرداری یوتبری',area:'منطقه'},
  fi:{title:'Vaikuta Göteborgissa nyt',intro:'Göteborgin kaupungin suunnitelmat, joista voi juuri nyt antaa mielipiteen.',open:'Avoinna kommenteille',deadline:'Viimeinen päivä',source:'Göteborgin kaupunki',empty:'Tällä hetkellä ei löytynyt suunnitelmia, joiden kommentointiaika on avoinna.',error:'Ajankohtaisia suunnitelmia ei voitu hakea.',all:'Avaa Göteborgin kaupungilla',area:'Alue'},
  bs:{title:'Uključi se u Göteborgu sada',intro:'Planovi Grada Göteborga koji su trenutno otvoreni za komentare.',open:'Otvoreno za komentare',deadline:'Krajnji rok',source:'Grad Göteborg',empty:'Trenutno nema pronađenih planova s otvorenim rokom za komentare.',error:'Trenutni planovi se sada ne mogu učitati.',all:'Otvori kod Grada Göteborga',area:'Područje'},
  ku:{title:'Niha li Göteborgê beşdar bibe',intro:'Planên Göteborgs Stad ku niha ji bo nerîn û şîroveyan vekirî ne.',open:'Ji bo şîroveyan vekirî',deadline:'Roja dawî',source:'Göteborgs Stad',empty:'Niha planek bi dema şîroveyê ya vekirî nehat dîtin.',error:'Planên nû niha nayên barkirin.',all:'Li Göteborgs Stad veke',area:'Herêm'},
  es:{title:'Participa en Gotemburgo ahora',intro:'Planes del Ayuntamiento de Gotemburgo actualmente abiertos a comentarios públicos.',open:'Abierto a comentarios',deadline:'Fecha límite',source:'Ayuntamiento de Gotemburgo',empty:'Ahora no se encontraron planes con un periodo de comentarios abierto.',error:'No se pudieron cargar los planes actuales.',all:'Abrir en Ayuntamiento de Gotemburgo',area:'Zona'},
  ru:{title:'Повлиять на планы Гётеборга сейчас',intro:'Планы Göteborgs Stad, по которым сейчас можно официально оставить замечания.',open:'Открыт приём замечаний',deadline:'Последний день',source:'Göteborgs Stad',empty:'Сейчас не найдено планов с открытым периодом приёма замечаний.',error:'Не удалось загрузить актуальные планы.',all:'Открыть на Göteborgs Stad',area:'Район'},
  uk:{title:'Вплинути на плани Гетеборга зараз',intro:'Плани Göteborgs Stad, щодо яких зараз можна офіційно подати зауваження.',open:'Відкрито для зауважень',deadline:'Останній день',source:'Göteborgs Stad',empty:'Зараз не знайдено планів з відкритим періодом подання зауважень.',error:'Не вдалося завантажити актуальні плани.',all:'Відкрити на Göteborgs Stad',area:'Район'}
};

function pt(key) {
  return planMessages[currentLanguage]?.[key] || planMessages.en[key] || planMessages.sv[key] || key;
}

const reportMessages = {
  sv:{liveTitle:'Väg, gata eller cykelbana',liveIntro:'Beskriv felet. FOLKOOP kontrollerar väghållaren mot NVDB och leder dig till rätt officiell mottagare.',route:'Använd min position och hitta mottagare',privacy:'Position och text används bara i webbläsaren för denna kontroll och sparas inte av FOLKOOP.',descriptionRequired:'Beskriv problemet först.',locating:'Hämtar position…',checking:'Kontrollerar väghållare…',recipient:'Rätt officiell mottagare',stateText:'Den här vägsträckan är statlig och hanteras av Trafikverket.',municipalText:'Den här vägsträckan är kommunal och hanteras av Göteborgs Stad.',privateText:'Det här är en enskild väg. Kontakta normalt vägförening, samfällighetsförening eller berörd fastighetsägare.',open:'Öppna officiell felanmälan',copyText:'Kopiera beskrivning',copyCoords:'Kopiera GPS-koordinater',copied:'Kopierat',copyFailed:'Kunde inte kopiera automatiskt.',notSent:'Inget har skickats. Du granskar och skickar själv i den officiella tjänsten.',photo:'Foto bifogar du i den officiella tjänsten efter att du öppnat den.',acuteState:'Akut fara på statlig väg: ring Trafikverket 0771-921 921.',acuteMunicipal:'Akut fara på kommunal gata eller plats: ring Göteborgs Stad 031-365 00 00.',unsupported:'FOLKOOP har ännu ingen direkt felanmälan för denna väghållare.',placeLabel:'Plats eller adress (valfritt)',descriptionLabel:'Beskriv felet'},
  en:{liveTitle:'Road, street or cycle path',liveIntro:'Describe the problem. FOLKOOP checks the national road database (NVDB) to find out who maintains the road and where to send your report.',route:'Use my location and find recipient',privacy:'Your location and text are used only in your browser for this check and are not stored by FOLKOOP.',descriptionRequired:'Describe the problem first.',locating:'Getting location…',checking:'Checking road holder…',recipient:'Correct official recipient',stateText:'This road section is state-owned and handled by Trafikverket.',municipalText:'This road section is municipal and handled by the City of Gothenburg.',privateText:'This is a private road. Normally contact the road association, joint property association or relevant property owner.',open:'Open official fault report',copyText:'Copy description',copyCoords:'Copy GPS coordinates',copied:'Copied',copyFailed:'Could not copy automatically.',notSent:'Nothing has been sent. You review and submit it yourself in the official service.',photo:'Add photos in the official service after opening it.',acuteState:'Urgent danger on a state road: call Trafikverket 0771-921 921.',acuteMunicipal:'Urgent danger on a municipal street or place: call City of Gothenburg 031-365 00 00.',unsupported:'FOLKOOP does not yet have a direct report route for this road holder.',placeLabel:'Location or address (optional)',descriptionLabel:'Describe the problem'},
  ar:{liveTitle:'طريق أو شارع أو مسار دراجات',liveIntro:'صف المشكلة. يتحقق FOLKOOP من الجهة المسؤولة عبر NVDB ويوجهك إلى الجهة الرسمية الصحيحة.',route:'استخدم موقعي وحدد الجهة المستلمة',privacy:'يُستخدم موقعك ونصك فقط في المتصفح لهذا التحقق ولا يحفظهما FOLKOOP.',descriptionRequired:'صف المشكلة أولاً.',locating:'جارٍ تحديد الموقع…',checking:'جارٍ التحقق من مسؤول الطريق…',recipient:'الجهة الرسمية الصحيحة',stateText:'هذا الجزء من الطريق حكومي وتديره Trafikverket.',municipalText:'هذا الجزء من الطريق بلدي وتديره بلدية غوتنبرغ.',privateText:'هذا طريق خاص. عادةً تواصل مع جمعية الطريق أو جمعية الملكية المشتركة أو مالك العقار المعني.',open:'افتح البلاغ الرسمي',copyText:'نسخ الوصف',copyCoords:'نسخ إحداثيات GPS',copied:'تم النسخ',copyFailed:'تعذر النسخ تلقائياً.',notSent:'لم يتم إرسال أي شيء. أنت تراجع البلاغ وترسله بنفسك في الخدمة الرسمية.',photo:'أضف الصور في الخدمة الرسمية بعد فتحها.',acuteState:'خطر عاجل على طريق حكومي: اتصل بـ Trafikverket على 0771-921 921.',acuteMunicipal:'خطر عاجل في شارع أو مكان بلدي: اتصل ببلدية غوتنبرغ على 031-365 00 00.',unsupported:'لا يملك FOLKOOP بعد مسار بلاغ مباشر لهذه الجهة.',placeLabel:'المكان أو العنوان (اختياري)',descriptionLabel:'صف المشكلة'},
  so:{liveTitle:'Waddo, jid ama waddo baaskiil',liveIntro:'Sharax dhibaatada. FOLKOOP wuxuu NVDB ka hubiyaa masuulka waddada kadibna wuxuu kuu tilmaamaa qaataha rasmiga ah.',route:'Isticmaal goobtayda oo hel qaataha',privacy:'Goobtaada iyo qoraalkaaga waxaa kaliya loogu isticmaalaa browser-ka hubintan mana kaydiyo FOLKOOP.',descriptionRequired:'Marka hore sharax dhibaatada.',locating:'Goobta ayaa la helayaa…',checking:'Masuulka waddada ayaa la hubinayaa…',recipient:'Qaataha rasmiga ah ee saxda ah',stateText:'Qaybtan waddadu waa waddo qaran, Trafikverket ayaana maamula.',municipalText:'Qaybtan waddadu waa waddo degmo, Göteborgs Stad ayaana maamula.',privateText:'Tani waa waddo gaar loo leeyahay. Badanaa la xiriir ururka waddada, samfällighet ama milkiilaha guriga.',open:'Fur warbixinta rasmiga ah',copyText:'Nuqul sharaxaadda',copyCoords:'Nuqul GPS',copied:'Waa la nuqulay',copyFailed:'Si toos ah looma nuquli karin.',notSent:'Waxba lama dirin. Adiga ayaa dib u eegaya oo ku diraya adeegga rasmiga ah.',photo:'Sawirrada ku dar adeegga rasmiga ah markaad furto.',acuteState:'Khatar degdeg ah oo waddo qaran ah: wac Trafikverket 0771-921 921.',acuteMunicipal:'Khatar degdeg ah oo waddo degmo ah: wac Göteborgs Stad 031-365 00 00.',unsupported:'FOLKOOP weli ma hayo waddo warbixin toos ah oo masuulkan ah.',placeLabel:'Goob ama cinwaan (ikhtiyaari)',descriptionLabel:'Sharax dhibaatada'},
  fa:{liveTitle:'جاده، خیابان یا مسیر دوچرخه',liveIntro:'مشکل را توضیح دهید. FOLKOOP مسئول راه را با NVDB بررسی می‌کند و شما را به گیرنده رسمی درست هدایت می‌کند.',route:'از موقعیت من استفاده کن و گیرنده را پیدا کن',privacy:'موقعیت و متن فقط در مرورگر برای این بررسی استفاده می‌شوند و توسط FOLKOOP ذخیره نمی‌شوند.',descriptionRequired:'ابتدا مشکل را توضیح دهید.',locating:'در حال دریافت موقعیت…',checking:'در حال بررسی مسئول راه…',recipient:'گیرنده رسمی درست',stateText:'این بخش راه دولتی است و Trafikverket آن را مدیریت می‌کند.',municipalText:'این بخش راه شهرداری است و شهرداری یوتبری آن را مدیریت می‌کند.',privateText:'این یک راه خصوصی است. معمولاً با انجمن راه، samfällighet یا مالک مربوط تماس بگیرید.',open:'باز کردن گزارش رسمی',copyText:'کپی توضیحات',copyCoords:'کپی مختصات GPS',copied:'کپی شد',copyFailed:'کپی خودکار ممکن نبود.',notSent:'چیزی ارسال نشده است. شما خودتان آن را در سرویس رسمی بررسی و ارسال می‌کنید.',photo:'پس از باز کردن سرویس رسمی، عکس‌ها را همان‌جا اضافه کنید.',acuteState:'خطر فوری در راه دولتی: با Trafikverket به شماره 0771-921 921 تماس بگیرید.',acuteMunicipal:'خطر فوری در خیابان یا مکان شهرداری: با شهرداری یوتبری به شماره 031-365 00 00 تماس بگیرید.',unsupported:'FOLKOOP هنوز مسیر گزارش مستقیم برای این مسئول راه ندارد.',placeLabel:'مکان یا نشانی (اختیاری)',descriptionLabel:'مشکل را توضیح دهید'},
  fi:{liveTitle:'Tie, katu tai pyörätie',liveIntro:'Kuvaa vika. FOLKOOP tarkistaa tienpitäjän NVDB:stä ja ohjaa oikealle viralliselle vastaanottajalle.',route:'Käytä sijaintiani ja etsi vastaanottaja',privacy:'Sijaintia ja tekstiä käytetään vain selaimessa tähän tarkistukseen eikä FOLKOOP tallenna niitä.',descriptionRequired:'Kuvaa ongelma ensin.',locating:'Haetaan sijaintia…',checking:'Tarkistetaan tienpitäjää…',recipient:'Oikea virallinen vastaanottaja',stateText:'Tämä tieosuus on valtion tie ja Trafikverket vastaa siitä.',municipalText:'Tämä tieosuus on kunnallinen ja Göteborgin kaupunki vastaa siitä.',privateText:'Tämä on yksityistie. Ota yleensä yhteys tiekuntaan, yhteisomistusyhdistykseen tai kiinteistönomistajaan.',open:'Avaa virallinen vikailmoitus',copyText:'Kopioi kuvaus',copyCoords:'Kopioi GPS-koordinaatit',copied:'Kopioitu',copyFailed:'Automaattinen kopiointi epäonnistui.',notSent:'Mitään ei ole lähetetty. Tarkistat ja lähetät ilmoituksen itse virallisessa palvelussa.',photo:'Lisää kuvat virallisessa palvelussa sen avaamisen jälkeen.',acuteState:'Välitön vaara valtion tiellä: soita Trafikverket 0771-921 921.',acuteMunicipal:'Välitön vaara kunnallisella kadulla tai paikalla: soita Göteborgin kaupunki 031-365 00 00.',unsupported:'FOLKOOPissa ei vielä ole suoraa ilmoitusreittiä tälle tienpitäjälle.',placeLabel:'Paikka tai osoite (valinnainen)',descriptionLabel:'Kuvaa vika'},
  bs:{liveTitle:'Cesta, ulica ili biciklistička staza',liveIntro:'Opiši problem. FOLKOOP provjerava upravljača ceste u NVDB-u i vodi te do odgovarajućeg službenog primaoca.',route:'Koristi moju lokaciju i pronađi primaoca',privacy:'Lokacija i tekst koriste se samo u pregledniku za ovu provjeru i FOLKOOP ih ne čuva.',descriptionRequired:'Prvo opiši problem.',locating:'Dohvaćam lokaciju…',checking:'Provjeravam upravljača ceste…',recipient:'Odgovarajući službeni primalac',stateText:'Ova dionica je državna i njome upravlja Trafikverket.',municipalText:'Ova dionica je općinska i njome upravlja Grad Göteborg.',privateText:'Ovo je privatna cesta. Obično se kontaktira cestovna udruga, zajednica ili vlasnik nekretnine.',open:'Otvori službenu prijavu',copyText:'Kopiraj opis',copyCoords:'Kopiraj GPS koordinate',copied:'Kopirano',copyFailed:'Automatsko kopiranje nije uspjelo.',notSent:'Ništa nije poslano. Ti pregledavaš i šalješ prijavu u službenoj usluzi.',photo:'Fotografije dodaj u službenoj usluzi nakon otvaranja.',acuteState:'Hitna opasnost na državnoj cesti: nazovi Trafikverket 0771-921 921.',acuteMunicipal:'Hitna opasnost na općinskoj ulici ili mjestu: nazovi Grad Göteborg 031-365 00 00.',unsupported:'FOLKOOP još nema direktan kanal prijave za ovog upravljača.',placeLabel:'Mjesto ili adresa (nije obavezno)',descriptionLabel:'Opiši problem'},
  ku:{liveTitle:'Rê, kolan an rêya bisîklêtê',liveIntro:'Pirsgirêkê rave bike. FOLKOOP berpirsiyarê rê di NVDB de kontrol dike û te digihîne wergirê fermî yê rast.',route:'Cihê min bi kar bîne û wergirê bibîne',privacy:'Cih û nivîsa te tenê di gerokê de ji bo vê kontrolê tê bikaranîn û FOLKOOP wan nahilîne.',descriptionRequired:'Pêşî pirsgirêkê rave bike.',locating:'Cih tê dîtin…',checking:'Berpirsiyarê rê tê kontrolkirin…',recipient:'Wergirê fermî yê rast',stateText:'Ev beşa rêyê ya dewletê ye û Trafikverket wê rêve dibe.',municipalText:'Ev beşa rêyê ya şaredariyê ye û Göteborgs Stad wê rêve dibe.',privateText:'Ev rêyek taybet e. Bi gelemperî bi komeleya rê, samfällighet an xwediyê milkê re têkilî dayne.',open:'Rapora fermî veke',copyText:'Ravekirinê kopî bike',copyCoords:'Koordînatên GPS kopî bike',copied:'Hate kopîkirin',copyFailed:'Kopîkirina bixweber nehat kirin.',notSent:'Tiştek nehat şandin. Tu bixwe di xizmeta fermî de kontrol û şandinê dikî.',photo:'Piştî vekirina xizmeta fermî wêneyan li wir zêde bike.',acuteState:'Xetera lezgîn li rêya dewletê: Trafikverket 0771-921 921.',acuteMunicipal:'Xetera lezgîn li kolan an cihê şaredariyê: Göteborgs Stad 031-365 00 00.',unsupported:'FOLKOOP hîn rêyek rasterast a raporkirinê ji bo vî berpirsiyarî tune.',placeLabel:'Cih an navnîşan (vebijarkî)',descriptionLabel:'Pirsgirêkê rave bike'},
  es:{liveTitle:'Carretera, calle o carril bici',liveIntro:'Describe el problema. FOLKOOP comprueba el responsable de la vía en NVDB y te dirige al destinatario oficial correcto.',route:'Usar mi ubicación y encontrar destinatario',privacy:'Tu ubicación y texto se usan solo en el navegador para esta comprobación y FOLKOOP no los guarda.',descriptionRequired:'Describe primero el problema.',locating:'Obteniendo ubicación…',checking:'Comprobando responsable de la vía…',recipient:'Destinatario oficial correcto',stateText:'Este tramo es estatal y lo gestiona Trafikverket.',municipalText:'Este tramo es municipal y lo gestiona el Ayuntamiento de Gotemburgo.',privateText:'Esta es una vía privada. Normalmente debes contactar con la asociación vial, comunidad o propietario correspondiente.',open:'Abrir aviso oficial',copyText:'Copiar descripción',copyCoords:'Copiar coordenadas GPS',copied:'Copiado',copyFailed:'No se pudo copiar automáticamente.',notSent:'No se ha enviado nada. Tú revisas y envías el aviso en el servicio oficial.',photo:'Añade las fotos en el servicio oficial después de abrirlo.',acuteState:'Peligro urgente en carretera estatal: llama a Trafikverket 0771-921 921.',acuteMunicipal:'Peligro urgente en calle o lugar municipal: llama al Ayuntamiento de Gotemburgo 031-365 00 00.',unsupported:'FOLKOOP aún no tiene un canal directo para este responsable.',placeLabel:'Lugar o dirección (opcional)',descriptionLabel:'Describe el problema'},
  ru:{liveTitle:'Дорога, улица или велодорожка',liveIntro:'Опиши проблему. FOLKOOP проверит владельца дороги по NVDB и направит к правильному официальному получателю.',route:'Использовать мою позицию и найти получателя',privacy:'Позиция и текст используются только в браузере для этой проверки и не сохраняются FOLKOOP.',descriptionRequired:'Сначала опиши проблему.',locating:'Определяю позицию…',checking:'Проверяю владельца дороги…',recipient:'Правильный официальный получатель',stateText:'Этот участок дороги государственный, за него отвечает Trafikverket.',municipalText:'Этот участок дороги муниципальный, за него отвечает Göteborgs Stad.',privateText:'Это частная дорога. Обычно нужно связаться с дорожным объединением, samfällighetsförening или соответствующим собственником.',open:'Открыть официальную felanmälan',copyText:'Скопировать описание',copyCoords:'Скопировать GPS-координаты',copied:'Скопировано',copyFailed:'Не удалось скопировать автоматически.',notSent:'Ничего не отправлено. Ты сам проверяешь и отправляешь обращение в официальном сервисе.',photo:'Фото добавишь уже в официальном сервисе после его открытия.',acuteState:'Срочная опасность на государственной дороге: Trafikverket 0771-921 921.',acuteMunicipal:'Срочная опасность на муниципальной улице или месте: Göteborgs Stad 031-365 00 00.',unsupported:'Для этого владельца дороги FOLKOOP пока не подключил прямую форму обращения.',placeLabel:'Место или адрес (необязательно)',descriptionLabel:'Опиши проблему'},
  uk:{liveTitle:'Дорога, вулиця або велодоріжка',liveIntro:'Опишіть проблему. FOLKOOP перевірить власника дороги через NVDB і направить до правильного офіційного отримувача.',route:'Використати мою позицію та знайти отримувача',privacy:'Позиція й текст використовуються лише в браузері для цієї перевірки та не зберігаються FOLKOOP.',descriptionRequired:'Спочатку опишіть проблему.',locating:'Визначаю позицію…',checking:'Перевіряю власника дороги…',recipient:'Правильний офіційний отримувач',stateText:'Ця ділянка дороги державна, за неї відповідає Trafikverket.',municipalText:'Ця ділянка дороги муніципальна, за неї відповідає Göteborgs Stad.',privateText:'Це приватна дорога. Зазвичай потрібно звернутися до дорожнього об’єднання, samfällighetsförening або відповідного власника.',open:'Відкрити офіційну felanmälan',copyText:'Скопіювати опис',copyCoords:'Скопіювати GPS-координати',copied:'Скопійовано',copyFailed:'Не вдалося скопіювати автоматично.',notSent:'Нічого не надіслано. Ви самі перевіряєте й надсилаєте звернення в офіційному сервісі.',photo:'Фото додайте вже в офіційному сервісі після його відкриття.',acuteState:'Негайна небезпека на державній дорозі: Trafikverket 0771-921 921.',acuteMunicipal:'Негайна небезпека на муніципальній вулиці або місці: Göteborgs Stad 031-365 00 00.',unsupported:'Для цього власника дороги FOLKOOP ще не має прямої форми звернення.',placeLabel:'Місце або адреса (необов’язково)',descriptionLabel:'Опишіть проблему'}
};

function rpt(key) {
  return reportMessages[currentLanguage]?.[key] || reportMessages.en[key] || reportMessages.sv[key] || key;
}

const roadMessages = {
  sv: {
    verify:'Kontrollera väghållare vid min position',
    privacy:'Positionen används bara för denna kontroll och sparas inte.',
    locating:'Hämtar position…',
    checking:'Kontrollerar NVDB…',
    state:'Statlig väg', municipal:'Kommunal väg', private:'Enskild väg',
    responsible:'Ansvarig väghållare',
    source:'Trafikverket / NVDB NetInfo',
    sourceLink:'Om väghållaransvar',
    mapLink:'Kontrollera på NVDB-kartan',
    reportLink:'Öppna officiell felanmälan',
    verified:'Kontrollerat mot aktuell NVDB-data',
    distance:'Avstånd till väg', accuracy:'Platsnoggrannhet',
    ambiguous:'Flera vägar med olika väghållare ligger mycket nära punkten. Resultatet bör kontrolleras på NVDB-kartan.',
    inaccurate:'Din platsnoggrannhet är låg. Kontrollera resultatet på kartan innan du skickar en felanmälan.',
    noRoad:'Ingen säker väg hittades nära din position. Flytta närmare vägen och försök igen.',
    denied:'FOLKOOP fick inte tillgång till din position.',
    unavailable:'Positionen kunde inte bestämmas.',
    serviceError:'NVDB kunde inte kontrolleras just nu. Försök igen senare.',
    stateExplain:'Trafikverket ansvarar för den här statliga vägsträckan.',
    municipalExplain:'Kommunen ansvarar för den här vägsträckan.',
    privateExplain:'Enskilda vägar förvaltas normalt av en vägförening, samfällighetsförening eller enskild fastighetsägare.'
  },
  en: {
    verify:'Check road owner at my location',
    privacy:'Your location is used only for this check and is not stored.',
    locating:'Getting location…', checking:'Checking NVDB…',
    state:'State road', municipal:'Municipal road', private:'Private road',
    responsible:'Responsible road authority', source:'Trafikverket / NVDB NetInfo',
    sourceLink:'About road responsibility', mapLink:'Check on the NVDB map', reportLink:'Open official fault report',
    verified:'Checked against current NVDB data', distance:'Distance to road', accuracy:'Location accuracy',
    ambiguous:'Roads with different owners are very close to this point. Verify the result on the NVDB map.',
    inaccurate:'Your location accuracy is low. Verify the result on the map before reporting.',
    noRoad:'No reliable road match was found nearby. Move closer to the road and try again.',
    denied:'FOLKOOP was not allowed to access your location.', unavailable:'Your location could not be determined.',
    serviceError:'NVDB could not be checked right now. Try again later.',
    stateExplain:'Trafikverket is responsible for this state road section.',
    municipalExplain:'The municipality is responsible for this road section.',
    privateExplain:'Private roads are normally managed by a road association, joint property association or private property owner.'
  },
  ar:{verify:'تحقق من مسؤول الطريق في موقعي',privacy:'يُستخدم موقعك لهذا التحقق فقط ولا يتم حفظه.',locating:'جارٍ تحديد الموقع…',checking:'جارٍ التحقق من NVDB…',state:'طريق حكومي',municipal:'طريق بلدي',private:'طريق خاص',responsible:'الجهة المسؤولة عن الطريق',source:'Trafikverket / NVDB NetInfo',sourceLink:'حول مسؤولية الطرق',mapLink:'تحقق على خريطة NVDB',reportLink:'افتح البلاغ الرسمي',verified:'تم التحقق من بيانات NVDB الحالية',distance:'المسافة إلى الطريق',accuracy:'دقة الموقع',ambiguous:'توجد طرق بجهات مسؤولة مختلفة قريبة جدًا من هذه النقطة. تحقق من النتيجة على خريطة NVDB.',inaccurate:'دقة موقعك منخفضة. تحقق من النتيجة على الخريطة قبل الإبلاغ.',noRoad:'لم يتم العثور على طريق موثوق قريب. اقترب من الطريق وحاول مجددًا.',denied:'لم يُسمح لـ FOLKOOP بالوصول إلى موقعك.',unavailable:'تعذر تحديد موقعك.',serviceError:'تعذر التحقق من NVDB الآن. حاول لاحقًا.',stateExplain:'Trafikverket مسؤول عن هذا الجزء من الطريق الحكومي.',municipalExplain:'البلدية مسؤولة عن هذا الجزء من الطريق.',privateExplain:'تُدار الطرق الخاصة عادةً بواسطة جمعية طرق أو جمعية ملكية مشتركة أو مالك عقار خاص.'},
  so:{verify:'Hubi cidda waddada ka masuulka ah meesha aan joogo',privacy:'Goobtaada waxaa loo adeegsadaa kaliya hubintan mana la kaydiyo.',locating:'Goobta ayaa la helayaa…',checking:'NVDB ayaa la hubinayaa…',state:'Waddo qaran',municipal:'Waddo degmo',private:'Waddo gaar loo leeyahay',responsible:'Masuulka waddada',source:'Trafikverket / NVDB NetInfo',sourceLink:'Masuuliyadda waddooyinka',mapLink:'Ka hubi khariidadda NVDB',reportLink:'Fur warbixinta rasmiga ah',verified:'Waxaa lagu hubiyey xogta NVDB ee hadda',distance:'Masaafada waddada',accuracy:'Saxnaanta goobta',ambiguous:'Waddooyin ay masuuliyiin kala duwan leeyihiin ayaa aad ugu dhow goobtan. Ka hubi khariidadda NVDB.',inaccurate:'Saxnaanta goobtaadu way hooseysaa. Ka hubi khariidadda ka hor intaadan warbixin dirin.',noRoad:'Waddo la hubo lagama helin meel dhow. U dhowow waddada oo mar kale isku day.',denied:'FOLKOOP looma oggolaan goobtaada.',unavailable:'Goobtaada lama go’aamin karin.',serviceError:'NVDB hadda lama hubin karo. Mar dambe isku day.',stateExplain:'Trafikverket ayaa masuul ka ah qaybtan waddada qaranka.',municipalExplain:'Degmada ayaa masuul ka ah qaybtan waddada.',privateExplain:'Waddooyinka gaarka ah badanaa waxaa maamula urur waddo, samfällighet ama milkiile gaar ah.'},
  fa:{verify:'مسئول راه را در موقعیت من بررسی کن',privacy:'موقعیت شما فقط برای این بررسی استفاده می‌شود و ذخیره نمی‌شود.',locating:'در حال دریافت موقعیت…',checking:'در حال بررسی NVDB…',state:'راه دولتی',municipal:'راه شهرداری',private:'راه خصوصی',responsible:'مسئول نگهداری راه',source:'Trafikverket / NVDB NetInfo',sourceLink:'درباره مسئولیت راه',mapLink:'بررسی در نقشه NVDB',reportLink:'باز کردن گزارش رسمی',verified:'با داده‌های فعلی NVDB بررسی شد',distance:'فاصله تا راه',accuracy:'دقت موقعیت',ambiguous:'چند راه با مسئولان متفاوت بسیار نزدیک این نقطه هستند. نتیجه را در نقشه NVDB بررسی کنید.',inaccurate:'دقت موقعیت پایین است. پیش از گزارش، نتیجه را در نقشه بررسی کنید.',noRoad:'راه مطمئنی در نزدیکی پیدا نشد. به راه نزدیک‌تر شوید و دوباره امتحان کنید.',denied:'اجازه دسترسی به موقعیت به FOLKOOP داده نشد.',unavailable:'موقعیت قابل تعیین نبود.',serviceError:'NVDB فعلاً قابل بررسی نیست. بعداً دوباره تلاش کنید.',stateExplain:'Trafikverket مسئول این بخش از راه دولتی است.',municipalExplain:'شهرداری مسئول این بخش از راه است.',privateExplain:'راه‌های خصوصی معمولاً توسط انجمن راه، samfällighet یا مالک خصوصی اداره می‌شوند.'},
  fi:{verify:'Tarkista tienpitäjä sijainnistani',privacy:'Sijaintia käytetään vain tähän tarkistukseen eikä sitä tallenneta.',locating:'Haetaan sijaintia…',checking:'Tarkistetaan NVDB:tä…',state:'Valtion tie',municipal:'Kunnallinen tie',private:'Yksityistie',responsible:'Tienpitäjä',source:'Trafikverket / NVDB NetInfo',sourceLink:'Tienpitovastuusta',mapLink:'Tarkista NVDB-kartalta',reportLink:'Avaa virallinen vikailmoitus',verified:'Tarkistettu ajantasaisesta NVDB-datasta',distance:'Etäisyys tiehen',accuracy:'Sijainnin tarkkuus',ambiguous:'Pisteen lähellä on eri tienpitäjien teitä. Tarkista tulos NVDB-kartalta.',inaccurate:'Sijainnin tarkkuus on heikko. Tarkista tulos kartalta ennen ilmoitusta.',noRoad:'Läheltä ei löytynyt varmaa tieosuutta. Siirry lähemmäs tietä ja yritä uudelleen.',denied:'FOLKOOP ei saanut käyttää sijaintiasi.',unavailable:'Sijaintia ei voitu määrittää.',serviceError:'NVDB:tä ei voitu tarkistaa juuri nyt. Yritä myöhemmin.',stateExplain:'Trafikverket vastaa tästä valtion tieosuudesta.',municipalExplain:'Kunta vastaa tästä tieosuudesta.',privateExplain:'Yksityisteitä hallinnoi yleensä tiekunta, yhteisomistusalue tai yksityinen maanomistaja.'},
  bs:{verify:'Provjeri upravljača ceste na mojoj lokaciji',privacy:'Lokacija se koristi samo za ovu provjeru i ne čuva se.',locating:'Dohvaćam lokaciju…',checking:'Provjeravam NVDB…',state:'Državna cesta',municipal:'Općinska cesta',private:'Privatna cesta',responsible:'Odgovorni upravljač ceste',source:'Trafikverket / NVDB NetInfo',sourceLink:'O odgovornosti za ceste',mapLink:'Provjeri na NVDB karti',reportLink:'Otvori službenu prijavu',verified:'Provjereno prema aktualnim NVDB podacima',distance:'Udaljenost do ceste',accuracy:'Preciznost lokacije',ambiguous:'Vrlo blizu ove tačke nalaze se ceste s različitim upravljačima. Provjeri rezultat na NVDB karti.',inaccurate:'Preciznost lokacije je niska. Provjeri rezultat na karti prije prijave.',noRoad:'U blizini nije pronađena pouzdana cesta. Priđi bliže cesti i pokušaj ponovno.',denied:'FOLKOOP nije dobio pristup tvojoj lokaciji.',unavailable:'Lokacija se nije mogla odrediti.',serviceError:'NVDB se trenutno ne može provjeriti. Pokušaj kasnije.',stateExplain:'Trafikverket je odgovoran za ovu državnu dionicu.',municipalExplain:'Općina je odgovorna za ovu dionicu.',privateExplain:'Privatnim cestama obično upravlja cestovna udruga, zajednica ili privatni vlasnik.'},
  ku:{verify:'Berpirsiyarê rê li cihê min kontrol bike',privacy:'Cihê te tenê ji bo vê kontrolê tê bikaranîn û nayê hilanîn.',locating:'Cih tê dîtin…',checking:'NVDB tê kontrolkirin…',state:'Rêya dewletê',municipal:'Rêya şaredariyê',private:'Rêya taybet',responsible:'Berpirsiyarê rê',source:'Trafikverket / NVDB NetInfo',sourceLink:'Derbarê berpirsiyariya rêyan',mapLink:'Li nexşeya NVDB kontrol bike',reportLink:'Rapora fermî veke',verified:'Bi daneyên nû yên NVDB hate kontrolkirin',distance:'Dûrbûna ji rê',accuracy:'Rastiya cihê',ambiguous:'Li nêzî vê xalê rêyên bi berpirsiyarên cuda hene. Encamê li nexşeya NVDB kontrol bike.',inaccurate:'Rastiya cihê kêm e. Berî raporkirinê encamê li nexşeyê kontrol bike.',noRoad:'Rêyek ewle li nêzî nehat dîtin. Nêzî rê bibe û dîsa biceribîne.',denied:'Destûra gihîştina cihê ji FOLKOOP re nehat dayîn.',unavailable:'Cih nehat diyarkirin.',serviceError:'NVDB niha nayê kontrolkirin. Paşê dîsa biceribîne.',stateExplain:'Trafikverket ji vê beşa rêya dewletê berpirsiyar e.',municipalExplain:'Şaredarî ji vê beşa rêyê berpirsiyar e.',privateExplain:'Rêyên taybet bi gelemperî ji aliyê komeleya rê, samfällighet an xwediyê taybet ve têne rêvebirin.'},
  es:{verify:'Comprobar responsable de la vía en mi ubicación',privacy:'Tu ubicación se usa solo para esta comprobación y no se guarda.',locating:'Obteniendo ubicación…',checking:'Consultando NVDB…',state:'Carretera estatal',municipal:'Vía municipal',private:'Vía privada',responsible:'Responsable de la vía',source:'Trafikverket / NVDB NetInfo',sourceLink:'Sobre la responsabilidad vial',mapLink:'Comprobar en el mapa NVDB',reportLink:'Abrir aviso oficial',verified:'Comprobado con datos actuales de NVDB',distance:'Distancia a la vía',accuracy:'Precisión de ubicación',ambiguous:'Hay vías con responsables distintos muy cerca de este punto. Comprueba el resultado en el mapa NVDB.',inaccurate:'La precisión de tu ubicación es baja. Comprueba el resultado en el mapa antes de informar.',noRoad:'No se encontró una vía fiable cerca. Acércate a la vía e inténtalo de nuevo.',denied:'FOLKOOP no obtuvo permiso para acceder a tu ubicación.',unavailable:'No se pudo determinar tu ubicación.',serviceError:'No se puede consultar NVDB ahora. Inténtalo más tarde.',stateExplain:'Trafikverket es responsable de este tramo estatal.',municipalExplain:'El municipio es responsable de este tramo.',privateExplain:'Las vías privadas normalmente son gestionadas por una asociación vial, una comunidad de propietarios o un propietario privado.'},
  ru:{verify:'Проверить ответственного за дорогу по моей позиции',privacy:'Позиция используется только для этой проверки и не сохраняется.',locating:'Определяю позицию…',checking:'Проверяю NVDB…',state:'Государственная дорога',municipal:'Муниципальная дорога',private:'Частная дорога',responsible:'Ответственный за дорогу',source:'Trafikverket / NVDB NetInfo',sourceLink:'Об ответственности за дороги',mapLink:'Проверить на карте NVDB',reportLink:'Открыть официальную форму',verified:'Проверено по актуальным данным NVDB',distance:'Расстояние до дороги',accuracy:'Точность позиции',ambiguous:'Рядом с этой точкой проходят дороги с разными ответственными. Проверь результат на карте NVDB.',inaccurate:'Точность позиции низкая. Перед отправкой обращения проверь результат на карте.',noRoad:'Надёжно определить ближайшую дорогу не удалось. Подойди ближе к дороге и попробуй снова.',denied:'FOLKOOP не получил доступ к позиции.',unavailable:'Не удалось определить позицию.',serviceError:'Сейчас не удалось проверить NVDB. Попробуй позже.',stateExplain:'За этот участок государственной дороги отвечает Trafikverket.',municipalExplain:'За этот участок дороги отвечает муниципалитет.',privateExplain:'Частными дорогами обычно управляет дорожное объединение, samfällighetsförening или частный собственник.'},
  uk:{verify:'Перевірити відповідального за дорогу за моєю позицією',privacy:'Позиція використовується лише для цієї перевірки й не зберігається.',locating:'Визначаю позицію…',checking:'Перевіряю NVDB…',state:'Державна дорога',municipal:'Муніципальна дорога',private:'Приватна дорога',responsible:'Відповідальний за дорогу',source:'Trafikverket / NVDB NetInfo',sourceLink:'Про відповідальність за дороги',mapLink:'Перевірити на карті NVDB',reportLink:'Відкрити офіційну форму',verified:'Перевірено за актуальними даними NVDB',distance:'Відстань до дороги',accuracy:'Точність позиції',ambiguous:'Поруч із цією точкою проходять дороги з різними відповідальними. Перевірте результат на карті NVDB.',inaccurate:'Точність позиції низька. Перед надсиланням звернення перевірте результат на карті.',noRoad:'Не вдалося надійно визначити найближчу дорогу. Підійдіть ближче до дороги та спробуйте знову.',denied:'FOLKOOP не отримав доступ до позиції.',unavailable:'Не вдалося визначити позицію.',serviceError:'Зараз не вдалося перевірити NVDB. Спробуйте пізніше.',stateExplain:'За цю ділянку державної дороги відповідає Trafikverket.',municipalExplain:'За цю ділянку дороги відповідає муніципалітет.',privateExplain:'Приватними дорогами зазвичай керує дорожнє об’єднання, samfällighetsförening або приватний власник.'}
};

function rt(key) {
  return roadMessages[currentLanguage]?.[key] || roadMessages.en[key] || roadMessages.sv[key] || key;
}

function detectInitialLanguage() {
  const saved = FolkoopCityCore.storage.get('folkoop-language');
  if (supportedLanguages.includes(saved)) return saved;
  const browser = (navigator.language || 'sv').toLowerCase().split('-')[0];
  return supportedLanguages.includes(browser) ? browser : 'sv';
}

let currentLanguage = detectInitialLanguage();

const muraCityCopy={
  en:{pilot:'',eyebrow:'Göteborg · Mura',status:'Official sources and useful local routes',responsibilityHelp:'Describe the issue in ordinary words. Use the official source before submitting anything.',demoNotVerified:'Preliminary route — verify it in the official source.',addPhoto:'Add photo',noRealReport:'Nothing is submitted automatically.',earlyPrototype:'FOLKOOP helps prepare the route; the official service handles the actual case.',nearHelp:'Open local plans and official information around Göteborg.',demoLiveLater:'Reference information',demo:'Reference',nationalDecisionSource:'Sveriges riksdag'},
  sv:{pilot:'',eyebrow:'Göteborg · Mura',status:'Officiella källor och användbara lokala vägar',responsibilityHelp:'Beskriv problemet med vanliga ord. Kontrollera den officiella källan innan du skickar något.',demoNotVerified:'Preliminär väg — kontrollera i den officiella källan.',addPhoto:'Lägg till foto',noRealReport:'Inget skickas automatiskt.',earlyPrototype:'FOLKOOP hjälper till att förbereda vägen; det officiella systemet hanterar ärendet.',nearHelp:'Öppna lokala planer och officiell information runt Göteborg.',demoLiveLater:'Referensinformation',demo:'Referens',nationalDecisionSource:'Sveriges riksdag'},
  ru:{pilot:'',eyebrow:'Göteborg · Мура',status:'Официальные источники и полезные городские маршруты',responsibilityHelp:'Опиши проблему обычными словами. Перед отправкой проверь официальный источник.',demoNotVerified:'Предварительный маршрут — проверь его в официальном источнике.',addPhoto:'Добавить фото',noRealReport:'Ничего не отправляется автоматически.',earlyPrototype:'FOLKOOP помогает подготовить маршрут; само обращение оформляется в официальном сервисе.',nearHelp:'Открытые планы и официальная информация по Göteborg.',demoLiveLater:'Справочная информация',demo:'Справочно',nationalDecisionSource:'Sveriges riksdag'}
};
// Mura's City uses the official-source voice rather than prototype/demo chrome
// in each of the eight additional interface languages.
Object.assign(muraCityCopy, {
  "es": {
    "pilot": "",
    "eyebrow": "Göteborg · Mura",
    "status": "Fuentes oficiales y rutas útiles para Göteborg",
    "responsibilityHelp": "Describe el problema con tus palabras. Comprueba la fuente oficial antes de enviar nada.",
    "demoNotVerified": "Ruta preliminar: compruébala en la fuente oficial.",
    "addPhoto": "Añadir foto",
    "noRealReport": "No se envía nada automáticamente.",
    "earlyPrototype": "FOLKOOP te orienta; la autoridad correspondiente gestiona el expediente.",
    "nearHelp": "Explora planes locales e información oficial de Göteborg.",
    "demoLiveLater": "Información de referencia",
    "demo": "Referencia",
    "nationalDecisionSource": "Sveriges riksdag"
  },
  "uk": {
    "pilot": "",
    "eyebrow": "Göteborg · Mura",
    "status": "Офіційні джерела та корисні маршрути Гетеборга",
    "responsibilityHelp": "Опиши проблему звичайними словами. Перед надсиланням перевір офіційне джерело.",
    "demoNotVerified": "Попередній маршрут — перевір в офіційному джерелі.",
    "addPhoto": "Додати фото",
    "noRealReport": "Нічого не надсилається автоматично.",
    "earlyPrototype": "FOLKOOP підказує маршрут; саме звернення опрацьовує відповідна установа.",
    "nearHelp": "Переглянь місцеві плани та офіційну інформацію Гетеборга.",
    "demoLiveLater": "Довідкова інформація",
    "demo": "Довідка",
    "nationalDecisionSource": "Sveriges riksdag"
  },
  "fi": {
    "pilot": "",
    "eyebrow": "Göteborg · Mura",
    "status": "Viralliset lähteet ja hyödylliset paikalliset palvelureitit",
    "responsibilityHelp": "Kuvaile asia omin sanoin. Tarkista virallinen lähde ennen lähettämistä.",
    "demoNotVerified": "Alustava reitti – tarkista virallisesta lähteestä.",
    "addPhoto": "Lisää kuva",
    "noRealReport": "Mitään ei lähetetä automaattisesti.",
    "earlyPrototype": "FOLKOOP auttaa löytämään oikean kanavan; viranomainen käsittelee asian.",
    "nearHelp": "Tutustu Göteborgin paikallisiin suunnitelmiin ja virallisiin tietoihin.",
    "demoLiveLater": "Lähdetiedot",
    "demo": "Lähde",
    "nationalDecisionSource": "Sveriges riksdag"
  },
  "bs": {
    "pilot": "",
    "eyebrow": "Göteborg · Mura",
    "status": "Službeni izvori i korisni lokalni putevi",
    "responsibilityHelp": "Opiši problem svojim riječima. Provjeri službeni izvor prije slanja.",
    "demoNotVerified": "Preliminarni put – provjeri ga u službenom izvoru.",
    "addPhoto": "Dodaj fotografiju",
    "noRealReport": "Ništa se ne šalje automatski.",
    "earlyPrototype": "FOLKOOP pomaže pronaći put; nadležni organ vodi stvarni postupak.",
    "nearHelp": "Otvori lokalne planove i službene informacije za Göteborg.",
    "demoLiveLater": "Referentne informacije",
    "demo": "Referenca",
    "nationalDecisionSource": "Sveriges riksdag"
  },
  "ar": {
    "pilot": "",
    "eyebrow": "Göteborg · Mura",
    "status": "مصادر رسمية ومسارات محلية مفيدة في يوتيبوري",
    "responsibilityHelp": "صِف المشكلة بكلماتك. تحقّق من المصدر الرسمي قبل إرسال أي شيء.",
    "demoNotVerified": "مسار أولي — تحقّق منه لدى المصدر الرسمي.",
    "addPhoto": "إضافة صورة",
    "noRealReport": "لا يُرسل أي شيء تلقائيًا.",
    "earlyPrototype": "يساعد FOLKOOP في إيجاد المسار؛ الجهة الرسمية هي التي تتولى المعاملة.",
    "nearHelp": "افتح الخطط المحلية والمعلومات الرسمية في يوتيبوري.",
    "demoLiveLater": "معلومات مرجعية",
    "demo": "مرجع",
    "nationalDecisionSource": "Sveriges riksdag"
  },
  "fa": {
    "pilot": "",
    "eyebrow": "Göteborg · Mura",
    "status": "منابع رسمی و مسیرهای مفید محلی در یوتبری",
    "responsibilityHelp": "مشکل را با زبان خودت توضیح بده. پیش از ارسال، منبع رسمی را بررسی کن.",
    "demoNotVerified": "مسیر اولیه است؛ در منبع رسمی بررسی کن.",
    "addPhoto": "افزودن عکس",
    "noRealReport": "هیچ چیز خودکار ارسال نمی‌شود.",
    "earlyPrototype": "FOLKOOP مسیر را نشان می‌دهد؛ مرجع رسمی مسئول رسیدگی است.",
    "nearHelp": "برنامه‌های محلی و اطلاعات رسمی یوتبری را ببین.",
    "demoLiveLater": "اطلاعات مرجع",
    "demo": "مرجع",
    "nationalDecisionSource": "Sveriges riksdag"
  },
  "so": {
    "pilot": "",
    "eyebrow": "Göteborg · Mura",
    "status": "Ilo rasmi ah iyo waddooyin adeeg oo waxtar leh Göteborg",
    "responsibilityHelp": "Dhibaatada ku sharax erayadaada. Hubi isha rasmiga ah ka hor dirista.",
    "demoNotVerified": "Waddo horudhac ah — ka hubi isha rasmiga ah.",
    "addPhoto": "Ku dar sawir",
    "noRealReport": "Wax si toos ah looma diro.",
    "earlyPrototype": "FOLKOOP wuxuu tilmaamaa jidka; hay’adda rasmiga ah ayaa qaabilsan dacwadda.",
    "nearHelp": "Eeg qorshayaasha deegaanka iyo xogta rasmiga ah ee Göteborg.",
    "demoLiveLater": "Xog tixraac ah",
    "demo": "Tixraac",
    "nationalDecisionSource": "Sveriges riksdag"
  },
  "ku": {
    "pilot": "",
    "eyebrow": "Göteborg · Mura",
    "status": "Çavkaniyên fermî û rêyên herêmî yên bikêr li Göteborg",
    "responsibilityHelp": "Pirsgirêkê bi gotinên xwe rave bike. Berî şandinê çavkaniya fermî kontrol bike.",
    "demoNotVerified": "Rêya destpêkê ye — li çavkaniya fermî kontrol bike.",
    "addPhoto": "Wêne zêde bike",
    "noRealReport": "Tiştek bixwe nayê şandin.",
    "earlyPrototype": "FOLKOOP rê nîşan dide; saziya fermî karûbarê birêve dibe.",
    "nearHelp": "Planên herêmî û agahiyên fermî yên Göteborg veke.",
    "demoLiveLater": "Agahiyên referansê",
    "demo": "Referans",
    "nationalDecisionSource": "Sveriges riksdag"
  }
});
function t(key) {
  if(MURA_MODE){
    const mura=muraCityCopy[currentLanguage]?.[key]??muraCityCopy.en[key];
    if(mura!==undefined)return mura;
  }
  return messages[currentLanguage][key] || messages.sv[key] || key;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#039;'
  })[character]);
}

function safeRiksdagenUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'data.riksdagen.se' ? url.href : null;
  } catch {
    return null;
  }
}

function formatDecisionDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return escapeHtml(value);

  try {
    return new Intl.DateTimeFormat(currentLanguage || 'sv', {
      year:'numeric',
      month:'short',
      day:'numeric'
    }).format(date);
  } catch {
    return escapeHtml(value);
  }
}

function icon(name) { return FolkoopCityCore.icon(name); }

const languageNames = {
  sv:'Svenska', en:'English', ar:'العربية', so:'Soomaali', fa:'فارسی', fi:'Suomi',
  bs:'Bosanski / Hrvatski / Srpski', ku:'Kurdî (Kurmancî)', es:'Español', ru:'Русский', uk:'Українська'
};

const APP_VERSION = '0.11.0';
const GITHUB_REPO_URL = 'https://github.com/chup1runov/Folkoop';
const GITHUB_FEEDBACK_URL = 'https://github.com/chup1runov/Folkoop/issues/new?template=pilot-feedback.md';

const pilotMessages = {
  sv:{aboutLabel:'Om FOLKOOP',title:'Om FOLKOOP',intro:'FOLKOOP är ett oberoende civic-tech-projekt som gör det enklare att hitta rätt väg i det offentliga Sverige.',indTitle:'Inte en myndighet',indText:'FOLKOOP är inte en myndighet och representerar inte Göteborgs Stad, Trafikverket eller Sveriges riksdag. Officiella ärenden skickas i respektive myndighets egen tjänst.',privacyTitle:'Integritet',privacy1:'Ingen inloggning eller personnummer krävs i pilotläget.',privacy2:'Position begärs bara när du själv startar en platsbaserad kontroll och sparas inte av FOLKOOP.',privacy3:'Språkval sparas lokalt i webbläsaren. Feedback lämnas bara när du själv väljer att dela den.',sourcesTitle:'Källor',sourcesText:'Livefunktioner använder officiella källor och länkar vidare till originalet.',version:'Version',code:'Publik källkod',feedbackTitle:'Hjälp oss testa',feedbackIntro:'Beskriv kort vad du försökte göra och vad som hände. Inga platsdata läggs till automatiskt.',task:'Vad försökte du göra?',result:'Lyckades du?',yes:'Ja',partly:'Delvis',no:'Nej',notes:'Vad fungerade bra eller dåligt?',share:'Dela feedback',copy:'Kopiera feedback',shared:'Delningsmenyn öppnades.',copied:'Feedback kopierad.',technical:'Rapportera tekniskt fel på GitHub',feedbackPrivacy:'FOLKOOP har ingen feedbackserver. Du väljer själv vart texten skickas.'},
  en:{aboutLabel:'About FOLKOOP',title:'About FOLKOOP',intro:'FOLKOOP is an independent civic-tech project that makes it easier to find the right path through Sweden’s public services.',indTitle:'Not a public authority',indText:'FOLKOOP is not a public authority and does not represent the City of Gothenburg, Trafikverket or the Swedish Parliament. Official cases are submitted in the relevant authority’s own service.',privacyTitle:'Privacy',privacy1:'No account or personal identity number is required in the pilot.',privacy2:'Location is requested only when you start a location-based check and is not stored by FOLKOOP.',privacy3:'Language choice is stored locally in the browser. Feedback leaves the browser only when you choose to share it.',sourcesTitle:'Sources',sourcesText:'Live features use official sources and link to the original.',version:'Version',code:'Public source code',feedbackTitle:'Help us test',feedbackIntro:'Briefly describe what you tried to do and what happened. No location data is added automatically.',task:'What were you trying to do?',result:'Did it work?',yes:'Yes',partly:'Partly',no:'No',notes:'What worked well or badly?',share:'Share feedback',copy:'Copy feedback',shared:'Share menu opened.',copied:'Feedback copied.',technical:'Report a technical issue on GitHub',feedbackPrivacy:'FOLKOOP has no feedback server. You choose where the text is sent.'},
  ar:{aboutLabel:'حول FOLKOOP',title:'حول FOLKOOP',intro:'FOLKOOP مشروع civic-tech مستقل يساعد على إيجاد الطريق الصحيح في الخدمات العامة السويدية.',indTitle:'ليست جهة حكومية',indText:'FOLKOOP ليست جهة حكومية ولا تمثل بلدية غوتنبرغ أو Trafikverket أو البرلمان السويدي. تُرسل المعاملات الرسمية في خدمة الجهة الرسمية نفسها.',privacyTitle:'الخصوصية',privacy1:'لا يلزم حساب أو رقم شخصي في النسخة التجريبية.',privacy2:'يُطلب الموقع فقط عندما تبدأ بنفسك فحصاً يعتمد على الموقع ولا يحفظه FOLKOOP.',privacy3:'يُحفظ اختيار اللغة محلياً في المتصفح. لا تغادر الملاحظات المتصفح إلا عندما تختار مشاركتها.',sourcesTitle:'المصادر',sourcesText:'تستخدم الوظائف المباشرة مصادر رسمية وتربط بالمصدر الأصلي.',version:'الإصدار',code:'الكود المصدري العام',feedbackTitle:'ساعدنا في الاختبار',feedbackIntro:'صف بإيجاز ما حاولت فعله وما حدث. لا تتم إضافة بيانات الموقع تلقائياً.',task:'ماذا كنت تحاول أن تفعل؟',result:'هل نجح؟',yes:'نعم',partly:'جزئياً',no:'لا',notes:'ما الذي عمل جيداً أو بشكل سيئ؟',share:'مشاركة الملاحظات',copy:'نسخ الملاحظات',shared:'تم فتح قائمة المشاركة.',copied:'تم نسخ الملاحظات.',technical:'الإبلاغ عن مشكلة تقنية على GitHub',feedbackPrivacy:'لا يملك FOLKOOP خادم ملاحظات. أنت تختار أين يتم إرسال النص.'},
  so:{aboutLabel:'Ku saabsan FOLKOOP',title:'Ku saabsan FOLKOOP',intro:'FOLKOOP waa mashruuc civic-tech madax-bannaan oo fududeeya helidda jidka saxda ah ee adeegyada dadweynaha Sweden.',indTitle:'Ma aha hay’ad dowladeed',indText:'FOLKOOP ma aha hay’ad dowladeed mana matasho Göteborgs Stad, Trafikverket ama baarlamaanka Sweden. Arrimaha rasmiga ah waxaa lagu diraa adeegga hay’adda lafteeda.',privacyTitle:'Asturnaanta',privacy1:'Akoon ama personnummer looma baahna tijaabada.',privacy2:'Goobta waxaa la codsadaa oo keliya marka aad bilowdo hubin ku salaysan goobta mana kaydiyo FOLKOOP.',privacy3:'Luqadda waxaa lagu kaydiyaa browser-ka. Feedback-ku wuxuu baxaa oo keliya marka aad doorato inaad wadaagto.',sourcesTitle:'Ilaha',sourcesText:'Qaybaha live-ku waxay isticmaalaan ilo rasmi ah waxayna ku xiraan asalka.',version:'Nooca',code:'Koodka dadweynaha',feedbackTitle:'Naga caawi tijaabada',feedbackIntro:'Si kooban u sheeg waxaad isku dayday iyo waxa dhacay. Goobta si toos ah looguma darin.',task:'Maxaad isku dayaysay?',result:'Ma shaqeysay?',yes:'Haa',partly:'Qayb ahaan',no:'Maya',notes:'Maxaa si fiican ama xun u shaqeeyay?',share:'Wadaag feedback',copy:'Nuqul feedback',shared:'Liiska wadaagista waa furmay.',copied:'Feedback waa la nuqulay.',technical:'Ka warbixi cilad farsamo GitHub',feedbackPrivacy:'FOLKOOP ma laha feedback server. Adiga ayaa dooranaya halka qoraalka loo diro.'},
  fa:{aboutLabel:'درباره FOLKOOP',title:'درباره FOLKOOP',intro:'FOLKOOP یک پروژه مستقل civic-tech است که پیدا کردن مسیر درست در خدمات عمومی سوئد را ساده‌تر می‌کند.',indTitle:'نهاد دولتی نیست',indText:'FOLKOOP نهاد دولتی نیست و نماینده شهرداری یوتبری، Trafikverket یا پارلمان سوئد نیست. امور رسمی در سرویس خود نهاد مربوط ارسال می‌شوند.',privacyTitle:'حریم خصوصی',privacy1:'در نسخه آزمایشی حساب یا personnummer لازم نیست.',privacy2:'موقعیت فقط وقتی درخواست می‌شود که خودتان بررسی مکانی را شروع کنید و توسط FOLKOOP ذخیره نمی‌شود.',privacy3:'انتخاب زبان فقط در مرورگر ذخیره می‌شود. بازخورد فقط وقتی از مرورگر خارج می‌شود که خودتان آن را به اشتراک بگذارید.',sourcesTitle:'منابع',sourcesText:'قابلیت‌های زنده از منابع رسمی استفاده می‌کنند و به منبع اصلی پیوند می‌دهند.',version:'نسخه',code:'کد منبع عمومی',feedbackTitle:'به ما در آزمایش کمک کنید',feedbackIntro:'کوتاه بنویسید چه کاری انجام دادید و چه اتفاقی افتاد. موقعیت به‌طور خودکار اضافه نمی‌شود.',task:'چه کاری می‌خواستید انجام دهید؟',result:'آیا کار کرد؟',yes:'بله',partly:'تا حدی',no:'خیر',notes:'چه چیزی خوب یا بد کار کرد؟',share:'اشتراک بازخورد',copy:'کپی بازخورد',shared:'منوی اشتراک باز شد.',copied:'بازخورد کپی شد.',technical:'گزارش مشکل فنی در GitHub',feedbackPrivacy:'FOLKOOP سرور بازخورد ندارد. شما انتخاب می‌کنید متن کجا ارسال شود.'},
  fi:{aboutLabel:'Tietoa FOLKOOPista',title:'Tietoa FOLKOOPista',intro:'FOLKOOP on itsenäinen civic-tech-hanke, joka helpottaa oikean reitin löytämistä Ruotsin julkisissa palveluissa.',indTitle:'Ei viranomainen',indText:'FOLKOOP ei ole viranomainen eikä edusta Göteborgin kaupunkia, Trafikverketiä tai Ruotsin valtiopäiviä. Viralliset asiat lähetetään viranomaisen omassa palvelussa.',privacyTitle:'Tietosuoja',privacy1:'Pilotissa ei tarvita tiliä tai henkilötunnusta.',privacy2:'Sijaintia pyydetään vain, kun käynnistät sijaintiin perustuvan tarkistuksen, eikä FOLKOOP tallenna sitä.',privacy3:'Kielivalinta tallennetaan selaimeen. Palaute poistuu selaimesta vain, kun päätät jakaa sen.',sourcesTitle:'Lähteet',sourcesText:'Live-toiminnot käyttävät virallisia lähteitä ja linkittävät alkuperäiseen.',version:'Versio',code:'Julkinen lähdekoodi',feedbackTitle:'Auta testaamaan',feedbackIntro:'Kerro lyhyesti mitä yritit tehdä ja mitä tapahtui. Sijaintia ei lisätä automaattisesti.',task:'Mitä yritit tehdä?',result:'Toimiko se?',yes:'Kyllä',partly:'Osittain',no:'Ei',notes:'Mikä toimi hyvin tai huonosti?',share:'Jaa palaute',copy:'Kopioi palaute',shared:'Jakaminen avattiin.',copied:'Palaute kopioitu.',technical:'Ilmoita teknisestä virheestä GitHubissa',feedbackPrivacy:'FOLKOOPissa ei ole palautepalvelinta. Päätät itse, minne teksti lähetetään.'},
  bs:{aboutLabel:'O FOLKOOP-u',title:'O FOLKOOP-u',intro:'FOLKOOP je nezavisni civic-tech projekat koji olakšava pronalaženje pravog puta kroz javne usluge Švedske.',indTitle:'Nije javna institucija',indText:'FOLKOOP nije javna institucija i ne predstavlja Grad Göteborg, Trafikverket ili švedski parlament. Službeni predmeti šalju se kroz službu nadležne institucije.',privacyTitle:'Privatnost',privacy1:'Za pilot nije potreban račun ni personnummer.',privacy2:'Lokacija se traži samo kada pokreneš provjeru prema lokaciji i FOLKOOP je ne čuva.',privacy3:'Izbor jezika čuva se lokalno u pregledniku. Feedback napušta preglednik samo kada ga sam podijeliš.',sourcesTitle:'Izvori',sourcesText:'Live funkcije koriste službene izvore i vode do originala.',version:'Verzija',code:'Javni izvorni kod',feedbackTitle:'Pomozi nam testirati',feedbackIntro:'Ukratko opiši šta si pokušao i šta se desilo. Lokacija se ne dodaje automatski.',task:'Šta si pokušavao?',result:'Je li uspjelo?',yes:'Da',partly:'Djelimično',no:'Ne',notes:'Šta je radilo dobro ili loše?',share:'Podijeli feedback',copy:'Kopiraj feedback',shared:'Otvoren je meni za dijeljenje.',copied:'Feedback kopiran.',technical:'Prijavi tehnički problem na GitHubu',feedbackPrivacy:'FOLKOOP nema feedback server. Ti biraš gdje se tekst šalje.'},
  ku:{aboutLabel:'Derbarê FOLKOOP de',title:'Derbarê FOLKOOP de',intro:'FOLKOOP projeyek civic-tech ya serbixwe ye ku rêya rast di xizmetên giştî yên Swêdê de hêsan dike.',indTitle:'Ne saziyek fermî ye',indText:'FOLKOOP ne saziyek fermî ye û Göteborgs Stad, Trafikverket an parlamentoya Swêdê temsîl nake. Karên fermî di xizmeta saziya têkildar de têne şandin.',privacyTitle:'Taybetî',privacy1:'Di pilotê de hesab an personnummer ne pêwîst e.',privacy2:'Cih tenê dema tu kontrola cihî dest pê dikî tê xwestin û FOLKOOP wê nahilîne.',privacy3:'Hilbijartina ziman di gerokê de tê hilanîn. Feedback tenê dema tu parve dikî derdikeve.',sourcesTitle:'Çavkanî',sourcesText:'Fonksiyonên live çavkaniyên fermî bi kar tînin û girêdana orîjînal didin.',version:'Guherto',code:'Koda çavkaniyê ya giştî',feedbackTitle:'Ji me re test bike',feedbackIntro:'Bi kurtî bêje te çi ceriband û çi qewimî. Dane cihî bixweber nayên zêdekirin.',task:'Te çi dixwest bikî?',result:'Kar kir?',yes:'Erê',partly:'Hinekî',no:'Na',notes:'Çi baş an xerab kar kir?',share:'Feedback parve bike',copy:'Feedback kopî bike',shared:'Menuya parvekirinê vebû.',copied:'Feedback hate kopîkirin.',technical:'Pirsgirêka teknîkî li GitHub rapor bike',feedbackPrivacy:'FOLKOOP servera feedback tune. Tu hilbijêrî nivîs li ku were şandin.'},
  es:{aboutLabel:'Acerca de FOLKOOP',title:'Acerca de FOLKOOP',intro:'FOLKOOP es un proyecto civic-tech independiente que facilita encontrar el camino correcto en los servicios públicos de Suecia.',indTitle:'No es una autoridad pública',indText:'FOLKOOP no es una autoridad pública ni representa al Ayuntamiento de Gotemburgo, Trafikverket o el Parlamento sueco. Los trámites oficiales se envían en el servicio de la autoridad correspondiente.',privacyTitle:'Privacidad',privacy1:'El piloto no requiere cuenta ni número personal.',privacy2:'La ubicación solo se solicita cuando inicias una comprobación basada en la ubicación y FOLKOOP no la guarda.',privacy3:'El idioma se guarda localmente en el navegador. El feedback solo sale del navegador cuando decides compartirlo.',sourcesTitle:'Fuentes',sourcesText:'Las funciones en vivo usan fuentes oficiales y enlazan al original.',version:'Versión',code:'Código fuente público',feedbackTitle:'Ayúdanos a probar',feedbackIntro:'Describe brevemente qué intentaste hacer y qué ocurrió. No se añade ubicación automáticamente.',task:'¿Qué intentabas hacer?',result:'¿Funcionó?',yes:'Sí',partly:'Parcialmente',no:'No',notes:'¿Qué funcionó bien o mal?',share:'Compartir feedback',copy:'Copiar feedback',shared:'Se abrió el menú de compartir.',copied:'Feedback copiado.',technical:'Informar de un problema técnico en GitHub',feedbackPrivacy:'FOLKOOP no tiene servidor de feedback. Tú eliges dónde se envía el texto.'},
  ru:{aboutLabel:'О FOLKOOP',title:'О FOLKOOP',intro:'FOLKOOP — независимый civic-tech проект, который помогает проще находить нужный путь в государственных и муниципальных сервисах Швеции.',indTitle:'Это не государственный орган',indText:'FOLKOOP не является myndighet и не представляет Göteborgs Stad, Trafikverket или Riksdagen. Официальное обращение отправляется только в сервисе соответствующего органа.',privacyTitle:'Приватность',privacy1:'В пилоте не нужен аккаунт или personnummer.',privacy2:'Геопозиция запрашивается только после твоего действия для конкретной проверки и FOLKOOP её не сохраняет.',privacy3:'Выбранный язык хранится локально в браузере. Отзыв покидает браузер только когда ты сам выбираешь его отправить.',sourcesTitle:'Источники',sourcesText:'Live-функции используют официальные источники и всегда ведут к оригиналу.',version:'Версия',code:'Публичный исходный код',feedbackTitle:'Помоги протестировать',feedbackIntro:'Коротко опиши, что пытался сделать и что произошло. Геопозиция в отзыв автоматически не добавляется.',task:'Что ты пытался сделать?',result:'Получилось?',yes:'Да',partly:'Частично',no:'Нет',notes:'Что работало хорошо или плохо?',share:'Поделиться отзывом',copy:'Скопировать отзыв',shared:'Открыто меню отправки.',copied:'Отзыв скопирован.',technical:'Сообщить о технической ошибке на GitHub',feedbackPrivacy:'У FOLKOOP нет сервера отзывов. Ты сам выбираешь, куда отправить текст.'},
  uk:{aboutLabel:'Про FOLKOOP',title:'Про FOLKOOP',intro:'FOLKOOP — незалежний civic-tech проєкт, який допомагає простіше знаходити потрібний шлях у державних і муніципальних сервісах Швеції.',indTitle:'Це не державний орган',indText:'FOLKOOP не є myndighet і не представляє Göteborgs Stad, Trafikverket або Riksdagen. Офіційне звернення надсилається лише в сервісі відповідного органу.',privacyTitle:'Приватність',privacy1:'У пілоті не потрібні акаунт або personnummer.',privacy2:'Геопозиція запитується лише після вашої дії для конкретної перевірки й FOLKOOP її не зберігає.',privacy3:'Обрана мова зберігається локально у браузері. Відгук залишає браузер лише коли ви самі вирішуєте ним поділитися.',sourcesTitle:'Джерела',sourcesText:'Live-функції використовують офіційні джерела й завжди ведуть до оригіналу.',version:'Версія',code:'Публічний вихідний код',feedbackTitle:'Допоможіть протестувати',feedbackIntro:'Коротко опишіть, що намагалися зробити й що сталося. Геопозиція у відгук автоматично не додається.',task:'Що ви намагалися зробити?',result:'Вийшло?',yes:'Так',partly:'Частково',no:'Ні',notes:'Що працювало добре або погано?',share:'Поділитися відгуком',copy:'Скопіювати відгук',shared:'Відкрито меню надсилання.',copied:'Відгук скопійовано.',technical:'Повідомити про технічну помилку на GitHub',feedbackPrivacy:'У FOLKOOP немає сервера відгуків. Ви самі обираєте, куди надіслати текст.'}
};

function pmt(key) {
  return pilotMessages[currentLanguage]?.[key] || pilotMessages.en[key] || key;
}

const auditCopy = {"sv":{"retrieved":"Data hämtade","checked":"Uppslag utfört","cached":"Sparad kopia; kunde inte uppdatera","privacy":"Vid vägkontroll skickas koordinater till Trafikverket. FOLKOOP sparar inte koordinater eller ärendetext. Vald språk- och väderregion sparas lokalt. GitHub och externa tjänster kan behandla tekniska besöksuppgifter.","uncertain":"Möjlig väghållare — kontrollera platsen på originalkartan.","memo":"Adressfältet är en anteckning, inte en adressökning. GPS-kontrollen gäller platsen där du befinner dig.","publicIssue":"GitHub-ärenden är offentliga. Lägg inte in personuppgifter, hemadress eller koordinater.","noDecisions":"Dokumenten kunde inte hämtas. Öppna Riksdagens original."},"en":{"retrieved":"Data retrieved","checked":"Lookup performed","cached":"Saved copy; update failed","privacy":"Road checks send coordinates to Trafikverket. FOLKOOP does not persist coordinates or report text. Language and weather area are saved locally. GitHub and external services may process technical visit data.","uncertain":"Possible road holder — verify the location on the original map.","memo":"The address field is a note, not an address search. GPS checks your current location.","publicIssue":"GitHub issues are public. Do not include personal information, home address or coordinates.","noDecisions":"Documents could not be retrieved. Open the Riksdag source."},"ru":{"retrieved":"Данные получены","checked":"Проверка выполнена","cached":"Сохранённая копия; обновление не удалось","privacy":"При проверке дороги координаты передаются Trafikverket. FOLKOOP не сохраняет координаты и текст обращения. Язык и район погоды хранятся локально. GitHub и внешние сервисы могут обрабатывать технические данные посещения.","uncertain":"Возможный ответственный — проверь место на карте первоисточника.","memo":"Адрес — заметка, а не поиск адреса. Проверка GPS относится к месту, где ты находишься.","publicIssue":"Обращения на GitHub публичны. Не добавляй личные данные, домашний адрес и координаты.","noDecisions":"Документы загрузить не удалось. Открой первоисточник Риксдага."},"uk":{"retrieved":"Дані отримано","checked":"Перевірку виконано","cached":"Збережена копія; оновлення не вдалося","privacy":"Під час перевірки дороги координати передаються Trafikverket. FOLKOOP не зберігає координати й текст звернення. Мова та район погоди зберігаються локально. GitHub і зовнішні сервіси можуть обробляти технічні дані відвідування.","uncertain":"Можливий відповідальний — перевірте місце на карті першоджерела.","memo":"Адреса — нотатка, а не пошук адреси. Перевірка GPS стосується вашого поточного місця.","publicIssue":"Звернення на GitHub публічні. Не додавайте особисті дані, домашню адресу та координати.","noDecisions":"Не вдалося завантажити документи. Відкрийте першоджерело Риксдагу."},"fi":{"retrieved":"Tiedot haettu","checked":"Haku tehty","cached":"Tallennettu kopio; päivitys epäonnistui","privacy":"Tietarkistus lähettää koordinaatit Trafikverketille. FOLKOOP ei tallenna koordinaatteja tai ilmoitustekstiä. Kieli ja sääalue tallentuvat paikallisesti. GitHub ja ulkoiset palvelut voivat käsitellä teknisiä käyntitietoja.","uncertain":"Mahdollinen tienpitäjä — tarkista paikka alkuperäiseltä kartalta.","memo":"Osoite on muistiinpano, ei osoitehaku. GPS tarkistaa nykyisen sijaintisi.","publicIssue":"GitHub-ilmoitukset ovat julkisia. Älä lisää henkilötietoja, kotiosoitetta tai koordinaatteja.","noDecisions":"Asiakirjoja ei voitu hakea. Avaa valtiopäivien alkuperäinen lähde."},"es":{"retrieved":"Datos obtenidos","checked":"Consulta realizada","cached":"Copia guardada; no se pudo actualizar","privacy":"La consulta vial envía coordenadas a Trafikverket. FOLKOOP no guarda coordenadas ni texto del aviso. El idioma y zona meteorológica se guardan localmente. GitHub y servicios externos pueden procesar datos técnicos de visita.","uncertain":"Posible responsable — verifica el lugar en el mapa original.","memo":"La dirección es una nota, no una búsqueda. El GPS consulta tu ubicación actual.","publicIssue":"Los avisos de GitHub son públicos. No incluyas datos personales, dirección de casa ni coordenadas.","noDecisions":"No se pudieron obtener documentos. Abre la fuente del Parlamento."},"bs":{"retrieved":"Podaci preuzeti","checked":"Provjera izvršena","cached":"Sačuvana kopija; ažuriranje nije uspjelo","privacy":"Provjera ceste šalje koordinate Trafikverketu. FOLKOOP ne čuva koordinate ni tekst prijave. Jezik i područje prognoze čuvaju se lokalno. GitHub i vanjske usluge mogu obrađivati tehničke podatke posjete.","uncertain":"Mogući upravljač — provjeri mjesto na originalnoj karti.","memo":"Adresa je bilješka, ne pretraga adrese. GPS provjerava tvoju trenutnu lokaciju.","publicIssue":"GitHub prijave su javne. Ne dodaj lične podatke, kućnu adresu ili koordinate.","noDecisions":"Dokumenti nisu preuzeti. Otvori izvor parlamenta."},"ar":{"retrieved":"تم جلب البيانات","checked":"تم الفحص","cached":"نسخة محفوظة؛ تعذر التحديث","privacy":"يرسل فحص الطريق الإحداثيات إلى Trafikverket. لا يحفظ FOLKOOP الإحداثيات أو نص البلاغ. تُحفظ اللغة ومنطقة الطقس محلياً. قد تعالج GitHub والخدمات الخارجية بيانات زيارة تقنية.","uncertain":"المسؤول المحتمل — تحقق من المكان على الخريطة الأصلية.","memo":"العنوان ملاحظة وليس بحثاً عن عنوان. يفحص GPS موقعك الحالي.","publicIssue":"بلاغات GitHub عامة. لا تضف بيانات شخصية أو عنوان المنزل أو الإحداثيات.","noDecisions":"تعذر جلب الوثائق. افتح مصدر البرلمان الأصلي."},"fa":{"retrieved":"داده‌ها دریافت شد","checked":"بررسی انجام شد","cached":"نسخه ذخیره‌شده؛ به‌روزرسانی ناموفق","privacy":"بررسی راه مختصات را به Trafikverket می‌فرستد. FOLKOOP مختصات یا متن گزارش را ذخیره نمی‌کند. زبان و منطقه هوا محلی ذخیره می‌شوند. GitHub و خدمات خارجی ممکن است داده‌های فنی بازدید را پردازش کنند.","uncertain":"مسئول احتمالی — مکان را روی نقشه اصلی بررسی کنید.","memo":"نشانی یادداشت است نه جستجوی نشانی. GPS موقعیت فعلی شما را بررسی می‌کند.","publicIssue":"گزارش‌های GitHub عمومی هستند. اطلاعات شخصی، نشانی خانه یا مختصات اضافه نکنید.","noDecisions":"دریافت اسناد ناموفق بود. منبع اصلی پارلمان را باز کنید."},"so":{"retrieved":"Xogta la helay","checked":"Hubinta la sameeyay","cached":"Nuqul kaydsan; cusboonaysiintu ma shaqayn","privacy":"Hubinta waddadu waxay koordinateyada u dirtaa Trafikverket. FOLKOOP ma kaydiyo koordinateyada ama qoraalka warbixinta. Luqadda iyo aagga cimilada waxaa lagu kaydiyaa qalabka. GitHub iyo adeegyada kale waxay farsamayn karaan xogta farsamada booqashada.","uncertain":"Masuul suurtagal ah — goobta ka hubi khariidadda asalka ah.","memo":"Cinwaanku waa qoraal, ma aha raadinta cinwaan. GPS wuxuu hubiyaa halka aad hadda joogto.","publicIssue":"Arrimaha GitHub waa dadweyne. Ha ku darin xog shaqsiyeed, cinwaan guri ama koordinateyaal.","noDecisions":"Dukumentiyada lama helin. Fur isha baarlamaanka."},"ku":{"retrieved":"Dane hatin wergirtin","checked":"Kontrol hate kirin","cached":"Kopiya hilanîn; nûkirin nehat","privacy":"Kontrola rê koordînatan ji Trafikverket re dişîne. FOLKOOP koordînat û nivîsa raporê nahilîne. Ziman û herêma hewayê li cih têne hilanîn. GitHub û xizmetên derveyî dikarin daneyên teknîkî yên serdanê bi kar bînin.","uncertain":"Berpirsiyarê gengaz — cih li nexşeya orîjînal kontrol bike.","memo":"Navnîşan notek e, ne lêgerîna navnîşanê. GPS cihê niha kontrol dike.","publicIssue":"Raporên GitHub giştî ne. Dane kesane, navnîşana malê an koordînat zêde neke.","noDecisions":"Belge nehatin wergirtin. Çavkaniya parlamentoyê veke."}};
function at(key) { return auditCopy[currentLanguage]?.[key] || auditCopy.en[key]; }

const sourceStatusMessages = {
  sv:{updated:'Källa uppdaterad',stale:'Data kan vara inaktuell',checked:'Kontrollerad nu',unknown:'Källstatus saknas'},
  en:{updated:'Source updated',stale:'Data may be outdated',checked:'Checked now',unknown:'Source status unavailable'},
  ar:{updated:'تم تحديث المصدر',stale:'قد تكون البيانات قديمة',checked:'تم التحقق الآن',unknown:'حالة المصدر غير متاحة'},
  so:{updated:'Isha waa la cusboonaysiiyay',stale:'Xogtu way duugoobi kartaa',checked:'Hadda la hubiyay',unknown:'Xaaladda isha lama heli karo'},
  fa:{updated:'منبع به‌روز شد',stale:'ممکن است داده‌ها قدیمی باشند',checked:'همین حالا بررسی شد',unknown:'وضعیت منبع در دسترس نیست'},
  fi:{updated:'Lähde päivitetty',stale:'Tiedot voivat olla vanhentuneita',checked:'Tarkistettu nyt',unknown:'Lähteen tila ei ole saatavilla'},
  bs:{updated:'Izvor ažuriran',stale:'Podaci mogu biti zastarjeli',checked:'Provjereno sada',unknown:'Status izvora nije dostupan'},
  ku:{updated:'Çavkanî hate nûkirin',stale:'Dane dikarin kevn bin',checked:'Niha hate kontrolkirin',unknown:'Rewşa çavkaniyê tune'},
  es:{updated:'Fuente actualizada',stale:'Los datos pueden estar desactualizados',checked:'Comprobado ahora',unknown:'Estado de la fuente no disponible'},
  ru:{updated:'Источник обновлён',stale:'Данные могут быть устаревшими',checked:'Проверено сейчас',unknown:'Статус источника недоступен'},
  uk:{updated:'Джерело оновлено',stale:'Дані можуть бути застарілими',checked:'Перевірено зараз',unknown:'Статус джерела недоступний'}
};

function sst(key) {
  return sourceStatusMessages[currentLanguage]?.[key] || sourceStatusMessages.en[key] || key;
}

function formatSourceTime(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(currentLanguage || 'sv', {
      dateStyle:'medium',
      timeStyle:'short',
      timeZone:'Europe/Stockholm'
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

const partialPlans = {
  sv:'Vissa planer kunde inte kontrolleras.', en:'Some plans could not be verified.',
  ru:'Не все планы удалось проверить.', uk:'Не всі плани вдалося перевірити.',
  ar:'تعذّر التحقق من بعض المخططات.', fa:'بررسی برخی طرح‌ها ممکن نبود.',
  fi:'Kaikkia suunnitelmia ei voitu tarkistaa.', bs:'Neke planove nije bilo moguće provjeriti.',
  ku:'Hin plan nehatin piştrastkirin.', es:'No se pudieron verificar algunos planes.',
  so:'Qorshayaasha qaarkood lama xaqiijin karin.'
};

function sourceFreshnessMarkup(timestamp, sourceName, { maxAgeHours = 24, live = false, cached = false } = {}) {
  const time = FolkoopCityCore.timestamp(timestamp);
  const valid = time !== null && time <= Date.now() + 300000;
  const stale = valid && Date.now() - time > maxAgeHours * 36e5;
  const level = !valid ? 'unknown' : cached || stale ? 'stale' : live ? 'live' : 'fresh';
  const label = !valid ? sst('unknown') : cached ? at('cached') : stale ? sst('stale') : live ? at('checked') : at('retrieved');
  return `<div class="source-health source-health--${level}"><span class="source-health-dot" aria-hidden="true"></span><span>${escapeHtml(sourceName || '')} · ${escapeHtml(label)}${valid ? ': ' + escapeHtml(formatSourceTime(new Date(time))) : ''}</span></div>`;
}

const iosInstallMessages = {
  sv:{title:'Installera på iPhone',step1:'Tryck på Dela i webbläsaren.',step2:'Välj Lägg till på hemskärmen.',note:'FOLKOOP öppnas sedan som en egen webbapp.'},
  en:{title:'Install on iPhone',step1:'Tap Share in your browser.',step2:'Choose Add to Home Screen.',note:'FOLKOOP will then open as its own web app.'},
  ar:{title:'ثبّت على iPhone',step1:'اضغط على مشاركة في المتصفح.',step2:'اختر إضافة إلى الشاشة الرئيسية.',note:'سيفتح FOLKOOP بعد ذلك كتطبيق ويب مستقل.'},
  so:{title:'Ku rakib iPhone',step1:'Taabo Share ee browser-ka.',step2:'Dooro Add to Home Screen.',note:'FOLKOOP markaas wuxuu u furmi doonaa sidii web app gaar ah.'},
  fa:{title:'نصب روی iPhone',step1:'در مرورگر روی Share بزنید.',step2:'Add to Home Screen را انتخاب کنید.',note:'سپس FOLKOOP مانند یک وب‌اپ مستقل باز می‌شود.'},
  fi:{title:'Asenna iPhoneen',step1:'Napauta selaimessa Jaa.',step2:'Valitse Lisää Koti-valikkoon.',note:'FOLKOOP avautuu sen jälkeen omana verkkosovelluksenaan.'},
  bs:{title:'Instaliraj na iPhone',step1:'Pritisni Dijeli u pregledniku.',step2:'Odaberi Dodaj na početni zaslon.',note:'FOLKOOP će se zatim otvarati kao zasebna web aplikacija.'},
  ku:{title:'Li iPhone saz bike',step1:'Di gerokê de Share bitikîne.',step2:'Add to Home Screen hilbijêre.',note:'Paşê FOLKOOP wekî web appê xweser vedibe.'},
  es:{title:'Instalar en iPhone',step1:'Pulsa Compartir en el navegador.',step2:'Elige Añadir a pantalla de inicio.',note:'FOLKOOP se abrirá después como una web app independiente.'},
  ru:{title:'Установить на iPhone',step1:'Нажми «Поделиться» в браузере.',step2:'Выбери «На экран Домой».',note:'После этого FOLKOOP будет открываться как отдельное веб-приложение.'},
  uk:{title:'Встановити на iPhone',step1:'Натисніть «Поділитися» у браузері.',step2:'Виберіть «На екран “Домівка”».',note:'Після цього FOLKOOP відкриватиметься як окремий вебзастосунок.'}
};

function iit(key) {
  return iosInstallMessages[currentLanguage]?.[key] || iosInstallMessages.en[key] || key;
}

function isStandaloneMode() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function isIOSDevice() {
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function installCardMarkup() {
  if (MURA_MODE || isStandaloneMode()) return '';

  if (isIOSDevice()) {
    return `<section class="install-card ios-install-card" data-ios-install="true">
      <div class="ios-install-copy">
        <strong>${iit('title')}</strong>
        <div class="ios-install-steps">
          <span><b>1</b> ${iit('step1')}</span>
          <span><b>2</b> ${iit('step2')}</span>
        </div>
        <p>${iit('note')}</p>
      </div>
    </section>`;
  }

  if (deferredPrompt) {
    return `<section class="install-card" id="installCard">
      <div>
        <strong>${t('installTitle')}</strong>
        <p>${t('installText')}</p>
      </div>
      <button id="installButton" class="install-btn" type="button">${t('install')}</button>
    </section>`;
  }

  return '';
}

const closeLanguageLabels = {
  sv:'Stäng språkval', en:'Close language menu', ar:'إغلاق قائمة اللغات',
  so:'Xir liiska luqadaha', fa:'بستن فهرست زبان‌ها', fi:'Sulje kielivalikko',
  bs:'Zatvori izbornik jezika', ku:'Pêşeka zimanê bigire',
  es:'Cerrar menú de idioma', ru:'Закрыть выбор языка', uk:'Закрити вибір мови'
};

const mainMenuLabels = {
  sv:'Huvudmeny', en:'Main menu', ar:'القائمة الرئيسية', so:'Liiska weyn',
  fa:'منوی اصلی', fi:'Päävalikko', bs:'Glavni meni', ku:'Pêşeka sereke',
  es:'Menú principal', ru:'Главное меню', uk:'Головне меню'
};
const skipLabels = {
  sv:'Hoppa till innehåll', en:'Skip to content', ar:'الانتقال إلى المحتوى', so:'U gudub nuxurka',
  fa:'رفتن به محتوا', fi:'Siirry sisältöön', bs:'Idi na sadržaj', ku:'Biçe naverokê',
  es:'Saltar al contenido', ru:'Перейти к содержанию', uk:'Перейти до вмісту'
};

const languageCodes = {sv:'SV',en:'EN',ar:'AR',so:'SO',fa:'FA',fi:'FI',bs:'BHS',ku:'KU',es:'ES',ru:'RU',uk:'UK'};

function screenFromHash() {
  const value = location.hash.replace(/^#\/?/, '');
  if(MURA_MODE&&value==='om')return 'home';
  return ['ansvar','rapportera','nara','beslut','om'].includes(value) ? value : 'home';
}

function applyLanguage(language) {
  currentLanguage = supportedLanguages.includes(language) ? language : 'sv';
  FolkoopCityCore.storage.set('folkoop-language', currentLanguage);

  document.documentElement.lang = currentLanguage;
  document.documentElement.dir = rtlLanguages.has(currentLanguage) ? 'rtl' : 'ltr';

  document.getElementById('tagline').textContent = t('tagline');
  document.getElementById('navHome').textContent = FolkoopCityToday.label(currentLanguage);
  document.getElementById('navNear').textContent = t('navNear');
  document.getElementById('navReport').textContent = t('navReport');
  document.getElementById('navDecisions').textContent = t('navDecisions');
  document.getElementById('languageSheetTitle').textContent = t('language');
  document.querySelector('.skip-link').textContent = skipLabels[currentLanguage] || skipLabels.en;
  languageButton.setAttribute('aria-label', t('language'));
  document.title = `FOLKOOP — ${t('tagline')}`;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute('content', t('heroText'));
  aboutButton.setAttribute('aria-label', pmt('aboutLabel'));
  if(MURA_MODE)aboutButton.hidden=true;
  document.getElementById('bottomNav').setAttribute('aria-label', mainMenuLabels[currentLanguage] || mainMenuLabels.en);
  const closeLabel = closeLanguageLabels[currentLanguage] || closeLanguageLabels.en;
  closeLanguageButton.setAttribute('aria-label', closeLabel);
  languageBackdrop.setAttribute('aria-label', closeLabel);
  languageCode.textContent = languageCodes[currentLanguage] || currentLanguage.toUpperCase();

  for (const [screen,name] of Object.entries({home:'sun',nara:'pin',rapportera:'camera',beslut:'file'})) {
    const svg=document.querySelector(`.bottom-nav [data-screen="${screen}"] svg`);
    if(svg) svg.outerHTML=icon(name);
  }
  aboutButton.innerHTML=icon('info');
  document.querySelector('#languageButton span[aria-hidden]')?.replaceChildren();
  const globe=document.querySelector('#languageButton span[aria-hidden]');
  if(globe) globe.innerHTML=icon('language');
  renderLanguageOptions();
  render(currentScreen, false);
}

function renderLanguageOptions() {
  languageOptions.innerHTML = supportedLanguages.map(code =>
    `<button type="button" class="language-option" data-language="${code}" aria-pressed="${code === currentLanguage}">
      ${languageNames[code]}
    </button>`
  ).join('');
}

function openLanguageSheet() {
  languageSheet.hidden = false;
  languageButton.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  document.querySelector('.app-shell')?.setAttribute('inert', '');
  requestAnimationFrame(() => {
    const selected = languageOptions.querySelector('[aria-pressed="true"]');
    (selected || closeLanguageButton).focus();
  });
}

function closeLanguageSheet() {
  if (languageSheet.hidden) return;
  languageSheet.hidden = true;
  languageButton.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  document.querySelector('.app-shell')?.removeAttribute('inert');
  languageButton.focus();
}

function setNav(name) {
  const navName = name === 'ansvar' ? 'home' : name;
  document.querySelectorAll('.bottom-nav button').forEach(button => {
    const active = button.dataset.screen === navName;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
}

function resolveText(text) {
  const value = text.toLowerCase();
  let actor = t('actorDefault');
  let reason = t('reasonDefault');
  let category = 'other';

  const healthWords = ['vård', 'sjukhus', 'vårdcentral', 'health', 'hospital', 'clinic', 'صحة', 'مستشفى', 'caafimaad', 'isbitaal', 'سلامت', 'بیمارستان', 'terveys', 'sairaala', 'zdravlje', 'bolnica', 'tenduristî', 'nexweşxane', 'salud', 'hospital', 'здоровье', 'больница', 'здоров’я', 'лікарня'];
  const railWords = ['tåg', 'järnväg', 'train', 'rail', 'قطار', 'tareen', 'راه‌آهن', 'juna', 'rautatie', 'vlak', 'željeznica', 'trên', 'tren', 'ferrocarril', 'поезд', 'железная дорога', 'поїзд', 'залізниця'];
  const wasteWords = ['sopor', 'avfall', 'waste', 'trash', 'نفايات', 'qashin', 'زباله', 'jäte', 'otpad', 'smeti', 'çop', 'basura', 'residuos', 'мусор', 'отходы', 'сміття', 'відходи'];
  const roadWords = ['väg', 'hål', 'gata', 'road', 'street', 'pothole', 'طريق', 'شارع', 'waddo', 'جاده', 'خیابان', 'tie', 'katu', 'cesta', 'ulica', 'rê', 'calle', 'carretera', 'дорога', 'улица', 'яма', 'вулиця'];

  if (healthWords.some(word => value.includes(word))) {
    actor = t('actorHealth');
    reason = t('reasonHealth');
    category = 'health';
  } else if (railWords.some(word => value.includes(word))) {
    actor = t('actorRail');
    reason = t('reasonRail');
    category = 'rail';
  } else if (wasteWords.some(word => value.includes(word))) {
    actor = t('actorWaste');
    reason = t('reasonWaste');
    category = 'waste';
  } else if (roadWords.some(word => value.includes(word))) {
    actor = t('actorRoad');
    reason = t('reasonRoad');
    category = 'road';
  }

  return { actor, reason, category };
}

function roadResolverActionMarkup() {
  if (!navigator.geolocation || !window.FolkoopCityNVDB) return '';
  return `<div class="road-live-actions">
    <button class="action secondary" type="button" data-road-resolve>
      ${icon('pin')}<span>${rt('verify')}</span>
    </button>
    <p class="road-privacy">${at('privacy')}</p>
    <div data-road-live aria-live="polite"></div>
  </div>`;
}

function resultMarkup(text) {
  const { actor, reason, category } = resolveText(text);

  if (category === 'road') {
    return `<div class="result">
      <strong>${actor}</strong>
      <p>${t('demoNotVerified')}</p>
      ${roadResolverActionMarkup()}
      <div class="source">${icon('database')}<span>Trafikverket / NVDB</span></div>
    </div>`;
  }

  return `<div class="result">
    <strong>${actor}</strong>
    <p>${reason}</p>
    <div class="source">${icon('database')}<span>${t('demoNotVerified')}</span></div>
  </div>`;
}

function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 30000
    });
  });
}

function holderTypeLabel(type) {
  if (type === 'statlig') return rt('state');
  if (type === 'kommunal') return rt('municipal');
  return rt('private');
}

function holderExplanation(type) {
  if (type === 'statlig') return rt('stateExplain');
  if (type === 'kommunal') return rt('municipalExplain');
  return rt('privateExplain');
}

function roadMatchUncertain(result) {
  return result.ambiguous || !Number.isFinite(result.accuracyMeters) || result.accuracyMeters > 80 || result.distanceMeters > 40;
}
function officialReportUrl(result) {
  if (roadMatchUncertain(result)) return null;
  if (result.holderType === 'statlig') {
    return 'https://etjanster.trafikverket.se/anonyma-tjanster/kundfragor-trafikverket/vag/drift-underhall/';
  }

  if (
    result.holderType === 'kommunal' &&
    /göteborg/i.test(result.holderName || '')
  ) {
    return 'https://goteborg.se/wps/portal/kontakta-oss/felanmalan-gator-torg-och-parker';
  }

  return null;
}

function roadLiveResultMarkup(result) {
  const actor = result.holderName ||
    (result.holderType === 'statlig' ? 'Trafikverket' : holderTypeLabel(result.holderType));
  const reportUrl = officialReportUrl(result);
  const accuracy = Number.isFinite(result.accuracyMeters) ? Math.round(result.accuracyMeters) : null;
  const distance = Math.max(0, Math.round(result.distanceMeters || 0));
  const lowAccuracy = accuracy !== null && accuracy > 80;

  return `<div class="road-live-result">
    <div class="road-holder-header">
      <span class="item-icon">${icon('road')}</span>
      <div class="road-holder-copy">
        <small>${roadMatchUncertain(result) ? at('uncertain') : rt('responsible')}</small>
        <strong>${escapeHtml(actor)}</strong>
        <span class="road-holder-type">${holderTypeLabel(result.holderType)}</span>
      </div>
    </div>
    <p>${roadMatchUncertain(result) ? at('uncertain') : holderExplanation(result.holderType)}</p>
    <div class="road-meta">
      <span>${rt('distance')}: ~${distance} m</span>
      ${accuracy !== null ? `<span>${rt('accuracy')}: ±${accuracy} m</span>` : ''}
    </div>
    ${result.ambiguous ? `<div class="road-warning">${rt('ambiguous')}</div>` : ''}
    ${lowAccuracy ? `<div class="road-warning">${rt('inaccurate')}</div>` : ''}
    <div class="source">${roadMatchUncertain(result) ? at('uncertain') : rt('verified')}</div>
    ${sourceFreshnessMarkup(result.checkedAt, result.sourceName || 'Trafikverket / NVDB', { live:true })}
    <div class="road-links">
      ${reportUrl ? `<a class="road-link" href="${escapeHtml(reportUrl)}" target="_blank" rel="noopener noreferrer">${rt('reportLink')} ↗</a>` : ''}
      <a class="road-link" href="${escapeHtml(result.sourceUrl)}" target="_blank" rel="noopener noreferrer">${rt('sourceLink')} ↗</a>
      <a class="road-link" href="${escapeHtml(result.mapUrl)}" target="_blank" rel="noopener noreferrer">${rt('mapLink')} ↗</a>
    </div>
  </div>`;
}

function geolocationErrorMessage(error) {
  if (error?.code === 1) return rt('denied');
  if (error?.code === 2 || error?.code === 3) return rt('unavailable');
  return rt('serviceError');
}

async function resolveRoadFromPosition(container, button) {
  if (!container || !button || !window.FolkoopCityNVDB) return;

  const original = button.innerHTML;
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  button.innerHTML = `${icon('pin')}<span>${rt('locating')}</span>`;

  try {
    const position = await getCurrentPosition();
    if (!container.isConnected) return;
    button.innerHTML = `${icon('database')}<span>${rt('checking')}</span>`;

    const result = await window.FolkoopCityNVDB.resolveRoadHolder(
      position.coords.latitude,
      position.coords.longitude,
      { accuracyMeters: position.coords.accuracy }
    );

    if (!container.isConnected) return;
    container.innerHTML = roadLiveResultMarkup(result);
    button.disabled = false;
    button.removeAttribute('aria-busy');
    button.innerHTML = original;
  } catch (error) {
    const message = error?.code === 'NO_NEARBY_ROAD'
      ? rt('noRoad')
      : geolocationErrorMessage(error);

    container.innerHTML = `<div class="road-warning">${escapeHtml(message)}</div>`;
    button.disabled = false;
    button.removeAttribute('aria-busy');
    button.innerHTML = original;
  }
}

function bindRoadResolver(container) {
  const button = container?.querySelector('[data-road-resolve]');
  const liveRegion = container?.querySelector('[data-road-live]');
  if (!button || !liveRegion) return;

  button.addEventListener('click', () => {
    resolveRoadFromPosition(liveRegion, button);
  });
}

function home() {
  FolkoopCityToday.render(view,currentLanguage,{t,install:installCardMarkup,plans:hydratePlanList,decisions:hydrateDecisionScreen});
}

function previewCard(iconName, title, text, source) {
  return `<article class="preview-card">
    <span class="item-icon">${icon(iconName)}</span>
    <div>
      <strong>${title}</strong>
      <p>${text}</p>
      <div class="source">${icon('database')}<span>${source}</span></div>
    </div>
  </article>`;
}

function shell(title, subtitle, body) {
  view.innerHTML = `<section class="screen">
    <button class="back" data-screen="home" type="button">${t('back')}</button>
    <h1 tabindex="-1">${title}</h1>
    <p class="muted">${subtitle}</p>
    ${body}
  </section>`;
}

// Manual handoff is local preparation, never recipient verification or submission.
const cityActionCopy={
 ru:['Подготовить обращение','Продолжить без GPS','Выбери официальный канал','Не знаю, кто отвечает','Улицы, площади и парки Гётеборга','Государственная дорога — Trafikverket','Подготовить текст','Получатель не определён автоматически. Выбери канал только если знаешь, что он подходит; иначе обратись в контакт-центр.','Открыть контакт-центр Гётеборга','Подготовленный текст','Описание и адрес остаются здесь до обновления страницы. На внешний сайт они автоматически не передаются.'],
 en:['Prepare a report','Continue without GPS','Choose an official channel','I do not know who is responsible','Gothenburg streets, squares and parks','State road — Trafikverket','Prepare text','The recipient has not been identified automatically. Choose a channel only if you know it applies; otherwise contact the city contact centre.','Open Gothenburg contact centre','Prepared text','Description and address stay here until page reload. They are not automatically sent to the external website.'],
 sv:['Förbered en anmälan','Fortsätt utan GPS','Välj officiell kanal','Jag vet inte vem som ansvarar','Göteborgs gator, torg och parker','Statlig väg — Trafikverket','Förbered text','Mottagaren har inte fastställts automatiskt. Välj en kanal bara om du vet att den passar; kontakta annars stadens kontaktcenter.','Öppna Göteborgs kontaktcenter','Förberedd text','Beskrivning och adress finns här tills sidan laddas om. De skickas inte automatiskt till den externa webbplatsen.']
};
const cat=i=>(cityActionCopy[currentLanguage]||cityActionCopy.en)[i];
const CITY_CONTACT='https://goteborg.se/wps/portal/kontakta-oss';
function manualReport(container){
 const description=document.getElementById('reportDescription').value;
 const place=document.getElementById('reportPlace').value;
 if(!description.trim()){container.textContent=rpt('descriptionRequired');document.getElementById('reportDescription').focus();return;}
 const choice=document.getElementById('manualRecipient').value;
 const url=choice==='municipal'?REPORT_ROUTES.goteborg:choice==='state'?REPORT_ROUTES.trafikverket:CITY_CONTACT;
 const packageText=reportPackage(description,place);
 container.innerHTML=`<div class="report-route-card"><h2>${cat(9)}</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(packageText)}</p><p>${cat(7)}</p><button type="button" class="action secondary" data-copy-manual>${rpt('copyText')}</button><p><a class="report-open-link" href="${url}" target="_blank" rel="noopener noreferrer">${choice==='unknown'?cat(8):rpt('open')} ↗</a></p><p>${rpt('notSent')}</p><p class="help-text">${cat(10)}</p></div>`;
 container.querySelector('[data-copy-manual]').onclick=e=>copyTextToClipboard(packageText,e.currentTarget);
 container.tabIndex=-1;container.focus({preventScroll:true});container.scrollIntoView({block:'nearest'});
}

function responsibilityScreen() {
  shell(
    t('responsibilityTitle'),
    t('responsibilitySub'),
    `<div class="form-stack">
      <div class="field-group">
        <label class="field-label" for="issue">${t('reportPlaceholder')}</label>
        <textarea id="issue" class="textarea" placeholder="${t('issuePlaceholder')}"></textarea>
      </div>
      <div class="action-row">
        <button id="findOwner" class="action" type="button">${icon('route')}<span>${t('findResponsible')}</span></button>
      </div>
      <div id="ownerResult"></div>
    </div>`
  );

  document.getElementById('issue').addEventListener('input',()=>document.getElementById('ownerResult').replaceChildren());
  document.getElementById('findOwner').onclick = () => {
    const text = document.getElementById('issue').value;
    const container = document.getElementById('ownerResult');
    if(!text.trim()){container.textContent=rpt('descriptionRequired');document.getElementById('issue').focus();return;}
    container.innerHTML = resultMarkup(text)+`<button type="button" class="action" id="prepareCityReport">${cat(0)}</button><p><a href="${CITY_CONTACT}" target="_blank" rel="noopener noreferrer">${cat(8)} ↗</a></p>`;
    document.getElementById('prepareCityReport').onclick=()=>{uiDrafts.set('reportDescription',text);navigate('rapportera');};
    bindRoadResolver(container);
  };
}

const REPORT_ROUTES = {
  trafikverket: 'https://etjanster.trafikverket.se/anonyma-tjanster/kundfragor-trafikverket/vag/drift-underhall/',
  goteborg: 'https://goteborg.se/wps/portal/kontakta-oss/felanmalan-gator-torg-och-parker'
};

async function copyTextToClipboard(text, button) {
  const original = button.textContent;
  let copied = false, textarea = null;
  const previous = document.activeElement;
  try {
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(text); copied = true; } catch { /* Try the explicit gesture fallback. */ }
    }
    if (!copied) {
      textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.cssText = 'position:fixed;inset:0;opacity:0;font-size:16px';
      document.body.appendChild(textarea);
      textarea.focus(); textarea.select(); textarea.setSelectionRange(0,text.length);
      copied = document.execCommand('copy') === true;
    }
  } catch { copied = false; }
  finally { textarea?.remove(); if (previous?.isConnected) previous.focus({preventScroll:true}); }
  if (button.isConnected) button.textContent = copied ? rpt('copied') : rpt('copyFailed');
  setTimeout(() => { if (button.isConnected) button.textContent = original; },1800);
  return copied;
}

function reportPackage(description, place) {
  const parts = [description.trim()];
  if (place.trim()) parts.push(`${rpt('placeLabel')}: ${place.trim()}`);
  return parts.filter(Boolean).join('\n\n');
}

function officialReportRoute(result) {
  if (roadMatchUncertain(result)) return {url:null,acute:''};
  if (result.holderType === 'statlig') {
    return { url: REPORT_ROUTES.trafikverket, acute: rpt('acuteState') };
  }
  if (result.holderType === 'kommunal' && /göteborg/i.test(result.holderName || '')) {
    return { url: REPORT_ROUTES.goteborg, acute: rpt('acuteMunicipal') };
  }
  return { url: null, acute: '' };
}

function reportHolderText(result) {
  if (result.holderType === 'statlig') return rpt('stateText');
  if (result.holderType === 'kommunal' && /göteborg/i.test(result.holderName || '')) return rpt('municipalText');
  if (result.holderType === 'enskild') return rpt('privateText');
  return rpt('unsupported');
}

function reportRouteMarkup(result, position) {
  const actor = result.holderName ||
    (result.holderType === 'statlig' ? 'Trafikverket' : holderTypeLabel(result.holderType));
  const route = officialReportRoute(result);
  const accuracy = Number.isFinite(position.coords.accuracy) ? Math.round(position.coords.accuracy) : null;
  const distance = Math.max(0, Math.round(result.distanceMeters || 0));
  const coordinates = `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;

  return `<div class="report-route-card">
    <div class="road-holder-header">
      <span class="item-icon">${icon('route')}</span>
      <div class="road-holder-copy">
        <small>${roadMatchUncertain(result) ? at('uncertain') : rpt('recipient')}</small>
        <strong>${escapeHtml(actor)}</strong>
        <span class="road-holder-type">${holderTypeLabel(result.holderType)}</span>
      </div>
    </div>
    <p>${roadMatchUncertain(result) ? at('uncertain') : reportHolderText(result)}</p>
    <div class="road-meta">
      <span>${rt('distance')}: ~${distance} m</span>
      ${accuracy !== null ? `<span>${rt('accuracy')}: ±${accuracy} m</span>` : ''}
    </div>
    ${result.ambiguous ? `<div class="road-warning">${rt('ambiguous')}</div>` : ''}
    ${accuracy !== null && accuracy > 80 ? `<div class="road-warning">${rt('inaccurate')}</div>` : ''}
    ${route.acute ? `<div class="report-acute">${escapeHtml(route.acute)}</div>` : ''}
    <div class="report-copy-row">
      <button class="action secondary" type="button" data-copy-report>${rpt('copyText')}</button>
      <button class="action secondary" type="button" data-copy-coords data-coordinates="${escapeHtml(coordinates)}">${rpt('copyCoords')}</button>
    </div>
    ${route.url ? `<a class="report-open-link" href="${escapeHtml(route.url)}" target="_blank" rel="noopener noreferrer">${rpt('open')} ↗</a>` : `<div class="road-warning">${rpt('unsupported')}</div>`}
    <a class="road-link" href="https://www.trafikverket.se/e-tjanster/sveriges-vagar-pa-karta-via-nvdb/" target="_blank" rel="noopener noreferrer">${rt('mapLink')} ↗</a>
    <p class="report-not-sent">${rpt('notSent')}</p>
    <p class="report-photo-note">${rpt('photo')}</p>
    ${sourceFreshnessMarkup(result.checkedAt, result.sourceName || 'Trafikverket / NVDB', { live:true })}
    <div class="source">${icon('database')}<span>Trafikverket / NVDB</span></div>
  </div>`;
}

async function routeRoadReport(container, button) {
  const description = document.getElementById('reportDescription')?.value || '';
  const place = document.getElementById('reportPlace')?.value || '';

  if (!description.trim()) {
    container.innerHTML = `<div class="road-warning">${rpt('descriptionRequired')}</div>`;
    document.getElementById('reportDescription')?.focus();
    return;
  }

  const original = button.innerHTML;
  const inputs = [...document.querySelectorAll('#reportDescription,#reportPlace')];
  inputs.forEach(input => input.disabled = true);
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  button.innerHTML = `${icon('pin')}<span>${rpt('locating')}</span>`;

  try {
    const position = await getCurrentPosition();
    if (!container.isConnected) return;
    button.innerHTML = `${icon('database')}<span>${rpt('checking')}</span>`;

    const result = await window.FolkoopCityNVDB.resolveRoadHolder(
      position.coords.latitude,
      position.coords.longitude,
      { accuracyMeters: position.coords.accuracy }
    );

    if (!container.isConnected) return;
    container.innerHTML = reportRouteMarkup(result, position);

    const packageText = reportPackage(description, place);
    const copyReport = container.querySelector('[data-copy-report]');
    const copyCoords = container.querySelector('[data-copy-coords]');

    copyReport?.addEventListener('click', () => copyTextToClipboard(packageText, copyReport));
    copyCoords?.addEventListener('click', () => copyTextToClipboard(copyCoords.dataset.coordinates || '', copyCoords));
  } catch (error) {
    const message = error?.code === 'NO_NEARBY_ROAD'
      ? rt('noRoad')
      : geolocationErrorMessage(error);
    container.innerHTML = `<div class="road-warning">${escapeHtml(message)}</div>`;
  } finally {
    inputs.forEach(input => input.disabled = false);
    button.disabled = false;
    button.removeAttribute('aria-busy');
    button.innerHTML = original;
  }
}

function reportScreen() {
  shell(
    t('reportTitle'),
    t('reportHelp'),
    `<div class="report-live-intro">
      <span class="item-icon">${icon('road')}</span>
      <div>
        <strong>${rpt('liveTitle')}</strong>
        <p>${rpt('liveIntro')}</p>
      </div>
    </div>
    <div class="form-stack">
      <div class="field-group">
        <label class="field-label" for="reportDescription">${rpt('descriptionLabel')}</label>
        <textarea id="reportDescription" class="textarea" placeholder="${t('reportPlaceholder')}"></textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="reportPlace">${rpt('placeLabel')}</label>
        <input id="reportPlace" class="input" placeholder="${rpt('placeLabel')}" aria-describedby="reportPlaceHelp">
        <p id="reportPlaceHelp" class="help-text">${at('memo')}</p>
      </div>
      <details open><summary>${cat(1)}</summary>
        <label class="field-label" for="manualRecipient">${cat(2)}</label>
        <select id="manualRecipient" class="input"><option value="unknown">${cat(3)}</option><option value="municipal">${cat(4)}</option><option value="state">${cat(5)}</option></select>
        <p class="help-text">${cat(7)}</p>
        <button id="prepareManualReport" type="button" class="action">${cat(6)}</button>
      </details>
      <button id="routeRoadReport" class="action" type="button">
        ${icon('pin')}<span>${rpt('route')}</span>
      </button>
      <p class="road-privacy">${at('privacy')}</p>
      <div id="reportRouteResult" aria-live="polite"></div>
    </div>`
  );

  const button = document.getElementById('routeRoadReport');
  const container = document.getElementById('reportRouteResult');

  document.getElementById('prepareManualReport').onclick=()=>manualReport(container);
  for(const input of document.querySelectorAll('#reportDescription,#reportPlace,#manualRecipient'))input.addEventListener('input',()=>container.replaceChildren());
  if (!navigator.geolocation || !window.FolkoopCityNVDB) {
    button.disabled = true;
    container.innerHTML = `<div class="road-warning">${rt('serviceError')}</div>`;
    return;
  }

  button.addEventListener('click', () => routeRoadReport(container, button));
  for (const input of document.querySelectorAll('#reportDescription,#reportPlace')) input.addEventListener('input', () => container.replaceChildren());
}

function nearbyItems() {
  return [
    { icon:'road', title:t('roadwork'), text:t('roadworkText'), source:t('demoLiveLater') },
    { icon:'air', title:t('air'), text:t('airText'), source:t('demo') }
  ];
}

function safeGoteborgUrl(value) { return FolkoopCityCore.officialUrl(value,['goteborg.se','www.goteborg.se']); }

function cityHandoffButton({kind,title,sourceId,sourceName,sourceUrl}) {
  if (!EMBEDDED_MODE || parent===window || !title || !sourceUrl) return '';
  const attrs = {
    kind:String(kind || '').slice(0,24),
    title:String(title || '').slice(0,180),
    sourceId:String(sourceId || '').slice(0,80),
    sourceName:String(sourceName || '').slice(0,120),
    sourceUrl:String(sourceUrl || '').slice(0,500)
  };
  return `<button class="action secondary city-folkoop-handoff" type="button"
    aria-label="${escapeHtml(`${t('continueFolkoop')}: ${attrs.title}`)}"
    data-folkoop-handoff
    data-kind="${escapeHtml(attrs.kind)}"
    data-title="${escapeHtml(attrs.title)}"
    data-source-id="${escapeHtml(attrs.sourceId)}"
    data-source-name="${escapeHtml(attrs.sourceName)}"
    data-source-url="${escapeHtml(attrs.sourceUrl)}">${t('continueFolkoop')}</button>`;
}


function formatPlanDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return escapeHtml(value);
  try {
    return new Intl.DateTimeFormat(currentLanguage || 'sv', {
      year:'numeric', month:'short', day:'numeric'
    }).format(date);
  } catch {
    return escapeHtml(value);
  }
}

// Keep official titles unchanged for lookup. Localise only the surrounding explanation.
function officialTitle(item,kind){
  const title=escapeHtml(item.title);
  if(currentLanguage!=='en')return title;
  const label=kind==='planning'?'Planning proposal open for comments':'Parliamentary document';
  return label+' <small>(in Swedish)</small><br><span lang="sv">'+title+'</span>';
}

function planCardMarkup(item) {
  const href=safeGoteborgUrl(item.sourceUrl);
  if (!href) return '';
  const sourceName=item.sourceName || 'Göteborgs Stad';
  return `<div class="city-source-bridge">
    <a class="plan-card" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">
      <span class="item-icon">${icon('consult')}</span>
      <span class="plan-copy">
        <strong>${officialTitle(item,'planning')}</strong>
        ${item.area ? `<span class="plan-meta"><span>${pt('area')}: ${escapeHtml(item.area)}</span></span>` : ''}
        <span class="plan-deadline">${pt('deadline')}: ${formatPlanDate(item.deadline)}</span>
        <span class="plan-source"><span class="live-dot"></span>${pt('source')} ↗</span>
      </span>
    </a>
    ${cityHandoffButton({kind:'planning',title:item.title,sourceId:item.sourceId || 'goteborg_open_plans',sourceName,sourceUrl:href})}
  </div>`;
}

function planLoadingMarkup() {
  return `<article class="item loading-card" aria-hidden="true">
    <span class="item-icon">${icon('consult')}</span>
    <div class="item-content">
      <div class="loading-line medium"></div>
      <div class="loading-line"></div>
      <div class="loading-line short"></div>
    </div>
  </article>`;
}

async function hydratePlanList(container, { limit = null } = {}) {
  if (!container || !window.FolkoopCityGoteborgPlans) return;
  try {
    const payload=await window.FolkoopCityGoteborgPlans.loadOpenPlans();
    if (!container.isConnected) return;
    const partial=payload.omittedCount>0;
    const warning=partial ? `<div class="plan-empty" role="status">${escapeHtml(partialPlans[currentLanguage]||partialPlans.en)} <a href="https://goteborg.se/planochbyggprojekt" target="_blank" rel="noopener noreferrer">${pt('all')} ↗</a></div>` : '';
    const status=sourceFreshnessMarkup(payload.fetchedAt, payload.sourceName || 'Göteborgs Stad', {cached:payload._cached})+warning;
    const items=limit ? payload.items.slice(0,limit) : payload.items;
    if (!items.length) {
      const uncertain=payload._cached || Date.now()-Date.parse(payload.fetchedAt)>86400000;
      container.innerHTML=partial ? status : status+`<div class="plan-empty">${pt(uncertain?'error':'empty')} <a href="${escapeHtml(safeGoteborgUrl(payload.sourceUrl) || 'https://goteborg.se/planochbyggprojekt')}" target="_blank" rel="noopener noreferrer">${pt('all')} ↗</a></div>`;
      return;
    }
    container.innerHTML=status+items.map(planCardMarkup).filter(Boolean).join('');
  } catch(error) {
    console.warn('Göteborg open plans feed unavailable.', error);
    container.innerHTML=`<div class="plan-empty">${pt('error')} <a href="https://goteborg.se/planochbyggprojekt" target="_blank" rel="noopener noreferrer">${pt('all')} ↗</a></div>`;
  }
}

function nearbyScreen() {
  shell(
    t('nearTitle'),
    pt('intro'),
    `<div class="near-live-head">
      <div>
        <h3>${pt('title')}</h3>
        <p>${pt('intro')}</p>
      </div>
      <span class="source">Göteborgs Stad</span>
    </div>
    <div class="plan-list" id="openPlansList">${planLoadingMarkup()}</div>
`
  );
  hydratePlanList(document.getElementById('openPlansList'));
}

function decisionItems() {
  return [
    { icon:'file', title:t('nationalDecision'), text:t('nationalDecisionText'), source:t('nationalDecisionSource') },
    { icon:'file', title:t('localDecision'), text:t('localDecisionText'), source:t('demo') }
  ];
}

function decisionLoadingMarkup() {
  return `
    <article class="item loading-card" aria-hidden="true">
      <span class="item-icon">${icon('file')}</span>
      <div class="item-content">
        <div class="loading-line medium"></div>
        <div class="loading-line"></div>
        <div class="loading-line short"></div>
      </div>
    </article>
    <article class="item loading-card" aria-hidden="true">
      <span class="item-icon">${icon('file')}</span>
      <div class="item-content">
        <div class="loading-line"></div>
        <div class="loading-line medium"></div>
        <div class="loading-line short"></div>
      </div>
    </article>`;
}

function liveDecisionMarkup(item) {
  const href = safeRiksdagenUrl(item.sourceUrl);
  if (!href) return '';

  const meta = [
    item.documentType,
    item.reference,
    item.responsibleActor,
    formatDecisionDate(item.decisionDate || item.publishedDate)
  ].filter(Boolean).map(value => `<span>${escapeHtml(value)}</span>`).join('');

  return `<div class="city-source-bridge">
    <a class="item decision-live-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">
      <span class="item-icon">${icon('file')}</span>
      <span class="item-content">
        <strong>${officialTitle(item,'decision')}</strong>
        <span class="decision-meta">${meta}</span>
        <span class="live-badge"><span class="live-dot"></span>Sveriges riksdag ↗</span>
      </span>
    </a>
    ${cityHandoffButton({kind:'decision',title:item.title,sourceId:item.sourceId || 'riksdagen_open_data',sourceName:item.sourceName || 'Sveriges riksdag',sourceUrl:href})}
  </div>`;
}

async function hydrateDecisionScreen(container, {limit = null} = {}) {
  if (!container || !window.FolkoopCityRiksdagen) return;

  try {
    const payload = await window.FolkoopCityRiksdagen.loadLatestDecisions();
    if (!container.isConnected) return;

    const markup = (limit ? payload.items.slice(0,limit) : payload.items).map(liveDecisionMarkup).filter(Boolean).join('');
    if (!markup) throw new Error('No renderable Riksdagen items');
    container.innerHTML = sourceFreshnessMarkup(payload.fetchedAt, payload.sourceName || 'Sveriges riksdag', {cached:payload._cached}) + markup;
  } catch (error) {
    if (!container.isConnected) return;
    container.innerHTML = `<div class="plan-empty">${at('noDecisions')} <a href="https://www.riksdagen.se/sv/dokument-och-lagar/" target="_blank" rel="noopener noreferrer">Sveriges riksdag ↗</a></div>`;
  }
}

function demoListMarkup(items) {
  return items.map(item =>
    `<article class="item">
      <span class="item-icon">${icon(item.icon)}</span>
      <div class="item-content">
        <strong>${item.title}</strong>
        <small>${item.text}</small>
        <div class="source">${icon('database')}<span>${item.source}</span></div>
      </div>
    </article>`
  ).join('');
}

function decisionScreen() {
  shell(
    t('decisionsTitle'),
    currentLanguage==='en'?'Swedish Parliament · Committee reports · Original documents':'Sveriges riksdag · Betänkanden · Originaldokument',
    `<div class="list" id="decisionList">${decisionLoadingMarkup()}</div>`
  );
  hydrateDecisionScreen(document.getElementById('decisionList'));
}

function listScreen(title, subtitle, items) {
  shell(
    title,
    subtitle,
    `<div class="list">${demoListMarkup(items)}</div>`
  );
}

function feedbackText() {
  const task = document.getElementById('pilotFeedbackTask')?.value.trim() || '—';
  const result = document.getElementById('pilotFeedbackResult')?.value || '—';
  const notes = document.getElementById('pilotFeedbackNotes')?.value.trim() || '—';
  const resultLabel = result === 'yes' ? pmt('yes') : result === 'partly' ? pmt('partly') : result === 'no' ? pmt('no') : '—';

  return [
    'FOLKOOP pilot feedback',
    `${pmt('version')}: ${APP_VERSION}`,
    `${pmt('task')}: ${task}`,
    `${pmt('result')}: ${resultLabel}`,
    `${pmt('notes')}: ${notes}`,
    `Språk / Language: ${currentLanguage}`,
    'App: https://chup1runov.github.io/Folkoop/'
  ].join('\n');
}

function feedbackStatus(message) {
  const element = document.getElementById('pilotFeedbackStatus');
  if (element) element.textContent = message;
}

async function sharePilotFeedback(button) {
  const text = feedbackText();
  try {
    if (navigator.share) {
      await navigator.share({ title:'FOLKOOP pilot feedback', text });
      feedbackStatus(pmt('shared'));
      return;
    }
    const ok = await copyTextToClipboard(text, button);
    feedbackStatus(ok ? pmt('copied') : rpt('copyFailed'));
  } catch (error) {
    if (error?.name !== 'AbortError') {
      const ok = await copyTextToClipboard(text, button);
      feedbackStatus(ok ? pmt('copied') : rpt('copyFailed'));
    }
  }
}

function aboutScreen() {
  shell(
    pmt('title'),
    pmt('intro'),
    `<div class="about-stack">
      <section class="about-card about-card--notice">
        <span class="item-icon">${icon('consult')}</span>
        <div>
          <h3>${pmt('indTitle')}</h3>
          <p>${pmt('indText')}</p>
        </div>
      </section>

      <section class="about-card">
        <h3>${pmt('privacyTitle')}</h3>
        <ul>
          <li>${pmt('privacy1')}</li>
          <li>${at('privacy')}</li>
          <li>${pmt('privacy3')}</li>
        </ul>
      </section>

      <section class="about-card">
        <h3>${pmt('sourcesTitle')}</h3>
        <p>${pmt('sourcesText')}</p>
        <ul class="about-source-list">
          <li>SMHI — ${FolkoopCityToday.label(currentLanguage)}</li>
          <li>Sveriges riksdag — beslut och dokument</li>
          <li>Trafikverket / NVDB — väghållare</li>
          <li>Göteborgs Stad — planer och felanmälan</li>
        </ul>
      </section>

      <section class="about-card about-meta">
        <div><span>${pmt('version')}</span><strong>v${APP_VERSION}</strong></div>
        <a href="${GITHUB_REPO_URL}" target="_blank" rel="noopener noreferrer">${pmt('code')} ↗</a>
      </section>

      <section class="about-card feedback-card">
        <h3>${pmt('feedbackTitle')}</h3>
        <p>${pmt('feedbackIntro')}</p>
        <form id="pilotFeedbackForm">
          <label class="field-label" for="pilotFeedbackTask">${pmt('task')}</label>
          <textarea id="pilotFeedbackTask" class="textarea" rows="3"></textarea>

          <label class="field-label" for="pilotFeedbackResult">${pmt('result')}</label>
          <select id="pilotFeedbackResult" class="input">
            <option value="">—</option>
            <option value="yes">${pmt('yes')}</option>
            <option value="partly">${pmt('partly')}</option>
            <option value="no">${pmt('no')}</option>
          </select>

          <label class="field-label" for="pilotFeedbackNotes">${pmt('notes')}</label>
          <textarea id="pilotFeedbackNotes" class="textarea" rows="4"></textarea>

          <div class="feedback-actions">
            <button id="sharePilotFeedback" class="action" type="button">${pmt('share')}</button>
            <button id="copyPilotFeedback" class="action secondary" type="button">${pmt('copy')}</button>
          </div>
          <p class="feedback-privacy">${pmt('feedbackPrivacy')}</p>
          <p id="pilotFeedbackStatus" class="feedback-status" role="status" aria-live="polite"></p>
        </form>
        <p class="help-text">${at('publicIssue')}</p>
        <a class="technical-feedback-link" href="${GITHUB_FEEDBACK_URL}" target="_blank" rel="noopener noreferrer">${pmt('technical')} ↗</a>
      </section>
    </div>`
  );

  document.getElementById('pilotFeedbackForm').addEventListener('submit',event => event.preventDefault());
  const shareButton = document.getElementById('sharePilotFeedback');
  const copyButton = document.getElementById('copyPilotFeedback');
  shareButton?.addEventListener('click', () => sharePilotFeedback(shareButton));
  copyButton?.addEventListener('click', async () => {
    const ok = await copyTextToClipboard(feedbackText(), copyButton);
    feedbackStatus(ok ? pmt('copied') : rpt('copyFailed'));
  });
}

// Drafts exist only in memory; switching language/routes must not silently erase typing.
const uiDrafts = new Map();
const DRAFT_IDS=['issue','reportDescription','reportPlace','manualRecipient','pilotFeedbackTask','pilotFeedbackNotes','pilotFeedbackResult'];
function render(screen, updateState = true) {
  for (const id of DRAFT_IDS) {const el=document.getElementById(id);if(el)uiDrafts.set(id,el.value);}
  FolkoopCityToday.stop();
  if (updateState) currentScreen = screen;
  setNav(screen);
  const screens={home,ansvar:responsibilityScreen,rapportera:reportScreen,nara:nearbyScreen,beslut:decisionScreen,om:aboutScreen};
  (screens[screen] || home)();
  for (const id of DRAFT_IDS) {const el=document.getElementById(id);if(el&&uiDrafts.has(id))el.value=uiDrafts.get(id);}
}

function navigate(screen) {
  const hash = screen === 'home' ? '' : `#${screen}`;
  if (location.hash === hash) {
    currentScreen = screen;
    render(screen);
    return;
  }
  location.hash = hash;
}

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredPrompt = event;
  if (currentScreen === 'home') render('home', false);
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  if (currentScreen === 'home') render('home', false);
});

window.addEventListener('hashchange', () => {
  currentScreen = screenFromHash();
  render(currentScreen);
  view.querySelector('h1')?.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
});

document.addEventListener('click', async event => {
  if (event.target.closest('.skip-link')) { event.preventDefault(); view.focus(); return; }

  const handoff = event.target.closest('[data-folkoop-handoff]');
  if (handoff) {
    event.preventDefault();
    if (parent !== window) {
      parent.postMessage({
        type:'folkoop:city-handoff',
        context:{
          kind:handoff.dataset.kind || '',
          title:handoff.dataset.title || '',
          sourceId:handoff.dataset.sourceId || '',
          sourceName:handoff.dataset.sourceName || '',
          sourceUrl:handoff.dataset.sourceUrl || ''
        }
      }, location.origin);
    }
    return;
  }
  if (event.target.closest('#languageButton')) {
    openLanguageSheet();
    return;
  }

  if (event.target.closest('#closeLanguageButton') || event.target.closest('#languageBackdrop')) {
    closeLanguageSheet();
    return;
  }

  const languageChoice = event.target.closest('[data-language]');
  if (languageChoice) {
    applyLanguage(languageChoice.dataset.language);
    closeLanguageSheet();
    return;
  }

  if (event.target.closest('#installButton') && deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    render('home', false);
    return;
  }

  const target = event.target.closest('[data-screen]');
  if (target) {
    event.preventDefault();
    navigate(target.dataset.screen);
  }
});

document.addEventListener('keydown', event => {
  if (languageSheet.hidden) return;

  if (event.key === 'Escape') {
    closeLanguageSheet();
    return;
  }

  if (event.key === 'Tab') {
    const focusable = [...languageSheet.querySelectorAll('button:not([disabled]):not([tabindex="-1"])')]
      .filter(element => !element.hidden && element.offsetParent !== null);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

currentScreen = screenFromHash();
applyLanguage(currentLanguage);
