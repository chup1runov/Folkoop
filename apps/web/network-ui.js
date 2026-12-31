/* Accounts and shared communities. Inactive until a dedicated backend is configured. */
(() => {
'use strict';
const host=document.getElementById('networkPanel');if(!host)return;
const esc=globalThis.FolkoopCore.escape;
const en={title:'FOLKOOP account',off:'The server is not connected yet. Local drafts below remain on your device.',login:'Pilot sign-in',invite:'Invite-only pilot · 18+ · free. New participants need an invitation code. Local drafts stay on this device.',email:'Email',code:'Code from email',inviteCode:'Pilot invitation code',inviteCodeHint:'Only needed on first admission; returning pilot members may leave it blank.',inviteRequired:'A valid unused pilot invitation code is required for first admission.',localContinue:'Use locally without signing in',policyAccept:'I accept the Pilot Terms and confirm that I have read the Privacy Notice.',termsLink:'Pilot Terms',privacyLink:'Privacy Notice (draft)',policyRequired:'Accept the current Pilot Terms and acknowledge the Privacy Notice before entering the pilot.',google:'Continue with Google',oauthWaiting:'Complete Google sign-in in the popup.',oauthFailed:'Google sign-in was not completed.',popupBlocked:'The sign-in popup was blocked by the browser.',send:'Request code',resend:'Send code again',verify:'Sign in',sent:'If this email is enabled for the current pilot, the one-time code is on its way. Check your inbox.',out:'Sign out',profile:'Network profile',private:'Only you can see your profile until you choose to appear in the directory. Group posts are visible to group members.',name:'Name or nickname',skills:'Skills',about:'About me',listed:'Show this profile to other pilot participants',save:'Save on server',saved:'Saved on server.',groups:'Communities',desc:'Any pilot participant can discover and join these communities. Publications are visible to current members. This is not a private encrypted chat.',newGroup:'Create community',description:'Description',create:'Create',join:'Join',leave:'Leave',open:'Open',back:'All communities',refresh:'Refresh',post:'New publication',publish:'Publish to members',empty:'Nothing here yet.',delete:'Delete',confirm:'Delete? This cannot be undone.',ownerDelete:'Delete my community and all its publications',report:'Report',reason:'Reason for the report (do not include sensitive personal information)',reported:'Report stored for operator review. No automatic verdict has been made.',block:'Hide this participant',ban:'Ban from my community',unblock:'Unhide',blocks:'Hidden participants',deleteProfile:'Delete my network profile',profileDeleted:'Network profile deleted. This does not delete the Auth account or past publications.',accountDelete:'Full account deletion is handled by the pilot operator until the account-deletion endpoint is implemented.',export:'Export visible records',exportNote:'Export can be limited by server row limits and access permissions; request a complete export from the operator.',loading:'Loading…',members:'Members’ publications',by:'Participant',own:'You',directory:'People who opted into discovery',banned:'Access to this community is unavailable.',busy:'Working…',auth:'Sign in again.',error:'Request failed. No successful change is confirmed. Check the connection and try again.',denied:'Access denied. Pilot access or membership may be missing.',limit:'Too many requests. Try again later.',invalid:'Check the entered values.',stale:'Session changed. Reload the section.',localTitle:'Local workspace below — separate from your network account.'};
const ru={...en,title:'Сетевой аккаунт',off:'Сервер ещё не подключён. Личные черновики ниже остаются на твоём устройстве.',login:'Вход в пилот',invite:'Пилот по приглашению · 18+ · бесплатно. При первом входе нужен код приглашения. Локальные черновики остаются на этом устройстве.',email:'Электронная почта',code:'Код из письма',inviteCode:'Код приглашения в пилот',inviteCodeHint:'Нужен только при первом входе; затем поле можно оставить пустым.',inviteRequired:'Для первого допуска нужен действующий неиспользованный код приглашения.',localContinue:'Использовать локально без входа',policyAccept:'Я принимаю условия пилота и подтверждаю, что прочитал уведомление о конфиденциальности.',termsLink:'Условия пилота',privacyLink:'Уведомление о конфиденциальности',policyRequired:'Перед входом в пилот прими текущие условия и подтверди ознакомление с уведомлением о конфиденциальности.',google:'Продолжить с Google',oauthWaiting:'Заверши вход Google во всплывающем окне.',oauthFailed:'Вход через Google не завершён.',popupBlocked:'Браузер заблокировал окно входа.',send:'Получить код',resend:'Отправить код ещё раз',verify:'Войти',sent:'Если этот e-mail допущен к текущему пилоту, одноразовый код отправлен. Проверь почту.',out:'Выйти',profile:'Сетевой профиль',private:'Профиль виден только тебе, пока ты не включишь показ в каталоге. Публикации в группе видят её участники.',name:'Имя или псевдоним',skills:'Навыки',about:'О себе',listed:'Показывать профиль другим участникам пилота',save:'Сохранить на сервере',saved:'Сохранено на сервере.',groups:'Сообщества',desc:'Любой участник пилота может найти сообщество и вступить. Публикации видны действующим участникам группы. Это не закрытый зашифрованный чат.',newGroup:'Создать сообщество',description:'Описание',create:'Создать',join:'Вступить',leave:'Выйти из группы',open:'Открыть',back:'Все сообщества',refresh:'Обновить',post:'Новая публикация',publish:'Опубликовать для участников',empty:'Здесь пока пусто.',delete:'Удалить',confirm:'Удалить? Отменить это действие нельзя.',ownerDelete:'Удалить моё сообщество со всеми публикациями',report:'Пожаловаться',reason:'Причина жалобы (без чувствительных персональных данных)',reported:'Жалоба сохранена для проверки оператором. Автоматический вердикт не вынесен.',block:'Скрыть участника',ban:'Запретить доступ в мою группу',unblock:'Снять скрытие',blocks:'Скрытые участники',deleteProfile:'Удалить сетевой профиль',profileDeleted:'Сетевой профиль удалён. Аккаунт входа и прежние публикации этим не удаляются.',accountDelete:'Полное удаление аккаунта пока выполняет оператор пилота: отдельный сервис удаления ещё не подключён.',export:'Выгрузить доступные записи',exportNote:'Выгрузка ограничена правами доступа и лимитами сервера; полную копию можно запросить у оператора.',loading:'Загрузка…',members:'Публикации участников',by:'Участник',own:'Ты',directory:'Люди, включившие показ профиля',banned:'Доступ в это сообщество недоступен.',busy:'Выполняется…',auth:'Войди заново.',error:'Запрос не выполнен. Успешное изменение не подтверждено. Проверь связь и повтори.',denied:'Нет доступа. Возможно, не выдано приглашение в пилот или нет членства в группе.',limit:'Слишком много запросов. Повтори позже.',invalid:'Проверь введённые данные.',stale:'Сессия изменилась. Обнови раздел.',localTitle:'Ниже — локальная рабочая область, отдельно от сетевого аккаунта.'};
const sv={...en,title:'FOLKOOP-konto',off:'Servern är inte ansluten ännu. Dina lokala utkast nedan stannar på enheten.',login:'Logga in i piloten',invite:'Piloten är endast för inbjudna · 18+ · kostnadsfri. Vid första inloggningen behövs en inbjudningskod. Lokala utkast stannar på den här enheten.',email:'E-post',code:'Kod från e-post',inviteCode:'Inbjudningskod till piloten',inviteCodeHint:'Behövs bara vid första inloggningen; därefter kan fältet lämnas tomt.',inviteRequired:'En giltig oanvänd pilotkod krävs för första tillträdet.',localContinue:'Använd lokalt utan att logga in',policyAccept:'Jag godkänner pilotvillkoren och bekräftar att jag har läst integritetsinformationen.',termsLink:'Pilotvillkor',privacyLink:'Integritetsinformation (utkast)',policyRequired:'Godkänn de aktuella pilotvillkoren och bekräfta integritetsinformationen innan du går in i piloten.',google:'Fortsätt med Google',oauthWaiting:'Slutför Google-inloggningen i popup-fönstret.',oauthFailed:'Google-inloggningen slutfördes inte.',popupBlocked:'Webbläsaren blockerade inloggningsfönstret.',send:'Begär kod',resend:'Skicka koden igen',verify:'Logga in',sent:'Om e-postadressen är aktiverad för piloten skickas engångskoden nu. Kontrollera inkorgen.',out:'Logga ut',profile:'Nätverksprofil',private:'Bara du ser din profil tills du väljer att synas under Människor. Gruppens medlemmar kan läsa inläggen i gruppen.',name:'Namn eller smeknamn',skills:'Färdigheter',about:'Om mig',listed:'Visa profilen för andra pilotdeltagare',save:'Spara på servern',saved:'Sparat på servern.',groups:'Gemenskaper',desc:'Alla pilotdeltagare kan hitta och gå med i grupperna. Inlägg visas för aktuella medlemmar. Detta är inte en privat krypterad chatt.',newGroup:'Skapa grupp',description:'Beskrivning',create:'Skapa',join:'Gå med',leave:'Lämna gruppen',open:'Öppna',back:'Alla grupper',refresh:'Uppdatera',post:'Nytt inlägg',publish:'Publicera för medlemmar',empty:'Här finns inget än.',delete:'Ta bort',confirm:'Ta bort? Detta går inte att ångra.',ownerDelete:'Radera min grupp och alla dess inlägg',report:'Rapportera',reason:'Orsak till rapporten (inga känsliga personuppgifter)',reported:'Rapporten sparades för granskning. Inget automatiskt beslut har fattats.',block:'Dölj deltagaren',ban:'Stäng av från min grupp',unblock:'Visa igen',blocks:'Dolda deltagare',deleteProfile:'Radera nätverksprofilen',profileDeleted:'Nätverksprofilen raderades. Inloggningskontot och tidigare inlägg raderas inte av detta.',accountDelete:'Pilotoperatören hanterar fullständig kontoradering tills en separat raderingstjänst finns.',export:'Exportera synliga poster',exportNote:'Export begränsas av behörighet och servergränser; begär en fullständig kopia från operatören.',loading:'Laddar…',members:'Medlemmarnas inlägg',by:'Deltagare',own:'Du',directory:'Personer som valt synlighet',banned:'Denna grupp är inte tillgänglig.',busy:'Arbetar…',auth:'Logga in igen.',error:'Begäran misslyckades. Ingen lyckad ändring är bekräftad. Kontrollera anslutningen och försök igen.',denied:'Åtkomst nekad. Pilotbehörighet eller medlemskap kan saknas.',limit:'För många förfrågningar. Försök senare.',invalid:'Kontrollera värdena.',stale:'Sessionen ändrades. Uppdatera delen.',localTitle:'Lokal arbetsyta nedan — separat från nätverkskontot.'};
const muraGuestCopy={
 en:{base:{profile:'Mura',listed:'People can find me',groups:"Mura's communities",desc:"Places I return to because people, interests and practical things keep connecting there.",directory:"People around Mura",own:'Mura',out:"Leave Mura's account",by:'From',empty:'Nothing here right now.'},chat:{messagesTitle:"Mura's conversations",messagesDesc:"Personal conversations, groups and work chats — each tied to something happening in my life.",conversation:'My conversations',direct:'Direct',groupChat:'Group chat',membersList:'People in this conversation',notEncrypted:'',you:'Mura',noPeople:'No new conversation here right now.'},coop:{togetherTitle:'Together',projectsTitle:"Mura's projects",networkDesc:"What I need, what I can offer, shared resources and things we are doing together.",projectDesc:"See who’s involved, check tasks and updates, or open the project chat.",localBelow:'',memberOnly:"I'm not part of this one yet."},offer:{offerHelp:"We compare terms and coordinate here. Payment and the actual order stay outside FOLKOOP.",notOrder:"The selected option is a shared reference for the group; payment and ordering stay outside FOLKOOP."},activity:{activity:"What changed",notifications:"Recent changes",workChat:"Project chat",linkedChat:"Connected to this project",managedChat:"",unread:"unread",noActivity:"No new activity yet.",recentActivity:"Latest changes",openActivity:"Open"},home:{demoBadge:'Mura · Göteborg',demoText:"This is Mura's account. Explore freely; changes are simply turned off.",demoExit:"Leave Mura's account"}},
 ru:{base:{profile:'Мура',listed:'Меня можно найти в «Людях»',groups:'Сообщества Муры',desc:'Места, куда я возвращаюсь, потому что там пересекаются люди, интересы и реальные дела.',directory:'Люди вокруг Муры',own:'Мура',out:'Выйти из аккаунта Муры',by:'От',empty:'Сейчас здесь ничего нет.'},chat:{messagesTitle:'Переписки Муры',messagesDesc:'Личные разговоры, группы и рабочие чаты — каждый связан с чем-то, что происходит в моей жизни.',conversation:'Мои разговоры',direct:'Личная переписка',groupChat:'Групповой чат',membersList:'Кто в этом разговоре',notEncrypted:'',you:'Мура',noPeople:'Сейчас здесь нет нового разговора.'},coop:{togetherTitle:'Вместе',projectsTitle:'Проекты Муры',networkDesc:'Что мне нужно, чем я могу помочь, чем мы делимся и что делаем вместе.',projectDesc:'Идеи, которые уже обросли людьми, задачами, обновлениями и рабочими чатами.',localBelow:'',memberOnly:'Я пока не участвую в этом деле.'},offer:{offerHelp:'Здесь мы сравниваем условия и договариваемся. Оплата и сам заказ происходят вне FOLKOOP.',notOrder:'Выбранный вариант — общий ориентир для группы; оплата и оформление заказа остаются вне FOLKOOP.'},activity:{activity:'Что изменилось',notifications:'Последние изменения',workChat:'Чат проекта',linkedChat:'Связан с этим проектом',managedChat:'',unread:'непрочитано',noActivity:'Пока без новых событий.',recentActivity:'Последние изменения',openActivity:'Открыть'},home:{demoBadge:'Мура · Göteborg',demoText:'Это аккаунт Муры. Здесь можно всё исследовать; изменения просто отключены.',demoExit:'Выйти из аккаунта Муры'}},
 sv:{base:{profile:'Mura',listed:'Jag syns under Människor',groups:'Muras gemenskaper',desc:'Platser jag återkommer till eftersom människor, intressen och praktiska saker möts där.',directory:'Människor runt Mura',own:'Mura',out:'Lämna Muras konto',by:'Från',empty:'Här finns inget just nu.'},chat:{messagesTitle:'Muras samtal',messagesDesc:'Personliga samtal, grupper och arbetschattar — alla kopplade till något som händer i mitt liv.',conversation:'Mina samtal',direct:'Direkt',groupChat:'Gruppchatt',membersList:'Personer i samtalet',notEncrypted:'',you:'Mura',noPeople:'Ingen ny konversation här just nu.'},coop:{togetherTitle:'Tillsammans',projectsTitle:'Muras projekt',networkDesc:'Det jag behöver, kan erbjuda, delar med andra och gör tillsammans.',projectDesc:'Se vilka som är med, kolla uppgifter och nyheter eller öppna projektchatten.',localBelow:'',memberOnly:'Jag är inte med i den här ännu.'},offer:{offerHelp:'Här jämför vi villkor och samordnar. Betalning och själva beställningen sker utanför FOLKOOP.',notOrder:'Det valda alternativet är gruppens gemensamma referens; betalning och beställning sker utanför FOLKOOP.'},activity:{activity:'Vad som ändrats',notifications:'Senaste ändringar',workChat:'Projektchatt',linkedChat:'Kopplad till projektet',managedChat:'',unread:'oläst',noActivity:'Inga nya händelser ännu.',recentActivity:'Senaste ändringar',openActivity:'Öppna'},home:{demoBadge:'Mura · Göteborg',demoText:'Det här är Muras konto. Utforska fritt; ändringar är bara avstängda.',demoExit:'Lämna Muras konto'}}
};
const actionLinks=globalThis.FolkoopLinks;
let api,configError=false;try{api=FolkoopNetwork.client(globalThis.FolkoopNetworkConfig);}catch{configError=true;}
if(api)actionLinks?.bind(host,api);
const chatCopy={
 en:{messagesTitle:'Messages',messagesDesc:'Chat privately or in groups with other pilot participants. Messages are stored on the server and are not end-to-end encrypted. Refresh to see new messages.',direct:'Direct conversation',startDirect:'Start conversation',choosePerson:'Choose a person',groupChat:'Group conversation',newGroupChat:'Create group conversation',groupTitle:'Conversation name',chooseMembers:'Invite people',invitations:'Invitations',accept:'Accept',decline:'Decline',conversation:'Conversation',sendMessage:'Send',message:'Message',noChats:'No conversations yet.',backChats:'All conversations',invite:'Invite',leaveChat:'Leave conversation',deleteChat:'Delete group conversation',removeMember:'Remove',membersList:'Participants',manual:'Refresh',notEncrypted:'Manual refresh · not end-to-end encrypted',you:'You',reportMessage:'Report message',deletedMessage:'Message deleted.',invitePending:'Invitation pending',noPeople:'No discoverable pilot profiles are available yet.'},
 ru:{messagesTitle:'Сообщения',messagesDesc:'Личные и групповые разговоры участников пилота. Сообщения хранятся на сервере, обновляются вручную и пока не имеют сквозного шифрования.',direct:'Личный разговор',startDirect:'Начать разговор',choosePerson:'Выбери человека',groupChat:'Групповой разговор',newGroupChat:'Создать групповой разговор',groupTitle:'Название разговора',chooseMembers:'Пригласить людей',invitations:'Приглашения',accept:'Принять',decline:'Отклонить',conversation:'Разговор',sendMessage:'Отправить',message:'Сообщение',noChats:'Разговоров пока нет.',backChats:'Все разговоры',invite:'Пригласить',leaveChat:'Выйти из разговора',deleteChat:'Удалить групповой разговор',removeMember:'Удалить',membersList:'Участники',manual:'Обновить',notEncrypted:'Ручное обновление · без сквозного шифрования',you:'Ты',reportMessage:'Пожаловаться на сообщение',deletedMessage:'Сообщение удалено.',invitePending:'Ожидает ответа',noPeople:'Пока нет доступных для поиска участников пилота.'},
 sv:{messagesTitle:'Meddelanden',messagesDesc:'Chatta enskilt eller i grupp med andra i piloten. Meddelandena sparas på servern och är inte totalsträckskrypterade. Uppdatera för att se nya meddelanden.',direct:'Direktsamtal',startDirect:'Starta samtal',choosePerson:'Välj en person',groupChat:'Gruppsamtal',newGroupChat:'Skapa gruppsamtal',groupTitle:'Samtalets namn',chooseMembers:'Bjud in personer',invitations:'Inbjudningar',accept:'Acceptera',decline:'Avböj',conversation:'Samtal',sendMessage:'Skicka',message:'Meddelande',noChats:'Inga samtal ännu.',backChats:'Alla samtal',invite:'Bjud in',leaveChat:'Lämna samtalet',deleteChat:'Radera gruppsamtalet',removeMember:'Ta bort',membersList:'Deltagare',manual:'Uppdatera',notEncrypted:'Uppdatera manuellt · ingen totalsträckskryptering',you:'Du',reportMessage:'Rapportera meddelande',deletedMessage:'Meddelandet raderades.',invitePending:'Väntar på svar',noPeople:'Det finns ännu inga sökbara pilotprofiler.'}
};
const coopCopy={
 en:{togetherTitle:'Cooperate',projectsTitle:'Projects',networkDesc:'Pilot participants can see shared listings. Join one to see its workspace. Local drafts below stay private.',projectDesc:'Projects have participants, updates and tasks. Local project drafts below stay private until you choose to recreate them on the network.',newCoop:'Create cooperation',kind:'Type',need:'Need',offer:'Offer',purchase:'Joint purchase',resource:'Shared resource',project:'Project',title:'Title',description:'Description',location:'Area / place',target:'Target quantity',unit:'Unit',status:'Status',openStatus:'Open',activeStatus:'Active',doneStatus:'Done',cancelledStatus:'Cancelled',join:'Join',leave:'Leave',delete:'Delete cooperation',edit:'Edit cooperation',members:'Participants',updates:'Updates',newUpdate:'Add update',publishUpdate:'Post update',back:'All',progress:'Progress',commitment:'My quantity',commitNote:'Note',saveCommit:'Save quantity',removeCommit:'Remove quantity',tasks:'Tasks',newTask:'Add task',taskTitle:'Task',taskDetails:'Details',assignee:'Assignee',unassigned:'Unassigned',todo:'To do',doing:'In progress',done:'Done',saveTask:'Save task',assign:'Assign',remove:'Remove',owner:'Owner',member:'Member',empty:'Nothing here yet.',created:'Created',localBelow:'Private local drafts remain below.',quantityNeeded:'Joint purchases require a positive target and unit.',memberOnly:'Join to see participants, updates and project work.',deleteUpdate:'Delete update',deleteTask:'Delete task',editSaved:'Updated.',purchaseHelp:'Enter how much you want to buy. No payment or money transfer takes place here.',noProfile:'Participant',open:'Open'},
 ru:{togetherTitle:'Кооперация',projectsTitle:'Проекты',networkDesc:'Сетевые объекты видят участники пилота. После вступления открывается рабочая область участников. Локальные черновики ниже остаются приватными.',projectDesc:'У проектов есть участники, обновления и задачи. Локальные черновики проектов ниже остаются приватными, пока ты сам не создашь сетевой проект.',newCoop:'Создать',kind:'Тип',need:'Мне нужно',offer:'Я предлагаю',purchase:'Совместная покупка',resource:'Общий ресурс',project:'Проект',title:'Название',description:'Описание',location:'Район / место',target:'Целевое количество',unit:'Единица',status:'Статус',openStatus:'Открыто',activeStatus:'В работе',doneStatus:'Завершено',cancelledStatus:'Отменено',join:'Присоединиться',leave:'Выйти',delete:'Удалить',edit:'Редактировать',members:'Участники',updates:'Обновления',newUpdate:'Добавить обновление',publishUpdate:'Опубликовать обновление',back:'Все',progress:'Прогресс',commitment:'Моё количество',commitNote:'Комментарий',saveCommit:'Сохранить количество',removeCommit:'Убрать количество',tasks:'Задачи',newTask:'Добавить задачу',taskTitle:'Задача',taskDetails:'Подробности',assignee:'Исполнитель',unassigned:'Не назначен',todo:'Нужно сделать',doing:'В работе',done:'Готово',saveTask:'Сохранить задачу',assign:'Назначить',remove:'Удалить',owner:'Владелец',member:'Участник',empty:'Здесь пока пусто.',created:'Создано',localBelow:'Ниже остаются приватные локальные черновики.',quantityNeeded:'Для совместной покупки нужны положительное целевое количество и единица измерения.',memberOnly:'Вступи, чтобы видеть участников, обновления и рабочие данные.',deleteUpdate:'Удалить обновление',deleteTask:'Удалить задачу',editSaved:'Обновлено.',purchaseHelp:'Количество — это физический объём, не платёж. Оплата и перевод денег здесь не выполняются.',noProfile:'Участник',open:'Открыть'},
 sv:{togetherTitle:'Samarbeta',projectsTitle:'Projekt',networkDesc:'Deltagare i piloten kan se delade inlägg. När du går med får du tillgång till gruppens arbetsyta. Lokala utkast nedan förblir privata.',projectDesc:'Projekt har deltagare, uppdateringar och uppgifter. Lokala projektutkast nedan är privata tills du själv skapar ett nätverksprojekt.',newCoop:'Skapa',kind:'Typ',need:'Jag behöver',offer:'Jag erbjuder',purchase:'Gemensamt köp',resource:'Delad resurs',project:'Projekt',title:'Rubrik',description:'Beskrivning',location:'Område / plats',target:'Målkvantitet',unit:'Enhet',status:'Status',openStatus:'Öppet',activeStatus:'Pågår',doneStatus:'Klart',cancelledStatus:'Avbrutet',join:'Gå med',leave:'Lämna',delete:'Radera',edit:'Redigera',members:'Deltagare',updates:'Uppdateringar',newUpdate:'Lägg till uppdatering',publishUpdate:'Publicera uppdatering',back:'Alla',progress:'Framsteg',commitment:'Min kvantitet',commitNote:'Kommentar',saveCommit:'Spara kvantitet',removeCommit:'Ta bort kvantitet',tasks:'Uppgifter',newTask:'Lägg till uppgift',taskTitle:'Uppgift',taskDetails:'Detaljer',assignee:'Ansvarig',unassigned:'Ej tilldelad',todo:'Att göra',doing:'Pågår',done:'Klar',saveTask:'Spara uppgift',assign:'Tilldela',remove:'Ta bort',owner:'Ägare',member:'Deltagare',empty:'Här finns inget än.',created:'Skapad',localBelow:'Privata lokala utkast finns kvar nedan.',quantityNeeded:'Gemensamma köp kräver en positiv målkvantitet och enhet.',memberOnly:'Gå med för att se deltagare, uppdateringar och arbetsdata.',deleteUpdate:'Radera uppdatering',deleteTask:'Radera uppgift',editSaved:'Uppdaterat.',purchaseHelp:'Ange hur mycket du vill köpa. Inga betalningar eller överföringar görs här.',noProfile:'Deltagare',open:'Öppna'}
};
const offerCopy={
 en:{offers:'Supplier offers',offerHelp:'Pilot participants with a visible profile can suggest terms for this group purchase. The proposal is non-binding and no payment is taken.',makeOffer:'Make or update offer',unitPrice:'Unit price',currency:'Currency',minQuantity:'Minimum quantity',availableQuantity:'Available quantity',delivery:'Delivery',pickup:'Pickup',deliveryOnly:'Delivery',both:'Pickup or delivery',deliveryFee:'Delivery fee',leadTime:'Lead time, days',validUntil:'Valid until',offerNote:'Terms / note',saveOffer:'Save offer',withdrawOffer:'Withdraw my offer',selected:'Selected',selectOffer:'Select offer',clearSelection:'Clear selection',provider:'Provider',messageProvider:'Message provider',reportOffer:'Report offer',profileRequired:'Enable your profile in the pilot directory on My page before making a supplier offer.',noOffers:'No active supplier offers yet.',notOrder:'Selecting an offer shows which one you prefer. It does not place an order, take payment or create a contract.',availability:'Available',minimum:'Minimum',days:'days'},
 ru:{offers:'Предложения поставщиков',offerHelp:'Участник пилота с видимым профилем может предложить условия для этой совместной закупки. Это координация, а не оплата и не юридически подтверждённый заказ.',makeOffer:'Предложить или изменить условия',unitPrice:'Цена за единицу',currency:'Валюта',minQuantity:'Минимальное количество',availableQuantity:'Доступное количество',delivery:'Получение',pickup:'Самовывоз',deliveryOnly:'Доставка',both:'Самовывоз или доставка',deliveryFee:'Стоимость доставки',leadTime:'Срок, дней',validUntil:'Действует до',offerNote:'Условия / комментарий',saveOffer:'Сохранить предложение',withdrawOffer:'Отозвать моё предложение',selected:'Выбрано',selectOffer:'Выбрать предложение',clearSelection:'Снять выбор',provider:'Поставщик',messageProvider:'Написать поставщику',reportOffer:'Пожаловаться на предложение',profileRequired:'Чтобы предложить условия, включи видимость сетевого профиля в «Моей странице».',noOffers:'Активных предложений поставщиков пока нет.',notOrder:'Выбор предложения только отмечает предпочтительный вариант в пилоте. Платёж, отправка заказа и договор автоматически не создаются.',availability:'Доступно',minimum:'Минимум',days:'дн.'},
 sv:{offers:'Leverantörserbjudanden',offerHelp:'Du som har en synlig profil i piloten kan föreslå villkor för det gemensamma köpet. Förslaget är inte bindande och inga pengar dras.',makeOffer:'Skapa eller uppdatera erbjudande',unitPrice:'Pris per enhet',currency:'Valuta',minQuantity:'Minsta kvantitet',availableQuantity:'Tillgänglig kvantitet',delivery:'Leveranssätt',pickup:'Hämtning',deliveryOnly:'Leverans',both:'Hämtning eller leverans',deliveryFee:'Leveransavgift',leadTime:'Ledtid, dagar',validUntil:'Giltigt till',offerNote:'Villkor / kommentar',saveOffer:'Spara erbjudande',withdrawOffer:'Dra tillbaka mitt erbjudande',selected:'Valt',selectOffer:'Välj erbjudande',clearSelection:'Ta bort val',provider:'Leverantör',messageProvider:'Skriv till leverantör',reportOffer:'Rapportera erbjudande',profileRequired:'Aktivera synlighet för nätverksprofilen på Min sida innan du lämnar ett leverantörserbjudande.',noOffers:'Inga aktiva leverantörserbjudanden ännu.',notOrder:'När du väljer ett erbjudande visar du vilket du föredrar. Ingen beställning skickas, inga pengar dras och inget avtal ingås.',availability:'Tillgängligt',minimum:'Minimum',days:'dagar'}
};
const lifecycleCopy={
 en:{lifecycle:'Purchase lifecycle',collecting:'Collecting quantities',offer_selected:'Offer selected',confirming:'Final confirmation',ordered:'Marked ordered externally',delivered:'Marked delivered',distributing:'Distribution / pickup',done:'Completed',cancelled:'Cancelled',confirmationDeadline:'Confirmation deadline',startConfirmation:'Start final confirmation',confirmations:'Participant confirmations',pending:'Pending',confirmed:'Confirmed',declined:'Declined',confirmYes:'Confirm my quantity',confirmNo:'Decline participation',responseNote:'Confirmation note',resetConfirmation:'Reset confirmation',markOrdered:'Mark external order as placed',externalReference:'External order reference',externalOrderNotice:'This is your own record that an order was placed outside FOLKOOP. FOLKOOP does not send the order or verify it.',expectedDelivery:'Expected delivery',pickupPlace:'Pickup place',pickupStart:'Pickup starts',pickupEnd:'Pickup ends',deliveryNote:'Delivery / organizer note',saveDeliveryPlan:'Save delivery plan',markDelivered:'Mark delivered',deliverySelfReport:'This delivery status is reported by the organizer and is not independently verified.',collectionNote:'Pickup note',markCollected:'Mark my share collected',undoCollected:'Undo collected mark',finishPurchase:'Finish purchase',resultNote:'Result note',cancelPurchase:'Cancel purchase process',cancelReason:'Cancellation reason',allResponsesNeeded:'All snapshotted participants must answer before the organizer can mark an external order.',confirmedTotal:'Confirmed total',collected:'Collected',notCollected:'Not collected',noSnapshot:'You do not have a snapshotted quantity in this confirmation round.',frozen:'Quantities, membership and supplier terms are frozen after confirmation starts.',selfReported:'Self-reported status',resultSelfReport:'The organizer marked this as complete. No one has independently verified the result.'},
 ru:{lifecycle:'Этапы закупки',collecting:'Сбор количества',offer_selected:'Предложение выбрано',confirming:'Финальное подтверждение',ordered:'Отмечено: заказ оформлен вне FOLKOOP',delivered:'Отмечено: доставлено',distributing:'Выдача участникам',done:'Завершено',cancelled:'Отменено',confirmationDeadline:'Срок подтверждения',startConfirmation:'Начать финальное подтверждение',confirmations:'Подтверждения участников',pending:'Ожидается',confirmed:'Подтверждено',declined:'Отказ',confirmYes:'Подтверждаю своё количество',confirmNo:'Отказываюсь от участия',responseNote:'Комментарий к подтверждению',resetConfirmation:'Сбросить подтверждение',markOrdered:'Отметить, что внешний заказ оформлен',externalReference:'Номер / ссылка внешнего заказа',externalOrderNotice:'Это твоя собственная отметка, что заказ оформлен вне FOLKOOP. FOLKOOP не отправляет заказ поставщику и не проверяет факт заказа.',expectedDelivery:'Ожидаемая доставка',pickupPlace:'Место выдачи',pickupStart:'Начало выдачи',pickupEnd:'Конец выдачи',deliveryNote:'Комментарий по доставке / организатора',saveDeliveryPlan:'Сохранить план доставки',markDelivered:'Отметить как доставленное',deliverySelfReport:'Статус доставки указывает организатор; FOLKOOP его независимо не проверяет.',collectionNote:'Комментарий к получению',markCollected:'Я получил свою долю',undoCollected:'Снять отметку о получении',finishPurchase:'Завершить закупку',resultNote:'Итоговый комментарий',cancelPurchase:'Отменить закупку',cancelReason:'Причина отмены',allResponsesNeeded:'Перед отметкой внешнего заказа должны ответить все участники, попавшие в снимок количества.',confirmedTotal:'Подтверждённый объём',collected:'Получено',notCollected:'Не получено',noSnapshot:'В этом раунде подтверждения для тебя нет зафиксированного количества.',frozen:'После начала подтверждения количество, состав участников и условия поставщика замораживаются.',selfReported:'Статус со слов пользователя',resultSelfReport:'Завершение — отметка организатора, а не независимая проверка.'},
 sv:{lifecycle:'Köpets steg',collecting:'Samlar kvantiteter',offer_selected:'Erbjudande valt',confirming:'Slutlig bekräftelse',ordered:'Markerat beställt externt',delivered:'Markerat levererat',distributing:'Utdelning / hämtning',done:'Slutfört',cancelled:'Avbrutet',confirmationDeadline:'Sista bekräftelsetid',startConfirmation:'Starta slutlig bekräftelse',confirmations:'Deltagarnas bekräftelser',pending:'Väntar',confirmed:'Bekräftat',declined:'Avböjt',confirmYes:'Bekräfta min kvantitet',confirmNo:'Avstå deltagande',responseNote:'Kommentar till bekräftelsen',resetConfirmation:'Återställ bekräftelsen',markOrdered:'Markera extern beställning som lagd',externalReference:'Extern orderreferens',externalOrderNotice:'Detta är din egen notering om att en beställning gjorts utanför FOLKOOP. FOLKOOP skickar eller verifierar inte beställningen.',expectedDelivery:'Förväntad leverans',pickupPlace:'Utlämningsplats',pickupStart:'Utlämning börjar',pickupEnd:'Utlämning slutar',deliveryNote:'Leverans-/organisatörsnotering',saveDeliveryPlan:'Spara leveransplan',markDelivered:'Markera levererat',deliverySelfReport:'Leveransstatus rapporteras av organisatören och verifieras inte oberoende.',collectionNote:'Kommentar till hämtning',markCollected:'Markera min andel hämtad',undoCollected:'Ångra hämtmarkering',finishPurchase:'Slutför köpet',resultNote:'Resultatnotering',cancelPurchase:'Avbryt köpprocessen',cancelReason:'Orsak till avbrott',allResponsesNeeded:'Alla deltagare i kvantitetssnapshoten måste svara innan extern beställning kan markeras.',confirmedTotal:'Bekräftad mängd',collected:'Hämtat',notCollected:'Inte hämtat',noSnapshot:'Du har ingen låst kvantitet i denna bekräftelserunda.',frozen:'Efter bekräftelsestart fryses kvantiteter, medlemskap och leverantörsvillkor.',selfReported:'Självrapporterad status',resultSelfReport:'Organisatören har markerat detta som klart. Resultatet har inte kontrollerats av någon oberoende part.'}
};
const activityCopy={
 en:{activity:'Activity',notifications:'Activity notifications',workChat:'Work chat',linkedChat:'Linked to this cooperation',managedChat:'Membership is managed by the cooperation.',unread:'unread',noActivity:'No activity yet.',recentActivity:'Recent activity',created:'created the cooperation',member_joined:'joined',member_left:'left',cooperation_status:'changed status',update_posted:'posted an update',task_created:'created a task',task_updated:'updated a task',task_deleted:'deleted a task',purchase_stage:'changed purchase stage',offer_changed:'changed a supplier offer',confirmation_changed:'updated purchase confirmation',collection_changed:'updated pickup status',openActivity:'Open',messagesUnread:'Unread messages'},
 ru:{activity:'Активность',notifications:'Уведомления об активности',workChat:'Рабочий чат',linkedChat:'Связан с этой кооперацией',managedChat:'Состав чата управляется участниками кооперации.',unread:'непрочитано',noActivity:'Активности пока нет.',recentActivity:'Последняя активность',created:'создал кооперацию',member_joined:'присоединился',member_left:'вышел',cooperation_status:'изменил статус',update_posted:'добавил обновление',task_created:'создал задачу',task_updated:'изменил задачу',task_deleted:'удалил задачу',purchase_stage:'изменил этап закупки',offer_changed:'изменил предложение поставщика',confirmation_changed:'изменил подтверждение закупки',collection_changed:'изменил статус получения',openActivity:'Открыть',messagesUnread:'Непрочитанные сообщения'},
 sv:{activity:'Aktivitet',notifications:'Aktivitetsnotiser',workChat:'Arbetschatt',linkedChat:'Kopplad till detta samarbete',managedChat:'Chattmedlemskapet styrs av samarbetets deltagare.',unread:'oläst',noActivity:'Ingen aktivitet ännu.',recentActivity:'Senaste aktivitet',created:'skapade samarbetet',member_joined:'gick med',member_left:'lämnade',cooperation_status:'ändrade status',update_posted:'lade till en uppdatering',task_created:'skapade en uppgift',task_updated:'ändrade en uppgift',task_deleted:'raderade en uppgift',purchase_stage:'ändrade köpsteget',offer_changed:'ändrade ett leverantörserbjudande',confirmation_changed:'ändrade köpbekräftelsen',collection_changed:'ändrade hämtningsstatus',openActivity:'Öppna',messagesUnread:'Olästa meddelanden'}
};
const homeCopy={
 en:{title:'Home',subtitle:'Start with what you need, can offer or want to do. FOLKOOP helps you find relevant people or resources and a next step — before there is even a group chat.',attention:'Needs your attention',nothingUrgent:'Nothing urgent right now.',messages:'Unread messages',invitations:'Chat invitations',task:'Task assigned to you',confirmation:'Confirm your purchase quantity',activity:'Unread cooperation activity',deadline:'Deadline',open:'Open',feed:'What is happening',communityPost:'Community publication',quick:'Do something together',need:'I need something',offer:'I can help',purchase:'Buy together',project:'Start a project',community:'Create a community',city:'Open my city',myWork:'My active cooperation',noFeed:'No shared activity yet. Start with a real need or project.',from:'from',assigned:'Assigned',pending:'Pending',why:'Home is intentionally action-first, not an endless engagement feed.',daily:'Today',nextStep:'One useful next step',caughtUp:'You’re caught up. Nothing needs your attention right now.',feedEnd:'You’re caught up · this feed ends here.',demoBadge:"Mura's place · learning example",demoText:"Mura is showing you around her account.",demoCta:'Create my own place',demoLocked:"You’re in Mura’s account. Sign in to your own account to do this.",demoExit:"Leave Mura's account"},
 ru:{title:'Главная',subtitle:'Начни с того, что тебе нужно, что можешь предложить или что хочешь сделать. FOLKOOP помогает найти людей или ресурсы и следующий шаг — ещё до того, как появился групповой чат.',attention:'Требует внимания',nothingUrgent:'Сейчас ничего срочного.',messages:'Непрочитанные сообщения',invitations:'Приглашения в чаты',task:'Задача назначена тебе',confirmation:'Подтверди количество в закупке',activity:'Непрочитанная активность',deadline:'Срок',open:'Открыть',feed:'Что происходит',communityPost:'Публикация сообщества',quick:'Сделать вместе',need:'Мне нужно',offer:'Я могу помочь',purchase:'Купить вместе',project:'Создать проект',community:'Создать сообщество',city:'Открыть мой город',myWork:'Мои активные дела',noFeed:'Общей активности пока нет. Начни с реальной потребности или проекта.',from:'от',assigned:'Назначено',pending:'Ожидается',why:'Главная специально построена вокруг действий, а не бесконечной ленты ради вовлечения.',daily:'Сегодня',nextStep:'Один полезный следующий шаг',caughtUp:'Всё просмотрено. Сейчас ничего не требует твоего внимания.',feedEnd:'Всё просмотрено · лента заканчивается здесь.',demoBadge:'Место Муры · учебный пример',demoText:'Ты в гостях в учебном пространстве Муры.',demoCta:'Создать своё место',demoLocked:'Сейчас ты в гостях у Муры. Войди, чтобы сделать это в своём месте.',demoExit:'Выйти из аккаунта Муры'},
 sv:{title:'Hem',subtitle:'Börja med det du behöver, kan erbjuda eller vill göra. FOLKOOP hjälper dig hitta människor eller resurser och nästa steg — innan det ens finns en gruppchatt.',attention:'Behöver din uppmärksamhet',nothingUrgent:'Inget brådskande just nu.',messages:'Olästa meddelanden',invitations:'Chattinbjudningar',task:'Uppgift tilldelad dig',confirmation:'Bekräfta din köpvolym',activity:'Oläst samarbetsaktivitet',deadline:'Sista tid',open:'Öppna',feed:'Vad händer',communityPost:'Publikation i gemenskap',quick:'Gör något tillsammans',need:'Jag behöver',offer:'Jag kan hjälpa',purchase:'Köp tillsammans',project:'Starta projekt',community:'Skapa gemenskap',city:'Öppna min stad',myWork:'Mina aktiva samarbeten',noFeed:'Ingen gemensam aktivitet ännu. Börja med ett verkligt behov eller projekt.',from:'från',assigned:'Tilldelad',pending:'Väntar',why:'Hem är medvetet handlingsorienterat, inte en oändlig engagemangsfeed.',daily:'Idag',nextStep:'Ett användbart nästa steg',caughtUp:'Du är ikapp. Inget behöver din uppmärksamhet just nu.',feedEnd:'Du är ikapp · flödet slutar här.',demoBadge:'Muras plats · lärexempel',demoText:'Mura visar dig runt på sitt konto.',demoCta:'Skapa min egen plats',demoLocked:'Du är inne på Muras konto. Logga in på ditt eget konto för att göra det här.',demoExit:'Lämna Muras konto'}
};

const homeModesCopy={
 en:{browseTitle:'Meet people',browseText:'Browse conversations, meetings, communities and places without creating a task.',browseAction:'Open Center',solveTitle:'Solve one concrete question',solveText:'Ask for help or offer something useful. Start small; a project is optional.',needAction:'Find help',offerAction:'Offer help',organizeTitle:'Organise something together',organizeText:'Bring people, tasks and resources together, then add deeper tools only when useful.',organizeAction:'Start a project'},
 ru:{browseTitle:'Быть среди людей',browseText:'Смотри разговоры, встречи, сообщества и места — без обязательной задачи.',browseAction:'Открыть Центр',solveTitle:'Решить конкретный вопрос',solveText:'Попроси помощь или предложи что-то полезное. Начни с малого — проект не обязателен.',needAction:'Найти помощь',offerAction:'Предложить помощь',organizeTitle:'Организовать общее дело',organizeText:'Собери людей, задачи и ресурсы, а глубокие инструменты подключай только когда они нужны.',organizeAction:'Создать проект'},
 sv:{browseTitle:'Träffa andra',browseText:'Utforska samtal, träffar, gemenskaper och platser utan att skapa en uppgift.',browseAction:'Öppna Center',solveTitle:'Lös en konkret fråga',solveText:'Be om hjälp eller erbjud något användbart. Börja litet — ett projekt är valfritt.',needAction:'Hitta hjälp',offerAction:'Erbjud hjälp',organizeTitle:'Organisera något tillsammans',organizeText:'Samla människor, uppgifter och resurser och lägg till djupare verktyg först när de behövs.',organizeAction:'Starta projekt'},
 es:{browseTitle:'Estar entre personas',browseText:'Explora conversaciones, encuentros, comunidades y lugares sin crear una tarea.',browseAction:'Abrir Centro',solveTitle:'Resolver una cuestión concreta',solveText:'Pide ayuda u ofrece algo útil. Empieza de forma sencilla; un proyecto es opcional.',needAction:'Buscar ayuda',offerAction:'Ofrecer ayuda',organizeTitle:'Organizar algo juntos',organizeText:'Reúne personas, tareas y recursos y añade herramientas más profundas solo cuando hagan falta.',organizeAction:'Crear proyecto'},
 uk:{browseTitle:'Бути серед людей',browseText:'Переглядай розмови, зустрічі, спільноти й місця без обов’язкового завдання.',browseAction:'Відкрити Центр',solveTitle:'Вирішити конкретне питання',solveText:'Попроси допомоги або запропонуй щось корисне. Почни з малого — проєкт не обов’язковий.',needAction:'Знайти допомогу',offerAction:'Запропонувати допомогу',organizeTitle:'Організувати спільну справу',organizeText:'Збери людей, завдання й ресурси, а глибші інструменти додавай лише за потреби.',organizeAction:'Створити проєкт'},
 fi:{browseTitle:'Ole ihmisten parissa',browseText:'Selaa keskusteluja, tapaamisia, yhteisöjä ja paikkoja ilman tehtävän luomista.',browseAction:'Avaa Keskus',solveTitle:'Ratkaise yksi konkreettinen asia',solveText:'Pyydä apua tai tarjoa jotain hyödyllistä. Aloita pienesti — projektia ei tarvita.',needAction:'Etsi apua',offerAction:'Tarjoa apua',organizeTitle:'Järjestä jotain yhdessä',organizeText:'Kokoa ihmiset, tehtävät ja resurssit ja lisää syvempiä työkaluja vasta tarvittaessa.',organizeAction:'Aloita projekti'},
 bs:{browseTitle:'Budite među ljudima',browseText:'Pregledajte razgovore, susrete, zajednice i mjesta bez kreiranja zadatka.',browseAction:'Otvori Centar',solveTitle:'Riješite konkretno pitanje',solveText:'Tražite pomoć ili ponudite nešto korisno. Počnite jednostavno — projekat nije obavezan.',needAction:'Nađi pomoć',offerAction:'Ponudi pomoć',organizeTitle:'Organizujte nešto zajedno',organizeText:'Okupite ljude, zadatke i resurse, a dublje alate dodajte tek kada zatrebaju.',organizeAction:'Pokreni projekat'},
 ar:{browseTitle:'كن بين الناس',browseText:'تصفح المحادثات واللقاءات والمجتمعات والأماكن من دون إنشاء مهمة.',browseAction:'افتح المركز',solveTitle:'حل مسألة محددة',solveText:'اطلب مساعدة أو اعرض شيئًا مفيدًا. ابدأ ببساطة — المشروع اختياري.',needAction:'ابحث عن مساعدة',offerAction:'اعرض المساعدة',organizeTitle:'نظّم شيئًا معًا',organizeText:'اجمع الأشخاص والمهام والموارد، ثم أضف الأدوات الأعمق فقط عند الحاجة.',organizeAction:'ابدأ مشروعًا'},
 fa:{browseTitle:'در میان آدم‌ها باشید',browseText:'گفتگوها، دیدارها، جامعه‌ها و مکان‌ها را بدون ساختن وظیفه مرور کنید.',browseAction:'باز کردن مرکز',solveTitle:'حل یک مسئله مشخص',solveText:'کمک بخواهید یا چیزی مفید پیشنهاد دهید. ساده شروع کنید؛ پروژه اختیاری است.',needAction:'پیدا کردن کمک',offerAction:'پیشنهاد کمک',organizeTitle:'چیزی را با هم سازمان دهید',organizeText:'آدم‌ها، کارها و منابع را کنار هم بیاورید و ابزارهای عمیق‌تر را فقط در صورت نیاز اضافه کنید.',organizeAction:'شروع پروژه'},
 so:{browseTitle:'Dadka la joog',browseText:'Eeg wada hadallada, kulamada, bulshooyinka iyo goobaha adigoon hawl samayn.',browseAction:'Fur Xarunta',solveTitle:'Xalli arrin gaar ah',solveText:'Caawin codso ama wax faa’iido leh bixi. Si yar u bilow — mashruuc khasab ma aha.',needAction:'Raadi caawin',offerAction:'Bixi caawin',organizeTitle:'Wax wada abaabula',organizeText:'Isku keen dadka, hawlaha iyo agabka, qalab qoto dheerna ku dar marka loo baahdo.',organizeAction:'Bilow mashruuc'},
 ku:{browseTitle:'Di nav mirovan de be',browseText:'Axaftin, civîn, civak û cihan bêyî afirandina karê nû temaşe bike.',browseAction:'Navendê veke',solveTitle:'Pirsek taybet çareser bike',solveText:'Alîkarî bixwaze an tiştek bikêr pêşkêş bike. Bi hêsanî dest pê bike — proje ne pêdivî ye.',needAction:'Alîkarî bibîne',offerAction:'Alîkarî pêşkêş bike',organizeTitle:'Tiştek bi hev re rêxistin bike',organizeText:'Mirov, kar û çavkaniyan bîne hev û amûrên kûrtir tenê dema pêdivî be zêde bike.',organizeAction:'Projeyek dest pê bike'}
};
// Reuse exactly the same localized labels in the optional first-contact trial.
globalThis.FolkoopHomeModesCopy=Object.freeze(homeModesCopy);
const homeModeText=k=>homeModesCopy[lang()]?.[k]||homeModesCopy.en[k]||k;

const baseCopy={sv,en,ru};
const extraCopy=globalThis.FolkoopExtraCopy?.languages||{};
for(const code of (globalThis.FolkoopCore?.LANGS||Object.keys(extraCopy))){
 const n=extraCopy[code]?.network;
 if(!n)continue;
 if(n.base)baseCopy[code]=n.base;
 if(n.chat)chatCopy[code]=n.chat;
 if(n.coop)coopCopy[code]=n.coop;
 if(n.offer)offerCopy[code]=n.offer;
 if(n.lifecycle)lifecycleCopy[code]=n.lifecycle;
 if(n.activity)activityCopy[code]=n.activity;
 if(n.home)homeCopy[code]=n.home;
}
const lang=()=>globalThis.FolkoopCore?.LANGS?.includes(document.documentElement.lang)?document.documentElement.lang:'en';
const muraText=(section,key)=>{
 const pack=muraGuestCopy[lang()]||globalThis.FolkoopExtraCopy?.muraGuest?.[lang()];
 return guestDemo?pack?.[section]?.[key]:undefined;
};
const SUBSECTION_KEY='folkoop-subsection-v1';
function currentSubsection(parent){
 let key=document.documentElement.dataset.folkoopSubsection||'';
 if(!key){try{key=sessionStorage.getItem(SUBSECTION_KEY)||'';}catch{}}
 if(parent==='home'&&key.startsWith('home-'))return key;
 if(parent==='projects'&&key.startsWith('projects-'))return key;
 if(parent==='messages'&&key.startsWith('messages-'))return key;
 return parent==='home'?'home-overview':parent==='projects'?'projects-overview':'messages-chats';
}

const t=k=>muraText('base',k)??(baseCopy[lang()]?.[k]||en[k]||k);
const accountEntryCopy={
 en:{login:'Sign in or create a FOLKOOP account',invite:'Join a group, share an idea or start a project with your neighbours.',email:'Email',send:'Continue',localContinue:'Continue locally without an account'},
 ru:{login:'Создать своё место в FOLKOOP',invite:'Продолжи уже со своими людьми, идеями и реальными делами.',email:'Электронная почта',send:'Продолжить',localContinue:'Продолжить локально без аккаунта'},
 sv:{login:'Logga in eller skapa ett konto i FOLKOOP',invite:'Gå med i en grupp, dela en idé eller starta ett projekt med dina grannar.',email:'E-post',send:'Fortsätt',localContinue:'Fortsätt lokalt utan konto'},
 es:{login:'Crear o entrar en tu espacio FOLKOOP',invite:'Continúa con tu propia gente, tus ideas y las cosas reales que quieres hacer.',email:'Correo electrónico',send:'Continuar',localContinue:'Continuar localmente sin una cuenta'},
 uk:{login:'Створити або відкрити своє місце у FOLKOOP',invite:'Продовжуй зі своїми людьми, ідеями та реальними справами.',email:'Електронна пошта',send:'Продовжити',localContinue:'Продовжити локально без акаунта'},
 fi:{login:'Luo oma FOLKOOP-paikkasi tai siirry siihen',invite:'Jatka omien ihmistesi, ideoidesi ja oikeiden tekemistesi kanssa.',email:'Sähköposti',send:'Jatka',localContinue:'Jatka paikallisesti ilman tiliä'},
 bs:{login:'Napravi ili otvori svoje mjesto u FOLKOOP-u',invite:'Nastavi sa svojim ljudima, idejama i stvarnim stvarima koje želiš uraditi.',email:'E-pošta',send:'Nastavi',localContinue:'Nastavi lokalno bez računa'},
 ar:{login:'أنشئ مساحتك في FOLKOOP أو ادخل إليها',invite:'تابع مع أشخاصك وأفكارك والأشياء الحقيقية التي تريد القيام بها.',email:'البريد الإلكتروني',send:'متابعة',localContinue:'المتابعة محليًا من دون حساب'},
 fa:{login:'جای خودت را در FOLKOOP بساز یا وارد آن شو',invite:'با آدم‌ها، ایده‌ها و کارهای واقعی خودت ادامه بده.',email:'ایمیل',send:'ادامه',localContinue:'ادامهٔ محلی بدون حساب'},
 so:{login:'Samee ama gal meeshaada FOLKOOP',invite:'Ku sii wad dadkaaga, fikradahaaga iyo waxyaabaha dhabta ah ee aad rabto inaad samayso.',email:'Iimayl',send:'Sii wad',localContinue:'Gudaha ku sii wad adigoon akoon lahayn'},
 ku:{login:'Cihê xwe yê FOLKOOP çêke an têkevê',invite:'Bi mirov, raman û karên rastîn ên xwe bidomîne.',email:'E-peyam',send:'Bidomîne',localContinue:'Bê hesab bi awayek herêmî bidomîne'}
};
const accountEntryText=k=>accountEntryCopy[lang()]?.[k]||accountEntryCopy.en[k]||t(k);
const emailLinkCopy={
 en:['Send sign-in link','Check your email and open the sign-in link. If your email contains a code instead, enter it below.','Sign in as','This link is invalid or expired. Request a new email.','Use another account'],
 ru:['Получить ссылку для входа','Открой ссылку в письме. Если вместо ссылки пришёл код, введи его ниже.','Войти как','Ссылка недействительна или истекла. Запроси новое письмо.','Другой аккаунт'],
 sv:['Skicka inloggningslänk','Öppna länken i mejlet. Om mejlet innehåller en kod i stället, ange den nedan.','Logga in som','Länken är ogiltig eller har gått ut. Begär ett nytt mejl.','Annat konto'],
 uk:['Отримати посилання для входу','Відкрий посилання в листі. Якщо замість посилання надійшов код, введи його нижче.','Увійти як','Посилання недійсне або прострочене. Запроси новий лист.','Інший акаунт'],
 fi:['Lähetä kirjautumislinkki','Avaa sähköpostin linkki. Jos viestissä on koodi, syötä se alle.','Kirjaudu käyttäjänä','Linkki ei kelpaa tai on vanhentunut. Pyydä uusi viesti.','Toinen tili'],
 es:['Enviar enlace de acceso','Abre el enlace del correo. Si recibes un código en su lugar, introdúcelo abajo.','Entrar como','El enlace no es válido o ha caducado. Solicita otro correo.','Otra cuenta'],
 bs:['Pošalji link za prijavu','Otvori link u e-poruci. Ako poruka umjesto linka sadrži kod, unesi ga ispod.','Prijavi se kao','Link nije važeći ili je istekao. Zatraži novu poruku.','Drugi račun'],
 ar:['إرسال رابط الدخول','افتح الرابط في البريد. إذا وصلك رمز بدلاً منه، أدخله أدناه.','الدخول باسم','الرابط غير صالح أو انتهت صلاحيته. اطلب رسالة جديدة.','حساب آخر'],
 fa:['ارسال پیوند ورود','پیوند ایمیل را باز کن. اگر به جای آن کد دریافت کردی، آن را پایین وارد کن.','ورود با حساب','پیوند نامعتبر یا منقضی شده است. ایمیل تازه درخواست کن.','حساب دیگر'],
 so:['Dir xiriiriyaha gelitaanka','Fur xiriiriyaha iimaylka. Haddii aad hesho kood halkiisa, hoos geli.','Ku gal akoonka','Xiriiriyuhu ma shaqaynayo ama wuu dhacay. Codso iimayl cusub.','Akoon kale'],
 ku:['Girêdana têketinê bişîne','Girêdana e-peyamê veke. Heke li şûna wê kod hat, li jêr binivîse.','Bi vî hesabî têkeve','Girêdan ne derbasdar e an dema wê derbas bûye. E-peyameke nû bixwaze.','Hesabek din']
};
const linkText=i=>(emailLinkCopy[lang()]||emailLinkCopy.en)[i];
const authRecoveryCopy={"en": ["Email sending is temporarily limited. Wait before requesting another email; repeated clicks will not help. The reset time is unknown.", "Sign-in is temporarily unavailable. Try signing in again here without requesting another email. If the link has expired, request a new one.", "The connection was interrupted. Try signing in again here; no new email is sent.", "Retry sign-in", "Email delivery could not be confirmed. Check your inbox and spam before requesting another email; it may already have been sent."], "ru": ["Отправка писем временно ограничена. Подожди перед новым запросом: повторные нажатия не помогут. Точное время снятия лимита неизвестно.", "Сервис входа временно недоступен. Повтори вход здесь без нового письма. Если ссылка истекла, запроси новую.", "Соединение прервалось. Повтори вход здесь: новое письмо не отправляется.", "Повторить вход", "Отправку письма не удалось подтвердить. Проверь входящие и спам перед новым запросом: письмо уже могло быть отправлено."], "sv": ["Utskick av mejl är tillfälligt begränsade. Vänta innan du begär ett nytt; upprepade klick hjälper inte. Återställningstiden är okänd.", "Inloggningen är tillfälligt otillgänglig. Försök igen här utan nytt mejl. Begär en ny länk om den gamla har gått ut.", "Anslutningen avbröts. Försök logga in igen här; inget nytt mejl skickas.", "Försök igen", "Det gick inte att bekräfta att mejlet skickades. Kontrollera inkorgen och skräpposten innan du begär ett nytt; det kan redan ha skickats."], "uk": ["Надсилання листів тимчасово обмежене. Зачекай: повторні натискання не допоможуть. Час зняття ліміту невідомий.", "Вхід тимчасово недоступний. Спробуй тут без нового листа. Якщо посилання прострочене, запроси нове.", "З’єднання перервано. Спробуй увійти тут знову; новий лист не надсилається.", "Повторити вхід", "Надсилання листа не вдалося підтвердити. Перевір вхідні та спам перед новим запитом: лист уже міг бути надісланий."], "fi": ["Sähköpostien lähettämistä on rajoitettu tilapäisesti. Odota ennen uutta pyyntöä. Palautumisaikaa ei tiedetä.", "Kirjautuminen ei ole nyt käytettävissä. Yritä uudelleen tässä ilman uutta viestiä. Pyydä uusi linkki, jos vanha on vanhentunut.", "Yhteys katkesi. Yritä kirjautua uudelleen tässä; uutta viestiä ei lähetetä.", "Yritä uudelleen", "Viestin lähettämistä ei voitu vahvistaa. Tarkista saapuneet ja roskaposti ennen uutta pyyntöä; viesti on ehkä jo lähetetty."], "es": ["El envío de correos está limitado temporalmente. Espera antes de pedir otro; repetir clics no ayuda. No conocemos la hora de restablecimiento.", "El acceso no está disponible temporalmente. Reintenta aquí sin pedir otro correo. Si el enlace caducó, solicita uno nuevo.", "Se interrumpió la conexión. Reintenta aquí; no se enviará otro correo.", "Reintentar acceso", "No se pudo confirmar el envío. Revisa la bandeja de entrada y el correo no deseado antes de pedir otro; puede que ya se haya enviado."], "bs": ["Slanje poruka je privremeno ograničeno. Sačekaj prije novog zahtjeva; ponovni klikovi ne pomažu. Vrijeme ukidanja ograničenja nije poznato.", "Prijava trenutno nije dostupna. Pokušaj ponovo ovdje bez nove poruke. Ako je link istekao, zatraži novi.", "Veza je prekinuta. Pokušaj prijavu ponovo ovdje; nova poruka se ne šalje.", "Pokušaj ponovo", "Slanje poruke nije potvrđeno. Provjeri primljenu i neželjenu poštu prije novog zahtjeva; poruka je možda već poslana."], "ar": ["إرسال البريد محدود مؤقتاً. انتظر قبل طلب رسالة أخرى؛ تكرار النقر لا يساعد. وقت رفع الحد غير معروف.", "الدخول غير متاح مؤقتاً. حاول هنا دون طلب رسالة جديدة. إذا انتهت صلاحية الرابط، اطلب رابطاً جديداً.", "انقطع الاتصال. حاول الدخول هنا مجدداً؛ لن تُرسل رسالة جديدة.", "إعادة محاولة الدخول", "تعذر تأكيد إرسال الرسالة. تحقق من الوارد والبريد المزعج قبل طلب رسالة أخرى؛ فقد تكون أُرسلت بالفعل."], "fa": ["ارسال ایمیل موقتاً محدود شده است. پیش از درخواست بعدی صبر کن؛ کلیک مکرر کمکی نمی‌کند. زمان رفع محدودیت مشخص نیست.", "ورود موقتاً در دسترس نیست. همین‌جا بدون ایمیل جدید دوباره تلاش کن. اگر پیوند منقضی شده، پیوند تازه بخواه.", "ارتباط قطع شد. همین‌جا دوباره وارد شو؛ ایمیل تازه‌ای ارسال نمی‌شود.", "تلاش دوباره برای ورود", "ارسال ایمیل تأیید نشد. پیش از درخواست دوباره، صندوق ورودی و هرزنامه را بررسی کن؛ شاید ایمیل قبلاً ارسال شده باشد."], "so": ["Dirista iimaylka si ku meel gaar ah ayaa loo xaddiday. Sug ka hor codsi kale; gujin badan ma caawinayso. Waqtiga xadka laga qaadayo lama yaqaan.", "Gelitaanku hadda ma shaqaynayo. Halkan mar kale isku day adigoon iimayl cusub dalban. Haddii xiriiriyuhu dhacay, mid cusub codso.", "Xiriirkii ayaa go’ay. Halkan mar kale isku day; iimayl cusub lama dirayo.", "Mar kale isku day", "Dirista iimaylka lama xaqiijin. Hubi sanduuqa iimaylka iyo spam ka hor codsi kale; waxaa laga yaabaa in hore loo diray."], "ku": ["Şandina e-peyaman demkî hatiye sînorkirin. Berî daxwazeke din li bendê bimîne; tikandinên dubare alîkar nînin. Dema rakirina sînorê nayê zanîn.", "Têketin niha ne berdest e. Li vir bê e-peyameke nû dîsa biceribîne. Heke dema girêdanê derbas bûye, ya nû bixwaze.", "Têkilî qut bû. Li vir dîsa biceribîne; e-peyameke nû nayê şandin.", "Têketinê dîsa biceribîne", "Şandina e-peyamê nehat piştrastkirin. Berî daxwazeke din qutiya e-peyaman û spamê kontrol bike; dibe ku peyam berê hatibe şandin."]};
const authRecoveryText=i=>(authRecoveryCopy[lang()]||authRecoveryCopy.en)[i];
let emailLink=globalThis.FolkoopEmailLink?.take?.()||null,emailLinkIdentity=null;
function clearEmailLink(){emailLink?.clear?.();emailLink=null;emailLinkIdentity=null;}
function expireEmailLink(){clearEmailLink();emailLink={error:true};}
async function inspectPendingEmailLink(){
 const pending=emailLink;if(!pending||pending.error)return;
 if(pending.expiresAt<=Date.now()){expireEmailLink();throw Object.assign(new Error('AUTH_LINK_EXPIRED'),{code:'AUTH_LINK_EXPIRED'});}
 try{const who=await api.inspectEmailLink(pending.token);if(emailLink===pending)emailLinkIdentity=who;}
 catch(e){if(emailLink!==pending)return;if(e.code==='AUTH_REQUIRED'){expireEmailLink();throw Object.assign(new Error('AUTH_LINK_EXPIRED'),{code:'AUTH_LINK_EXPIRED'});}throw Object.assign(e,{code:e.code==='NETWORK'?'AUTH_CONNECTION':'AUTH_SERVER'});}
}

let exchangeBaseline=null,exchangeChanges=null;
function resetExchangeRead(){
 exchangeBaseline=null;exchangeChanges=null;exchangeReadback=null;exchangeError='';exchangeInput='';
}
let exchangeDraft={selected:[],fields:{}},exchangePacket=null,exchangeReadback=null,exchangeError='',exchangeInput='',exchangeLoadedAt=null,exchangeOwner=null;
function exchangeForm(f){const fd=new FormData(f),fields={};for(const [key,value] of fd){const [id,k]=key.split('.');if(['quantity','unit','from','until','area','conditions'].includes(k))(fields[id]||={})[k]=String(value);}return {selected:fd.getAll('selected').map(String),fields};}
let exportReport=null;
api?.onChange(()=>{exportReport=null;exchangeDraft={selected:[],fields:{}};exchangePacket=null;resetExchangeRead();exchangeOwner=null;exchangeLoadedAt=null;});

let publicPageState=null,publicPageDraft=null;
// The baseline belongs to the form the user actually edited. A background
// refresh must never silently rebase a draft onto another device's changes.
const profileForms=new WeakMap();
let profileBase,profileConflict,focusConflict=false;
const profileSnapshot=p=>p?.id?{name:p.name,skills:p.skills||'',about:p.about||'',listed:!!p.listed}:null;
function resetProfileDraft(){profileDraft=null;profileBase=profileConflict=undefined;focusConflict=false;}
const conflictLabels={
 en:'Profile changed on another device. Saved version|Load saved version|Keep editing my draft|Profile removed',
 ru:'Профиль изменён на другом устройстве. Сохранённая версия|Загрузить сохранённое|Оставить мой черновик|Профиль удалён',
 sv:'Profilen ändrades på en annan enhet. Sparad version|Läs in sparad version|Fortsätt med mitt utkast|Profilen har tagits bort',
 uk:'Профіль змінено на іншому пристрої. Збережена версія|Завантажити збережене|Продовжити з чернеткою|Профіль видалено',
 es:'Perfil modificado en otro dispositivo. Versión guardada|Cargar versión guardada|Seguir con mi borrador|Perfil eliminado',
 fi:'Profiilia muutettiin toisella laitteella. Tallennettu versio|Lataa tallennettu versio|Jatka luonnosta|Profiili poistettu',
 bs:'Profil je izmijenjen na drugom uređaju. Sačuvana verzija|Učitaj sačuvanu verziju|Nastavi s nacrtom|Profil je obrisan',
 ku:'Profîl li ser amûreke din guherî. Guhertoya tomarkirî|Ya tomarkirî veke|Bi pêşnivîsa xwe bidomîne|Profîl hat jêbirin',
 so:'Bogga waxaa lagu beddelay qalab kale. Nooca la kaydiyay|Fur kii la kaydiyay|Sii wad qabyo-qoraalkayga|Bogga waa la tirtiray',
 ar:'تغير الملف على جهاز آخر. النسخة المحفوظة|تحميل النسخة المحفوظة|متابعة تعديل مسودتي|حُذف الملف',
 fa:'نمایه در دستگاه دیگری تغییر کرد. نسخه ذخیره شده|بارگیری نسخه ذخیره شده|ادامه ویرایش پیش‌نویس|نمایه حذف شد'
};
function mountProfileEditor(form){
 if(!form)return;
 // A session can be ready before its first read. An empty shell is not
 // evidence that this person has no profile, so never edit that shell.
 if(!data.muraOwner||data.muraOwner!==currentUser()?.id){
  form.closest('details').hidden=true;
  return;
 }
 profileForms.set(form,profileSnapshot(data.profile));
 if(profileDraft)form.closest('details').open=true;
 if(profileConflict===undefined)return;
 const [title,server,draft,removed]=(conflictLabels[lang()]||conflictLabels.en).split('|');
 const box=document.createElement('section'),p=profileConflict;
 box.setAttribute('role','alert');box.className='card';box.style.cssText='display:grid;min-width:0;gap:8px;overflow-wrap:anywhere';
 const summary=p?[p.name,p.skills,p.about,(p.listed?'✓ ':'✗ ')+t('listed')].filter(Boolean).join(' · '):removed;
 box.innerHTML=`<strong>${esc(title)}</strong><p>${esc(summary)}</p><button type="button" class="button secondary" data-profile-resolve="server">${esc(server)}</button> <button type="button" class="button" data-profile-resolve="draft">${esc(draft)}</button>`;
 box.onclick=e=>{
  const choice=e.target.closest('[data-profile-resolve]')?.dataset.profileResolve;
  if(!choice||busy||!form.isConnected)return;
  if(choice==='server')resetProfileDraft();
  else{profileBase=p;profileConflict=undefined;}
  notice='';render();
 };
 form.querySelector('button').disabled=true;form.prepend(box);
 if(focusConflict){
  focusConflict=false;box.tabIndex=-1;
  queueMicrotask(()=>{
   if(!box.isConnected)return;
   box.focus({preventScroll:true});box.scrollIntoView({block:'center',behavior:'instant'});
  });
 }
}
async function saveProfileForm(form,values){
 if(profileConflict!==undefined||!profileForms.has(form))return false;
 const expected=profileDraft?profileBase:profileForms.get(form);
 if(expected===undefined)throw new Error('Missing profile baseline');
 const draft={name:values.name,skills:values.skills,about:values.about,listed:values.listed==='on'};
 profileBase=expected;profileDraft=draft;
 const owner=currentUser().id;
 const stored=await api.saveProfile(draft,expected);
 if(guestDemo||currentUser()?.id!==owner)return false;
 if(stored===false){
  const [latest]=await api.profile();
  if(guestDemo||currentUser()?.id!==owner)return false;
  data.profile=latest||{};profileConflict=profileSnapshot(latest);focusConflict=true;notice='';return false;
 }
 if(stored!==true)throw new Error('Invalid profile confirmation');
 if(profileDraft===draft)resetProfileDraft();
 else profileBase={name:draft.name.trim(),skills:draft.skills.trim(),about:draft.about.trim(),listed:draft.listed};
 return true;
}
let selected=null,selectedChat=null,selectedCoop=null,data={profile:{},localDrafts:[],groups:[],memberships:[],posts:[],homePosts:[],directory:[],blocks:[],chats:[],chatMembers:[],chatInvites:[],chatProfiles:[],chatMessages:[],chatInbox:[],cooperations:[],coopMembers:[],coopChats:[],coopActivity:[],activityInbox:[],assignedTasks:[],myConfirmations:[],allProcesses:[],coopUpdates:[],projectTasks:[],commitments:[],purchaseOffers:[],purchaseChoice:[],purchaseProcess:[],purchaseConfirmations:[],economicFlows:[],economicFlowRoles:[]},notice='',busy=false,version=0,email='',otpCode='',pilotInvite='',policyAccepted=false,codeRequested=false,emailOpen=false,showLocalGuest=false,guestDemo=false,oauthPopup=null,profileDraft=null,groupDraft={},postDrafts={},chatDraft={title:'',members:[]},directTarget='',inviteTarget='',messageDrafts={},coopDraft={kind:'need',title:'',description:'',location:'',targetQuantity:'',unit:''},coopCreateOpen=false,coopEditDraft=null,coopUpdateDraft='',taskDraft={title:'',details:'',assignee:''},commitDraft={quantity:'',note:''},offerDraft=null,lifecycleDrafts={},economicFlowDraft={kind:'service',summary:''},economicFlowEditDrafts={},economicRoleDrafts={},economicSectionOpen=false;
function resetEconomicFlowState(){
 data.economicFlows=[];data.economicFlowRoles=[];
 economicFlowDraft={kind:'service',summary:''};economicFlowEditDrafts={};economicRoleDrafts={};economicSectionOpen=false;
}
let internalHash='';
const DEMO_UID='00000000-0000-4000-8000-000000000001';
try{guestDemo=sessionStorage.getItem('folkoop-entry-mode-v1')==='guest';}catch{}
const route=()=>FolkoopCore.route(location.hash);
const currentUser=()=>guestDemo?{id:DEMO_UID}:api?.user?.();
// Telegram proof stays in memory. Rendering never requests a code.
const tgLaunch=globalThis.FolkoopTelegramLaunch?.();
let tgState={},telegramLinkPopup=null;
const telegramCopy=()=>({
 uk:['Увійти або зареєструватися через Telegram','Вже маєш профіль? Увійди як завжди й підключи Telegram у налаштуваннях.','Підключити Telegram для входу','Вхід через Telegram підключено','Код від бота','Відкрий folkoop.pages.dev у браузері, якщо вікно не з’явилося.'],
 es:['Entrar o registrarse con Telegram','¿Ya tienes cuenta? Entra como siempre y vincula Telegram en Ajustes.','Vincular Telegram para entrar','Acceso con Telegram vinculado','Usar código del bot','Si no se abre la ventana, abre folkoop.pages.dev en el navegador.'],
 fi:['Kirjaudu tai rekisteröidy Telegramilla','Onko sinulla jo tili? Kirjaudu kuten ennen ja yhdistä Telegram asetuksissa.','Yhdistä Telegram kirjautumista varten','Telegram-kirjautuminen käytössä','Käytä botin koodia','Jos ikkuna ei avaudu, avaa folkoop.pages.dev selaimessa.'],
 bs:['Prijavi se ili registruj putem Telegrama','Već imaš račun? Prijavi se kao i obično i poveži Telegram u postavkama.','Poveži Telegram za prijavu','Prijava putem Telegrama je povezana','Koristi kod bota','Ako se prozor ne otvori, otvori folkoop.pages.dev u pregledniku.'],
 ar:['الدخول أو التسجيل عبر تيليجرام','لديك حساب؟ ادخل كالمعتاد واربط تيليجرام من الإعدادات.','ربط تيليجرام لتسجيل الدخول','تم ربط تيليجرام لتسجيل الدخول','استخدام رمز البوت','إذا لم تظهر النافذة، افتح folkoop.pages.dev في المتصفح.'],
 fa:['ورود یا ثبت‌نام با تلگرام','حساب دارید؟ مثل قبل وارد شوید و تلگرام را در تنظیمات وصل کنید.','اتصال تلگرام برای ورود','ورود با تلگرام فعال است','استفاده از کد ربات','اگر پنجره باز نشد، folkoop.pages.dev را در مرورگر باز کنید.'],
 ku:['Bi Telegramê têkeve an tomar bibe','Hesabê te heye? Wek berê têkeve û di mîhengan de Telegramê girê bide.','Ji bo têketinê Telegramê girê bide','Têketina bi Telegramê çalak e','Koda botê bi kar bîne','Ger pace venebe, folkoop.pages.dev di gerokê de veke.'],
 so:['Ku gal ama iska diiwaangeli Telegram','Akoon ma leedahay? Sidii caadiga ahayd u gal oo Telegram ku xir dejimaha.','Ku xir Telegram si aad u gasho','Gelitaanka Telegram waa ku xiran yahay','Isticmaal koodhka botka','Haddii daaqaddu furmi weydo, folkoop.pages.dev ka fur biraawsarka.'],
 ru:['Войти или создать аккаунт через Telegram','Уже входил по почте или Google? Войди как раньше и подключи Telegram в настройках, чтобы сохранить свой профиль.','Подключить Telegram для входа','Вход через Telegram подключён','Войти по коду бота','Если окно не открылось, открой folkoop.pages.dev в браузере.'],
 sv:['Logga in eller skapa konto med Telegram','Har du redan ett konto? Logga in som vanligt och koppla Telegram i inställningarna.','Koppla Telegram för inloggning','Telegram är kopplat för inloggning','Logga in med botkod','Öppna folkoop.pages.dev i webbläsaren om fönstret inte öppnas.']
})[lang()]||['Sign in or join with Telegram','Already use email or Google? Sign in as usual and connect Telegram in Settings to keep your profile.','Connect Telegram for sign-in','Telegram sign-in connected','Use a bot code','If the window stays closed, open folkoop.pages.dev in your browser.'];
async function telegramIdentity(op,owner){
 const res=await fetch('/api/network/telegram',{method:'POST',credentials:'same-origin',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),
  headers:{'Content-Type':'application/json','X-Folkoop-Account':owner},body:JSON.stringify({op})});
 if(!res.ok||currentUser()?.id!==owner)throw Error();
 return res.json();
}
async function restoreVisit(){
 if(tgLaunch&&globalThis.FolkoopNetworkConfig?.serverSession){
  const res=await fetch('/api/network/telegram',{method:'POST',credentials:'same-origin',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),
   headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'resume',initData:tgLaunch})});
  if(!res.ok||!(await res.json()).matched)return;
 }
 await api?.restore?.();
}
function telegramPanel(u,r){
 if(guestDemo||!globalThis.FolkoopNetworkConfig?.serverSession||emailLink)return;
 const target=u?(r==='settings'&&host.querySelector('.account-settings')):host.querySelector('.pilot-login-shell');
 if(!target||(!u&&!tgLaunch))return;
 const owner=u?.id||'';
 if(tgState.owner!==owner)tgState={owner};
 const state=tgState;
 const words=({
  ru:'Войти по коду бота|Подключить бота|Отключить бота|Проверить связь с ботом|Введи код из чата @folkoopbot в течение 2 минут.|Подтвердить|Вход по коду бота доступен до выхода из этой сессии или её истечения. Код придёт в личный чат.|Бот подключён до выхода или конца сессии.|Бот не подключён. Открой FOLKOOP из @folkoopbot для привязки.|Открой приложение заново из @folkoopbot или войди по почте.|Отменить|Отключить бота и уведомления. Способ входа через Telegram сохранится',
  sv:'Logga in med botkod|Koppla boten|Koppla bort boten|Kontrollera boten|Ange koden från @folkoopbot inom 2 minuter.|Bekräfta|Botkoden gäller tills du loggar ut eller sessionen går ut. Koden skickas privat.|Boten är kopplad tills du loggar ut eller sessionen går ut.|Boten är inte kopplad. Öppna FOLKOOP från @folkoopbot för att koppla.|Öppna appen igen från @folkoopbot eller logga in med e-post.|Avbryt|Koppla bort bot och aviseringar. Telegram-inloggningen påverkas inte'
 })[lang()]||'Use a bot code|Link bot|Unlink bot|Check bot link|Enter the code from @folkoopbot within 2 minutes.|Confirm|Bot access ends when this session expires or you sign out. The code comes in a private message.|Bot linked until sign-out or session expiry.|Bot not linked. Open FOLKOOP from @folkoopbot to link.|Reopen from @folkoopbot or sign in by email.|Cancel|Disconnect bot and alerts. Telegram sign-in stays unchanged';
 const t=words.split('|');
 const box=document.createElement('section');
 box.dataset.telegramAccess='';
 if(u)target.append(box);else target.querySelector('form')?.before(box);
 function draw(){
  if(!box.isConnected||tgState!==state)return;
  box.replaceChildren();
  const note=text=>{const el=document.createElement('p');el.setAttribute('role','status');el.textContent=text;box.append(el);};
  const button=(label,action)=>{
   const el=document.createElement('button');el.type='button';el.className='button secondary';el.textContent=label;el.disabled=!!state.busy;
   el.onclick=action;box.append(el);
  };
  if(state.error)note(t[9]);
  if(u&&(api.telegramOAuthEnabled||api.telegramPilot)&&!state.challenge&&!state.confirm){
   const copy=telegramCopy();
   if(state.connected)note(copy[3]);
   else if(state.connected===false&&(api.telegramLinkEnabled||api.telegramPilot))button(copy[2],async()=>{
    const popup=window.open('about:blank','_blank','popup,width=520,height=700');
    if(!popup){note(copy[5]);return;}
    try{
     const result=await telegramIdentity('oidcLink',owner);
     if(state!==tgState||currentUser()?.id!==owner){popup.close();return;}
     if(result.connected){popup.close();state.connected=true;draw();return;}
     if(new URL(result.url).origin!=='https://oauth.telegram.org')throw Error();
     telegramLinkPopup={popup,owner,state,draw};
     popup.location.replace(result.url);
    }catch{popup.close();note(t[9]);}
   });
  }
  if(state.confirm){
   button(t[11],()=>request('unlink'));
   button(t[10],()=>{state.confirm=false;draw();});
  }else if(state.challenge){
   const code=document.createElement('input');
   code.inputMode='numeric';code.maxLength=8;code.autocomplete='one-time-code';
   code.setAttribute('aria-label',t[4]);code.placeholder='00000000';
   note(t[4]);box.append(code);
   button(t[5],()=>{if(/^\d{8}$/.test(code.value))request(u?'link':'login',code.value);else code.focus();});
   button(t[10],()=>{state.challenge=null;draw();});
  }else if(!u)button(api.telegramOAuthEnabled?telegramCopy()[4]:t[0],()=>request('login'));
  else if(state.linked===undefined)button('Telegram · '+t[3],()=>request('status'));
  else if(state.linked){note(t[7]+(state.expiresAt?' · '+new Date(state.expiresAt*1000).toLocaleString(lang(),{dateStyle:'short',timeStyle:'short'}):''));preferences();button(t[2],()=>{state.confirm=true;draw();});}
  else if(tgLaunch){note(t[6]);button(t[1],()=>request('link'));}
  else note(t[8]);
 }
 function preferences(){
  const labels=({
   ru:'Уведомления в Telegram|Выдача началась|Нужно подтвердить новые условия|Достигнута моя цена|Собран нужный объём|Новая закупка рядом|Город или район как в объявлении|Слово в названии (необязательно)|Не чаще раза в сутки|Не чаще раза в 6 часов|Сохранить|Отключить все|Только новые события. Для доставки сохраним адрес чата в зашифрованном виде до отключения или окончания сессии.|Открой приложение из бота, чтобы включить уведомления.|Включено|Выключено|Выбери событие и укажи район для местных закупок.',
   sv:'Aviseringar i Telegram|Uthämtning har börjat|Nya villkor att bekräfta|Mitt prismål nått|Målvolym nådd|Nytt inköp nära mig|Stad eller område som i annonsen|Ord i rubriken (valfritt)|Högst en gång per dygn|Högst var sjätte timme|Spara|Stäng av alla|Bara nya händelser. Chattadressen lagras krypterad tills du stänger av eller sessionen tar slut.|Öppna appen från boten för att aktivera.|På|Av|Välj händelse och ange område för lokala inköp.'
  })[lang()]||'Telegram alerts|Pickup started|New terms to confirm|My target price reached|Target volume reached|New purchase nearby|City or area as listed|Title keyword (optional)|At most once daily|At most every 6 hours|Save|Turn off all|New events only. The chat address is encrypted until disabled or the session ends.|Open from the bot to enable alerts.|On|Off|Select an event and enter an area for local purchases.';
  const l=labels.split('|'),pref=state.alerts;
  const panel=document.createElement('details');
  panel.dataset.tgAlerts='';box.append(panel);
  const title=document.createElement('summary');title.textContent=l[0]+' · '+l[pref?14:15];panel.append(title);
  function field(el,label){
   const line=document.createElement('label');
   line.style.display='block';el.disabled=!!state.busy;
   line.append(el,' '+label);panel.append(line);
  }
  function action(i,fn){
   const el=document.createElement('button');el.className='button secondary';el.type='button';
   el.textContent=l[i];el.disabled=!!state.busy;el.onclick=fn;panel.append(el);
  }
  if(tgLaunch){
   const keys=['pickup','terms','price','volume','near'];
   const toggles=keys.map((key,i)=>{
    const el=document.createElement('input');el.type='checkbox';el.checked=!!pref?.types.includes(key);
    el.value=key;field(el,l[i+1]);return el;
   });
   const inputs=['place','word'].map((k,i)=>{
    const el=document.createElement('input');el.type='text';el.placeholder=l[6+i];el.setAttribute('aria-label',el.placeholder);
    el.maxLength=i?60:80;el.style.maxWidth='100%';el.value=pref?.[k]||'';panel.append(el);return el;
   });
   const show=()=>inputs.forEach(el=>{el.hidden=!toggles[4].checked;});
   toggles[4].onchange=show;show();
   const freq=document.createElement('select');freq.setAttribute('aria-label',l[0]);freq.style.maxWidth='100%';
   freq.add(new Option(l[8],'24'));freq.add(new Option(l[9],'6'));freq.value=String(pref?.hours||24);panel.append(freq);
   const desc=document.createElement('p');desc.textContent=l[12];panel.append(desc);
   action(10,()=>{
    const types=toggles.filter(el=>el.checked).map(el=>el.value);
    if(!types.length||(types.includes('near')&&inputs[0].value.trim().length<2)){desc.textContent=l[16];return;}
    request('alerts',undefined,{types,hours:Number(freq.value),lang:lang(),place:inputs[0].value,word:inputs[1].value});
   });
  }else panel.append(document.createElement('br'),l[13]);
  if(pref)action(11,()=>request('alertsOff'));
 }
 async function request(op,code,alerts){
  if(state.busy||tgState!==state||guestDemo||(currentUser()?.id||'')!==owner)return;
  state.busy=true;state.error=false;state.confirm=false;draw();
  try{
   const proof=['login','link','alerts'].includes(op)?{initData:tgLaunch,challenge:state.challenge||undefined,code}:{};
   const res=await fetch('/api/network/telegram',{method:'POST',credentials:'same-origin',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000),
    headers:{'Content-Type':'application/json',...(owner?{'X-Folkoop-Account':owner}:{})},body:JSON.stringify({op,alerts,...proof})});
   if(!res.ok)throw Error();
   const result=await res.json();
   if(state!==tgState||guestDemo)return;
   state.challenge=result.challenge;
   if(result.ok&&op==='login'){
    if(!await api.restore())throw Error();
    await load();render();return;
   }
   if(typeof result.linked==='boolean'){state.linked=result.linked;state.expiresAt=result.expiresAt;state.alerts=result.alerts||null;}
   if(op==='unlink')await api.restore();
  }catch{state.challenge=null;state.error=true;}
  finally{state.busy=false;if(state===tgState){state.draw();}}
 }
 // Refresh both independent statuses on entering Settings. Ignore late replies.
 state.draw=draw;
 if(u&&!state.busy&&!state.challenge&&!state.confirm){
  if((api.telegramOAuthEnabled||api.telegramPilot)&&!state.checking){
   state.checking=true;state.connected=undefined;
   telegramIdentity('oidcStatus',owner).then(result=>{
    if(state===tgState&&currentUser()?.id===owner)state.connected=result.connected===true;
   }).catch(()=>{state.error=true;}).finally(()=>{state.checking=false;state.draw();});
  }
  state.linked=undefined;
  request('status');
 }else draw();
}

const demoLocaleCopy={
 ru:{
  'Photography · neighbourhood help':'Фотография · помощь по соседству',
  'FOLKOOP guide. Illustrative profile and examples for learning how cooperation works.':'Помощница FOLKOOP. Учебный профиль и примеры, показывающие, как работает кооперация.',
  'FOLKOOP guide. Welcome to my place — I use it to show how cooperation works.':'Помощница FOLKOOP. Добро пожаловать ко мне — здесь я показываю, как работает кооперация.',
  'Plant and seed exchange':'Обмен растениями и семенами по соседству',
  'Organize a small neighbourhood exchange of plants and seeds with roles, tasks and a work chat.':'Организовать небольшой обмен растениями и семенами с ролями, задачами и рабочим чатом.',
  'Borrow a tile cutter for the weekend':'Одолжить плиткорез на выходные',
  'Need a tile cutter for a small room repair over one weekend.':'Нужен плиткорез для небольшого ремонта комнаты на выходные.',
  'I can help with photography':'Могу помочь с фотографией',
  'Can help photograph an item, a small event or a neighbourhood project.':'Могу помочь сфотографировать вещь, небольшое мероприятие или местный проект.',
  'Alex · Example':'Alex · Пример',
  'Repair · coordination':'Ремонт · координация',
  'Learning-space profile. Example data only.':'Учебный профиль. Только пример данных.',
  'Carpentry · reuse':'Столярные работы · повторное использование',
  'Interested in neighbourhood repair and shared tools.':'Интересуется ремонтом по соседству и общими инструментами.',
  'Logistics · Swedish/Arabic':'Логистика · шведский/арабский',
  'Can help with delivery planning and language exchange.':'Может помочь с доставкой и языковым обменом.',
  'Design · facilitation':'Дизайн · организация групп',
  'Runs small community workshops.':'Организует небольшие общественные мастерские.',
  'Olofstorp neighbours':'Соседи Olofstorp',
  'Local neighbours sharing help, tools and practical coordination.':'Соседи, которые делятся помощью, инструментами и решают практические вопросы вместе.',
  'Göteborg language exchange':'Языковой обмен Göteborg',
  'Informal language practice, conversation tables and meetups.':'Неформальная языковая практика, разговорные столы и встречи.',
  'Repair café this Saturday — bring one small item and we will try to fix it together.':'В субботу ремонтное кафе — принеси одну небольшую вещь, попробуем починить её вместе.',
  'Looking for two people for a Swedish–Russian conversation table next week.':'Ищем двух человек для шведско-русского разговорного стола на следующей неделе.',
  'Neighbourhood repair café':'Ремонтное кафе по соседству',
  'Organize a small repair afternoon with tools, tasks and a work chat.':'Организовать небольшую встречу по ремонту с инструментами, задачами и рабочим чатом.',
  'Dry firewood together':'Купить сухие дрова вместе',
  'Combine a small group order and coordinate pickup.':'Объединить небольшой групповой заказ и договориться о получении.',
  'Borrow a drill for one evening':'Одолжить дрель на вечер',
  'Need a normal drill for two wall plugs.':'Нужна обычная дрель для двух креплений.',
  'I can review a CV':'Могу проверить резюме',
  'Can give one round of feedback in Swedish or English.':'Могу дать один раунд обратной связи на шведском или английском.',
  'Shared cargo bike':'Общий грузовой велосипед',
  'Available for short local borrowing by arrangement.':'Можно ненадолго взять поблизости по договорённости.',
  'Repair café · work chat':'Ремонтное кафе · рабочий чат',
  'Plant exchange · work chat':'Обмен растениями · рабочий чат',
  'Confirm the exchange table':'Подтвердить место для обмена',
  'Check that the exchange table is available on Saturday 13:00–16:00.':'Проверить, что место для обмена доступно в субботу с 13:00 до 16:00.',
  'todo · Confirm the exchange table':'Нужно сделать · Подтвердить место для обмена',
  'I can bring hand tools and a folding table.':'Я могу принести ручные инструменты и складной стол.',
  'I made a simple sign for the entrance. We still need someone for coffee.':'Я подготовила простую табличку для входа. Ещё нужен кто-то для кофе.',
  'I can help collect the firewood if the pickup is after 17:00.':'Могу помочь забрать дрова, если получение будет после 17:00.',
  'Confirm the room':'Подтвердить помещение',
  'Ask whether the community room is free on Saturday 13:00–16:00.':'Уточнить, свободно ли общественное помещение в субботу с 13:00 до 16:00.',
  'Prepare a small sign':'Подготовить небольшую табличку',
  'Simple A4 entrance sign.':'Простая табличка A4 для входа.',
  'Can collect after work':'Могу забрать после работы',
  'Need delivery help':'Нужна помощь с доставкой',
  'Delivery after 17:00 works for our group.':'Доставка после 17:00 подходит нашей группе.',
  'todo · Confirm the room':'Нужно сделать · Подтвердить помещение',
  'Entrance sign ready':'Табличка для входа готова',
  'Entrance sign is ready. I will bring tape and markers.':'Табличка для входа готова. Я принесу скотч и маркеры.',
  'Bikes · practical repair':'Велосипеды · практический ремонт',
  'We met at the repair café; he usually knows who has the right tool nearby.':'Познакомились на ремонтном кафе; он обычно знает, у кого поблизости найдётся нужный инструмент.',
  'Gardening · seed saving':'Сад · сохранение семян',
  'She came to the first plant exchange and now helps me think one season ahead.':'Она пришла на первый обмен растениями и теперь помогает мне думать на сезон вперёд.',
  'Cooking · neighbourhood events':'Еда · соседские встречи',
  'We met through Olofstorp neighbours; she volunteered coffee for the repair café.':'Мы познакомились через «Соседи Olofstorp»; она взяла на себя кофе для ремонтного кафе.',
  'Repair and reuse circle':'Ремонт и повторное использование',
  'People who repair small things, share tools and teach each other.':'Люди, которые чинят небольшие вещи, делятся инструментами и учат друг друга.',
  'Sunday walk and litter pick':'Воскресная прогулка и уборка',
  'A low-key walk where we also collect litter along the path.':'Спокойная прогулка, во время которой мы заодно собираем мусор вдоль тропы.',
  'The kettle is fixed. Next time I can bring a multimeter and spare plugs.':'Чайник починен. В следующий раз могу принести мультиметр и запасные вилки.',
  'Anyone up for a short walk around Delsjön on Sunday morning?':'Кто хочет короткую прогулку вокруг Delsjön в воскресенье утром?',
  'Repair café afternoon':'Соседское ремонтное кафе',
  'A small repair afternoon that ended with 11 items fixed, 3 diagnosed and a list of tools to share next time.':'Небольшое ремонтное кафе: 11 вещей починили, 3 продиагностировали и составили список инструментов на следующий раз.',
  'Neighbourhood tool shelf':'Полка общих инструментов',
  'Turn a messy pile of rarely used tools into a labelled shelf people can actually borrow from.':'Превратить хаотичную стопку редко используемых инструментов в подписанную полку, откуда их реально можно брать.',
  'Borrowed a folding ladder':'Одолжила складную лестницу',
  'Needed it for one afternoon; Johan lent one and I returned it the same evening.':'Она понадобилась на один день; Johan одолжил свою, и вечером я её вернула.',
  'Label the first ten tools':'Подписать первые десять инструментов',
  'Start with the tools people already said they are willing to share.':'Начать с инструментов, которыми люди уже готовы делиться.',
  'Write borrowing rules in plain language':'Написать простые правила пользования',
  'Keep it short: who has the key, how long, and what to do if something breaks.':'Коротко: у кого ключ, на какой срок можно брать и что делать, если что-то сломалось.',
  'Tool shelf · work chat':'Полка инструментов · рабочий чат',
  'I can bring the repaired kettle photos for the recap.':'Я могу принести фотографии починенного чайника для итогового поста.',
  'I have a spare label maker we can use for the shelf.':'У меня есть запасной принтер этикеток — можем использовать для полки.',
  'The shelf can fit by the entrance if we keep it under 90 cm wide.':'Полка поместится у входа, если сделать её уже 90 см.',
  'We fixed 11 items and found the fault in 3 more.':'Итог ремонтного кафе: 11 вещей починили, 3 продиагностировали.',
  'First shelf sketch ready':'Первый эскиз полки готов',
  'I drew a simple shelf layout and marked the first tool categories.':'Я набросала простую схему полки и первые категории инструментов.',
  'Map a quiet walking route':'Набросать спокойный маршрут прогулки',
  'A route with one easy meeting point and no need for a car.':'Маршрут с простой точкой встречи и без необходимости ехать на машине.',
  'Ask Sara about seed envelopes':'Спросить Sara про конверты для семян',
  'She had a neat system at the last exchange.':'На прошлом обмене у неё была удобная система.',
  'Photograph the repaired items':'Сфотографировать починенные вещи',
  'Could become a small before/after story for the community.':'Можно сделать небольшую историю «до/после» для сообщества.',
  'Try a monthly skill swap':'Попробовать ежемесячный обмен навыками',
  'One evening where everyone brings one thing they can teach or need help with.':'Один вечер, где каждый приносит один навык, которому может научить, или задачу, с которой нужна помощь.',
  'I left the ladder by your gate. No rush — tonight is fine.':'Я оставил лестницу у твоих ворот. Не спеши — вечером нормально.',
  'Got it, thanks. I will return it after I clean the gutter.':'Забрала, спасибо. Верну после того, как прочищу желоб.',
  'Sunday 10:30 works for me. I can bring two grabbers for litter.':'Воскресенье 10:30 мне подходит. Могу взять два захвата для мусора.',
  'Great. I will bring bags and coffee.':'Отлично. Я возьму пакеты и кофе.',
  'We should keep the first shelf tiny and learn from actual borrowing.':'Я бы сделал первую полку маленькой и посмотрел, чем люди реально пользуются.',
  'Agreed. Ten tools first, then we expand only if people use them.':'Согласна. Сначала десять инструментов, а расширяться будем только если ими пользуются.',
  'Can you save me a few tomato seed envelopes?':'Можешь отложить мне несколько конвертов с семенами томатов?',
  'Yes, and I will bring labels too.':'Да, и ещё принесу этикетки.'
,
  'Photography, neighbourhood projects, repair cafés and too many unfinished ideas.':'Фотография, соседские проекты, ремонтные кафе и слишком много незаконченных идей.',
  'A local place for neighbours to exchange practical help, tools and small ideas.':'Место, где соседи обмениваются практической помощью, инструментами и небольшими идеями.',
  'Informal language practice, conversation tables and small meetups.':'Неформальная языковая практика, разговорные столы и небольшие встречи.',
  'We met through the firewood purchase; Omar makes pickup logistics feel simple.':'Мы познакомились через совместную закупку дров; с Omar логистика получения становится простой.',
  'We met through the firewood purchase and a language exchange; Omar is good at making logistics simple.':'С Омаром мы вместе заказывали дрова и учили языки. Он помог разобраться, как забрать заказ.',
  'We met at the plant swap. Anna knows which wood can be reused.':'Мы познакомились на обмене растениями. Анна знает, каким доскам можно дать вторую жизнь.',
  'Linnea helps me plan small neighbourhood workshops.':'С Линнеей мы придумываем мастер-классы для соседей.',
  'Photographed the repair café':'Сфотографировала ремонтное кафе',
  'Made a small photo story from the repair café so the community could see what was fixed and who helped.':'Сделала небольшую фотоисторию о ремонтном кафе, чтобы сообщество увидело, что починили и кто помог.',
  'Set up the repair tables':'Подготовить столы для ремонта',
  'Create three simple stations for electrical, textile and general repair.':'Сделать три простые зоны: электрика, текстиль и общий ремонт.',
  'Photograph the repaired items for the recap':'Сфотографировать починенные вещи для итогов',
  'Take a few before/after pictures without photographing people unless they ask.':'Сделать несколько кадров до/после, не фотографируя людей без их просьбы.',
  'Coffee table was ready':'Стол с кофе был готов',
  'Fatima set up coffee and cups before the first visitors arrived.':'Fatima подготовила кофе и чашки до прихода первых посетителей.',
  'Photo recap published':'Фотоотчёт опубликован',
  'I selected six before/after pictures and shared them with the repair circle.':'Я выбрала шесть фотографий до/после и поделилась ими с ремонтным сообществом.',
  'Dry birch. Delivery works once the group reaches 5 m³.':'Сухая берёза. Доставка возможна, когда группа набирает 5 м³.',
  'Coordinate the group firewood procurement while payment and ordering stay outside FOLKOOP.':'Координировать общую закупку дров; оплата и оформление заказа остаются вне FOLKOOP.'

 },
 sv:{
  'Photography · neighbourhood help':'Fotografering · hjälp i grannskapet',
  'FOLKOOP guide. Illustrative profile and examples for learning how cooperation works.':'FOLKOOP-guide. Ett lärande exempel som visar hur samarbete fungerar.',
  'FOLKOOP guide. Welcome to my place — I use it to show how cooperation works.':'FOLKOOP-guide. Välkommen hem till mig — här visar jag hur samarbete fungerar.',
  'Plant and seed exchange':'Växt- och fröbyte i grannskapet',
  'Organize a small neighbourhood exchange of plants and seeds with roles, tasks and a work chat.':'Ordna ett litet växt- och fröbyte med roller, uppgifter och en arbetschatt.',
  'Borrow a tile cutter for the weekend':'Låna en kakelskärare över helgen',
  'Need a tile cutter for a small room repair over one weekend.':'Behöver en kakelskärare för en liten rumsrenovering över helgen.',
  'I can help with photography':'Jag kan hjälpa till med fotografering',
  'Can help photograph an item, a small event or a neighbourhood project.':'Kan hjälpa till att fotografera en sak, ett litet evenemang eller ett lokalt projekt.',
  'Alex · Example':'Alex · Exempel',
  'Repair · coordination':'Reparation · samordning',
  'Learning-space profile. Example data only.':'Lärprofil. Endast exempeldata.',
  'Carpentry · reuse':'Snickeri · återbruk',
  'Interested in neighbourhood repair and shared tools.':'Intresserad av lokal reparation och delade verktyg.',
  'Logistics · Swedish/Arabic':'Logistik · svenska/arabiska',
  'Can help with delivery planning and language exchange.':'Kan hjälpa med leveransplanering och språkutbyte.',
  'Design · facilitation':'Design · facilitering',
  'Runs small community workshops.':'Ordnar små lokala workshops.',
  'Olofstorp neighbours':'Grannar i Olofstorp',
  'Local neighbours sharing help, tools and practical coordination.':'Grannar som delar hjälp, verktyg och praktisk samordning.',
  'Göteborg language exchange':'Språkutbyte Göteborg',
  'Informal language practice, conversation tables and meetups.':'Informell språkträning, samtalsbord och träffar.',
  'Repair café this Saturday — bring one small item and we will try to fix it together.':'Reparationscafé på lördag — ta med en liten sak så försöker vi laga den tillsammans.',
  'Looking for two people for a Swedish–Russian conversation table next week.':'Söker två personer till ett svensk-ryskt samtalsbord nästa vecka.',
  'Neighbourhood repair café':'Lokalt reparationscafé',
  'Organize a small repair afternoon with tools, tasks and a work chat.':'Ordna en liten reparationseftermiddag med verktyg, uppgifter och arbetschatt.',
  'Dry firewood together':'Köp torr ved tillsammans',
  'Combine a small group order and coordinate pickup.':'Samla en mindre gruppbeställning och samordna hämtning.',
  'Borrow a drill for one evening':'Låna en borrmaskin en kväll',
  'Need a normal drill for two wall plugs.':'Behöver en vanlig borrmaskin för två fästen.',
  'I can review a CV':'Jag kan granska ett CV',
  'Can give one round of feedback in Swedish or English.':'Kan ge en omgång återkoppling på svenska eller engelska.',
  'Shared cargo bike':'Delad lastcykel',
  'Available for short local borrowing by arrangement.':'Kan lånas kort lokalt efter överenskommelse.',
  'Repair café · work chat':'Reparationscafé · arbetschatt',
  'Plant exchange · work chat':'Växtbyte · arbetschatt',
  'Confirm the exchange table':'Bekräfta bytesbordet',
  'Check that the exchange table is available on Saturday 13:00–16:00.':'Kontrollera att bytesbordet är tillgängligt på lördag 13:00–16:00.',
  'todo · Confirm the exchange table':'Att göra · Bekräfta bytesbordet',
  'I can bring hand tools and a folding table.':'Jag kan ta med handverktyg och ett fällbord.',
  'I made a simple sign for the entrance. We still need someone for coffee.':'Jag gjorde en enkel skylt till entrén. Vi behöver fortfarande någon som ordnar kaffe.',
  'I can help collect the firewood if the pickup is after 17:00.':'Jag kan hjälpa till att hämta veden om det blir efter 17:00.',
  'Confirm the room':'Bekräfta lokalen',
  'Ask whether the community room is free on Saturday 13:00–16:00.':'Fråga om lokalen är ledig på lördag 13:00–16:00.',
  'Prepare a small sign':'Gör en liten skylt',
  'Simple A4 entrance sign.':'Enkel A4-skylt till entrén.',
  'Can collect after work':'Kan hämta efter jobbet',
  'Need delivery help':'Behöver hjälp med leverans',
  'Delivery after 17:00 works for our group.':'Leverans efter 17:00 passar vår grupp.',
  'todo · Confirm the room':'Att göra · Bekräfta lokalen',
  'Entrance sign ready':'Entréskylten är klar',
  'Entrance sign is ready. I will bring tape and markers.':'Entréskylten är klar. Jag tar med tejp och pennor.',
  'Bikes · practical repair':'Cyklar · praktisk reparation',
  'We met at the repair café; he usually knows who has the right tool nearby.':'Vi träffades på reparationscafét; han vet ofta vem som har rätt verktyg i närheten.',
  'Gardening · seed saving':'Odling · fröer',
  'She came to the first plant exchange and now helps me think one season ahead.':'Hon kom till första växtbytet och hjälper mig nu att tänka en säsong framåt.',
  'Cooking · neighbourhood events':'Mat · grannträffar',
  'We met through Olofstorp neighbours; she volunteered coffee for the repair café.':'Vi träffades genom Olofstorp-grannarna; hon tog hand om kaffet till reparationscafét.',
  'Repair and reuse circle':'Reparation och återbruk',
  'People who repair small things, share tools and teach each other.':'Människor som lagar småsaker, delar verktyg och lär av varandra.',
  'Sunday walk and litter pick':'Söndagspromenad och skräpplock',
  'A low-key walk where we also collect litter along the path.':'En lugn promenad där vi samtidigt plockar skräp längs vägen.',
  'The kettle is fixed. Next time I can bring a multimeter and spare plugs.':'Vattenkokaren är lagad. Nästa gång kan jag ta med multimeter och extra kontakter.',
  'Anyone up for a short walk around Delsjön on Sunday morning?':'Någon som vill ta en kort promenad runt Delsjön på söndag morgon?',
  'Repair café afternoon':'Reparationskafé i kvarteret',
  'A small repair afternoon that ended with 11 items fixed, 3 diagnosed and a list of tools to share next time.':'En liten reparationsdag som slutade med 11 lagade saker, 3 diagnostiserade och en lista på verktyg att dela nästa gång.',
  'Neighbourhood tool shelf':'Gemensam verktygshylla',
  'Turn a messy pile of rarely used tools into a labelled shelf people can actually borrow from.':'Gör en rörig hög sällan använda verktyg till en märkt hylla som folk faktiskt kan låna från.',
  'Borrowed a folding ladder':'Lånade en hopfällbar stege',
  'Needed it for one afternoon; Johan lent one and I returned it the same evening.':'Behövde den en eftermiddag; Johan lånade ut sin och jag lämnade tillbaka den samma kväll.',
  'Label the first ten tools':'Märk de första tio verktygen',
  'Start with the tools people already said they are willing to share.':'Börja med verktygen som folk redan sagt att de vill dela.',
  'Write borrowing rules in plain language':'Skriv enkla låneregler',
  'Keep it short: who has the key, how long, and what to do if something breaks.':'Kort: vem har nyckeln, hur länge och vad gör vi om något går sönder.',
  'Tool shelf · work chat':'Verktygshylla · arbetschatt',
  'I can bring the repaired kettle photos for the recap.':'Jag kan ta med bilder på den lagade vattenkokaren till sammanfattningen.',
  'I have a spare label maker we can use for the shelf.':'Jag har en extra etikettskrivare vi kan använda till hyllan.',
  'The shelf can fit by the entrance if we keep it under 90 cm wide.':'Hyllan får plats vid entrén om vi håller den under 90 cm bred.',
  'We fixed 11 items and found the fault in 3 more.':'Vi lagade 11 saker och hittade felet på 3 till.',
  'First shelf sketch ready':'Första skissen till hyllan är klar',
  'I drew a simple shelf layout and marked the first tool categories.':'Jag ritade en enkel hyllskiss och markerade de första verktygskategorierna.',
  'Map a quiet walking route':'Skissa en lugn promenadrutt',
  'A route with one easy meeting point and no need for a car.':'En rutt med en enkel mötesplats och inget behov av bil.',
  'Ask Sara about seed envelopes':'Fråga Sara om frökuvert',
  'She had a neat system at the last exchange.':'Hon hade ett smart system vid förra bytet.',
  'Photograph the repaired items':'Fotografera de lagade sakerna',
  'Could become a small before/after story for the community.':'Kan bli en liten före/efter-berättelse för gemenskapen.',
  'Try a monthly skill swap':'Testa ett månatligt kunskapsbyte',
  'One evening where everyone brings one thing they can teach or need help with.':'En kväll där alla tar med något de kan lära ut eller behöver hjälp med.',
  'I left the ladder by your gate. No rush — tonight is fine.':'Jag ställde stegen vid din grind. Ingen brådska — ikväll går bra.',
  'Got it, thanks. I will return it after I clean the gutter.':'Tack, jag har den. Jag lämnar tillbaka den efter att jag rensat rännan.',
  'Sunday 10:30 works for me. I can bring two grabbers for litter.':'Söndag 10:30 passar mig. Jag kan ta med två skräpplockare.',
  'Great. I will bring bags and coffee.':'Bra. Jag tar med påsar och kaffe.',
  'We should keep the first shelf tiny and learn from actual borrowing.':'Vi borde hålla första hyllan liten och lära oss av verkliga lån.',
  'Agreed. Ten tools first, then we expand only if people use them.':'Håller med. Tio verktyg först, sedan bygger vi ut om folk använder dem.',
  'Can you save me a few tomato seed envelopes?':'Kan du lägga undan några tomatfrökuvert åt mig?',
  'Yes, and I will bring labels too.':'Ja, och jag tar med etiketter också.'
,
  'Photography, neighbourhood projects, repair cafés and too many unfinished ideas.':'Fotografering, grannskapsprojekt, reparationscaféer och alldeles för många ofärdiga idéer.',
  'A local place for neighbours to exchange practical help, tools and small ideas.':'En lokal plats där grannar byter praktisk hjälp, verktyg och små idéer.',
  'Informal language practice, conversation tables and small meetups.':'Informell språkträning, samtalsbord och små träffar.',
  'We met through the firewood purchase; Omar makes pickup logistics feel simple.':'Vi lärde känna varandra genom vedköpet; Omar gör hämtningslogistiken enkel.',
  'We met through the firewood purchase and a language exchange; Omar is good at making logistics simple.':'Omar och jag köpte ved ihop och träffades på språkcaféet. Han hjälpte oss att ordna hämtningen.',
  'We met at the plant swap. Anna knows which wood can be reused.':'Vi träffades på växtbytet. Anna vet vilka brädor som går att återanvända.',
  'Linnea helps me plan small neighbourhood workshops.':'Linnea och jag planerar små workshoppar för grannarna.',
  'Photographed the repair café':'Fotograferade reparationscafét',
  'Made a small photo story from the repair café so the community could see what was fixed and who helped.':'Gjorde en liten fotoberättelse från reparationscafét så gemenskapen kunde se vad som lagades och vem som hjälpte till.',
  'Set up the repair tables':'Ställ i ordning reparationsborden',
  'Create three simple stations for electrical, textile and general repair.':'Skapa tre enkla stationer för el, textil och allmän reparation.',
  'Photograph the repaired items for the recap':'Fotografera de lagade sakerna till sammanfattningen',
  'Take a few before/after pictures without photographing people unless they ask.':'Ta några före/efter-bilder utan att fotografera människor om de inte ber om det.',
  'Coffee table was ready':'Kaffebordet var klart',
  'Fatima set up coffee and cups before the first visitors arrived.':'Fatima ordnade kaffe och koppar innan de första besökarna kom.',
  'Photo recap published':'Fotosammanfattningen publicerad',
  'I selected six before/after pictures and shared them with the repair circle.':'Jag valde sex före/efter-bilder och delade dem med reparationsgruppen.',
  'Dry birch. Delivery works once the group reaches 5 m³.':'Torr björk. Leverans fungerar när gruppen når 5 m³.',
  'Coordinate the group firewood procurement while payment and ordering stay outside FOLKOOP.':'Samordna gruppens vedinköp; betalning och beställning sker utanför FOLKOOP.'

 }
};
const muraBio={"en":"I like turning small neighbourhood ideas into things people can actually do together.","ru":"Люблю превращать маленькие соседские идеи в дела, которые можно сделать вместе.","sv":"Jag gillar att förvandla små grannskapsidéer till saker vi faktiskt kan göra tillsammans.","uk":"Люблю перетворювати маленькі сусідські ідеї на справи, які можна зробити разом.","fi":"Pidän siitä, että pienistä naapuruston ideoista syntyy yhteistä tekemistä.","bs":"Volim male ideje iz susjedstva pretvarati u stvari koje možemo zajedno uraditi.","ku":"Ez hez dikim ramanên biçûk ên cîrantiyê veguherînim karên ku em bi hev re bikin.","so":"Waxaan jeclahay in fikradaha yaryar ee xaafadda loo beddelo wax aan wada qaban karno.","ar":"أحب تحويل أفكار الحي الصغيرة إلى أعمال نستطيع إنجازها معاً.","fa":"دوست دارم ایده‌های کوچک محله را به کارهایی تبدیل کنم که با هم انجام می‌دهیم.","es":"Me gusta convertir pequeñas ideas del vecindario en cosas que podemos hacer juntos."};
const sampleWood={
 en:['Buy dry firewood together','If we confirm 8 m³, each cubic metre costs 60 SEK less.'],
 ru:['Купить сухие дрова вместе','Подтвердим 8 м³ — каждый куб обойдётся на 60 крон дешевле.'],
 sv:['Köp torr ved tillsammans','Om vi bekräftar 8 m³ sparar vi 60 kr per kubikmeter.'],
 uk:['Купити сухі дрова разом','Якщо підтвердимо 8 м³, кожен куб коштуватиме на 60 крон менше.'],
 es:['Comprar leña seca juntos','Si confirmamos 8 m³, ahorramos 60 SEK por metro cúbico.'],
 fi:['Kuivaa polttopuuta yhdessä','Jos vahvistamme 8 m³, säästämme 60 kruunua kuutiolta.'],
 bs:['Zajedno kupimo suha drva','Ako potvrdimo 8 m³, štedimo 60 SEK po kubiku.'],
 ar:['شراء الحطب الجاف معاً','إذا أكّدنا ٨ م³ نوفر ٦٠ كرونة لكل متر مكعب.'],
 fa:['خرید گروهی هیزم خشک','اگر ۸ متر مکعب را تأیید کنیم، هر متر مکعب ۶۰ کرون ارزان‌تر می‌شود.'],
 so:['Aan wada iibsanno xaabo qalalan','Haddii aan xaqiijino 8 m³, mitir kasta oo saddex jibbaaran wuxuu ka jaban yahay 60 SEK.'],
 ku:['Bi hev re êzingên hişk bikirin','Ger em 8 m³ piştrast bikin, her metrekûp 60 kron erzantir e.']
};
const woodSample=()=>sampleWood[lang()]||sampleWood.en;
const demoText=value=>value==='I like turning small neighbourhood ideas into things people can actually do together.'?(muraBio[lang()]||muraBio.en):(demoLocaleCopy[lang()]?.[value]||value);

// Authored story snapshot only. These statements are not server consent records,
// reservations or a live readiness calculation. Never apply them to real projects.
const MEETING_PROJECT='00000000-0000-4000-8000-000000000310';
const meetingReadinessCopy={
 en:['Swedish conversation group','A free Swedish practice group. People are ready to join, but we still need access to the room.','What is needed','What is confirmed','What is missing','Five adults in total, a facilitator and a room for at least five people.','Omar will facilitate.','Five participants: Mura, Anna, Omar, Linnea and Johan.','The room representative agreed availability for this time in the story.','The person responsible for opening the room has not confirmed access.','Next: agree who opens the room and confirm the access conditions.','Mura’s story snapshot, not a real booking or live confirmation. The meeting outcome is not recorded.','Conditions · version 1','20 October 2026, 18:00–19:30 · Europe/Stockholm · free participation','View the task'],
 ru:['Разговорная встреча на шведском','Небольшая бесплатная встреча: люди готовы, но доступ к помещению ещё не согласован.','Что нужно','Что подтверждено','Чего не хватает','Пять взрослых всего, ведущий и помещение минимум на пять человек.','Omar проведёт встречу.','Пять участников: Мура, Anna, Omar, Linnea и Johan.','В истории представитель площадки подтвердил доступность на это время.','Ответственный за открытие помещения ещё не подтвердил доступ.','Дальше: договориться, кто откроет помещение, и подтвердить условия доступа.','Снимок истории Муры, не реальная бронь и не актуальное подтверждение. Результат встречи не зафиксирован.','Условия · версия 1','20 октября 2026, 18:00–19:30 · Europe/Stockholm · участие бесплатное','Посмотреть задачу'],
 sv:['Samtalsträff på svenska','En liten kostnadsfri träff: deltagarna är redo, men tillträdet till lokalen är inte klart.','Vad behövs','Vad är bekräftat','Vad saknas','Totalt fem vuxna, en samtalsledare och en lokal för minst fem personer.','Omar leder träffen.','Fem deltagare: Mura, Anna, Omar, Linnea och Johan.','I berättelsen har lokalens representant bekräftat tillgängligheten för tiden.','Den som ska öppna lokalen har ännu inte bekräftat tillträdet.','Nästa steg: bestäm vem som öppnar och bekräfta villkoren för tillträde.','En ögonblicksbild ur Muras berättelse, inte en verklig bokning eller aktuell bekräftelse. Träffens resultat är inte registrerat.','Villkor · version 1','20 oktober 2026, 18:00–19:30 · Europe/Stockholm · kostnadsfritt deltagande','Visa uppgiften'],
 uk:['Розмовна зустріч шведською','Невелика безкоштовна зустріч: люди готові, але доступ до приміщення ще не узгоджено.','Що потрібно','Що підтверджено','Чого бракує','П’ять дорослих загалом, ведучий і приміщення щонайменше на п’ять осіб.','Omar проведе зустріч.','П’ять учасників: Мура, Anna, Omar, Linnea та Johan.','В історії представник майданчика підтвердив доступність на цей час.','Відповідальний за відкриття приміщення ще не підтвердив доступ.','Далі: домовитися, хто відкриє приміщення, та підтвердити умови доступу.','Знімок історії Мури, не реальне бронювання й не актуальне підтвердження. Результат зустрічі не зафіксовано.','Умови · версія 1','20 жовтня 2026, 18:00–19:30 · Europe/Stockholm · участь безкоштовна','Переглянути завдання'],
 fi:['Ruotsin keskustelutapaaminen','Pieni maksuton tapaaminen: osallistujat ovat valmiina, mutta tilaan pääsyä ei ole vielä sovittu.','Mitä tarvitaan','Mitä on vahvistettu','Mitä puuttuu','Yhteensä viisi aikuista, vetäjä ja tila vähintään viidelle.','Omar vetää tapaamisen.','Viisi osallistujaa: Mura, Anna, Omar, Linnea ja Johan.','Tarinassa tilan edustaja vahvisti tilan saatavuuden kyseiseksi ajaksi.','Tilan avaamisesta vastaava henkilö ei ole vielä vahvistanut pääsyä.','Seuraavaksi: sovi avaaja ja vahvista pääsyn ehdot.','Tilannekuva Muran tarinasta, ei oikea varaus tai ajantasainen vahvistus. Tapaamisen tulosta ei ole kirjattu.','Ehdot · versio 1','20. lokakuuta 2026, 18:00–19:30 · Europe/Stockholm · maksuton osallistuminen','Näytä tehtävä'],
 bs:['Susret za razgovor na švedskom','Mali besplatan susret: učesnici su spremni, ali pristup prostoriji još nije dogovoren.','Šta je potrebno','Šta je potvrđeno','Šta nedostaje','Ukupno pet odraslih, voditelj i prostorija za najmanje pet osoba.','Omar vodi susret.','Pet učesnika: Mura, Anna, Omar, Linnea i Johan.','U priči je predstavnik prostora potvrdio dostupnost u tom terminu.','Osoba zadužena za otvaranje još nije potvrdila pristup.','Dalje: dogovoriti ko otvara prostoriju i potvrditi uslove pristupa.','Prikaz Murine priče, ne stvarna rezervacija ili aktuelna potvrda. Ishod susreta nije zabilježen.','Uslovi · verzija 1','20. oktobar 2026, 18:00–19:30 · Europe/Stockholm · besplatno učešće','Pogledaj zadatak'],
 es:['Encuentro para conversar en sueco','Un encuentro pequeño y gratuito: las personas están listas, pero falta acordar el acceso al local.','Qué se necesita','Qué está confirmado','Qué falta','Cinco personas adultas en total, un facilitador y una sala para al menos cinco.','Omar facilitará el encuentro.','Cinco participantes: Mura, Anna, Omar, Linnea y Johan.','En la historia, la persona representante del local confirmó su disponibilidad para ese horario.','La persona responsable de abrir la sala aún no ha confirmado el acceso.','Siguiente paso: acordar quién abre y confirmar las condiciones de acceso.','Una instantánea de la historia de Mura, no una reserva real ni una confirmación actual. No se ha registrado el resultado del encuentro.','Condiciones · versión 1','20 de octubre de 2026, 18:00–19:30 · Europe/Stockholm · participación gratuita','Ver tarea'],
 ar:['لقاء للمحادثة باللغة السويدية','لقاء صغير مجاني: المشاركون مستعدون، لكن دخول القاعة لم يُتفق عليه بعد.','ما المطلوب','ما تم تأكيده','ما الذي ينقص','خمسة بالغين إجمالاً، وميسّر، وقاعة تتسع لخمسة أشخاص على الأقل.','سيدير Omar اللقاء.','خمسة مشاركين: Mura وAnna وOmar وLinnea وJohan.','في القصة، أكد ممثل المكان توفر القاعة في هذا الوقت.','المسؤول عن فتح القاعة لم يؤكد الدخول بعد.','الخطوة التالية: الاتفاق على من يفتح القاعة وتأكيد شروط الدخول.','لقطة من قصة مورا، وليست حجزاً حقيقياً أو تأكيداً حالياً. لم تُسجّل نتيجة اللقاء.','الشروط · الإصدار 1','20 أكتوبر 2026، 18:00–19:30 · Europe/Stockholm · المشاركة مجانية','عرض المهمة'],
 fa:['دیدار برای گفتگو به سوئدی','دیداری کوچک و رایگان: افراد آماده‌اند، اما ورود به اتاق هنوز هماهنگ نشده است.','چه لازم است','چه تأیید شده','چه کم است','در مجموع پنج بزرگسال، یک تسهیل‌گر و اتاقی برای دست‌کم پنج نفر.','Omar دیدار را اداره می‌کند.','پنج شرکت‌کننده: Mura، Anna، Omar، Linnea و Johan.','در داستان، نماینده محل در دسترس بودن اتاق در این زمان را تأیید کرده است.','مسئول باز کردن اتاق هنوز ورود را تأیید نکرده است.','گام بعد: تعیین مسئول باز کردن اتاق و تأیید شرایط ورود.','نمایی از داستان مورا، نه رزرو واقعی یا تأیید به‌روز. نتیجه دیدار ثبت نشده است.','شرایط · نسخه ۱','۲۰ اکتبر ۲۰۲۶، ۱۸:۰۰–۱۹:۳۰ · Europe/Stockholm · شرکت رایگان','مشاهده کار'],
 so:['Kulan lagu wada hadlo af Iswiidhish','Kulan yar oo bilaash ah: dadku waa diyaar, laakiin gelitaanka qolka weli lama heshiin.','Waxa loo baahan yahay','Waxa la xaqiijiyey','Waxa dhiman','Shan qof oo waaweyn guud ahaan, hoggaamiye iyo qol ugu yaraan shan qaada.','Omar ayaa kulanka hoggaaminaya.','Shan ka qaybgalayaal: Mura, Anna, Omar, Linnea iyo Johan.','Sheekada dhexdeeda, wakiilka goobtu wuxuu xaqiijiyey helitaanka qolka waqtigan.','Qofka qolka furaya weli ma xaqiijin gelitaanka.','Tallaabada xigta: isku raaca qofka furaya qolka oo xaqiijiya shuruudaha gelitaanka.','Waa xaalad ku jirta sheekada Mura, ma aha ballan qol oo dhab ah ama xaqiijin hadda jirta. Natiijada kulanka lama diiwaangelin.','Shuruudaha · nooca 1','20 Oktoobar 2026, 18:00–19:30 · Europe/Stockholm · ka qaybgal bilaash ah','Eeg hawsha'],
 ku:['Civîna axaftinê bi swêdî','Civîneke biçûk û belaş: mirov amade ne, lê gihîştina odeyê hê nehatiye lihevkirin.','Çi pêwîst e','Çi hatiye pejirandin','Çi kêm e','Bi tevahî pênc mezin, rêveberek û odeyek ji bo herî kêm pênc kesan.','Omar dê civînê bi rêve bibe.','Pênc beşdar: Mura, Anna, Omar, Linnea û Johan.','Di çîrokê de nûnerê cihê berdestbûna odeyê ji bo vê demê pejirandiye.','Kesê ku odeyê vedike hê gihîştin nepejirandiye.','Gava din: li ser kesê ku odeyê vedike li hev bikin û şertên gihîştinê bipejirînin.','Dîmenek ji çîroka Mura ye, ne rezervasyoneke rast an pejirandineke niha ye. Encamê civînê nehatiye tomarkirin.','Şert · guhertoya 1','20 Cotmeh 2026, 18:00–19:30 · Europe/Stockholm · beşdarbûn belaş e','Karê bibîne']
};
const meetingText=index=>(meetingReadinessCopy[lang()]||meetingReadinessCopy.en)[index];
function renderMeetingReadiness(coop,illustrative){
 if(!illustrative||coop.id!==MEETING_PROJECT)return '';
 const item=(index,mark)=>`<li><span aria-hidden="true">${mark}</span><span>${esc(meetingText(index))}</span></li>`;
 return `<section class="project-readiness" aria-labelledby="meetingReadinessTitle" data-readiness="story-pending"><h3 id="meetingReadinessTitle">${esc(meetingText(0))}</h3><p class="meta">${esc(meetingText(12))} · <time datetime="2026-10-14T12:00:00Z">2026-10-14</time></p><div class="readiness-columns"><section><h4>${esc(meetingText(2))}</h4><ul>${item(5,'○')}${item(13,'○')}</ul></section><section><h4>${esc(meetingText(3))}</h4><ul>${item(6,'✓')}${item(7,'✓')}${item(8,'✓')}</ul></section><section class="readiness-missing"><h4>${esc(meetingText(4))}</h4><ul>${item(9,'?')}</ul></section></div><p class="readiness-next">${esc(meetingText(10))}</p><a href="#meetingAccessTask" class="button" data-readiness-task>${esc(meetingText(14))}</a><p class="meta readiness-story-note">${esc(meetingText(11))}</p></section>`;
}

// A matching pair in the authored story. No real contact or reservation.
const muraBike={
 ru:'Общий грузовой велосипед|Нужен грузовой велосипед для обмена растениями|Хочу отвезти рассаду на встречу и вернуть велосипед в тот же день.',
 sv:'Delad lastcykel|Behöver en lastcykel till växtbytet|Jag vill köra plantorna till träffen och lämna tillbaka cykeln samma dag.',
 en:'Shared cargo bike|Cargo bike needed for the plant swap|I want to bring seedlings to the swap and return the bike the same day.',
 uk:'Спільний вантажний велосипед|Потрібен вантажний велосипед для обміну рослинами|Хочу привезти розсаду на зустріч і повернути велосипед того ж дня.',
 fi:'Yhteinen tavarapyörä|Tavarapyörä kasvien vaihtoon|Haluaisin viedä taimet tapaamiseen ja palauttaa pyörän samana päivänä.',
 bs:'Zajednički teretni bicikl|Treba mi teretni bicikl za razmjenu biljaka|Želim prevesti sadnice i vratiti bicikl istog dana.',
 es:'Bicicleta de carga compartida|Necesito una bicicleta de carga para el intercambio de plantas|Quiero llevar las plantas y devolver la bici el mismo día.',
 ar:'دراجة شحن مشتركة|أحتاج إلى دراجة شحن للقاء تبادل النباتات|أريد نقل الشتلات وإعادة الدراجة في اليوم نفسه.',
 fa:'دوچرخه باری اشتراکی|برای تبادل گیاه به دوچرخه باری نیاز دارم|می‌خواهم نهال‌ها را به محل دیدار ببرم و همان روز دوچرخه را پس بدهم.',
 so:'Baaskiil xamuul oo la wadaago|Waxaan u baahanahay baaskiil xamuul si aan dhirta u geeyo kulanka|Waxaan rabaa inaan geeyo geedaha oo aan baaskiilka soo celiyo isla maalintaas.',
 ku:'Bisîkleta barê ya hevpar|Ji bo guherîna nebatan bisîkleta barê lazim e|Ez dixwazim şitlan bibim û heman rojê bisîkletê vegerînim.'
};
const bikeText=i=>(muraBike[lang()]||muraBike.en).split('|')[i];
// Illustrative deadline only: stable during this page session, never a server deadline.
const demoPurchaseDeadline=new Date(Date.now()+3*24*60*60*1000).toISOString();
function demoSnapshot(all=false){
 const A='00000000-0000-4000-8000-000000000002',B='00000000-0000-4000-8000-000000000003',C='00000000-0000-4000-8000-000000000004',D='00000000-0000-4000-8000-000000000005',E='00000000-0000-4000-8000-000000000006',F='00000000-0000-4000-8000-000000000007';
 const G='00000000-0000-4000-8000-000000000101',G2='00000000-0000-4000-8000-000000000102',G3='00000000-0000-4000-8000-000000000103',G4='00000000-0000-4000-8000-000000000104';
 const CHAT='00000000-0000-4000-8000-000000000201',DIRECT='00000000-0000-4000-8000-000000000202',DIRECT_A='00000000-0000-4000-8000-000000000203',WALK_CHAT='00000000-0000-4000-8000-000000000204',TOOL_CHAT='00000000-0000-4000-8000-000000000205';
 const PROJECT='00000000-0000-4000-8000-000000000301',PURCHASE='00000000-0000-4000-8000-000000000302',NEED='00000000-0000-4000-8000-000000000303',OFFER='00000000-0000-4000-8000-000000000304',RESOURCE='00000000-0000-4000-8000-000000000305',REPAIR='00000000-0000-4000-8000-000000000306',TOOLS='00000000-0000-4000-8000-000000000307',LADDER='00000000-0000-4000-8000-000000000308',PHOTO='00000000-0000-4000-8000-000000000309';
 const roundToken='00000000-0000-4000-8000-000000000503';
 const TASK='00000000-0000-4000-8000-000000000401',POFFER='00000000-0000-4000-8000-000000000501';
 const profiles=[
  {id:DEMO_UID,name:t('profile'),city:'Göteborg',skills:demoText('Photography · neighbourhood help'),about:demoText('I like turning small neighbourhood ideas into things people can actually do together.'),connection:'',listed:true},
  {id:A,name:'Anna',skills:demoText('Carpentry · reuse'),about:demoText('Interested in neighbourhood repair and shared tools.'),connection:demoText('We met at the plant swap. Anna knows which wood can be reused.'),listed:true},
  {id:B,name:'Omar',skills:demoText('Logistics · Swedish/Arabic'),about:demoText('Can help with delivery planning and language exchange.'),connection:demoText('We met through the firewood purchase and a language exchange; Omar is good at making logistics simple.'),listed:true},
  {id:C,name:'Linnea',skills:demoText('Design · facilitation'),about:demoText('Runs small community workshops.'),connection:demoText('Linnea helps me plan small neighbourhood workshops.'),listed:true},
  {id:D,name:'Johan',skills:demoText('Bikes · practical repair'),about:demoText('We met at the repair café; he usually knows who has the right tool nearby.'),connection:demoText('We met at the repair café; he usually knows who has the right tool nearby.'),listed:true},
  {id:E,name:'Sara',skills:demoText('Gardening · seed saving'),about:demoText('She came to the first plant exchange and now helps me think one season ahead.'),connection:demoText('She came to the first plant exchange and now helps me think one season ahead.'),listed:true},
  {id:F,name:'Fatima',skills:demoText('Cooking · neighbourhood events'),about:demoText('We met through Olofstorp neighbours; she volunteered coffee for the repair café.'),connection:demoText('We met through Olofstorp neighbours; she volunteered coffee for the repair café.'),listed:true}
 ];
 const groups=[
  {id:G,owner_id:A,name:demoText('Olofstorp neighbours'),description:demoText('Local neighbours sharing help, tools and practical coordination.')},
  {id:G2,owner_id:C,name:demoText('Göteborg language exchange'),description:demoText('Informal language practice, conversation tables and meetups.')},
  {id:G3,owner_id:D,name:demoText('Repair and reuse circle'),description:demoText('People who repair small things, share tools and teach each other.')},
  {id:G4,owner_id:E,name:demoText('Sunday walk and litter pick'),description:demoText('A low-key walk where we also collect litter along the path.')}
 ];
 const allPosts=[
  {id:'00000000-0000-4000-8000-000000000601',community_id:G,author_id:A,body:demoText('Repair café this Saturday — bring one small item and we will try to fix it together.'),created_at:'2026-09-30T07:30:00Z'},
  {id:'00000000-0000-4000-8000-000000000602',community_id:G2,author_id:C,body:demoText('Looking for two people for a Swedish–Russian conversation table next week.'),created_at:'2026-09-29T18:20:00Z'},
  {id:'00000000-0000-4000-8000-000000000603',community_id:G3,author_id:D,body:demoText('The kettle is fixed. Next time I can bring a multimeter and spare plugs.'),created_at:'2026-09-30T19:10:00Z'},
  {id:'00000000-0000-4000-8000-000000000604',community_id:G4,author_id:E,body:demoText('Anyone up for a short walk around Delsjön on Sunday morning?'),created_at:'2026-10-01T07:40:00Z'}
 ];
 const cooperations=[
  {id:PROJECT,owner_id:DEMO_UID,kind:'project',title:demoText('Plant and seed exchange'),description:demoText('Organize a small neighbourhood exchange of plants and seeds with roles, tasks and a work chat.'),location_text:'Olofstorp',status:'active',target_quantity:null,unit:'',created_at:'2026-09-28T10:00:00Z',updated_at:'2026-09-30T08:30:00Z'},
  {id:PURCHASE,owner_id:A,kind:'purchase',title:woodSample()[0],description:woodSample()[1],location_text:'Göteborg',status:'active',target_quantity:10,unit:'m³',created_at:'2026-09-27T09:00:00Z',updated_at:'2026-09-30T08:15:00Z'},
  {id:NEED,owner_id:DEMO_UID,kind:'need',title:demoText('Borrow a tile cutter for the weekend'),description:demoText('Need a tile cutter for a small room repair over one weekend.'),location_text:'Olofstorp',status:'open',target_quantity:null,unit:'',created_at:'2026-09-29T15:00:00Z',updated_at:'2026-09-29T15:00:00Z'},
  {id:OFFER,owner_id:DEMO_UID,kind:'offer',title:demoText('I can help with photography'),description:demoText('Can help photograph an item, a small event or a neighbourhood project.'),location_text:'Göteborg',status:'open',target_quantity:null,unit:'',created_at:'2026-09-29T12:00:00Z',updated_at:'2026-09-29T12:00:00Z'},
  {id:RESOURCE,owner_id:A,kind:'resource',title:bikeText(0),description:demoText('Available for short local borrowing by arrangement.'),location_text:'Olofstorp',status:'open',target_quantity:null,unit:'',created_at:'2026-09-28T16:00:00Z',updated_at:'2026-09-29T11:00:00Z'},
  {id:REPAIR,owner_id:D,kind:'project',title:demoText('Repair café afternoon'),description:demoText('A small repair afternoon that ended with 11 items fixed, 3 diagnosed and a list of tools to share next time.'),location_text:'Olofstorp',status:'done',target_quantity:null,unit:'',created_at:'2026-09-20T10:00:00Z',updated_at:'2026-09-27T17:30:00Z'},
  {id:TOOLS,owner_id:DEMO_UID,kind:'project',title:demoText('Neighbourhood tool shelf'),description:demoText('Turn a messy pile of rarely used tools into a labelled shelf people can actually borrow from.'),location_text:'Olofstorp',status:'active',target_quantity:null,unit:'',created_at:'2026-09-30T16:00:00Z',updated_at:'2026-10-01T07:20:00Z'},
  {id:LADDER,owner_id:DEMO_UID,kind:'need',title:demoText('Borrowed a folding ladder'),description:demoText('Needed it for one afternoon; Johan lent one and I returned it the same evening.'),location_text:'Olofstorp',status:'done',target_quantity:null,unit:'',created_at:'2026-09-22T09:00:00Z',updated_at:'2026-09-22T19:00:00Z'},
  {id:PHOTO,owner_id:DEMO_UID,kind:'offer',title:demoText('Photographed the repair café'),description:demoText('Made a small photo story from the repair café so the community could see what was fixed and who helped.'),location_text:'Olofstorp',status:'done',target_quantity:null,unit:'',created_at:'2026-09-27T16:00:00Z',updated_at:'2026-09-27T20:00:00Z'}
 ];
 cooperations.push({id:MEETING_PROJECT,owner_id:DEMO_UID,kind:'project',title:meetingText(0),description:meetingText(1),location_text:'Göteborg',status:'open',target_quantity:null,unit:'',created_at:'2026-10-14T12:00:00Z',updated_at:'2026-10-14T12:00:00Z'});
 const bikeNeed='00000000-0000-4000-8000-000000000311';
 cooperations.push({id:bikeNeed,owner_id:DEMO_UID,kind:'need',title:bikeText(1),description:bikeText(2),location_text:'Olofstorp',status:'open',target_quantity:null,unit:'',created_at:'2026-09-29T15:15:00Z',updated_at:'2026-09-29T15:15:00Z'});
 const coopMembers=[
  {cooperation_id:bikeNeed,user_id:DEMO_UID,role:'owner',joined_at:'2026-09-29T15:15:00Z'},
  {cooperation_id:RESOURCE,user_id:A,role:'owner',joined_at:'2026-09-29T15:00:00Z'},
  ...[DEMO_UID,A,B,C,D].map(user_id=>({cooperation_id:MEETING_PROJECT,user_id,role:user_id===DEMO_UID?'owner':'member',joined_at:'2026-10-14T12:00:00Z'})),
  {cooperation_id:PROJECT,user_id:DEMO_UID,role:'owner',joined_at:'2026-09-28T10:00:00Z'},
  {cooperation_id:PROJECT,user_id:A,role:'member',joined_at:'2026-09-28T11:00:00Z'},
  {cooperation_id:PROJECT,user_id:C,role:'member',joined_at:'2026-09-28T12:00:00Z'},
  {cooperation_id:PROJECT,user_id:E,role:'member',joined_at:'2026-09-29T09:00:00Z'},
  {cooperation_id:PURCHASE,user_id:A,role:'owner',joined_at:'2026-09-27T09:00:00Z'},
  {cooperation_id:PURCHASE,user_id:DEMO_UID,role:'member',joined_at:'2026-09-27T10:00:00Z'},
  {cooperation_id:PURCHASE,user_id:B,role:'member',joined_at:'2026-09-27T10:30:00Z'},
  {cooperation_id:REPAIR,user_id:D,role:'owner',joined_at:'2026-09-20T10:00:00Z'},
  {cooperation_id:REPAIR,user_id:DEMO_UID,role:'member',joined_at:'2026-09-20T10:20:00Z'},
  {cooperation_id:REPAIR,user_id:F,role:'member',joined_at:'2026-09-20T10:30:00Z'},
  {cooperation_id:TOOLS,user_id:DEMO_UID,role:'owner',joined_at:'2026-09-30T16:00:00Z'},
  {cooperation_id:TOOLS,user_id:D,role:'member',joined_at:'2026-09-30T16:30:00Z'},
  {cooperation_id:TOOLS,user_id:A,role:'member',joined_at:'2026-09-30T17:00:00Z'},
  {cooperation_id:LADDER,user_id:DEMO_UID,role:'owner',joined_at:'2026-09-22T09:00:00Z'},
  {cooperation_id:LADDER,user_id:D,role:'member',joined_at:'2026-09-22T09:10:00Z'},
  {cooperation_id:PHOTO,user_id:DEMO_UID,role:'owner',joined_at:'2026-09-27T16:00:00Z'},
  {cooperation_id:PHOTO,user_id:F,role:'member',joined_at:'2026-09-27T16:10:00Z'}
 ];
 const chats=[
  {id:CHAT,kind:'group',owner_id:DEMO_UID,title:demoText('Plant exchange · work chat'),created_at:'2026-09-28T10:00:00Z'},
  {id:DIRECT,kind:'direct',owner_id:DEMO_UID,title:'',created_at:'2026-09-29T14:00:00Z'},
  {id:DIRECT_A,kind:'direct',owner_id:DEMO_UID,title:'',created_at:'2026-09-22T08:50:00Z'},
  {id:WALK_CHAT,kind:'group',owner_id:E,title:demoText('Sunday walk and litter pick'),created_at:'2026-10-01T07:45:00Z'},
  {id:TOOL_CHAT,kind:'group',owner_id:DEMO_UID,title:demoText('Tool shelf · work chat'),created_at:'2026-09-30T16:00:00Z'}
 ];
 const chatMembers=[
  {conversation_id:CHAT,user_id:DEMO_UID,role:'owner',joined_at:'2026-09-28T10:00:00Z',last_read_at:'2026-09-30T07:00:00Z'},
  {conversation_id:CHAT,user_id:A,role:'member',joined_at:'2026-09-28T11:00:00Z',last_read_at:'2026-09-30T07:20:00Z'},
  {conversation_id:CHAT,user_id:C,role:'member',joined_at:'2026-09-28T12:00:00Z',last_read_at:'2026-09-30T07:10:00Z'},
  {conversation_id:DIRECT,user_id:DEMO_UID,role:'member',joined_at:'2026-09-29T14:00:00Z',last_read_at:'2026-09-29T14:10:00Z'},
  {conversation_id:DIRECT,user_id:B,role:'member',joined_at:'2026-09-29T14:00:00Z',last_read_at:'2026-09-29T14:10:00Z'},
  {conversation_id:DIRECT_A,user_id:DEMO_UID,role:'member',joined_at:'2026-09-22T08:50:00Z',last_read_at:'2026-09-22T18:40:00Z'},
  {conversation_id:DIRECT_A,user_id:D,role:'member',joined_at:'2026-09-22T08:50:00Z',last_read_at:'2026-09-22T18:40:00Z'},
  {conversation_id:WALK_CHAT,user_id:DEMO_UID,role:'member',joined_at:'2026-10-01T07:45:00Z',last_read_at:'2026-10-01T08:10:00Z'},
  {conversation_id:WALK_CHAT,user_id:E,role:'owner',joined_at:'2026-10-01T07:45:00Z',last_read_at:'2026-10-01T08:10:00Z'},
  {conversation_id:WALK_CHAT,user_id:F,role:'member',joined_at:'2026-10-01T07:50:00Z',last_read_at:'2026-10-01T08:10:00Z'},
  {conversation_id:TOOL_CHAT,user_id:DEMO_UID,role:'owner',joined_at:'2026-09-30T16:00:00Z',last_read_at:'2026-10-01T07:10:00Z'},
  {conversation_id:TOOL_CHAT,user_id:D,role:'member',joined_at:'2026-09-30T16:30:00Z',last_read_at:'2026-10-01T07:10:00Z'},
  {conversation_id:TOOL_CHAT,user_id:A,role:'member',joined_at:'2026-09-30T17:00:00Z',last_read_at:'2026-10-01T07:10:00Z'}
 ];
 const allMessages=[
  {id:'00000000-0000-4000-8000-000000000701',conversation_id:CHAT,author_id:A,body:demoText('I can bring hand tools and a folding table.'),created_at:'2026-09-30T07:20:00Z'},
  {id:'00000000-0000-4000-8000-000000000702',conversation_id:CHAT,author_id:C,body:demoText('I made a simple sign for the entrance. We still need someone for coffee.'),created_at:'2026-09-30T07:45:00Z'},
  {id:'00000000-0000-4000-8000-000000000703',conversation_id:DIRECT,author_id:B,body:demoText('I can help collect the firewood if the pickup is after 17:00.'),created_at:'2026-09-29T14:12:00Z'},
  {id:'00000000-0000-4000-8000-000000000704',conversation_id:DIRECT_A,author_id:D,body:demoText('I left the ladder by your gate. No rush — tonight is fine.'),created_at:'2026-09-22T09:05:00Z'},
  {id:'00000000-0000-4000-8000-000000000705',conversation_id:DIRECT_A,author_id:DEMO_UID,body:demoText('Got it, thanks. I will return it after I clean the gutter.'),created_at:'2026-09-22T09:12:00Z'},
  {id:'00000000-0000-4000-8000-000000000706',conversation_id:WALK_CHAT,author_id:E,body:demoText('Sunday 10:30 works for me. I can bring two grabbers for litter.'),created_at:'2026-10-01T07:50:00Z'},
  {id:'00000000-0000-4000-8000-000000000707',conversation_id:WALK_CHAT,author_id:DEMO_UID,body:demoText('Great. I will bring bags and coffee.'),created_at:'2026-10-01T08:00:00Z'},
  {id:'00000000-0000-4000-8000-000000000708',conversation_id:TOOL_CHAT,author_id:D,body:demoText('We should keep the first shelf tiny and learn from actual borrowing.'),created_at:'2026-09-30T17:20:00Z'},
  {id:'00000000-0000-4000-8000-000000000709',conversation_id:TOOL_CHAT,author_id:DEMO_UID,body:demoText('Agreed. Ten tools first, then we expand only if people use them.'),created_at:'2026-09-30T17:28:00Z'},
  {id:'00000000-0000-4000-8000-000000000710',conversation_id:CHAT,author_id:E,body:demoText('Can you save me a few tomato seed envelopes?'),created_at:'2026-09-30T08:05:00Z'},
  {id:'00000000-0000-4000-8000-000000000711',conversation_id:CHAT,author_id:DEMO_UID,body:demoText('Yes, and I will bring labels too.'),created_at:'2026-09-30T08:12:00Z'}
 ];
 const tasks=[
  {id:TASK,cooperation_id:PROJECT,creator_id:A,assignee_id:DEMO_UID,title:demoText('Confirm the exchange table'),details:demoText('Check that the exchange table is available on Saturday 13:00–16:00.'),status:'todo',created_at:'2026-09-29T08:00:00Z',updated_at:'2026-09-30T08:00:00Z'},
  {id:'00000000-0000-4000-8000-000000000402',cooperation_id:PROJECT,creator_id:DEMO_UID,assignee_id:C,title:demoText('Prepare a small sign'),details:demoText('Simple A4 entrance sign.'),status:'done',created_at:'2026-09-28T14:00:00Z',updated_at:'2026-09-29T18:00:00Z'},
  {id:'00000000-0000-4000-8000-000000000403',cooperation_id:TOOLS,creator_id:DEMO_UID,assignee_id:D,title:demoText('Label the first ten tools'),details:demoText('Start with the tools people already said they are willing to share.'),status:'doing',created_at:'2026-09-30T17:00:00Z',updated_at:'2026-10-01T07:10:00Z'},
  {id:'00000000-0000-4000-8000-000000000404',cooperation_id:TOOLS,creator_id:DEMO_UID,assignee_id:A,title:demoText('Write borrowing rules in plain language'),details:demoText('Keep it short: who has the key, how long, and what to do if something breaks.'),status:'todo',created_at:'2026-09-30T17:05:00Z',updated_at:'2026-10-01T07:00:00Z'},
  {id:'00000000-0000-4000-8000-000000000405',cooperation_id:REPAIR,creator_id:D,assignee_id:DEMO_UID,title:demoText('Set up the repair tables'),details:demoText('Create three simple stations for electrical, textile and general repair.'),status:'done',created_at:'2026-09-27T12:00:00Z',updated_at:'2026-09-27T13:00:00Z'},
  {id:'00000000-0000-4000-8000-000000000406',cooperation_id:REPAIR,creator_id:DEMO_UID,assignee_id:DEMO_UID,title:demoText('Photograph the repaired items for the recap'),details:demoText('Take a few before/after pictures without photographing people unless they ask.'),status:'done',created_at:'2026-09-27T13:10:00Z',updated_at:'2026-09-27T17:20:00Z'}
 ];
 tasks.push({id:'00000000-0000-4000-8000-000000000407',cooperation_id:MEETING_PROJECT,creator_id:DEMO_UID,assignee_id:DEMO_UID,title:meetingText(10),details:meetingText(9),status:'todo',created_at:'2026-10-14T12:00:00Z',updated_at:'2026-10-14T12:00:00Z'});
 const commitments=[
  {cooperation_id:PURCHASE,user_id:DEMO_UID,quantity:2,note:demoText('Can collect after work')},
  {cooperation_id:PURCHASE,user_id:A,quantity:4,note:''},
  {cooperation_id:PURCHASE,user_id:B,quantity:2,note:demoText('Need delivery help')}
 ];
 const purchaseOffers=[{id:POFFER,cooperation_id:PURCHASE,provider_id:B,unit_price:820,price_tiers:[{min_quantity:8,unit_price:760},{min_quantity:10,unit_price:720}],currency:'SEK',min_quantity:5,available_quantity:12,delivery_mode:'delivery',delivery_fee:450,lead_time_days:3,valid_until:new Date(Date.now()+3*86400000).toISOString().slice(0,10),note:demoText('Dry birch. Delivery works once the group reaches 5 m³.')}];
 purchaseOffers.push({...purchaseOffers[0],id:'00000000-0000-4000-8000-000000000502',provider_id:D,unit_price:785,price_tiers:[{min_quantity:8,unit_price:745},{min_quantity:10,unit_price:705}],delivery_fee:800,note:''});
 const activity=[
  {cooperation_id:PROJECT,cooperation_kind:'project',cooperation_title:demoText('Plant and seed exchange'),unread_count:2,last_activity_at:'2026-09-30T08:30:00Z',last_event_type:'task_updated',last_actor_id:A,last_label:demoText('todo · Confirm the exchange table')},
  {cooperation_id:PURCHASE,cooperation_kind:'purchase',cooperation_title:woodSample()[0],unread_count:1,last_activity_at:'2026-09-30T08:15:00Z',last_event_type:'confirmation_changed',last_actor_id:A,last_label:'confirmed'},
  {cooperation_id:TOOLS,cooperation_kind:'project',cooperation_title:demoText('Neighbourhood tool shelf'),unread_count:1,last_activity_at:'2026-10-01T07:20:00Z',last_event_type:'update_posted',last_actor_id:DEMO_UID,last_label:demoText('First shelf sketch ready')},
  {cooperation_id:REPAIR,cooperation_kind:'project',cooperation_title:demoText('Repair café afternoon'),unread_count:0,last_activity_at:'2026-09-27T17:30:00Z',last_event_type:'update_posted',last_actor_id:D,last_label:demoText('We fixed 11 items and found the fault in 3 more.')},
  {cooperation_id:PHOTO,cooperation_kind:'offer',cooperation_title:demoText('Photographed the repair café'),unread_count:0,last_activity_at:'2026-09-27T20:00:00Z',last_event_type:'update_posted',last_actor_id:DEMO_UID,last_label:demoText('Photo recap published')}
 ];
 const coopActivity=[
  {cooperation_id:PROJECT,event_type:'task_updated',actor_id:A,label:demoText('todo · Confirm the exchange table'),created_at:'2026-09-30T08:30:00Z'},
  {cooperation_id:PROJECT,event_type:'update_posted',actor_id:C,label:demoText('Entrance sign ready'),created_at:'2026-09-29T18:00:00Z'},
  {cooperation_id:PURCHASE,event_type:'confirmation_changed',actor_id:A,label:'confirmed',created_at:'2026-09-30T08:15:00Z'},
  {cooperation_id:TOOLS,event_type:'update_posted',actor_id:DEMO_UID,label:demoText('First shelf sketch ready'),created_at:'2026-10-01T07:20:00Z'},
  {cooperation_id:REPAIR,event_type:'update_posted',actor_id:D,label:demoText('We fixed 11 items and found the fault in 3 more.'),created_at:'2026-09-27T17:30:00Z'},
  {cooperation_id:REPAIR,event_type:'update_posted',actor_id:F,label:demoText('Coffee table was ready'),created_at:'2026-09-27T13:15:00Z'},
  {cooperation_id:PHOTO,event_type:'update_posted',actor_id:DEMO_UID,label:demoText('Photo recap published'),created_at:'2026-09-27T20:00:00Z'}
 ];
 const updates=[
  {id:'00000000-0000-4000-8000-000000000801',cooperation_id:PROJECT,author_id:C,body:demoText('Entrance sign is ready. I will bring tape and markers.'),created_at:'2026-09-29T18:00:00Z'},
  {id:'00000000-0000-4000-8000-000000000802',cooperation_id:TOOLS,author_id:DEMO_UID,body:demoText('I drew a simple shelf layout and marked the first tool categories.'),created_at:'2026-10-01T07:20:00Z'},
  {id:'00000000-0000-4000-8000-000000000803',cooperation_id:REPAIR,author_id:D,body:demoText('We fixed 11 items and found the fault in 3 more.'),created_at:'2026-09-27T17:30:00Z'},
  {id:'00000000-0000-4000-8000-000000000804',cooperation_id:REPAIR,author_id:F,body:demoText('Fatima set up coffee and cups before the first visitors arrived.'),created_at:'2026-09-27T13:15:00Z'},
  {id:'00000000-0000-4000-8000-000000000805',cooperation_id:PHOTO,author_id:DEMO_UID,body:demoText('I selected six before/after pictures and shared them with the repair circle.'),created_at:'2026-09-27T20:00:00Z'}
 ];
  const localDrafts=[
   {id:'mura-draft-need',kind:'need',title:demoText('Borrow a drill for one evening'),body:demoText('Need a normal drill for two wall plugs.'),done:false},
   {id:'mura-draft-offer',kind:'offer',title:demoText('I can review a CV'),body:demoText('Can give one round of feedback in Swedish or English.'),done:false},
   {id:'mura-draft-walk',kind:'project',title:demoText('Map a quiet walking route'),body:demoText('A route with one easy meeting point and no need for a car.'),done:false},
   {id:'mura-draft-seeds',kind:'need',title:demoText('Ask Sara about seed envelopes'),body:demoText('She had a neat system at the last exchange.'),done:false},
   {id:'mura-draft-photo',kind:'offer',title:demoText('Photograph the repaired items'),body:demoText('Could become a small before/after story for the community.'),done:false},
   {id:'mura-draft-skill',kind:'project',title:demoText('Try a monthly skill swap'),body:demoText('One evening where everyone brings one thing they can teach or need help with.'),done:false}
  ];
 const base={
  profile:profiles[0],localDrafts,directory:profiles,chatProfiles:profiles,groups,memberships:[{community_id:G,user_id:DEMO_UID,banned:false},{community_id:G2,user_id:DEMO_UID,banned:false},{community_id:G3,user_id:DEMO_UID,banned:false},{community_id:G4,user_id:DEMO_UID,banned:false}],blocks:[],
  chats,chatMembers,chatInvites:[],chatInbox:[{conversation_id:CHAT,unread_count:2,last_message_at:'2026-09-30T08:12:00Z',linked_cooperation_id:PROJECT},{conversation_id:DIRECT,unread_count:1,last_message_at:'2026-09-29T14:12:00Z',linked_cooperation_id:null},{conversation_id:DIRECT_A,unread_count:0,last_message_at:'2026-09-22T09:12:00Z',linked_cooperation_id:null},{conversation_id:WALK_CHAT,unread_count:1,last_message_at:'2026-10-01T08:00:00Z',linked_cooperation_id:null},{conversation_id:TOOL_CHAT,unread_count:1,last_message_at:'2026-09-30T17:28:00Z',linked_cooperation_id:TOOLS}],
  cooperations,coopMembers,coopChats:[{cooperation_id:PROJECT,conversation_id:CHAT,created_at:'2026-09-28T10:00:00Z'},{cooperation_id:TOOLS,conversation_id:TOOL_CHAT,created_at:'2026-09-30T16:00:00Z'}],activityInbox:activity,
  homePosts:allPosts,assignedTasks:tasks.filter(x=>x.assignee_id===DEMO_UID&&x.status!=='done'),
  myConfirmations:[{cooperation_id:PURCHASE,user_id:DEMO_UID,quantity:2,decision:'pending',note:'',decided_at:null,collected_at:null,collected_note:'',updated_at:'2026-09-30T08:10:00Z'}],
  allProcesses:[{cooperation_id:PURCHASE,stage:'confirming',confirmation_deadline:demoPurchaseDeadline,external_order_reference:'',ordered_at:null,expected_delivery_at:null,delivery_note:'',delivered_at:null,pickup_place:'',pickup_start:null,pickup_end:null,result_note:'',finished_at:null,updated_at:'2026-09-30T08:10:00Z'}]
 };
 const workshop=globalThis.FolkoopWorkshop.fixture(document.documentElement.lang);
 cooperations.push(...workshop.cooperations);
 coopMembers.push(...workshop.members);
 const wood=cooperations.find(c=>c.id===PURCHASE);
 const woodPledges=commitments.filter(x=>x.cooperation_id===PURCHASE);
 const myWood=woodPledges.find(x=>x.user_id===DEMO_UID).quantity;
 const confirmedWood=woodPledges.find(x=>x.user_id===A).quantity;
 base.savings=[{...purchaseOffers[0],id:PURCHASE,title:wood.title,unit:wood.unit,basis:'if_confirm',quantity:myWood,
  volume:confirmedWood+myWood,potential:woodPledges.reduce((n,x)=>n+x.quantity,0),deadline:demoPurchaseDeadline}];
 const extraLots=globalThis.FolkoopDeals.examples(lang(),{buyer:DEMO_UID,organizer:C,supplier:D});
 base.deals=[{...base.savings[0],place:wood.location_text},...extraLots.map(x=>x.row)];
 for(const x of extraLots){
  cooperations.push(x.coop);coopMembers.push(...x.members);
  commitments.push(x.pledge);base.allProcesses.push(x.process);
 }
 const chosen=all?null:selectedCoop;
 const sample=extraLots.find(x=>x.coop.id===chosen);
 return {...base,
  posts:allPosts.filter(x=>all||!selected||x.community_id===selected),
  chatMessages:allMessages.filter(x=>all||!selectedChat||x.conversation_id===selectedChat),
  coopUpdates:updates.filter(x=>!chosen||x.cooperation_id===chosen),
  projectTasks:tasks.filter(x=>!chosen||x.cooperation_id===chosen),
  commitments:commitments.filter(x=>!chosen||x.cooperation_id===chosen),
  purchaseOffers:sample?[sample.offer]:chosen===PURCHASE?purchaseOffers:[],
  purchaseChoice:sample?[{cooperation_id:chosen,offer_id:sample.offer.id,selected_by:C,selected_at:sample.coop.created_at}]:chosen===PURCHASE?[{cooperation_id:PURCHASE,offer_id:POFFER,selected_by:A,selected_at:'2026-09-30T07:50:00Z'}]:[],
  purchaseProcess:sample?[sample.process]:chosen===PURCHASE?[{...base.allProcesses[0],round_number:2,selection_reason:'total',round_token:roundToken,round_size:3,round_subset:false}]:[],
  purchaseRounds:chosen===PURCHASE?[{cooperation_id:PURCHASE,round_number:1,started_at:'2026-09-27T09:00:00Z',confirmation_deadline:'2026-09-29T19:00:00Z',closed_at:'2026-09-29T20:00:00Z',reason:'reset',unit:'m³',unit_price:850,currency:'SEK',delivery_fee:600,delivery_mode:'delivery',min_quantity:5,available_quantity:12,lead_time_days:4,valid_until:'2026-09-30',confirmed_quantity:4,pledged_quantity:8,confirmed_count:1,pending_count:2,declined_count:0,round_size:3}]:[],
  purchaseConfirmations:chosen===PURCHASE?commitments.filter(x=>x.cooperation_id===PURCHASE).map(({cooperation_id,user_id,quantity})=>({
   cooperation_id,user_id,quantity,round_token:roundToken,decision:user_id===A?'confirmed':'pending',note:'',
   decided_at:user_id===A?'2026-09-30T08:05:00Z':null,collected_at:null,collected_note:'',
   updated_at:user_id===A?'2026-09-30T08:05:00Z':'2026-09-30T08:10:00Z'
  })):[],
  economicFlows:chosen===PURCHASE?[{id:'mura-firewood-flow',cooperation_id:PURCHASE,kind:'procurement',stage:'active',summary:demoText('Coordinate the group firewood procurement while payment and ordering stay outside FOLKOOP.'),created_by:A,created_at:'2026-09-27T09:05:00Z',updated_at:'2026-09-30T08:00:00Z'}]:[],
  economicFlowRoles:chosen===PURCHASE?[{flow_id:'mura-firewood-flow',user_id:A,role:'coordinator',created_at:'2026-09-27T09:05:00Z'},{flow_id:'mura-firewood-flow',user_id:DEMO_UID,role:'buyer',created_at:'2026-09-27T10:05:00Z'},{flow_id:'mura-firewood-flow',user_id:B,role:'logistics',created_at:'2026-09-27T10:35:00Z'}]:[],
  coopActivity:coopActivity.filter(x=>!chosen||x.cooperation_id===chosen)
 };
}
function guestRequireAccount(){
 notice=ht('demoText');
 render();
}

// Search only the authored account or already-authorized, loaded account data.
// Never fetch extra conversations, index local visitor drafts, or persist queries.
let revealSearchResult=()=>{};
api?.onChange(()=>{revealSearchResult=()=>{};window.dispatchEvent(new CustomEvent('folkoop:search-scope-changed'));});
window.addEventListener('folkoop:network-rendered',()=>revealSearchResult());
let searchMessageTarget=null;
// The assistant gets only visible listing labels. Never index messages or drafts here.
window.addEventListener('folkoop:mura-listings',event=>{
 const d=event.detail,u=currentUser(),demo=guestDemo;
 if(!u||!d||d.demo!==demo)return;
 if(busy){d.unavailable=true;return;}
 function visible(){
  if(guestDemo!==demo||currentUser()?.id!==u.id)return null;
  if(!demo&&(data.muraOwner!==u.id||!navigator.onLine||!data.loadedAt||
    Date.now()<data.loadedAt||Date.now()-data.loadedAt>=60000))return null;
  if(data.partialLoad?.some(x=>['blocks','fk_blocks','cooperations','fk_cooperations'].includes(x)))return null;
  const list=data.cooperations.filter(x=>['open','active'].includes(x.status));
  return neighborhood.order(list,globalThis.FolkoopDiscovery.read(u.id,demo),data.blocks,demo);
 }
 const rows=visible();
 if(!rows){d.unavailable=true;return;}
 d.rows=rows.map(x=>({
  kind:x.kind,title:x.title,place:x.location_text,
  open(){
   if(busy||!visible()?.some(y=>y.id===x.id&&y.title===x.title&&y.kind===x.kind&&y.location_text===x.location_text))return false;
   run(async()=>{
    resetEconomicFlowState();selectedCoop=x.id;economicSectionOpen=false;dealOrigin=null;
    navigateNetwork(x.kind==='project'?'#/projects':'#/together');
    if(demo)data=demoSnapshot();else await load();
   });
   return true;
  }
 }));
});
window.addEventListener('folkoop:search-index',event=>{
 revealSearchResult=()=>{};
 if(!guestDemo&&!currentUser())return;
 const snapshot=guestDemo?demoSnapshot(true):data;
 const owner=currentUser()?.id;
 const scope=guestDemo;
 const label=key=>globalThis.FolkoopCopy.COPY[lang()][key]||globalThis.FolkoopCopy.COPY.en[key];
 // Chat titles are often absent from message-based server search (empty chats).
 // Only index conversations already visible to this account.
 const visibleChats=[];
 const normalizeSearch=value=>String(value||'').normalize('NFKC').toLocaleLowerCase(lang()).replace(/ё/g,'е');

 event.detail.handled=true;
 const add=(kind,title,body,target,id,needle=title,selector='article',messageId=null,sink=event.detail.entries)=>{
  if(!title&&!body)return;
  sink.push({kind,title:title||kind,body:body||'',open:()=>{
   if(scope!==guestDemo||owner!==currentUser()?.id)return;
   selected=null;selectedChat=null;selectedCoop=null;
   if(target==='messages'){selectedChat=id;searchMessageTarget=messageId?{chat:id,id:messageId}:null;}
   if(target==='communities')selected=id;
   if(target==='projects'||target==='together')selectedCoop=id;
   resetEconomicFlowState();
   navigateNetwork('#/'+target);
   const reveal=()=>requestAnimationFrame(()=>{
    if(scope!==guestDemo||owner!==currentUser()?.id||route()!==target)return;
    if(target==='messages'&&selectedChat!==id)return;
    if(['projects','together'].includes(target)&&selectedCoop!==id)return;
    if(target==='communities'&&selected!==id)return;
    const candidates=[...host.querySelectorAll(selector)].filter(el=>el.textContent.includes(needle));
    const match=candidates.sort((a,b)=>a.textContent.length-b.textContent.length)[0];
    if(match){for(let p=match.parentElement;p&&p!==host;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
     match.classList.add('account-search-match');match.tabIndex=-1;match.focus({preventScroll:true});match.scrollIntoView({block:'center',behavior:'instant'});}
   });
   revealSearchResult=reveal;
   if(guestDemo){data=demoSnapshot();render();reveal();}
   else run(async()=>{await load();render();reveal();});
  }});
 };
 if(!guestDemo){
  event.detail.remote=async(query,after='')=>{
   if(scope!==guestDemo||owner!==currentUser()?.id)throw new Error('STALE');
   const page=await api.searchAccount(query,after);
   if(scope!==guestDemo||owner!==currentUser()?.id)throw new Error('STALE');
   const before=event.detail.entries.length;
   for(const row of page.rows)add(row.kind,row.title,row.body,row.route,row.parent_id,row.body||row.title,'article',row.kind==='messages'?row.id:null);
   const serverRows=event.detail.entries.splice(before);
   const needle=normalizeSearch(query.trim());
   const chatRows=after?[]:visibleChats.filter(row=>needle.split(/\s+/).every(term=>normalizeSearch(row.title+' '+row.body).includes(term)));
   return {...page,rows:[...chatRows,...serverRows]};
  };
 }
 const coop=id=>snapshot.cooperations.find(x=>x.id===id);
 for(const p of snapshot.directory)add(t('directory'),p.name,[p.skills,p.about].filter(Boolean).join(' · '),'people',p.id);
 for(const g of snapshot.groups)add(label('communities'),g.name||g.title,g.description,'communities',g.id);
 for(const c of snapshot.cooperations)add(ct(c.kind),c.title,c.description,c.kind==='project'?'projects':'together',c.id);
 for(const task of snapshot.projectTasks){const c=coop(task.cooperation_id);if(c)add(ct('tasks'),task.title,[c.title,task.details].filter(Boolean).join(' · '),'projects',c.id,task.title,'.coop-task-row');}
 for(const m of snapshot.chatMessages){const chat=snapshot.chats.find(x=>x.id===m.conversation_id);if(chat)add(label('messages'),chat.title||label('messages'),m.body,'messages',chat.id,m.body,'.chat-messages article');}
 for(const d of snapshot.localDrafts||[])add(label('drafts'),d.title,d.body,'me',d.id);
 for(const u of snapshot.coopUpdates){const c=coop(u.cooperation_id);if(c)add(ct('updates'),c.title,u.body,c.kind==='project'?'projects':'together',c.id,u.body);}
 for(const chat of snapshot.chats){
  const visible=snapshot.chatMembers.some(m=>m.conversation_id===chat.id&&m.user_id===owner)||snapshot.chatInvites.some(i=>i.conversation_id===chat.id&&i.user_id===owner);
  if(!visible)continue;
  const other=snapshot.chatMembers.find(m=>m.conversation_id===chat.id&&m.user_id!==owner);
  const name=chat.kind==='direct'?(snapshot.chatProfiles.find(p=>p.id===other?.user_id)||snapshot.directory.find(p=>p.id===other?.user_id))?.name||'':String(chat.title||'').trim();
  if(name)add(label('messages'),name,'','messages',chat.id,name,'article',null,visibleChats);
 }
 if(guestDemo)event.detail.entries.push(...visibleChats);
});
function navigateNetwork(hash){internalHash=hash;location.hash=hash;}
const btn=(action,label,id='')=>`<button class="button secondary" type="button" data-net="${action}" data-id="${esc(id)}">${esc(t(label))}</button>`;
const field=(name,label,value='',max=100,area=false)=>`<label>${esc(t(label))}${area?`<textarea name="${name}" maxlength="${max}" rows="3">${esc(value)}</textarea>`:`<input name="${name}" maxlength="${max}" value="${esc(value)}"${name==='name'?' required':''}>`}</label>`;
const uncertainMessageCopy={"ru": "Ответ сервера не получен: сообщение могло отправиться. Повторите отправку здесь — повтор использует ту же команду и не создаст дубль.", "en": "No server reply: the message may have been sent. Retry here; the same command will be reused without creating a duplicate.", "sv": "Inget serversvar: meddelandet kan ha skickats. Försök igen här; samma kommando används utan att skapa en dubblett.", "uk": "Немає відповіді сервера: повідомлення могло надіслатися. Повторіть тут — та сама команда не створить дубль.", "fi": "Palvelin ei vastannut: viesti on voitu lähettää. Yritä tässä uudelleen; sama komento estää kaksoiskappaleen.", "es": "El servidor no respondió: el mensaje puede haberse enviado. Reintenta aquí; se reutiliza la misma orden sin crear un duplicado.", "bs": "Server nije odgovorio: poruka je možda poslana. Pokušajte ponovo ovdje; ista naredba sprečava duplikat.", "ar": "لم يرد الخادم؛ ربما أُرسلت الرسالة. أعد المحاولة هنا؛ سيُستخدم الأمر نفسه دون إنشاء نسخة مكررة.", "fa": "سرور پاسخ نداد؛ ممکن است پیام ارسال شده باشد. همین‌جا دوباره تلاش کنید؛ همان فرمان استفاده می‌شود و پیام تکراری ایجاد نمی‌کند.", "so": "Server-ku ma jawaabin: farriinta waxaa laga yaabaa inay dirtay. Halkan ku celi; isla amarka ayaa la isticmaalayaa iyada oo aan nuqul kale la abuurin.", "ku": "Server bersiv neda: dibe ku peyam hatibe şandin. Li vir dîsa biceribîne; heman ferman tê bikaranîn û dubare nayê çêkirin."};
const liveMessageCopy={"ru": "Автообновление в открытой вкладке, когда вы не вводите текст. Без сквозного шифрования.", "en": "Updates automatically in a visible tab while you are not editing. Not end-to-end encrypted.", "sv": "Uppdateras automatiskt i en synlig flik när du inte skriver. Inte end-to-end-krypterat.", "uk": "Автооновлення у відкритій вкладці, коли ви не вводите текст. Без наскрізного шифрування.", "fi": "Päivittyy automaattisesti näkyvässä välilehdessä, kun et muokkaa. Ei päästä päähän -salausta.", "es": "Se actualiza en una pestaña visible mientras no editas. Sin cifrado de extremo a extremo.", "bs": "Automatsko osvježavanje u vidljivoj kartici dok ne uređujete. Bez end-to-end šifriranja.", "ar": "تحديث تلقائي في علامة تبويب ظاهرة عندما لا تكتب. دون تشفير من طرف إلى طرف.", "fa": "وقتی در حال نوشتن نیستید، در زبانهٔ قابل‌مشاهده خودکار به‌روز می‌شود. رمزگذاری سرتاسری ندارد.", "so": "Si toos ah ayay u cusboonaataa tab muuqda marka aadan wax qorayn. Ma laha sirgelin gees-ilaa-gees ah.", "ku": "Di tabeke xuya de dema ku tu nenivîsî bixweber nû dibe. Şîfrekirina ji serî heta dawiyê tune ye."};
const mt=k=>muraText('chat',k)??(!guestDemo&&['messagesDesc','notEncrypted'].includes(k)?liveMessageCopy[lang()]||liveMessageCopy.en:(chatCopy[lang()][k]||chatCopy.en[k]||k));
const ct=k=>muraText('coop',k)??(coopCopy[lang()][k]||coopCopy.en[k]||k);
const ot=k=>muraText('offer',k)??(offerCopy[lang()][k]||offerCopy.en[k]||k);
const lt=k=>lifecycleCopy[lang()][k]||lifecycleCopy.en[k]||k;
const at=k=>muraText('activity',k)??(activityCopy[lang()][k]||activityCopy.en[k]||k);
const ht=k=>muraText('home',k)??(homeCopy[lang()][k]||homeCopy.en[k]||k);
const st=k=>globalThis.FolkoopCopy?.COPY?.[lang()]?.[k]||globalThis.FolkoopCopy?.COPY?.en?.[k]||k;
const abtn=(action,key,id='')=>`<button class="button secondary" type="button" data-coop="${action}" data-id="${esc(id)}">${esc(at(key))}</button>`;

function localDateTime(value){
 if(!value)return '';
 const d=new Date(value);if(!Number.isFinite(d.getTime()))return '';
 const pad=n=>String(n).padStart(2,'0');
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
}

function formatWhen(value){
 if(!value)return '';
 const d=new Date(value);if(!Number.isFinite(d.getTime()))return '';
 try{return new Intl.DateTimeFormat(lang(),{dateStyle:'medium',timeStyle:'short'}).format(d);}
 catch{return d.toISOString().slice(0,16).replace('T',' ');}
}

const cbtn=(action,key,id='')=>`<button class="button secondary" type="button" data-coop="${action}" data-id="${esc(id)}">${esc(ct(key))}</button>`;
const obtn=(action,key,id='')=>`<button class="button secondary" type="button" data-coop="${action}" data-id="${esc(id)}">${esc(ot(key))}</button>`;
const coopProfile=id=>data.chatProfiles.find(p=>p.id===id)||data.directory.find(p=>p.id===id);
const kindLabel=k=>ct(k);
const statusLabel=s=>ct(({open:'openStatus',active:'activeStatus',done:'doneStatus',cancelled:'cancelledStatus'})[s]||s);
const activityDomain=globalThis.FolkoopNetworkActivity.create({
 escape:esc,
 getData:()=>data,
 getCurrentUser:currentUser,
 getProfile:coopProfile,
 activityText:at,
 lifecycleText:lt,
 chatText:mt,
 cooperationText:ct,
 kindLabel,
 formatWhen,
 button:abtn,
 documentRef:document
});
const {activityLabel,syncBadges,renderNotifications:renderActivityNotifications}=activityDomain;

const profileFor=id=>data.chatProfiles.find(p=>p.id===id)||data.directory.find(p=>p.id===id);
const messagingDomain=globalThis.FolkoopNetworkMessaging.create({
 escape:esc,
 getData:()=>data,
 getProfile:profileFor,
 generalText:t,
 chatText:mt,
 activityText:at,
 formatWhen,
 networkButton:btn,
 activityButton:abtn
});

const profileDomain=globalThis.FolkoopNetworkProfile.create({
 escape:esc,
 getData:()=>data,
 text:t,
 homeText:ht,
 shellText:st,
 field,
 button:btn,
 renderActivityNotifications:user=>route()==='settings'
  ?`<button type="button" class="button secondary" data-subsection="projects-updates">${esc(at('notifications'))}</button>`
  :renderActivityNotifications(user)
});

const communitiesDomain=globalThis.FolkoopNetworkCommunities.create({
 escape:esc,
 getData:()=>data,
 getProfile:profileFor,
 text:t,
 field,
 button:btn
});

const muraHomeDomain=globalThis.FolkoopMuraHome.create({
 escape:esc,
 getData:()=>data,
 getProfile:profileFor,
 kindLabel,
 statusLabel,
 formatWhen
});
const purchaseLifecycleDomain=globalThis.FolkoopNetworkPurchaseLifecycle.create({
 escape:esc,
 getData:()=>data,
 getProfile:coopProfile,
 getDrafts:()=>lifecycleDrafts,
 lifecycleText:lt,
 chatText:mt,
 cooperationText:ct,
 formatWhen,
 localDateTime,
 button:cbtn
});

const economicFlowDomain=globalThis.FolkoopNetworkEconomicFlow.create({
 escape:esc,
 getLanguage:lang,
 getProfile:coopProfile
});


function renderMuraPeople(u){
 const people=data.directory.filter(p=>p.id!==u.id);
 const card=p=>{
  const coopTitles=data.coopMembers.filter(m=>m.user_id===p.id).map(m=>data.cooperations.find(x=>x.id===m.cooperation_id)?.title).filter(Boolean).slice(0,2);
  const chatTitles=data.chatMembers.filter(m=>m.user_id===p.id).map(m=>data.chats.find(x=>x.id===m.conversation_id)).filter(Boolean).map(chat=>chat.kind==='direct'?mt('direct'):chat.title).slice(0,1);
  return `<article class="card mura-person-page-card" data-demo-story="person"><div class="mura-person-page-head"><span class="mura-avatar" aria-hidden="true">${esc((p.name||'?').slice(0,1))}${neighborhood.storyPhoto(guestDemo,p.id)}</span><div><h3>${esc(p.name)}</h3><p class="meta">${esc(p.skills||'')}</p></div></div><p>${esc(p.connection||p.about||'')}</p><div class="mura-connection-chips">${coopTitles.map(x=>`<span>${esc(x)}</span>`).join('')}${chatTitles.map(x=>`<span>${esc(x)}</span>`).join('')}</div></article>`;
 };
 const currentLang=lang();
 const intro=({
  ru:'С кем я покупаю, чиню и меняюсь. Все герои и их портреты вымышлены.',
  sv:'Vi handlar, lagar och byter saker ihop. Personerna och porträtten är fiktiva.',
  en:'We buy, repair and swap things together. These people and portraits are fictional.',
  uk:'Ми разом купуємо, ремонтуємо й обмінюємося. Персонажі та портрети вигадані.',
  fi:'Ostamme, korjaamme ja vaihdamme tavaroita yhdessä. Henkilöt ja muotokuvat ovat kuvitteellisia.',
  es:'Compramos, reparamos e intercambiamos cosas. Los personajes y sus retratos son ficticios.',
  ar:'نشتري ونصلح ونتبادل الأشياء معًا. الشخصيات وصورها خيالية.',
  fa:'با هم خرید، تعمیر و مبادله می‌کنیم. شخصیت‌ها و تصویرهایشان خیالی هستند.',
  bs:'Zajedno kupujemo, popravljamo i razmjenjujemo stvari. Likovi i portreti su izmišljeni.',
  ku:'Em bi hev re dikirin, tamîr dikin û diguherînin. Kes û portreyên wan xeyalî ne.',
  so:'Wax baan wada iibsannaa, hagaajinnaa oo is dhaafsannaa. Dadka iyo sawirradoodu waa mala-awaal.'
 })[currentLang]||t('directory');
 return `<section class="mura-people-page"><div class="mura-section-head"><div><h2>${esc(t('directory'))}</h2></div><p>${esc(intro)}</p></div><div class="mura-people-page-grid">${people.map(card).join('')}</div></section>`;
}

let discoveryView='options',discoveryPage=0,discoveryLimit=false;
let forYouWish='browse',forYouMode='discover',forYouSelected=null,forYouDrafts={},forYouSamples={},forYouPending={},forYouFocus=null;
function renderForYou(u){return globalThis.FolkoopForYou.render({preferences:globalThis.FolkoopDiscovery.read(u.id,guestDemo),discoveryView,discoveryPage,discoveryLimit,taskResults:data.myTaskResults||[],goalAvailable:!data.partialLoad?.some(x=>['myTaskResults','fk_project_tasks'].includes(x)),items:data.cooperations,members:data.coopMembers,user:u.id,wish:forYouWish,welcome:data.projectWelcomes,loadedAt:guestDemo?Date.now():data.loadedAt,online:guestDemo||navigator.onLine,kindLabel,refreshLabel:t('refresh'),inbox:data.activityInbox,demo:guestDemo,available:!data.partialLoad?.some(x=>['cooperations','cooperationMembers','activityInbox'].includes(x))});}
function renderHome(u){
 const unreadMessages=data.chatInbox.reduce((a,x)=>a+Number(x.unread_count||0),0);
 const invites=data.chatInvites.filter(x=>x.user_id===u.id).length;
 const pendingConfirmations=data.myConfirmations.filter(x=>x.decision==='pending').map(x=>({confirmation:x,process:data.allProcesses.find(p=>p.cooperation_id===x.cooperation_id),coop:data.cooperations.find(c=>c.id===x.cooperation_id)})).filter(x=>x.process?.stage==='confirming'&&x.coop);
 const assigned=data.assignedTasks.filter(x=>x.status!=='done').map(x=>({...x,coop:data.cooperations.find(c=>c.id===x.cooperation_id)})).filter(x=>x.coop);
 const unreadActivity=data.activityInbox.filter(x=>Number(x.unread_count||0)>0);
 const attention=[];
 pendingConfirmations.forEach(x=>attention.push({type:'confirmation',title:x.coop.title,meta:(x.process.confirmation_deadline?ht('deadline')+': '+formatWhen(x.process.confirmation_deadline):'')+' · '+x.confirmation.quantity+' '+(x.coop.unit||''),coop:x.coop}));
 assigned.slice(0,5).forEach(x=>attention.push({type:'task',title:x.title,meta:x.coop.title+' · '+ct(x.status),coop:x.coop}));
 if(unreadMessages)attention.push({type:'messages',title:ht('messages')+' · '+unreadMessages,meta:'',route:'messages'});
 if(invites)attention.push({type:'invitations',title:ht('invitations')+' · '+invites,meta:'',route:'messages'});
 unreadActivity.slice(0,4).forEach(x=>attention.push({type:'activity',title:x.cooperation_title,meta:ht('activity')+' · '+x.unread_count,coop:data.cooperations.find(c=>c.id===x.cooperation_id)}));

 const memberIds=new Set(data.coopMembers.filter(m=>m.user_id===u.id).map(m=>m.cooperation_id));
 const unreadByCoop=new Map(data.activityInbox.map(x=>[x.cooperation_id,Number(x.unread_count||0)]));
 const active=data.cooperations
  .filter(x=>memberIds.has(x.id)&&['open','active'].includes(x.status))
  .sort((a,b)=>(unreadByCoop.get(b.id)||0)-(unreadByCoop.get(a.id)||0)||Date.parse(b.updated_at||b.created_at||0)-Date.parse(a.updated_at||a.created_at||0))
  .slice(0,8);

 const feed=[];
 data.activityInbox.filter(x=>x.last_activity_at).forEach(x=>feed.push({kind:'activity',time:x.last_activity_at,coop:data.cooperations.find(c=>c.id===x.cooperation_id),title:x.cooperation_title,event:x}));
 data.homePosts.forEach(p=>feed.push({kind:'post',time:p.created_at,post:p,group:data.groups.find(g=>g.id===p.community_id)}));
 feed.sort((a,b)=>Date.parse(b.time||0)-Date.parse(a.time||0));

 const actionCard=item=>{
  if(item.route)return `<article class="card home-attention-card"><span class="badge">${esc(ht(item.type))}</span><h3>${esc(item.title)}</h3>${item.meta?`<p class="meta">${esc(item.meta)}</p>`:''}<a class="button secondary" href="#/${item.route}">${esc(ht('open'))}</a></article>`;
  const coop=item.coop;
  if(!coop)return '';
  return `<article class="card home-attention-card"><span class="badge">${esc(ht(item.type))}</span><h3>${esc(item.title)}</h3>${item.meta?`<p class="meta">${esc(item.meta)}</p>`:''}<button class="button secondary" type="button" data-home="openCoop" data-id="${esc(coop.id)}">${esc(ht('open'))}</button></article>`;
 };
 const focusCard=item=>{
  if(!item)return `<article class="card home-daily-focus home-daily-clear"><span class="badge">${esc(ht('daily'))}</span><h2>${esc(ht('caughtUp'))}</h2><p class="meta">${esc(ht('why'))}</p></article>`;
  if(item.route)return `<article class="card home-daily-focus"><div class="row"><span class="badge">${esc(ht('daily'))}</span><span class="meta">${esc(ht('nextStep'))}</span></div><h2>${esc(item.title)}</h2>${item.meta?`<p class="meta">${esc(item.meta)}</p>`:''}<a class="button" href="#/${item.route}">${esc(ht('open'))}</a></article>`;
  const coop=item.coop;
  if(!coop)return '';
  return `<article class="card home-daily-focus"><div class="row"><span class="badge">${esc(ht('daily'))}</span><span class="meta">${esc(ht('nextStep'))}</span></div><h2>${esc(item.title)}</h2>${item.meta?`<p class="meta">${esc(item.meta)}</p>`:''}<button class="button" type="button" data-home="openCoop" data-id="${esc(coop.id)}">${esc(ht('open'))}</button></article>`;
 };
 const feedCard=item=>{
  if(item.kind==='post'){
   const author=profileFor(item.post.author_id)?.name||t('by');
   return `<article class="card home-feed-card"><span class="badge">${esc(ht('communityPost'))}</span><h3>${esc(item.group?.name||t('groups'))}</h3><p style="white-space:pre-wrap">${esc(item.post.body)}</p><p class="meta">${esc(ht('from'))} ${esc(author)} · ${esc(formatWhen(item.post.created_at))}</p>${item.group?`<button class="text-button" type="button" data-home="openCommunity" data-id="${esc(item.group.id)}">${esc(ht('open'))}</button>`:''}</article>`;
  }
  const e=item.event,coop=item.coop;
  const line=activityLabel({actor_id:e.last_actor_id,event_type:e.last_event_type,label:e.last_label},u);
  return `<article class="card home-feed-card"><span class="badge">${esc(coop?kindLabel(coop.kind):ht('activity'))}</span><h3>${esc(item.title)}</h3><p>${esc(line)}</p><p class="meta">${esc(formatWhen(e.last_activity_at))}</p>${coop?`<button class="text-button" type="button" data-home="openCoop" data-id="${esc(coop.id)}">${esc(ht('open'))}</button>`:''}</article>`;
 };

 const primary=attention[0]||(active[0]?{type:'activity',title:active[0].title,meta:statusLabel(active[0].status),coop:active[0]}:null);
 const remainingAttention=attention.slice(primary&&attention[0]===primary?1:0);
 const feedItems=feed.slice(0,12);

 const view=currentSubsection('home');
 const header=`<div class="row"><div><p class="eyebrow">FOLKOOP</p><h1>${esc(ht('title'))}</h1><p class="home-subtitle">${esc(ht('subtitle'))}</p></div>${btn('refresh','refresh')}</div>`;
 const modeCards=`<section class="home-use-modes" aria-label="${esc(ht('quick'))}">
  <a class="home-use-mode home-use-mode-social" href="#/center"><span class="home-use-mode-icon" aria-hidden="true">☕</span><h2>${esc(homeModeText('browseTitle'))}</h2><p>${esc(homeModeText('browseText'))}</p><span class="home-use-mode-action">${esc(homeModeText('browseAction'))} →</span></a>
  <article class="home-use-mode home-use-mode-solve"><span class="home-use-mode-icon" aria-hidden="true">↘</span><h2>${esc(homeModeText('solveTitle'))}</h2><p>${esc(homeModeText('solveText'))}</p><div class="home-use-mode-buttons"><button type="button" data-home="createCoop" data-kind="need">${esc(homeModeText('needAction'))}</button><button type="button" data-home="createCoop" data-kind="offer">${esc(homeModeText('offerAction'))}</button></div></article>
  <article class="home-use-mode home-use-mode-organize"><span class="home-use-mode-icon" aria-hidden="true">✦</span><h2>${esc(homeModeText('organizeTitle'))}</h2><p>${esc(homeModeText('organizeText'))}</p><div class="home-use-mode-buttons"><button type="button" data-home="createCoop" data-kind="project">${esc(homeModeText('organizeAction'))}</button></div></article>
 </section>`;
 const overview=`<section class="home-daily">${focusCard(primary)}</section><section class="home-section"><h2>${esc(ht('myWork'))}</h2><div class="draft-grid">${active.map(x=>`<article class="card"><span class="badge">${esc(kindLabel(x.kind))}</span><h3>${esc(x.title)}</h3><p class="meta">${esc(statusLabel(x.status))} · ${esc(x.location_text||'')}</p><button class="text-button" type="button" data-home="openCoop" data-id="${esc(x.id)}">${esc(ht('open'))}</button></article>`).join('')||`<div class="empty"><p>${esc(ht('noFeed'))}</p></div>`}</div></section>`;
 const attentionItems=attention.length?attention:[];
 const attentionView=`<section class="home-section"><div class="row"><h2>${esc(ht('attention'))}</h2><span class="meta">${esc(ht('why'))}</span></div><div class="home-attention-grid">${attentionItems.map(actionCard).join('')||`<div class="empty"><p>${esc(ht('nothingUrgent'))}</p></div>`}</div></section>`;
 const actionsView=`<section class="home-section"><h2>${esc(ht('quick'))}</h2><div class="quick-grid home-quick"><button class="quick" type="button" data-home="createCoop" data-kind="need">${esc(ht('need'))}<span aria-hidden="true">＋</span></button><button class="quick" type="button" data-home="createCoop" data-kind="offer">${esc(ht('offer'))}<span aria-hidden="true">＋</span></button><button class="quick" type="button" data-home="createCoop" data-kind="purchase">${esc(ht('purchase'))}<span aria-hidden="true">＋</span></button><button class="quick" type="button" data-home="createCoop" data-kind="project">${esc(ht('project'))}<span aria-hidden="true">＋</span></button><a class="quick" href="#/communities">${esc(ht('community'))}<span aria-hidden="true">→</span></a><a class="quick" href="#/city">${esc(ht('city'))}<span aria-hidden="true">→</span></a></div></section>`;
 const feedView=`<section class="home-section"><h2>${esc(ht('feed'))}</h2><div class="home-feed">${feedItems.map(feedCard).join('')||`<div class="empty"><p>${esc(ht('noFeed'))}</p></div>`}</div>${feedItems.length?`<p class="home-feed-end">${esc(ht('feedEnd'))}</p>`:''}</section>`;
 const overviewDetails=`<details data-home-section="attention"><summary>${esc(ht('attention'))}</summary>${attentionView}</details><details data-home-section="feed"><summary>${esc(ht('feed'))}</summary>${feedView}</details><details data-home-section="actions"><summary>${esc(ht('quick'))}</summary>${actionsView}</details>`;
 const discovery=globalThis.FolkoopForYou;
 const homeOverview=!['home-attention','home-feed','home-actions'].includes(view);
 const switcher=`<div class="for-you-switch" role="group" aria-label="${esc(ht('title'))}"><button type="button" data-for-you-mode="discover" aria-pressed="${forYouMode==='discover'}">${esc(discovery.text(0))}</button><button type="button" data-for-you-mode="work" aria-pressed="${forYouMode==='work'}">${esc(discovery.text(19))}</button></div>`;
 const discover=homeOverview&&forYouMode==='discover'?renderForYou(u):'';
 const body=view==='home-attention'?attentionView:view==='home-feed'?feedView:view==='home-actions'?actionsView:forYouMode==='discover'?discover:modeCards+overview+overviewDetails;
 return `<section class="home-dashboard" data-home-view="${esc(view)}">${homeOverview?switcher:''}${homeOverview&&forYouMode==='discover'?'':header}${body}</section>`;
}

function renderMessages(u){
 const rawView=currentSubsection('messages');
 const view=guestDemo&&rawView==='messages-invites'?'messages-chats':rawView;
 return '<section class="compact-messenger">'+muraMessagePractice()+messagingDomain.render(u,{
  language:lang(),
  selectedChat,
  directTarget,
  chatDraft,
  inviteTarget,
  messageDrafts,
  guestDemo,
  view
 })+'</section>';
}

function coopDisclosure(key,title,count,body,open=false){
 return `<details class="coop-disclosure" data-coop-section="${esc(key)}"${open?' open':''}><summary><span>${esc(title)}</span>${count!==''?`<span class="coop-section-count">${esc(String(count))}</span>`:''}</summary><div class="coop-disclosure-body">${body}</div></details>`;
}

const priceActions=globalThis.FolkoopPurchaseActions;
const savings=globalThis.FolkoopSavings;
const deals=globalThis.FolkoopDeals;
const neighborhood=globalThis.FolkoopNeighborhood;
// The first screen renders an authored scenario, never a quote from the signed-in account.
globalThis.FolkoopMuraQuote=()=> {
 const sample=globalThis.FolkoopSavings.report(demoSnapshot(true).savings)?.groups.next[0];
 return sample?.mine===2000&&sample.target===8000?{amount:sample.amount,gap:sample.gap}:null;
};
let nearView=null,feedTimer,refreshFeed,digestSync,digestTimer;
window.addEventListener('storage',e=>digestSync?.(e.key));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshFeed?.();});
const feedQuotes=new WeakMap();
window.addEventListener('offline',()=>refreshFeed?.());
window.addEventListener('pageshow',()=>refreshFeed?.());
function mountNearby(user){
 clearTimeout(feedTimer);clearTimeout(digestTimer);refreshFeed=null;digestSync=null;
 const input=host.querySelector('[data-near-query]');
 if(!input||!user)return;
 const scope=guestDemo?'mura':user.id;
 if(nearView?.scope!==scope)nearView={scope,kind:'all',area:'',query:'',limit:12};
 const rootPaths=host.querySelector('.near-paths');
 const expandKinds=host.querySelector('.near-expand-kinds');
 function revealKind(){
  const item=host.querySelector('.near-filters [aria-pressed=true]');
  if(!item||expandKinds.getAttribute('aria-expanded')==='true')return;
  const strip=item.parentElement,rect=strip.getBoundingClientRect(),box=item.getBoundingClientRect();
  if(box.left<rect.left||box.right>rect.right)strip.scrollLeft+=box.left-rect.left+(box.width-rect.width)/2;
 }
 expandKinds.onclick=()=>{
  expandKinds.setAttribute('aria-expanded',String(expandKinds.getAttribute('aria-expanded')!=='true'));
  revealKind();
 };
 const state=nearView,filters=host.querySelectorAll('[data-together-kind]'),more=host.querySelector('[data-near-more]');
 const canon=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/ё/g,'е').trim();
 const items=[...host.querySelectorAll('[data-together-card]')].map(card=>({card,place:neighborhood.placeOf(card.querySelector('.near-text')?.dataset.place,guestDemo),text:canon([...card.querySelectorAll('.near-text>*')].map(el=>el.textContent).join(' '))}));
 const area=host.querySelector('[data-near-area]'),expand=host.querySelector('[data-near-expand]');
 const home=guestDemo?{district:'Olofstorp',city:'Göteborg',country:'SE'}:globalThis.FolkoopPreferences?.location?.();
 const places=neighborhood.places(items.map(x=>x.place),home,lang());
 const words=neighborhood.quick(lang());
 area.add(new Option(words[0],''));
 for(const [id,place] of places)area.add(new Option(place.label,id));
 // Keep a selected scope even if a refresh removed its last item.
 if(state.area&&!places.has(state.area))area.add(new Option(state.areaLabel,state.area));
 area.value=state.area;area.title=area.selectedOptions[0].text;
 area.onchange=()=>{
  state.area=area.value;state.areaLabel=area.selectedOptions[0].text;state.limit=12;draw();
  area.title=state.areaLabel;
 };
 expand.onclick=()=>{area.value='';area.onchange();area.focus();};
 function draw(){
  const q=canon(state.query),queryPlace=neighborhood.placeKey(q),place=places.get(state.area);
  let count=0,all=0;
  for(const {card,text,place:location} of items){
   const eligible=(state.kind==='all'||card.dataset.kind===state.kind)&&(!q||text.includes(q)||[location.city,location.district].some(x=>neighborhood.placeKey(x)===queryPlace));
   if(eligible)all++;
   card.hidden=!(eligible&&(!state.area||place?.matches(location))&&++count<=state.limit);
  }
  expand.hidden=!!count||!all;
  expand.textContent=words[4]+' · '+all;
  for(const b of filters){
   const current=b.dataset.togetherKind===state.kind;
   b.setAttribute('aria-pressed',String(current));b.classList.toggle('active',current);
  }
  revealKind();
  more.hidden=count<=state.limit;
  rootPaths.hidden=!!q||!!state.area||state.kind!=='all';
  host.querySelector('[data-near-empty]').hidden=count>0;
 }
 input.value=state.query;
 input.oninput=()=>{state.query=input.value;state.limit=12;draw();};
 for(const b of filters)b.onclick=()=>{
  state.kind=b.dataset.togetherKind===state.kind?'all':b.dataset.togetherKind;state.limit=12;draw();
 };
 more.onclick=()=>{const ix=state.limit;state.limit+=12;draw();host.querySelectorAll('[data-together-card]:not([hidden]) .near-open')[ix]?.focus();};
 host.querySelector('[data-near-reset]').onclick=()=>{state.kind='all';input.value=state.query='';area.value='';area.onchange();input.focus();};
 // Work only with cards that survived access checks and the hide/block filters.
 const demo=guestDemo,snapshot=data;
 const baseline=items.slice(),list=rootPaths.parentElement;
 const byId=new Map(baseline.map(item=>[item.card.dataset.photoItem,item]));
 const pool=snapshot.cooperations.filter(x=>byId.has(x.id));
 const preferences=globalThis.FolkoopDiscovery.read(user.id,demo);
 const watched=(snapshot.priceWatches||[]).filter(x=>x.user_id===user.id).map(x=>x.cooperation_id);
 const text=deals.words(lang()),topics=['food','home','garden','tools'];
 const toggle=document.createElement('button');
 toggle.type='button';toggle.dataset.smartFeed='';toggle.textContent=text[1];toggle.setAttribute('aria-label',text[1]);
 toggle.setAttribute('aria-controls','nearPreferences');toggle.setAttribute('aria-expanded','false');
 input.closest('.near-find').append(toggle);
 const panel=document.createElement('div');
 panel.id='nearPreferences';panel.hidden=true;
 const mode=(key,label)=>'<button data-smart-feed="'+key+'" type="button">'+esc(label)+'</button>';
 panel.innerHTML='<div>'+mode('off',words[15])+mode('on',text[1])+'</div>'+topics.map((k,i)=>mode(k,text[i+5])).join('')+'<small role="status"></small>';
 toggle.parentElement.after(panel);
 toggle.onclick=()=>{
  panel.hidden=!panel.hidden;
  toggle.setAttribute('aria-expanded',String(!panel.hidden));
 };
 panel.onkeydown=event=>{
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();toggle.click();toggle.focus();}
 };
 const current=()=>input.isConnected&&data===snapshot&&guestDemo===demo&&currentUser()?.id===user.id;
 const digestKey='folkoop-feed-reminders-v1:'+scope;
 const labels=neighborhood.reminderWords(lang());
 function readDigest(){
  try{return neighborhood.reminderState(JSON.parse(localStorage.getItem(digestKey)||'null'));}
  catch{return neighborhood.reminderState(null);}
 }
 function writeDigest(state){
  try{localStorage.setItem(digestKey,JSON.stringify(state));return true;}catch{return false;}
 }
 const settings=document.createElement('div');settings.className='digest-settings';
 settings.innerHTML='<label>'+esc(labels[0])+'<select data-digest-period>'+[0,1,7].map((n,i)=>'<option value="'+n+'">'+esc(labels[i+1])+'</option>').join('')+'</select></label>'+
  '<input type="search" maxlength="60" autocomplete="off" data-digest-query aria-label="'+esc(labels[4])+'" placeholder="'+esc(labels[4])+'">'+
  '<button type="button" data-digest-save>'+esc(labels[5])+'</button><small role="status"></small>';
 panel.append(settings);
 const frequency=settings.querySelector('select'),keyword=settings.querySelector('input'),status=settings.querySelector('small');
 function editDigest(){
  keyword.hidden=frequency.value==='0';status.textContent='';
 }
 function syncDigest(){
  const state=readDigest();
  frequency.value=String(state.days);keyword.value=state.query;editDigest();
 }
 syncDigest();frequency.onchange=editDigest;keyword.oninput=()=>{status.textContent='';};
 const digest=document.createElement('div');digest.hidden=true;digest.className='near-digest';
 digest.setAttribute('role','status');panel.after(digest);
 let shown=null;
 function clearDigest(){digest.hidden=true;digest.replaceChildren();shown=null;}
 settings.querySelector('button').onclick=()=>{
  if(!current())return;
  const state=neighborhood.reminderState({...readDigest(),days:Number(frequency.value),query:keyword.value});
  if(!writeDigest(state)){status.textContent=labels[11];return;}
  clearDigest();syncDigest();status.textContent=labels[10];personalize();
 };
 function presentDigest(){
  if(!current())return;
  const state=readDigest(),now=Date.now();
  if(!state.days||!demo&&(snapshot.muraOwner!==user.id||navigator.onLine===false||!(now>=snapshot.loadedAt&&now<snapshot.loadedAt+60000))){
   clearDigest();return;
  }
  if(!shown&&(document.hidden||input.value||nearView?.area||nearView?.kind!=='all'))return;
  const hit=neighborhood.reminderPick(pool,{state,now,user:user.id,demo,home,preferences:globalThis.FolkoopDiscovery.read(user.id,demo),
   choice:deals.prefs(user.id,demo),watched,quotes:demo?snapshot.deals||[]:quotes,processes:snapshot.allProcesses||[]},shown);
  if(!hit){clearDigest();return;}
  if(!shown&&!writeDigest({...state,last:now,seen:[...state.seen,hit.id].slice(-100)}))return;
  shown=hit.id;
  const gap=hit.gap?' · '+new Intl.NumberFormat(lang(),{maximumFractionDigits:3}).format(hit.gap/1000)+' '+hit.unit:'';
  digest.innerHTML='<button type="button" data-coop="open" data-id="'+esc(hit.id)+'"><small>'+esc(labels[hit.type]+gap)+'</small><strong>'+esc(hit.title)+'</strong></button>'+
   '<button type="button" data-digest-hide aria-label="'+esc(labels[9])+'">×</button>';
  digest.hidden=false;
  digest.lastElementChild.onclick=()=>{clearDigest();toggle.focus({preventScroll:true});};
  if(Number.isFinite(hit.until)&&hit.until-now<2147483647)digestTimer=setTimeout(()=>{if(current())clearDigest();},Math.max(1,hit.until-now+1));
 }
 function checkDigest(){
  clearTimeout(digestTimer);
  if(!readDigest().days){clearDigest();return;}
  if(navigator.locks?.request)navigator.locks.request(digestKey,presentDigest).catch(()=>{});
  else presentDigest();
 }
 digestSync=key=>{if(key===digestKey&&current()){clearDigest();syncDigest();personalize();}};
 let request=null,quotes=[];
 function personalize(){
  if(!current())return;
  clearTimeout(feedTimer);
  const choice=deals.prefs(user.id,demo),now=Date.now();
  toggle.classList.toggle('is-personal',choice.smart);
  for(const button of panel.querySelectorAll('button')){
   const key=button.dataset.smartFeed;
   button.setAttribute('aria-pressed',String(key==='on'?choice.smart:key==='off'?!choice.smart:choice.topics.includes(key)));
  }
  panel.querySelector('small').textContent=choice.persistent?'':globalThis.FolkoopDiscovery.text(11);
  const fresh=demo||navigator.onLine!==false&&snapshot.loadedAt<=now&&now<snapshot.loadedAt+60000;
  const wantsDigest=readDigest().days>0;
  if((choice.smart||wantsDigest)&&!demo&&fresh&&snapshot.muraOwner===user.id&&pool.some(x=>x.kind==='purchase')&&!request){
   // Share only within a single account snapshot; never cache prices on disk.
   if(!feedQuotes.has(snapshot))feedQuotes.set(snapshot,api.purchaseOpportunities().catch(()=>null));
   request=feedQuotes.get(snapshot);
   request.then(rows=>{
    if(current()&&Array.isArray(rows)){quotes=rows;personalize();}
   });
  }
  const feed=choice.smart?neighborhood.personal(pool,{choice,preferences,home,demo,watched,now,
   quotes:fresh?(demo?snapshot.deals:quotes)||[]:[],processes:fresh?snapshot.allProcesses||[]:[]}):null;
  const order=feed?feed.result.map(x=>byId.get(x.id)):baseline;
  const reasons=new Map(feed?.result.map(x=>[x.id,x.reason])||[]);
  for(const item of baseline){
   const reason=reasons.get(item.card.dataset.photoItem);
   const meta=item.card.querySelector('.near-text small');
   meta.querySelector('.feed-reason')?.remove();
   if(reason){
    const why=document.createElement('b');
    why.className='feed-reason';why.textContent=' · '+neighborhood.reason(lang(),reason);
    meta.append(why);
   }
  }
  if(order.some((item,i)=>item!==items[i])){
   items.splice(0,items.length,...order);
   for(const item of items)list.append(item.card);
   if(items[2])items[2].card.after(rootPaths);else list.append(rootPaths);
  }
  draw();
  const expires=Math.min(feed?.until??Infinity,demo?Infinity:snapshot.loadedAt+60000);
  checkDigest();
  if((feed||wantsDigest)&&fresh&&Number.isFinite(expires))feedTimer=setTimeout(personalize,Math.max(1,expires-now+1));
 }
 panel.onclick=event=>{
  const key=event.target.closest('button')?.dataset.smartFeed;
  if(!key||!current())return;
  const choice=deals.prefs(user.id,demo);
  if(topics.includes(key))deals.update(user.id,demo,'topic',key);
  if(choice.smart!==(key!=='off'))deals.update(user.id,demo,'smart');
  personalize();
 };
 refreshFeed=personalize;
 personalize();
}
api?.onChange(()=>{nearView=null;});
let dealLimit=6,dealOrigin=null;
api?.onChange(()=>{dealLimit=6;dealOrigin=null;});
host.addEventListener('click',event=>{
 const button=event.target.closest('[data-deal-action]');
 if(!button||!deals.route())return;
 event.stopImmediatePropagation();
 const u=currentUser();
 deals.watch();
 if(!u||busy||button.closest('[hidden]'))return;
 const {dealAction:action,value}=button.dataset;
 let result;
 if(action==='more')dealLimit+=6;
 else if(['save','hide','restore'].includes(action)){
  if(!data.deals?.some(x=>x.id===value))return;
  result=globalThis.FolkoopDiscovery.change(u.id,guestDemo,action==='restore'?'hide':action,value);
 }else{
  deals.update(u.id,guestDemo,action,value);dealLimit=6;
 }
 render();
 const status=host.querySelector('[data-deals-status]');
 if(status&&result?.limit)status.textContent=globalThis.FolkoopDiscovery.text(23);
 const focus=[...host.querySelectorAll('[data-deal-action]')].find(x=>x.dataset.dealAction===action&&x.dataset.value===value);
 (focus||host.querySelector('[data-deals-results]'))?.focus({preventScroll:true});
});
function mountPriceActions(u){
 const lot=host.querySelector('[data-price-tools]')?.dataset.lot;
 priceActions.mount(host,lot?{user:u,data,coop:data.cooperations.find(c=>c.id===lot),member:true,demo:guestDemo,language:lang()}:null,
  (ctx,offer,value)=>changePriceWatch(ctx.coop.id,offer,value));
}
function changePriceWatch(id,offer,value,previous){
 if(busy)return;
 const user=currentUser(),coop=data.cooperations.find(c=>c.id===id&&c.kind==='purchase');
 if(!user||!coop)return;
 if(guestDemo){
  priceActions.sampleWatch(user,coop,offer,value);
  // Only replace the practice panel. Rebuilding the account would reset the
  // current story reply and the member's independent price comparison.
  const tools=host.querySelector('[data-price-tools]');
  if(tools?.dataset.lot===id){
   tools.outerHTML=priceActions.render({user,coop,member:true,data,language:lang(),demo:true,escape:esc});
   mountPriceActions(user);
   host.querySelector('[data-price-action=watch]')?.focus({preventScroll:true});
  }else render();
  return;
 }
 if(!Array.isArray(data.priceWatches))return;
 run(async()=>{
  const existing=data.priceWatches.find(w=>w.user_id===user.id&&w.cooperation_id===id);
  if(previous&&previous!==existing?.watch_id)throw roundConflict();
  if(value!==null){
   const snapshot=globalThis.FolkoopVolumePrices.model({user,data,coop,member:true},true);
   if(selectedCoop!==id||!snapshot||snapshot.o.id!==offer.id||snapshot.o.updated_at!==offer.updated_at)throw roundConflict();
  }
  await api.setPriceWatch(id,offer,coop.unit,value,existing?.watch_id);
  await load();
  notice=Array.isArray(data.priceWatches)?t('saved'):t('error');
 });
}
host.addEventListener('click',e=>{
 if(e.target.closest('[data-savings-browse]')){selectedCoop=null;resetEconomicFlowState();return;}
 const b=e.target.closest('[data-price-action="dismiss"],[data-price-action="cancel"]');
 if(!b||busy)return;
 e.stopImmediatePropagation();
 if(b.dataset.priceAction==='dismiss'){priceActions.dismiss();render();}
 else changePriceWatch(b.dataset.id,null,null,b.dataset.watch);
});
function savedShortcut(u,list){
 const discovery=globalThis.FolkoopDiscovery,prefs=discovery.read(u.id,guestDemo);
 if(!prefs.saved.length||data.partialLoad?.some(x=>['blocks','fk_blocks','cooperations','fk_cooperations'].includes(x)))return '';
 const blocked=new Set(data.blocks.map(b=>b.target_id)),t=discovery.text;
 const accessible=new Map(list.filter(x=>!blocked.has(x.owner_id)&&!x.hidden&&!prefs.hidden.includes(x.id)).map(x=>[x.id,x]));
 const unread=new Map(data.activityInbox.map(x=>[x.cooperation_id,Number(x.unread_count)||0]));
 const items=[...prefs.saved].reverse().map(id=>accessible.get(id)).filter(Boolean);
 if(!items.length)return '';
 // Keep saved items reachable. Only real unread events move them to the front.
 items.sort((a,b)=>Number(!!unread.get(b.id))-Number(!!unread.get(a.id)));
 const link=x=>`<button type="button" data-home="openCoop" data-id="${esc(x.id)}"><span>${esc(x.title)}</span>${unread.get(x.id)>0?`<b>${esc(at('unread'))} · ${unread.get(x.id)}</b>`:''}</button>`;
 return `<section class="saved-shortcut" data-saved-shortcut><h3>${esc(t(0))} · ${items.length}</h3>${items.slice(0,3).map(link).join('')}${items.length>3?`<details><summary>${esc(t(0))} +${items.length-3}</summary>${items.slice(3).map(link).join('')}</details>`:''}</section>`;
}
window.addEventListener('folkoop:open-saved',()=>{
 const user=currentUser();
 if(!user||host.querySelector('dialog[open]'))return;
 const dialog=document.createElement('dialog'),title=globalThis.FolkoopDiscovery.text(0);
 dialog.className='saved-view';dialog.setAttribute('aria-label',title);
 const items=savedShortcut(user,data.cooperations);
 dialog.innerHTML=`<button type="button" aria-label="${esc(ct('back'))}" data-close-saved>×</button>`+
  (items||`<h3>${esc(title)}</h3><p>${esc(globalThis.FolkoopDiscovery.text(9))}</p>`);
 dialog.addEventListener('click',e=>{if(e.target.closest('[data-close-saved],[data-home]'))dialog.close();});
 dialog.onclose=()=>dialog.remove();
 host.append(dialog);dialog.showModal();
});
// Navigate to the live sections, without moving forms or hiding notifications.
function mountProjectIndex(){
 const title=host.querySelector('.coop-summary');
 if(!title)return;
 const nav=document.createElement('nav');
 nav.className='project-index';nav.setAttribute('aria-label',ct('projectsTitle'));
 const labels={
  ru:['Обзор','Участники','Дела','Управление'],sv:['Översikt','Deltagare','Uppgifter','Hantera'],
  en:['Overview','People','Work','Manage'],uk:['Огляд','Учасники','Справи','Керування'],
  es:['Resumen','Participantes','Tareas','Gestión'],fi:['Yleiskuva','Osallistujat','Tehtävät','Hallinta'],
  ar:['نظرة عامة','المشاركون','المهام','الإدارة'],fa:['نمای کلی','اعضا','کارها','مدیریت'],
  bs:['Pregled','Učesnici','Zadaci','Upravljanje'],so:['Dulmar','Xubnaha','Hawlaha','Maamul'],ku:['Kurte','Beşdar','Kar','Rêvebirin']
 }[lang()];
 const groups=[
  ['.coop-summary','.project-overview','.project-progress','[data-shared-progress]','[data-coop-section=activity]'],
  ['[data-coop-section=members]','.meeting-confirmations','.project-readiness'],
  ['[data-coop-section=tasks]','[data-coop-section=updates]','.room-requests','.resource-bookings'],
  ['.project-decisions','.project-documents','.project-budget','[data-coop-section=manage]','[data-coop-section=economic-flow]']
 ];
 groups.forEach((selectors,i)=>{
  const nodes=selectors.map(s=>host.querySelector(s)).filter(el=>el&&!el.closest('[hidden]'));
  if(!nodes.length)return;
  const section=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent=labels[i];section.append(summary);
  const links=document.createElement('div');
  for(const node of nodes){
   if(guestDemo&&node.dataset.coopSection==='manage')continue;
   const heading=node.querySelector(':scope > summary span')||node.querySelector('h2,h3,h4,summary');
   if(!heading)continue;
   const link=document.createElement('button');link.type='button';link.dataset.projectJump=String(i);
   link.textContent=heading.textContent.trim();
   link.dataset.destination=node.dataset.coopSection||node.classList[1]||node.classList[0];
   link.onclick=()=>{
    section.open=false;
    if(node.matches('details'))node.open=true;
    const target=node.querySelector(':scope > summary')||heading;
    if(!target.matches('summary'))target.tabIndex=-1;
    target.focus({preventScroll:true});node.scrollIntoView({block:'start',behavior:'instant'});
   };
   links.append(link);
  }
  if(!links.childElementCount)return;
  section.append(links);nav.append(section);
  summary.onclick=()=>{for(const other of nav.children)if(other!==section)other.open=false;};
 });
 nav.onkeydown=e=>{if(e.key==='Escape'){const active=nav.querySelector('details[open]');if(active){active.open=false;active.firstChild.focus();}}};
 if(nav.children.length>1){
  title.after(nav);
  const desc=title.querySelector('.coop-summary-description');
  if(desc?.textContent.trim()){
   const details=document.createElement('details'),label=document.createElement('summary');
   label.textContent=ct('description');
   details.className='project-description';details.append(label);
   title.append(details);details.append(desc);
  }
 }
}
// Same story as the authored repair update, never a production achievement.
function storyResult(x){
 if(!guestDemo||x.id!=='00000000-0000-4000-8000-000000000306'||x.status!=='done')return '';
 const result={
  ru:'Починили 11 вещей, ещё 3 проверили',en:'11 items fixed, 3 more diagnosed',
  sv:'11 saker lagade, 3 till undersökta',uk:'11 речей полагодили, ще 3 перевірили',
  es:'11 objetos reparados y 3 diagnosticados',fi:'11 tavaraa korjattiin, 3 tutkittiin',
  bs:'11 stvari popravljeno, još 3 pregledane',ar:'أصلحنا 11 غرضًا وفحصنا 3 أخرى',
  fa:'۱۱ وسیله تعمیر و ۳ وسیله دیگر عیب‌یابی شد',so:'11 shay ayaa la hagaajiyey, 3 kalena waa la baaray',
  ku:'11 tişt hatin çêkirin, 3 yên din hatin kontrolkirin'
 };
 return '<span class="story-result">'+esc(result[lang()]||result.en)+'</span>';
}
function renderCooperation(u,r){
 const projectMode=r==='projects',allowed=projectMode?['project']:['need','offer','purchase','resource','project'];
 const list=data.cooperations.filter(x=>allowed.includes(x.kind));
 const coop=list.find(x=>x.id===selectedCoop);
 const nearby=!projectMode&&!coop;
 const w=neighborhood.words(lang());
 let html=`<div class="row"><div><h2>${esc(ct(projectMode?'projectsTitle':'togetherTitle'))}</h2><p class="meta">${esc(ct(projectMode?'projectDesc':'networkDesc'))}</p></div>${guestDemo?'':`<div>${btn('refresh','refresh')}${btn('logout','out')}</div>`}</div>`;
 if(nearby){
  html='<section class="neighborhood">'+neighborhood.controls(lang(),guestDemo,esc)+
   ['purchase','resource','project','need','offer'].map(k=>`<button type="button" data-together-kind="${k}">${esc(k==='purchase'?w[14]:k==='resource'?w[13]:k==='project'?w[15]:neighborhood.quick(lang())[k==='need'?5:6])}</button>`).join('')+`</div><button type="button" class="near-expand-kinds" aria-controls="nearKinds" aria-expanded="false" aria-label="${esc(({ru:'Все категории',sv:'Alla kategorier',uk:'Усі категорії',fi:'Kaikki luokat',es:'Todas las categorías',bs:'Sve kategorije',ku:'Hemû kategorî',ar:'كل الفئات',fa:'همه دسته‌ها',so:'Dhammaan qaybaha'})[lang()]||'All categories')}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2"/></svg></button></div>`;
  html+=priceActions.inbox({data,user:u,language:lang(),escape:esc,demo:guestDemo})+'<div class="deal-links">'+deals.link(lang())+savings.link(lang())+'</div>'+savedShortcut(u,list);

 }
 if(guestDemo&&coop?.id===globalThis.FolkoopWorkshop.ids.project)return html+cbtn('back','back')+globalThis.FolkoopWorkshop.render({lang:document.documentElement.lang,escape:esc});
 if(coop){
  const membership=data.coopMembers.find(m=>m.cooperation_id===coop.id&&m.user_id===u.id);
  const member=!!membership,owner=coop.owner_id===u.id;
  const members=data.coopMembers.filter(m=>m.cooperation_id===coop.id);
  const linkedChat=data.coopChats.find(x=>x.cooperation_id===coop.id);
  const sum=coop.kind==='purchase'?globalThis.FolkoopPurchaseJourney.quantityTotal(data.commitments):0;
  const openTasks=data.projectTasks.filter(x=>x.status!=='done');
  const doneTasks=data.projectTasks.filter(x=>x.status==='done');
  const myNextTask=coop.kind!=='project'?null:guestDemo||!actionLinks
   ?openTasks.find(x=>x.assignee_id===u.id)||openTasks[0]
   :actionLinks.nextTask(openTasks,u.id,data.profile?.skills);
  const skillMatch=!guestDemo&&myNextTask&&actionLinks?.match(data.profile?.skills,myNextTask.title);
  // Mirror the database's frozen round. Editing a pledge here would discard its agreed basis.
  const frozen=coop.kind==='purchase'&&!['collecting','offer_selected'].includes(data.purchaseProcess?.[0]?.stage||'collecting');
  const stageHidden=coop.kind==='purchase'&&!member&&!data.purchaseProcess?.[0]?.stage;
  const myPendingConfirmation=coop.kind==='purchase'?data.purchaseConfirmations.find(x=>x.user_id===u.id&&x.decision==='pending'):null;
  const unreadActivity=Number(data.activityInbox.find(x=>x.cooperation_id===coop.id)?.unread_count||0);
  const prefs=globalThis.FolkoopDiscovery.read(u.id,guestDemo),dt=globalThis.FolkoopDiscovery.text,saved=prefs.saved.includes(coop.id);
  if(coop.kind==='purchase')html='';
  else if(coop.kind==='project')html=guestDemo?'':`<div class="actions">${btn('refresh','refresh')}${btn('logout','out')}</div>`;
  html+=`<div class="detail-tools" data-detail-kind="${esc(coop.kind)}">${cbtn('back','back')}
   <button type="button" data-bookmark data-discovery="save" data-id="${esc(coop.id)}" aria-pressed="${saved}" title="${esc(dt(10))}">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 3.5h12v17L12 16l-6 4.5z"/></svg><span>${esc(dt(saved?2:1))}</span></button>
   ${coop.kind==='purchase'&&!guestDemo?btn('refresh','refresh')+btn('logout','out'):''}
   <small role="status">${!prefs.persistent?esc(dt(11)):''}</small></div>`;
  html+=muraTogetherPractice(coop);
  if(forYouSelected===coop.id)html+=globalThis.FolkoopForYou.journey({coop,user:u.id,member:!!member,updates:data.coopUpdates,activity:data.coopActivity,loadedAt:guestDemo?Date.now():data.loadedAt,online:navigator.onLine,draft:forYouDrafts[coop.id]||'',demo:guestDemo,sample:forYouSamples[coop.id]||0,pending:!!forYouPending[coop.id]});
  if(!guestDemo&&coop.kind==='project'){
   html+=globalThis.FolkoopWelcome.card(coop,data.projectWelcomes);
   if(owner)html+=globalThis.FolkoopWelcome.editor(coop,data.projectWelcomes,welcomeDrafts[coop.id]);
  }
  if(!guestDemo&&!member&&!frozen&&['open','active'].includes(coop.status))html+=`<p class="notice">${esc(globalThis.FolkoopForYou.text(18))}</p>`;
  const badges=`<div class="row"><div><span class="badge">${esc(kindLabel(coop.kind))}</span> <span class="badge muted-badge">${esc(statusLabel(coop.status))}</span></div><span class="meta">${esc(coop.location_text||'')}</span></div>`;
  const lotInfo=coop.kind==='purchase'&&member;
  const description=`<p class="coop-summary-description" style="white-space:pre-wrap">${esc(coop.description)}</p>`;
  html+=`<article class="card coop-summary${coop.kind==='purchase'&&member?' lot-overview':''}">${lotInfo?'':badges}<h2>${neighborhood.storyPhoto(guestDemo,coop.id)}<span>${esc(coop.title)}${storyResult(coop)}</span></h2>${lotInfo?`<span class="lot-state">${esc([statusLabel(coop.status),coop.location_text].filter(Boolean).join(' · '))}</span>`:description}${coop.kind==='purchase'?`<details class="lot-members"><summary>${lotInfo?esc(ct('description'))+' · ':''}${esc(ct('members'))} · ${members.length}${unreadActivity?' · '+esc(at('unread'))+' '+esc(String(unreadActivity)):''}</summary>`:''}${lotInfo?badges+description:''}<div class="coop-summary-stats"><span><strong>${esc(String(members.length))}</strong><small>${esc(ct('members'))}</small></span>${coop.kind==='project'?`<span><strong>${esc(String(openTasks.length))}</strong><small>${esc(ct('todo'))}</small></span><span><strong>${esc(String(doneTasks.length))}</strong><small>${esc(ct('done'))}</small></span>`:coop.kind==='purchase'?`<span><strong>${esc(String(sum))} / ${esc(String(coop.target_quantity))}</strong><small>${esc(globalThis.FolkoopPurchaseComparison.terms(lang())[1])} · ${esc(coop.unit)}</small></span>`:`<span><strong>${esc(String(data.coopUpdates.length))}</strong><small>${esc(ct('updates'))}</small></span>`}${unreadActivity?`<span><strong>${esc(String(unreadActivity))}</strong><small>${esc(at('unread'))}</small></span>`:''}</div>${coop.kind==='purchase'?'</details>':''}${!member&&!frozen&&['open','active'].includes(coop.status)?`<div class="actions">${stageHidden?`<button class="button secondary" type="button" data-coop="join" data-id="${esc(coop.id)}">${esc(globalThis.FolkoopPurchaseJourney.joinLabel(lang()))}</button>`:cbtn('join','join',coop.id)}</div>`:''}</article>`;
  if(!guestDemo&&member&&['project','purchase'].includes(coop.kind)){
   html+=globalThis.FolkoopContributionLog.render({coop,data,user:u,language:lang(),esc,lt,ot,online:navigator.onLine,
    name:id=>(id===u.id?data.profile?.name:coopProfile(id)?.name)||ct('noProfile')});
  }
  if(actionLinks&&!guestDemo&&['project','purchase'].includes(coop.kind)&&['open','active'].includes(coop.status)){
   if(member)html+=actionLinks.focus({coop,data,owner,user:u.id,sum,openTasks,frozen,esc,ct,ht,ot});
   if(owner)html+=actionLinks.editor(coop,ct);
  }
  if(['need','offer','resource'].includes(coop.kind)){
   html+=globalThis.FolkoopDiscovery.renderPeers({coop,items:data.cooperations,blocks:data.blocks,
    hidden:globalThis.FolkoopDiscovery.read(u.id,guestDemo).hidden,kindLabel,
    loadedAt:guestDemo?Date.now():data.loadedAt,online:guestDemo||navigator.onLine,
    available:!data.partialLoad?.some(x=>['cooperations','fk_cooperations','blocks','fk_blocks'].includes(x))});
  }
  if(member&&coop.kind==='purchase'){
   const context={coop,data,user:u,member,demo:guestDemo,language:lang(),escape:esc};
   html+=globalThis.FolkoopVolumePrices.render(context)+priceActions.render(context);
   if(!guestDemo&&globalThis.FolkoopShareCalc){
    const pricing=globalThis.FolkoopVolumePrices.model(context,true);
    if(pricing?.stage==='offer_selected')html+=globalThis.FolkoopShareCalc.render(pricing.o,pricing.volume,pricing.mine,coop.unit,lang(),pricing.until);
   }
  }
  if(member&&['project','purchase'].includes(coop.kind)&&(!guestDemo||coop.kind==='purchase'||coop.id===MEETING_PROJECT))html+=globalThis.FolkoopSharedProgress.render({coop,data,user:u,members,demo:guestDemo,demoMeeting:guestDemo&&coop.id===MEETING_PROJECT,name:id=>coopProfile(id)?.name||ct('noProfile'),online:navigator.onLine});
  if(coop.kind==='purchase')html+=globalThis.FolkoopPurchaseJourney.render({coop,data,user:u,member,escape:esc,language:lang(),lifecycleText:lt,formatWhen,name:id=>coopProfile(id)?.name||ct('noProfile'),demo:guestDemo});
  if(member&&coop.kind==='purchase'){
   const args={coop,data,user:u,member,demo:guestDemo,owner,language:lang(),name:id=>coopProfile(id)?.name||ct('noProfile'),escape:esc,formatWhen};
   html+=globalThis.FolkoopPurchaseRounds.render({...args,draft:lifecycleDrafts.netPurchaseReopen});
   const comparison=globalThis.FolkoopPurchaseComparison.render(args);
   if(comparison)html+=coopDisclosure('compare',globalThis.FolkoopPurchaseComparison.label(lang()),'',comparison);
  }
  if(myNextTask&&!(guestDemo&&coop.id===MEETING_PROJECT))html+=`<aside class="coop-next-step"><span class="eyebrow">${esc(ht('nextStep'))}</span><strong>${esc(myNextTask.title)}</strong>${skillMatch?`<small class="badge">${esc(actionLinks.words()[6])} · ${esc(skillMatch)}</small>`:''}${myNextTask.details?`<p>${esc(myNextTask.details)}</p>`:''}<button type="button" class="button" data-shared-step="tasks" data-focus-next-task>${esc(ct('tasks'))} ${neighborhood.glyph('arrow')}</button></aside>`;
  if(!guestDemo&&member&&coop.kind==='project')html+=globalThis.FolkoopDecisions.renderOverview({coop,decisions:data.decisions,meeting:data.meeting,tasks:data.projectTasks,members,name:id=>coopProfile(id)?.name||ct('noProfile'),loadedAt:data.loadedAt,online:navigator.onLine,taskBases:data.taskBases});
  if(!guestDemo&&member&&coop.kind==='project')html+=globalThis.FolkoopDecisions.renderProgress({coop,user:u,tasks:data.projectTasks,taskBases:data.taskBases,roomRequests:data.roomRequests,roomRequestsError:data.roomRequestsError,resources:data.cooperations,meeting:data.meeting,loadedAt:data.loadedAt,online:navigator.onLine,name:id=>coopProfile(id)?.name||ct('noProfile')});
  if(!guestDemo&&member&&coop.kind==='project')html+=globalThis.FolkoopBudget.renderOverview({coop,snapshot:data.projectBudget,name:id=>coopProfile(id)?.name||ct('noProfile')});
  html+=renderMeetingReadiness(coop,guestDemo);
  if(coop.kind==='project'&&((!guestDemo&&member)||(guestDemo&&coop.id===MEETING_PROJECT)))html+=globalThis.FolkoopBudget.render({coop,user:u,owner,snapshot:data.projectBudget,name:id=>coopProfile(id)?.name||ct('noProfile'),demo:guestDemo,drafts:budgetDrafts[coop.id]||{},documents:data.projectDocuments});
  if(!guestDemo&&((coop.kind==='project'&&member)||(coop.kind==='resource'&&owner))){
   const policies=data.bookingPolicies,configured=new Set((policies?.rows||[]).map(p=>p.resource_id));
   const fresh=policies&&!policies.error&&!policies.stale&&Date.now()-policies.loadedAt<60000&&navigator.onLine!==false;
   const opts={coop,user:u,rows:data.roomRequests||[],error:data.roomRequestsError,resources:data.cooperations,drafts:roomDrafts,owner,member,name:id=>coopProfile(id)?.name||ct('noProfile')};
   html+=globalThis.FolkoopRooms.renderBookings({...opts,policies,histories:handoffHistories});
   html+=globalThis.FolkoopRooms.render({...opts,rows:opts.rows.filter(r=>!r.booking_policy_revision&&!configured.has(r.resource_id)),resources:opts.resources.filter(r=>!configured.has(r.id)),owner:owner&&fresh});
  }
  if(guestDemo&&coop.id===MEETING_PROJECT)html+=`<section class="card"><h3>${esc(globalThis.FolkoopRooms.text(0))}</h3><p>${esc(globalThis.FolkoopRooms.text(24))}</p><p class="meta">${esc(globalThis.FolkoopRooms.text(17))}</p></section>`;
  if(!guestDemo&&['need','project'].includes(coop.kind))html+=globalThis.FolkoopNeeds.render({coop,user:u,member,owner,snapshot:data.sharedNeed,draft:needDrafts[coop.id],name:id=>coopProfile(id)?.name||ct('noProfile')});
  if(guestDemo&&coop.id===MEETING_PROJECT)html+=`<section class="card"><h3>${esc(globalThis.FolkoopNeeds.text(0))} → ${esc(globalThis.FolkoopNeeds.text(11))}</h3><p>${esc(globalThis.FolkoopNeeds.text(12))}</p><p class="meta">${esc(globalThis.FolkoopNeeds.text(9))}</p></section>`;
  if(guestDemo&&coop.id===MEETING_PROJECT){const ot=globalThis.FolkoopMeetings.outcomeText;html+=`<section class="card meeting-outcome-story"><h3>${esc(ot(0))}</h3><p>${esc(ot(19))}</p><p class="meta">${esc(ot(9))}</p><details><summary>${esc(ot(14))}</summary><p>${esc(ot(16))}</p></details></section>`;}
  if(!guestDemo&&member&&coop.kind==='project')html+=globalThis.FolkoopMeetings.render({snapshot:data.meeting,user:u,owner,members,name:id=>coopProfile(id)?.name||globalThis.FolkoopMeetings.text(28),draft:meetingDraft?.cooperationId===coop.id?meetingDraft:null,outcomeDraft:meetingOutcomeDraft?.cooperationId===coop.id?meetingOutcomeDraft:null,repeatDraft:meetingRepeatDraft?.cooperationId===coop.id?meetingRepeatDraft:null,budget:data.projectBudget,budgetDraft:meetingBudgetDrafts[coop.id+':'+data.meeting?.terms?.version],roomRequests:data.roomRequests||[],roomRequestsError:data.roomRequestsError,resources:data.cooperations,online:navigator.onLine});
  if(myPendingConfirmation&&!globalThis.FolkoopPurchaseJourney)html+=`<aside class="coop-next-step"><span class="eyebrow">${esc(ht('nextStep'))}</span><strong>${esc(ht('confirmation'))}</strong><p>${esc(String(myPendingConfirmation.quantity||0))} ${esc(coop.unit||'')}</p></aside>`;
  if(member&&linkedChat)html+=`<div class="actions">${abtn('openLinkedChat','workChat',linkedChat.conversation_id)}${guestDemo?'':`<span class="meta">${esc(at('managedChat'))}</span>`}</div>`;
  if(member&&['project','purchase'].includes(coop.kind)){
   const economicBody=economicFlowDomain.render({user:u,coop,owner,members,flows:data.economicFlows,flowRoles:data.economicFlowRoles,createDraft:economicFlowDraft,editDrafts:economicFlowEditDrafts,roleDrafts:economicRoleDrafts,readOnly:guestDemo});
   html+=coopDisclosure('economic-flow',economicFlowDomain.text('section'),data.economicFlows.length,economicBody,economicSectionOpen);
  }
  if(member&&coop.kind==='project'&&(!guestDemo||coop.id===MEETING_PROJECT))html+=globalThis.FolkoopDecisions.render({snapshot:data.decisions,user:u,owner,organizer:coop.owner_id,name:id=>coopProfile(id)?.name||globalThis.FolkoopMeetings.text(28),tasks:data.projectTasks,taskBases:data.taskBases,drafts:decisionDrafts,project:coop.id,demo:guestDemo,active:['open','active'].includes(coop.status)});
  if(!guestDemo&&member&&coop.kind==='project')html+=globalThis.FolkoopDecisions.renderDocuments({project:coop.id,snapshot:data.projectDocuments,decisions:data.decisions,tasks:data.projectTasks,user:u,owner,members,active:['open','active'].includes(coop.status),drafts:documentDrafts,histories:documentHistories,name:id=>coopProfile(id)?.name||ct('noProfile')});
  if(owner){
   const d=coopEditDraft||{title:coop.title,description:coop.description,location:coop.location_text,status:coop.status,targetQuantity:coop.target_quantity??'',unit:coop.unit||''};
   const editBody=`<form id="netCoopEdit" class="editor card"><label>${esc(ct('title'))}<input name="title" maxlength="120" required value="${esc(d.title)}"></label><label>${esc(ct('description'))}<textarea name="description" maxlength="3000" rows="3">${esc(d.description)}</textarea></label><label>${esc(ct('location'))}<input name="location" maxlength="120" value="${esc(d.location)}"></label>${neighborhood.placeButton(lang(),esc)}<label>${esc(ct('status'))}<select name="status">${['open','active','done','cancelled'].map(s=>`<option value="${s}"${d.status===s?' selected':''}>${esc(statusLabel(s))}</option>`).join('')}</select></label>${coop.kind==='purchase'?`<label>${esc(ct('target'))}<input name="targetQuantity" type="number" min="0.001" step="0.001" required value="${esc(d.targetQuantity)}"></label><label>${esc(ct('unit'))}<input name="unit" maxlength="30" required value="${esc(d.unit)}"></label>`:''}<div class="actions"><button class="button">${esc(t('save'))}</button>${cbtn('delete','delete',coop.id)}</div></form>`;
   html+=coopDisclosure('manage',ct('edit'),'',frozen&&data.purchaseProcess?.[0]?.round_number!==undefined?'<p class="meta">'+esc(lt('frozen'))+'</p>'+cbtn('delete','delete',coop.id):editBody);
  }
  if(coop.kind==='purchase'){
   const myOffer=data.purchaseOffers.find(x=>x.provider_id===u.id);
   const chosen=data.purchaseChoice[0];
   const staleOffer=offerDraft?.cooperationId===coop.id&&(offerDraft.expectedUpdatedAt||'')!==(myOffer?.updated_at||'');
   const od=offerDraft?.cooperationId===coop.id?offerDraft:(myOffer?{cooperationId:coop.id,unitPrice:myOffer.unit_price,expectedUpdatedAt:myOffer.updated_at,priceTiers:myOffer.price_tiers||[],currency:myOffer.currency,minQuantity:myOffer.min_quantity,availableQuantity:myOffer.available_quantity??'',deliveryMode:myOffer.delivery_mode,deliveryFee:myOffer.delivery_fee,leadTimeDays:myOffer.lead_time_days,validUntil:myOffer.valid_until||'',note:myOffer.note||''}:{cooperationId:coop.id,unitPrice:'',currency:'SEK',minQuantity:'',availableQuantity:'',deliveryMode:'pickup',deliveryFee:'0',leadTimeDays:'0',validUntil:'',note:''});
   let offerBody=`<p class="meta">${esc(ot('offerHelp'))}</p><div class="draft-grid">${data.purchaseOffers.map(o=>{const p=coopProfile(o.provider_id),isChosen=chosen?.offer_id===o.id;return `<article class="card" data-review-provider="${esc(o.provider_id)}">${isChosen?`<span class="badge">${esc(ot('selected'))}</span>`:''}<h3>${esc(p?.name||ot('provider'))}</h3><p><strong>${esc(String(o.unit_price))} ${esc(o.currency)} / ${esc(coop.unit)}</strong></p>${o.price_tiers?.length?'<p class="volume-schedule">'+globalThis.FolkoopVolumePrices.schedule(o,coop.unit,lang(),esc)+'</p>':''}<p class="meta">${esc(ot('minimum'))}: ${esc(String(o.min_quantity))} ${esc(coop.unit)}${o.available_quantity!==null?` · ${esc(ot('availability'))}: ${esc(String(o.available_quantity))} ${esc(coop.unit)}`:''}</p><p class="meta">${esc(ot('delivery'))}: ${esc(ot(o.delivery_mode==='delivery'?'deliveryOnly':o.delivery_mode))}${Number(o.delivery_fee)>0?` · ${esc(String(o.delivery_fee))} ${esc(o.currency)}`:''} · ${esc(String(o.lead_time_days))} ${esc(ot('days'))}</p>${o.valid_until?`<p class="meta">${esc(ot('validUntil'))}: ${esc(o.valid_until)}</p>`:''}<p style="white-space:pre-wrap">${esc(o.note||'')}</p><div class="actions">${owner&&!frozen?(isChosen?obtn('clearOffer','clearSelection',o.id):obtn('selectOffer','selectOffer',o.id)):''}${o.provider_id!==u.id?obtn('messageProvider','messageProvider',o.provider_id)+obtn('reportOffer','reportOffer',o.id)+btn('block','block',o.provider_id):''}</div></article>`;}).join('')||`<div class="empty"><p>${esc(ot('noOffers'))}</p></div>`}</div><p class="meta">${esc(ot('notOrder'))}</p>`;
   if(frozen){
    // A provider can still withdraw before the external order, which invalidates this round.
    if(myOffer&&data.purchaseProcess[0]?.stage==='confirming')offerBody+='<div class="actions">'+obtn('withdrawOffer','withdrawOffer',myOffer.id)+'</div>';
   }else if(data.profile.listed){
    offerBody+=`<form id="netPurchaseOffer" class="editor card" data-offer-stamp="${esc(od.expectedUpdatedAt||'')}"><h3>${esc(ot('makeOffer'))}</h3>${staleOffer?`<aside role="alert">${esc(t('stale'))} <button type="button" class="button secondary" data-coop="latestOffer">${esc(t('refresh'))}</button></aside>`:''}<label>${esc(ot('unitPrice'))}<input name="unitPrice" type="number" min="0.01" step="0.01" required value="${esc(od.unitPrice)}"></label><label>${esc(ot('currency'))}<input name="currency" maxlength="3" required value="${esc(od.currency)}"></label><label>${esc(ot('minQuantity'))}<input name="minQuantity" type="number" min="0.001" step="0.001" required value="${esc(od.minQuantity)}"></label><label>${esc(ot('availableQuantity'))}<input name="availableQuantity" type="number" min="0.001" step="0.001" value="${esc(od.availableQuantity)}"></label>${data.purchaseOffers.tierSupport===false?'':globalThis.FolkoopTierEditor.render(lang(),{...od,unit:coop.unit})}<label>${esc(ot('delivery'))}<select name="deliveryMode">${['pickup','delivery','both'].map(m=>`<option value="${m}"${od.deliveryMode===m?' selected':''}>${esc(ot(m==='delivery'?'deliveryOnly':m))}</option>`).join('')}</select></label><label>${esc(ot('deliveryFee'))}<input name="deliveryFee" type="number" min="0" step="0.01" value="${esc(od.deliveryFee)}"></label><label>${esc(ot('leadTime'))}<input name="leadTimeDays" type="number" min="0" max="365" step="1" value="${esc(od.leadTimeDays)}"></label><label>${esc(ot('validUntil'))}<input name="validUntil" type="date" value="${esc(od.validUntil)}"></label><label>${esc(ot('offerNote'))}<textarea name="note" maxlength="1000" rows="3">${esc(od.note)}</textarea></label><div class="actions"><button class="button">${esc(ot('saveOffer'))}</button>${myOffer?obtn('withdrawOffer','withdrawOffer',coop.id):''}</div></form>`;
   }else{
    offerBody+=`<aside class="notice"><p>${esc(ot('profileRequired'))} <a class="text-link" href="#/me">${esc(t('profile'))}</a></p></aside>`;
   }
   html+=coopDisclosure('offers',ot('offers'),data.purchaseOffers.length,offerBody);
  }
  if(!member){
   html+=`<aside class="notice"><p>${esc(ct('memberOnly'))}</p></aside>`;
   return html;
  }
  const activityBody=`<div class="activity-list">${data.coopActivity.map(e=>`<article class="activity-item"><span class="activity-dot" aria-hidden="true"></span><div><strong>${esc(activityLabel(e,u))}</strong><p class="meta">${esc(formatWhen(e.created_at))}</p></div></article>`).join('')||`<div class="empty"><p>${esc(at('noActivity'))}</p></div>`}</div>`;
  html+=coopDisclosure('activity',at('activity'),data.coopActivity.length,activityBody);
  const membersBody=`<div class="coop-compact-list">${members.map(m=>{const p=coopProfile(m.user_id),name=m.user_id===u.id?mt('you'):(p?.name||ct('noProfile'));const remove=!frozen&&owner&&m.user_id!==u.id?cbtn('removeMember','remove',m.user_id):'';return `<article class="coop-compact-row"><div><strong>${esc(name)}</strong><span class="meta">${esc(ct(m.role==='owner'?'owner':'member'))}</span></div>${remove}</article>`;}).join('')}</div>${member&&!owner&&!frozen?`<div class="actions">${cbtn('leave','leave',coop.id)}</div>`:''}`;
  html+=coopDisclosure('members',ct('members'),members.length,membersBody);
  if(coop.kind==='purchase'){
   const mine=data.commitments.find(x=>x.user_id===u.id),cd=commitDraft.quantity!==''?commitDraft:{quantity:mine?.quantity??'',note:mine?.note||''};
   const progressBody=`<div class="coop-compact-list">${data.commitments.map(x=>{const p=coopProfile(x.user_id);return `<article class="coop-compact-row"><div><strong>${esc(x.user_id===u.id?mt('you'):(p?.name||ct('noProfile')))}</strong><span class="meta">${esc(String(x.quantity))} ${esc(coop.unit)}${x.note?' · '+esc(x.note):''}</span></div></article>`;}).join('')||`<div class="empty"><p>${esc(ct('empty'))}</p></div>`}</div>${frozen?`<aside id="netCommitment" class="notice" data-frozen-commitment><strong>${esc(lt('frozen'))}</strong>${mine?`<p>${esc(ct('commitment'))} · ${esc(mine.quantity)} ${esc(coop.unit)}</p>`:''}</aside>`:`<form id="netCommitment" class="editor card"><label>${esc(ct('commitment'))}<input name="quantity" type="number" min="0" step="0.001" required value="${esc(cd.quantity)}"></label><label>${esc(ct('commitNote'))}<input name="note" maxlength="500" value="${esc(cd.note)}"></label><div class="actions"><button class="button">${esc(ct('saveCommit'))}</button>${mine?cbtn('removeCommit','removeCommit',coop.id):''}</div></form>`}${purchaseLifecycleDomain.render(u,coop,owner,guestDemo)}`;
   html+=coopDisclosure('purchase-progress',ct('progress'),String(sum)+' '+coop.unit,progressBody);
  }
  if(coop.kind==='project'){
   const work=globalThis.FolkoopTaskWork;
   const tasksBody=`${guestDemo&&coop.id===MEETING_PROJECT?`<p>${esc(work.text(15))}</p>`:''}${guestDemo?'':`<button class="button secondary" type="button" data-coop="taskRefresh">${esc(work.text(18))}</button>`}<div class="coop-compact-list">${data.projectTasks.map(task=>{
    const p=coopProfile(task.assignee_id),canManage=owner||task.creator_id===u.id;
    const workflow=!!task.work_stage&&task.work_stage!=='legacy';
    const basis=workflow&&!guestDemo?work.renderBasis({task,state:data.taskBases,documents:data.projectDocuments,decisions:data.decisions,members,user:u,owner,active:['open','active'].includes(coop.status),name:id=>coopProfile(id)?.name||ct('noProfile'),draft:taskBasisDrafts[task.id]}):'';
    const statusForm=`<form class="netTaskStatus"><input type="hidden" name="task" value="${esc(task.id)}"><label>${esc(ct('status'))}<select name="status">${['todo','doing','done'].map(s=>`<option value="${s}"${task.status===s?' selected':''}>${esc(ct(s))}</option>`).join('')}</select></label><button class="button secondary">${esc(t('save'))}</button></form>`;
    const assignForm=`<form class="netTaskAssign"><input type="hidden" name="task" value="${esc(task.id)}"><label>${esc(workflow?work.text(17):ct('assignee'))}<select name="assignee"><option value="">${esc(ct('unassigned'))}</option>${members.map(m=>`<option value="${esc(m.user_id)}"${task.assignee_id===m.user_id?' selected':''}>${esc(m.user_id===u.id?mt('you'):(coopProfile(m.user_id)?.name||ct('noProfile')))}</option>`).join('')}</select></label><button class="button secondary">${esc(ct('assign'))}</button></form>`;
    return `<article class="coop-task-row" data-photo-task="${esc(task.id)}"${task===myNextTask?' data-next-task-row':''}><div class="coop-task-main"><span class="badge">${esc(workflow?work.label(task):ct(task.status))}</span><strong>${esc(task.title)}</strong><span class="meta">${esc(workflow&&task.work_stage==='available'?work.text(17):ct('assignee'))}: ${esc(task.assignee_id?(task.assignee_id===u.id?mt('you'):(p?.name||ct('noProfile'))):ct('unassigned'))}</span></div>${task.details?`<p>${esc(task.details)}</p>`:''}${basis}${workflow?work.render({task,user:u,organizer:coop.owner_id,name:id=>coopProfile(id)?.name||ct('noProfile'),draft:taskWorkDrafts[task.id],history:taskHistories[task.id],active:!guestDemo&&['open','active'].includes(coop.status),basisState:guestDemo?undefined:data.taskBases}):statusForm}${canManage?`${!workflow||task.work_stage==='available'?assignForm:''}${cbtn('deleteTask','deleteTask',task.id)}`:''}</article>`;
   }).join('')||`<div class="empty"><p>${esc(ct('empty'))}</p></div>`}</div><form id="netTaskCreate" class="editor card"><h3>${esc(ct('newTask'))}</h3><label>${esc(ct('taskTitle'))}<input name="title" maxlength="160" required value="${esc(taskDraft.title||'')}"></label><label>${esc(ct('taskDetails'))}<textarea name="details" maxlength="2000" rows="3">${esc(taskDraft.details||'')}</textarea></label><label>${esc(work.text(17))}<select name="assignee"><option value="">${esc(ct('unassigned'))}</option>${members.map(m=>`<option value="${esc(m.user_id)}"${taskDraft.assignee===m.user_id?' selected':''}>${esc(m.user_id===u.id?mt('you'):(coopProfile(m.user_id)?.name||ct('noProfile')))}</option>`).join('')}</select></label><p class="meta">${esc(work.text(14))}</p><button class="button">${esc(ct('saveTask'))}</button></form>`;
   html+=coopDisclosure('tasks',ct('tasks'),openTasks.length,tasksBody);
  }
  const updatesBody=`<div class="coop-compact-list">${data.coopUpdates.map(x=>{const p=coopProfile(x.author_id),canDelete=owner||x.author_id===u.id;return `<article class="coop-compact-row"><div><strong>${esc(x.author_id===u.id?mt('you'):(p?.name||ct('noProfile')))}</strong><span class="meta">${esc(formatWhen(x.created_at))}</span><p style="white-space:pre-wrap">${esc(x.body)}</p></div>${canDelete?cbtn('deleteUpdate','deleteUpdate',x.id):''}</article>`;}).join('')||`<div class="empty"><p>${esc(ct('empty'))}</p></div>`}</div><form id="netCoopUpdate" class="editor card"><label>${esc(ct('newUpdate'))}<textarea name="body" maxlength="3000" rows="3" required>${esc(coopUpdateDraft)}</textarea></label><button class="button">${esc(ct('publishUpdate'))}</button></form>`;
  html+=coopDisclosure('updates',ct('updates'),data.coopUpdates.length,updatesBody);
  return html;
 }
 if(projectMode){
   const rawView=currentSubsection('projects'),view=guestDemo&&rawView==='projects-mine'?'projects-overview':rawView;
  if(view==='projects-tasks'){
   const tasks=data.assignedTasks.filter(x=>x.assignee_id===u.id&&x.status!=='done');
   html+=`<section class="project-workspace" data-project-view="tasks"><div class="row"><h3>${esc(ct('tasks'))} <span class="badge">${tasks.length}</span></h3><span class="meta">${esc(ht('task'))}</span></div><div class="task-board">${['todo','doing'].map(status=>`<section class="task-column"><h4>${esc(ct(status))} <span class="badge">${tasks.filter(x=>x.status===status).length}</span></h4>${tasks.filter(x=>x.status===status).map(task=>{const project=list.find(x=>x.id===task.cooperation_id);return `<article class="card project-work-card"><span class="badge">${esc(ct(task.status))}</span><h3>${esc(task.title)}</h3><p>${esc(task.details||'')}</p><p class="meta">${esc(project?.title||ct('projectsTitle'))}</p>${project?cbtn('open','open',project.id):''}</article>`;}).join('')||`<p class="meta">${esc(ct('empty'))}</p>`}</section>`).join('')}</div></section>`;
   return html;
  }
  if(view==='projects-updates'){
   html+=activityDomain.renderRoomNotifications();
   html+=activityDomain.renderTaskActions();
   if(!guestDemo)html+=priceActions.inbox({data,user:u,language:lang(),escape:esc,demo:false});
   const updates=data.activityInbox.filter(x=>x.last_activity_at&&(guestDemo?x.cooperation_kind==='project':true)).sort((a,b)=>String(b.last_activity_at).localeCompare(String(a.last_activity_at)));
   html+=`<section class="project-workspace" data-project-view="updates"><h3>${esc(ct('updates'))}</h3><p class="meta">${esc(at('recentActivity'))}</p>${guestDemo?'':`<div class="updates-scope"><button type="button" data-update-scope="all" aria-pressed="true">${esc(w[11])}</button><button type="button" data-update-scope="project" aria-pressed="false">${esc(ct('projectsTitle'))}</button><a href="#/messages">${esc(st('messages'))}</a></div>`}<div class="project-timeline"><p hidden data-no-project-updates>${esc(at('noActivity'))}</p>${updates.map(x=>{const line=activityLabel({actor_id:x.last_actor_id,event_type:x.last_event_type,label:x.last_label},u);return `<article class="card project-work-card" data-update-kind="${esc(x.cooperation_kind)}"><time class="meta" datetime="${esc(x.last_activity_at)}">${esc(formatWhen(x.last_activity_at))}</time><div class="row"><h3>${esc(x.cooperation_title)}</h3>${Number(x.unread_count||0)?`<span class="net-count">${esc(String(x.unread_count))}</span>`:''}</div><p>${esc(line)}</p>${abtn('openNotify','openActivity',x.cooperation_id)}</article>`;}).join('')||`<div class="empty"><p>${esc(at('noActivity'))}</p></div>`}</div></section>`;
   return html;
  }
 }
 if(projectMode&&!guestDemo&&actionLinks)html+=actionLinks.organizer(data,u.id,esc,ct);
 const kind=projectMode?'project':coopDraft.kind;
 const needs=!projectMode&&!guestDemo?globalThis.FolkoopNeeds.template():'';
 const rawListView=projectMode?currentSubsection('projects'):'',view=guestDemo&&rawListView==='projects-mine'?'projects-overview':rawListView;
 const memberIds=projectMode?new Set(data.coopMembers.filter(m=>m.user_id===u.id).map(m=>m.cooperation_id)) : new Set();
 const displayList=projectMode&&view==='projects-mine'?list.filter(x=>x.owner_id===u.id||memberIds.has(x.id)):list;
 const formDraft=projectMode&&coopDraft.repeat?{}:coopDraft;
 const repeatWords=!projectMode&&coopDraft.repeat&&kind==='purchase'?globalThis.FolkoopPurchaseJourney.receiptWords(lang()):null;
 const createForm=guestDemo||!coopCreateOpen||projectMode!==(coopDraft.kind==='project')?'':`<form id="netCoopCreate" class="editor card"><h3>${esc(repeatWords?repeatWords[4]:ct('newCoop'))}</h3>${repeatWords?`<p class="meta" data-repeat-info>${esc(repeatWords[5])}</p>`:''}${projectMode?`<input type="hidden" name="kind" value="project">`:`<label>${esc(ct('kind'))}<select name="kind">${['need','offer','purchase','resource'].map(k=>`<option value="${k}"${kind===k?' selected':''}>${esc(kindLabel(k))}</option>`).join('')}</select></label>`}<label>${esc(ct('title'))}<input name="title" maxlength="120" required value="${esc(formDraft.title||'')}"></label><label>${esc(ct('description'))}<textarea name="description" maxlength="3000" rows="3">${esc(formDraft.description||'')}</textarea></label><label>${esc(ct('location'))}<input name="location" maxlength="120" value="${esc(formDraft.location||'')}"></label>${neighborhood.placeButton(lang(),esc)}<div data-purchase-fields ${kind==='purchase'?'':'hidden'}><label>${esc(ct('target'))}<input name="targetQuantity" type="number" min="0.001" step="0.001" value="${esc(formDraft.targetQuantity||'')}"></label><label>${esc(ct('unit'))}<input name="unit" maxlength="30" value="${esc(formDraft.unit||'')}"></label><p class="meta">${esc(ct('purchaseHelp'))}</p></div><button class="button">${esc(repeatWords?repeatWords[7]:ct('newCoop'))}</button>${repeatWords?`<button type="button" class="button secondary" data-coop="discardRepeat">${esc(ct('back'))}</button>`:''}</form>`;
 if(nearby){
  const limited=data.partialLoad?.some(x=>['blocks','fk_blocks','cooperations','fk_cooperations'].includes(x));
  const ordered=limited?[]:neighborhood.order(list,globalThis.FolkoopDiscovery.read(u.id,guestDemo),data.blocks,guestDemo);
  const unread=new Map(data.activityInbox.map(a=>[a.cooperation_id,Number(a.unread_count)||0]));
  // Only the illustrative account has a frozen, verified example in this view.
  const sample=guestDemo?savings.report(data.savings)?.groups.next[0]:null;
  const rows=ordered.map(x=>`<article class="card" data-photo-item="${esc(x.id)}" data-together-card data-kind="${esc(x.kind)}"${guestDemo&&['need','offer','project'].includes(x.kind)?` data-demo-story="${esc(x.kind)}"`:''}>${
   neighborhood.row(x,{lang:lang(),demo:guestDemo,estimate:sample?.id===x.id?sample:null,e:esc,label:kindLabel(x.kind),unread:unread.get(x.id),status:statusLabel(x.status)})
  }</article>`);
  const aside=neighborhood.routes(lang(),esc);
  return html+createForm+'<div class="near-list">'+rows.slice(0,3).join('')+aside+rows.slice(3).join('')+'</div>'+neighborhood.footer(lang(),esc)+needs+
   (guestDemo?'':'<div class="near-account">'+btn('refresh','refresh')+btn('logout','out')+'</div><p class="meta">'+esc(ct('localBelow'))+'</p>')+'</section>';
 }
 html+=createForm+`<div class="draft-grid">${displayList.map(x=>{const unread=Number(data.activityInbox.find(a=>a.cooperation_id===x.id)?.unread_count||0);return `<article class="card" data-photo-item="${esc(x.id)}" data-together-card data-kind="${esc(x.kind)}"${guestDemo&&['need','offer','project'].includes(x.kind)?` data-demo-story="${esc(x.kind)}"`:''}><div class="row"><span><span class="badge">${esc(kindLabel(x.kind))}</span> <span class="badge muted-badge">${esc(statusLabel(x.status))}</span></span>${unread?`<span class="net-count">${esc(String(unread))}</span>`:''}</div><h3>${neighborhood.storyPhoto(guestDemo,x.id)}<span>${esc(x.title)}${storyResult(x)}</span></h3><details class="compact-description"><summary>${esc(ct('description'))}</summary><p>${esc(x.description)}</p></details><p class="meta">${esc(x.location_text||'')}</p>${cbtn('open','open',x.id)}</article>`;}).join('')||`<div class="empty"><p>${esc(ct('empty'))}</p></div>`}</div>`+(guestDemo?'':`<p class="meta">${esc(ct('localBelow'))}</p>`);
 return html;
}

// A background render must not detach a story button between pointerdown and click.
// Account changes and route changes still take effect immediately.
let storyPress=null;
host.addEventListener('pointerdown',event=>{
 if(!event.isPrimary||event.button!==0||!event.target.closest?.('#accountStories button'))return;
 const control=new AbortController();
 const release=setTimeout(()=>finish({}),5000);
 const press={user:currentUser()?.id,hash:location.hash,demo:guestDemo,redraw:false};
 storyPress=press;
 function finish(e){
  if(e.pointerId!=null&&e.pointerId!==event.pointerId)return;
  clearTimeout(release);
  control.abort();
  if(storyPress!==press)return;
  storyPress=null;
  if(press.redraw)setTimeout(render,0);
 }
 for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,finish,{capture:type!=='blur',signal:control.signal});
});
function render(){
 if(storyPress&&storyPress.user===currentUser()?.id&&storyPress.hash===location.hash&&storyPress.demo===guestDemo){
  storyPress.redraw=true;return;
 }
 const showSavings=!!currentUser()&&savings.route();
 const showDeals=!!currentUser()&&deals.route();
 const r=route(),hasUser=!!currentUser(),relevant=['settings','me','people','communities','messages','together','projects'].includes(r)||(r==='home'&&hasUser),localMyPlace=['me','together','projects'].includes(r)&&!hasUser&&!guestDemo&&showLocalGuest;host.hidden=!relevant||localMyPlace;
 document.body.classList.toggle('network-login-open',!!(api?.enabled&&r==='me'&&!hasUser&&!guestDemo&&!showLocalGuest));
 document.body.classList.toggle('guest-preview-open',!!(guestDemo&&relevant));
 const guestNetworkRoute=guestDemo&&['home','me','people','communities','messages','together','projects'].includes(r);
 document.getElementById('workspace').hidden=!!(showDeals||guestNetworkRoute||((api?.enabled||guestDemo)&&(['people','communities','messages'].includes(r)||(r==='home'&&hasUser)||(['home','me'].includes(r)&&hasUser)||(r==='me'&&!hasUser&&!showLocalGuest))));
 // Separate local drafts from sign-in and the account, without hiding an active editor.
 const foldDrafts=api?.enabled&&!hasUser&&!showLocalGuest&&['together','projects'].includes(r);
 if(foldDrafts||(!showSavings&&['home','me'].includes(r)&&hasUser&&!guestDemo)){
  const local=document.getElementById('workspace');local.hidden=false;
  if(!local.querySelector(':scope > .private-device-space')){
   const pane=document.createElement('details');pane.className='compact-section private-device-space';
   const summary=document.createElement('summary');summary.textContent=t('localTitle');pane.append(summary);
   pane.open=!!local.querySelector('#draftForm');while(local.firstChild)pane.append(local.firstChild);local.append(pane);
  }
 }
 syncBadges();
 if(documentNotificationJump&&documentNotificationJump.project===selectedCoop&&!busy){
  const jump=documentNotificationJump;documentNotificationJump=null;
  const card=document.getElementById('project-document-'+jump.document);
  if(card){card.tabIndex=-1;card.focus({preventScroll:true});card.scrollIntoView({block:'start',behavior:'instant'});}
 }
 if(roomNotificationJump&&roomNotificationJump.target===selectedCoop&&!busy){
  const jump=roomNotificationJump;roomNotificationJump=null;
  const input=[...host.querySelectorAll('.netRoomAction input[name="id"],.netBookingAction input[name="id"]')].find(x=>x.value===jump.request);
  const row=input?.closest('article');
  if(row){row.tabIndex=-1;row.focus({preventScroll:true});row.scrollIntoView({block:'center',behavior:'instant'});}
 }
 if(localMyPlace){
  const pane=document.querySelector('#workspace > .private-device-space');
  if(pane)pane.open=true;
 }
 if(!relevant||localMyPlace)return;host.lang=lang();host.dir=document.documentElement.dir||'ltr';
 if(!api?.enabled&&!guestDemo){host.innerHTML=`<aside class="notice"><strong>${esc(t('title'))}</strong><p>${esc(configError?t('error'):t('off'))}</p></aside>`;return;}
 let html='';const u=currentUser();
 if(!u&&r==='settings'){html='';}
 else if(!u){
  let accountEntry=false;try{accountEntry=sessionStorage.getItem('folkoop-entry-mode-v1')==='account';}catch{}
  const fast=neighborhood.quick(lang());
  const loginText=k=>accountEntry?(k==='login'?fast[12]:accountEntryText(k)):t(k);
  const launch=globalThis.FolkoopLaunchView;
  const entryHint=launch&&r==='together'&&!emailLink&&!codeRequested?({
   ru:'Войди, чтобы посмотреть закупку. Участие нужно подтвердить отдельно.|Войди, чтобы сравнить цены и скидки рядом.|Показать пример с Мурой',
   sv:'Logga in för att se inköpet. Du väljer själv om du vill delta.|Logga in för att jämföra priser och rabatter nära dig.|Visa ett exempel med Mura',
   en:'Sign in to see the purchase. You choose whether to join.|Sign in to compare nearby prices and discounts.|See an example with Mura',
   uk:'Увійди, щоб побачити закупівлю. Участь підтверджується окремо.|Увійди, щоб порівняти ціни та знижки поруч.|Приклад з Мурою',
   fi:'Kirjaudu nähdäksesi yhteisoston. Osallistuminen vahvistetaan erikseen.|Kirjaudu vertailemaan lähialueen hintoja ja alennuksia.|Näytä Muran esimerkki',
   es:'Entra para ver la compra. Tú decides si te unes.|Entra para comparar precios y descuentos cerca de ti.|Ver un ejemplo con Mura',
   bs:'Prijavi se da vidiš kupovinu. Samostalno potvrđuješ učešće.|Prijavi se i uporedi cijene i popuste u blizini.|Primjer s Murom',
   ar:'سجل الدخول لرؤية الشراء الجماعي. المشاركة تتطلب تأكيدًا منفصلًا.|سجل الدخول لمقارنة الأسعار والخصومات القريبة.|شاهد مثالًا مع مورا',
   fa:'برای دیدن خرید وارد شوید. شرکت در خرید تأیید جداگانه می‌خواهد.|برای مقایسه قیمت‌ها و تخفیف‌های نزدیک وارد شوید.|مشاهده نمونه با مورا',
   so:'Gal si aad u aragto iibka. Adiga ayaa go’aansanaya ka qaybgalka.|Gal si aad isu barbar dhigto qiimaha iyo dhimista kuu dhow.|Arag tusaale Mura la socda',
   ku:'Ji bo dîtina kirînê têkeve. Tu bi xwe beşdariyê piştrast dikî.|Têkeve da ku bihayên nêzîk û daxistinan bidî ber hev.|Mînaka Mûra bibîne'
  })[lang()]?.split('|'):null;
  const intro=(entryHint?'<p data-tg-intro>'+esc(entryHint[launch==='purchase'?0:1])+'</p><button type="button" class="text-button" data-tg-example>'+esc(entryHint[2])+'</button>':'')+(accountEntry?'':'<p class="pilot-login-intro">'+esc(t('invite'))+'</p>');
  const termsUrl=lang()==='sv'?api.policy.termsUrlSv:api.policy.termsUrlEn;
  const telegramButton=api.telegramOAuthEnabled?`<button type="button" class="button secondary" data-auth="telegram">${esc(telegramCopy()[0])}</button><small>${esc(telegramCopy()[1])}</small>`:'';
  const policyBlock=`<div class="pilot-policy"><label class="checkbox policy-consent"><input type="checkbox" name="policyAccepted"${policyAccepted?' checked':''}><span>${esc(t('policyAccept'))}</span></label><p class="pilot-policy-links"><a class="text-link" target="_blank" rel="noopener noreferrer" href="${esc(termsUrl)}">${esc(t('termsLink'))}</a><span aria-hidden="true">·</span><a class="text-link" target="_blank" rel="noopener noreferrer" href="${esc(lang()==='sv'&&api.policy.privacyUrlSv?api.policy.privacyUrlSv:api.policy.privacyUrl)}">${esc(t('privacyLink'))}</a><span class="policy-version">v1 · 29.09.2026</span></p></div>`;
  const inviteField=`<label>${esc(t('inviteCode'))}<input name="inviteCode" autocomplete="off" minlength="0" maxlength="120" value="${esc(pilotInvite)}" aria-describedby="pilotInviteHint"></label><p id="pilotInviteHint" class="meta pilot-field-hint">${esc(fast[13])}</p>`;
  const emailStart=`<label>${esc(loginText('email'))}<input type="email" name="email" maxlength="254" autocomplete="email" required value="${esc(email)}"></label><button name="operation" value="code" class="${codeRequested?'button secondary':'button'}">${esc(linkText(0))}</button>${codeRequested?`<p role="status">${esc(linkText(1))}</p>`:''}`;
  const emailCodeOnly=`<div class="pilot-login-step"><label>${esc(t('code'))}<input name="code" inputmode="numeric" autocomplete="one-time-code" minlength="6" maxlength="10" value="${esc(otpCode)}"></label><button name="operation" value="verify" class="button">${esc(t('verify'))}</button></div>`;
  const emailFinish=`<div class="pilot-login-step"><label>${esc(t('code'))}<input name="code" inputmode="numeric" autocomplete="one-time-code" minlength="6" maxlength="10" value="${esc(otpCode)}"></label>${inviteField}${policyBlock}<button name="operation" value="verify" class="button">${esc(t('verify'))}</button></div>`;
  if(emailLink){
   html=`<section class="pilot-login-shell"><h2>${esc(t('login'))}</h2>${emailLinkIdentity?`<p>${esc(linkText(2))} <strong>${esc(emailLinkIdentity.email)}</strong></p><form id="netEmailLink" class="editor card">${inviteField}${policyBlock}<button class="button">${esc(t('verify'))}</button></form>`:`<p role="status">${esc(emailLink.error?linkText(3):busy?t('loading'):'')}</p>${!emailLink.error?`<button type="button" class="button" data-email-link-retry>${esc(authRecoveryText(3))}</button>`:''}`}<button type="button" class="text-button" data-email-link-cancel>${esc(emailLink.error?linkText(0):linkText(4))}</button></section>`;
  }else if(api.googleOAuthEnabled||api.telegramOAuthEnabled){
   html=`<section class="pilot-login-shell"><h2>${esc(loginText('login'))}</h2>${intro}<form id="netLogin" class="editor card pilot-login-card">${inviteField}${policyBlock}${telegramButton}${api.googleOAuthEnabled?`<button type="button" class="button pilot-google" data-auth="google">${esc(t('google'))}</button>`:''}<details class="pilot-alt-auth"${emailOpen||codeRequested?' open':''}><summary>${esc(t('email'))}</summary><div class="pilot-alt-auth-body">${emailStart}${codeRequested?emailCodeOnly:''}</div></details></form><button type="button" class="text-button pilot-local-toggle" data-net="localGuest">${esc(loginText('localContinue'))}</button></section>`;
  }else{
   html=`<section class="pilot-login-shell"><h2>${esc(loginText('login'))}</h2>${intro}<form id="netLogin" class="editor card pilot-login-card">${emailStart}${codeRequested?emailFinish:''}</form><button type="button" class="text-button pilot-local-toggle" data-net="localGuest">${esc(loginText('localContinue'))}</button></section>`;
  }
 }
 else if(showDeals){
  const city=globalThis.FolkoopPreferences?.location?.()?.city||document.getElementById('locationLabel')?.textContent?.trim()||(guestDemo?'Göteborg':'');
  html=deals.render({rows:data.deals,pending:!guestDemo&&data.deals===undefined?t('busy'):'',loadedAt:data.dealsAt,demo:guestDemo,lang:lang(),escape:esc,user:u.id,city,back:ct('togetherTitle'),refresh:t('refresh'),limit:dealLimit});
 }
 else if(showSavings){
  html=savings.render({rows:data.savings,pending:!guestDemo&&data.savings===undefined?t('busy'):'',loadedAt:data.savingsAt,demo:guestDemo,lang:lang(),escape:esc,profile:t('profile'),refresh:t('refresh')});
 }
 else if(r==='home'||r==='me'){html=profileDomain.render(u,{profileDraft,guestDemo})+savings.link(lang())+(guestDemo?`<details class="for-you-demo" data-home-section="for-you"><summary>✦ ${esc(globalThis.FolkoopForYou.text(0))}</summary>${renderForYou(u)}</details>`+muraHomeDomain.render(u,{compact:true}):globalThis.FolkoopPublicProfile.editor(u.id,publicPageDraft||publicPageState,data.profile)+globalThis.FolkoopPublicProfile.render(Object.fromEntries(Object.entries(publicPageState?.content||{}).filter(([key])=>['thoughts','resources','ideas','achievements'].includes(key))),{identity:false})+renderHome(u)+(r==='me'?globalThis.FolkoopExchange.render({rows:data.cooperations,user:u,draft:exchangeDraft,packet:exchangePacket,readback:exchangeReadback,changes:exchangeChanges,hasBaseline:!!exchangeBaseline,error:exchangeError,input:exchangeInput}):''));}
 else if(r==='settings'){html=guestDemo?'':profileDomain.render(u,{profileDraft,settings:true})+profileDomain.renderExportReport(exportReport);}
 else if(r==='messages'){
  html=renderMessages(u);
  if(!guestDemo&&actionLinks&&selectedChat&&data.chatMembers.some(m=>m.conversation_id===selectedChat&&m.user_id===u.id))html+=actionLinks.discussion(ct,esc);
 }
 else if(r==='together'||r==='projects'){html=renderCooperation(u,r);}
 else if(r==='people'){
  html=guestDemo?renderMuraPeople(u):`<div class="row"><h2>${esc(t('directory'))}</h2><div>${btn('refresh','refresh')}${btn('logout','out')}</div></div><div class="draft-grid">${data.directory.map(p=>`<article class="card" data-photo-person="${esc(p.id)}"><h3>${esc(p.name)}</h3><p>${esc(p.skills)}</p><p>${esc(p.about)}</p>${p.id!==u.id?btn('block','block',p.id):''}</article>`).join('')||esc(t('empty'))}</div>`;
 }else if(r==='communities'){
  html=communitiesDomain.render(u,{selected,groupDraft,postDrafts,guestDemo});
 }
 if(!showSavings&&u&&!guestDemo&&['me','home'].includes(r))html=priceActions.inbox({data,user:u,language:lang(),escape:esc,overview:true})+html;
  const demoBanner='';
 const meetingScope=(!guestDemo&&selectedCoop&&u)?r+':'+u.id+':'+selectedCoop:'';
 const sameMeeting=!!meetingScope&&host.dataset.meetingScope===meetingScope;
 const keepProgress=sameMeeting&&host.querySelector('.progress-breakdown')?.open;
 const meetingOpen={};
 if(sameMeeting){
  for(const id of ['netMeetingTerms','netMeetingRepeat']){
   const pane=host.querySelector('#'+id)?.closest('details');
   if(pane)meetingOpen[id]=pane.open;
  }
 }
 const homeScope=['home','me'].includes(r)&&u?`home:${u.id}`:'';
 const openProfileEditors=homeScope&&host.dataset.homeScope===homeScope?['.profile-editor','.public-profile-editor','.public-preview'].filter(selector=>host.querySelector(selector)?.open):[];
 const openHomeSections=homeScope&&host.dataset.homeScope===homeScope?[...host.querySelectorAll('details[data-home-section][open]')].map(el=>el.dataset.homeSection):[];
 // Preserve the search caret across a pending list refresh.
 const sameList=u&&nearView?.scope===(guestDemo?'mura':u.id)&&r==='together'&&!selectedCoop;
 const oldSearch=sameList&&host.querySelector('[data-near-query]');
 const caret=oldSearch&&oldSearch===document.activeElement?[oldSearch.selectionStart,oldSearch.selectionEnd]:null;
 const access=u?'yes':'no';
 if(document.body.dataset.savedAccess!==access){
  document.body.dataset.savedAccess=access;window.dispatchEvent(new CustomEvent('folkoop:saved-access'));
 }
 const showStories=!showSavings&&!showDeals&&u&&['home','me'].includes(r);
 if(u&&['me','home'].includes(r)&&!showSavings&&!showDeals)html='<div class="near-profile-route"><a href="#/together">'+neighborhood.glyph('arrow')+esc(neighborhood.words(lang())[6])+'</a></div>'+html;
 if(showStories)html='<section id="accountStories"></section>'+html;
 // Keep only active file controls through this synchronous redraw.
 const photoEdits=host.querySelectorAll(".member-photo[data-photo-edit]");
 host.innerHTML=demoBanner+muraProfilePractice(r)+muraCenterPractice(r)+html+`<p id="netStatus" role="status" aria-live="polite">${busy&&!guestDemo&&!notice?esc(t('busy')):esc(notice)}</p>`;
 host.querySelectorAll('form[id^="netPurchase"],[data-coop="resetConfirmation"]').forEach(el=>{el.dataset.roundStamp=purchaseStamp();});
 globalThis.FolkoopPurchaseJourney.watchEstimate();
 globalThis.FolkoopPurchaseComparison.watch();
 for(const filter of host.querySelectorAll('[data-update-scope]'))filter.onclick=()=>{
  const scope=filter.dataset.updateScope;
  for(const item of host.querySelectorAll('[data-update-kind]'))item.hidden=scope!=='all'&&scope!==item.dataset.updateKind;
  for(const item of host.querySelectorAll('[data-update-scope]'))item.setAttribute('aria-pressed',String(item===filter));
  const empty=host.querySelector('[data-no-project-updates]');
  if(empty)empty.hidden=scope==='all'||!!host.querySelector('[data-update-kind="project"]');
 };
 if(host.querySelector('[data-detail-kind="project"]'))mountProjectIndex();
 const progressPane=host.querySelector('.progress-breakdown');
 if(keepProgress&&progressPane)progressPane.open=true;
 globalThis.FolkoopVolumePrices.watch();
 globalThis.FolkoopContributionLog.mount(host);
 savings.watch();deals.watch();mountNearby(u);
 telegramPanel(u,r);
 if(u&&!guestDemo&&r==='settings')globalThis.FolkoopNetworkProfile.mountArchive(host);
 if(u&&!guestDemo)mountProfileEditor(host.querySelector('#netProfile'));
 if(u&&!guestDemo&&api?.user()?.id===u.id)globalThis.FolkoopTaskWork?.mountFeedback?.(host,api,u.id,data,selectedCoop);
 if(u&&!guestDemo&&api?.user()?.id===u.id)globalThis.FolkoopPhotos?.mount(host,api,u.id,data,selectedCoop,lang(),photoEdits);
 for(const button of host.querySelectorAll('[data-place-tag]')){
  const field=button.form.elements.location;
  const tagged=()=>{
   const value=field.value.trim(),tag=button.dataset.placeTag;
   if(!value||neighborhood.placeKey(value)===neighborhood.placeKey(tag.split(' · ')[0]))return tag;
   return value.includes('·')?'':value+' · '+tag;
  };
  const sync=()=>{const value=tagged();button.hidden=!value||value.length>field.maxLength;};
  field.addEventListener('input',sync);sync();
  button.onclick=()=>{
   const value=tagged();
   if(!value||value.length>field.maxLength)return;
   field.value=value;
   field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();
  };
 }
 if(caret){
  const next=host.querySelector('[data-near-query]');
  next?.focus({preventScroll:true});next?.setSelectionRange(...caret);
 }
 mountPriceActions(u);
 globalThis.FolkoopStories.mount(showStories?{container:host.querySelector('#accountStories'),api,user:u.id,demo:guestDemo,cooperations:data.cooperations||[],members:data.coopMembers||[],profiles:data.directory||[],contactIds:(data.chatMembers||[]).filter(m=>m.user_id!==u.id&&data.chats.some(c=>c.kind==='direct'&&c.id===m.conversation_id)).map(m=>m.user_id),
  onOpen:id=>run(async()=>{if(selectedCoop!==id)resetEconomicFlowState();selectedCoop=id;const target=data.cooperations.find(x=>x.id===id);navigateNetwork(target?.kind==='project'?'#/projects':'#/together');await load();notice='';}),
  onReply:async id=>{if(guestDemo){const chat=data.chats.find(c=>c.kind==='direct'&&data.chatMembers.some(m=>m.conversation_id===c.id&&m.user_id===id));if(!chat)throw new Error('UNAVAILABLE');selectedChat=chat.id;}else selectedChat=await api.startDirect(id);navigateNetwork('#/messages');await load();render();}
 }:null);
 // Resolve notification targets in the newly rendered DOM, including read-only tasks.
 if(meetingBudgetNoticeJump===selectedCoop&&!busy&&r==='projects'){
  meetingBudgetNoticeJump=null;
  const target=host.querySelector('.meeting-confirmations');
  if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});}
 }
 if(contributionNoticeJump&&contributionNoticeJump.project===selectedCoop&&!busy&&r==='projects'){
  const jump=contributionNoticeJump;contributionNoticeJump=null;
  const target=[...host.querySelectorAll('.budget-contribution')].find(el=>el.dataset.contributionRow===jump.contribution)||host.querySelector('.project-budget');
  if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'center',behavior:'instant'});}
 }
 if(taskNotificationJump&&taskNotificationJump.project===selectedCoop&&!busy&&r==='projects'){
  const jump=taskNotificationJump;taskNotificationJump=null;
  const target=document.getElementById('task-basis-'+jump.task)||[...host.querySelectorAll('input[name="task"]')].find(x=>x.value===jump.task);
  const row=target?.closest('article');
  if(row){
   for(let parent=row.parentElement;parent&&parent!==host;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
   row.tabIndex=-1;row.focus({preventScroll:true});row.scrollIntoView({block:'center',behavior:'instant'});
  }
 }
 for(const selector of openProfileEditors){const pane=host.querySelector(selector);if(pane)pane.open=true;}
 host.dataset.homeScope=homeScope;
 host.dataset.meetingScope=meetingScope;
 // Persist explicit open/closed choices for the same project across refreshes,
 // without transferring them to another project or user.
 for(const id of ['netMeetingTerms','netMeetingRepeat']){
  if(!Object.prototype.hasOwnProperty.call(meetingOpen,id))continue;
  const pane=host.querySelector('#'+id)?.closest('details');
  if(pane)pane.open=meetingOpen[id];
 }
 for(const el of host.querySelectorAll('details[data-home-section]'))el.open=openHomeSections.includes(el.dataset.homeSection);
 host.classList.toggle('guest-demo',guestDemo);
 if(guestDemo){
  host.querySelectorAll('form').forEach(form=>{form.hidden=true;form.setAttribute('aria-hidden','true');});
  host.querySelectorAll('[data-coop-section="manage"]').forEach(x=>x.hidden=true);
  host.querySelectorAll('[data-net="refresh"]').forEach(b=>b.hidden=true);
  host.querySelectorAll('[data-net="logout"]').forEach(b=>{b.textContent=ht('demoExit');b.hidden=r!=='me';b.disabled=false;b.removeAttribute('aria-disabled');});
  const keep='[data-digest-save],[data-digest-hide],[data-smart-feed],.near-expand-kinds,[data-project-jump],[data-near-expand],[data-practice-start],[data-practice-compare],[data-near-more],[data-near-reset],[data-together-kind],[data-deal-action],[data-price-action],[data-volume-pick],[data-volume-mode],[data-share-step],[data-feedback],[data-workshop],[data-for-you-wish],[data-for-you-back],[data-for-you-sample],[data-discovery],[data-shared-step],[data-purchase-jump],[data-home="openCoop"],[data-home="openCommunity"],[data-net="open"],[data-net="back"],[data-net="openChat"],[data-net="backChats"],[data-net="logout"],[data-coop="open"],[data-coop="back"],[data-coop="openLinkedChat"],[data-coop="openNotify"]';
  const practice='[data-mura-answer],[data-mura-center-answer],[data-mura-profile-return],[data-mura-message-return],[data-mura-center-return],[data-mura-together-return]';
  // Stories own their local-only Mura actions; keep those controls usable.
  host.querySelectorAll('button').forEach(b=>{if(!b.matches(keep)&&!b.matches(practice)&&!b.closest('#accountStories'))b.hidden=true;});
 }
 // Busy may add a temporary restriction, but never erase a domain-disabled
 // state (stale/offline/role/meeting conditions) when busy becomes false.
 if(!guestDemo&&busy)host.querySelectorAll('button').forEach(b=>{b.disabled=true;});
 if(!showSavings&&!showDeals&&!guestDemo&&currentUser()&&liveRefreshAt){const freshness=document.createElement('p');freshness.className='meta';freshness.setAttribute('role','status');freshness.textContent=liveRefreshError?t('error'):t('refresh')+' · '+new Date(data.loadedAt||liveRefreshAt).toLocaleTimeString();host.prepend(freshness);}
 if(!showSavings&&!showDeals&&!guestDemo&&data.partialLoad?.length){const warning=document.createElement('p');warning.className='notice';warning.setAttribute('role','status');warning.textContent=t('error');host.prepend(warning);}
 if(forYouFocus===selectedCoop&&!busy){const panel=host.querySelector('.for-you-journey');if(panel){forYouFocus=null;panel.tabIndex=-1;panel.focus({preventScroll:true});panel.scrollIntoView({block:'start',behavior:'instant'});}}
 syncBadges();
 observeVisibleMessages();
 if(!guestDemo&&r==='messages'&&messageScrollTarget===selectedChat){messageScrollTarget=null;queueMicrotask(()=>host.querySelector('[data-message-id]:last-child')?.scrollIntoView({block:'end',behavior:'instant'}));}
 queueMicrotask(()=>window.dispatchEvent(new CustomEvent('folkoop:network-rendered',{detail:{route:r,guestDemo}})));
}
let messageObserver=null,readTimer=null,readEpoch=0,seenMessages=new Set(),loadedMessageChat=null,messageScrollTarget=null;
api?.onChange(()=>{loadedMessageChat=null;messageScrollTarget=null;seenMessages.clear();readEpoch++;messageObserver?.disconnect();clearTimeout(readTimer);});
function observeVisibleMessages(){
 messageObserver?.disconnect();clearTimeout(readTimer);
 const epoch=++readEpoch,chat=selectedChat,uid=api?.user()?.id;
 if(guestDemo||route()!=='messages'||!chat||!uid||document.visibilityState!=='visible'||!globalThis.IntersectionObserver)return;
 const visible=new Set();
 const flush=async()=>{
  if(epoch!==readEpoch||document.visibilityState!=='visible'||selectedChat!==chat||api.user()?.id!==uid)return;
  const ids=[...visible].filter(id=>!seenMessages.has(chat+':'+id)).slice(0,100);if(!ids.length)return;
  try{
   const result=await api.markChatRead(chat,ids);
   if(epoch!==readEpoch||api.user()?.id!==uid||chat!==selectedChat)return;
   ids.forEach(id=>seenMessages.add(chat+':'+id));
   const inbox=data.chatInbox.find(x=>x.conversation_id===chat);
   if(inbox&&Number.isFinite(Number(result?.unread_count)))inbox.unread_count=Number(result.unread_count);
   syncBadges();
  }catch{/* Leave unread state intact; a later render/visibility change retries. */}
 };
 messageObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){const id=entry.target.dataset.messageId;if(entry.isIntersecting)visible.add(id);else visible.delete(id);}
  clearTimeout(readTimer);readTimer=setTimeout(flush,300);
 },{threshold:0.1});
 host.querySelectorAll('[data-message-id]').forEach(el=>{if(el.dataset.messageAuthor!==uid)messageObserver.observe(el);});
}
document.addEventListener('visibilitychange',observeVisibleMessages);
let meetingDraft=null;
let meetingOutcomeDraft=null,meetingRepeatDraft=null;
let decisionDrafts={};
let budgetDrafts={},budgetRequests={},contributionNoticeJump=null,meetingBudgetDrafts={},meetingBudgetNoticeJump=null;
api?.onChange(()=>{budgetDrafts={};budgetRequests={};contributionNoticeJump=null;meetingBudgetDrafts={};meetingBudgetNoticeJump=null;});
let documentDrafts={},documentHistories={};
let taskWorkDrafts={};
let taskBasisDrafts={};
let welcomeDrafts={};
let taskHistories={};
let needDrafts={};
let handoffHistories={};
let roomDrafts={};
let roomNotificationJump=null;
let documentNotificationJump=null;
let taskNotificationJump=null;
// Required data fails closed; unrelated failures remain visible without hiding the active section.
async function loadAccountSections(client,currentRoute){
 const names=['profile','communities','memberships','directory','blocks','chats','chatMembers','chatInvites','visibleProfiles','cooperations','cooperationMembers','cooperationChats','chatInbox','activityInbox','homePosts','assignedTasks','myPurchaseConfirmations','purchaseProcesses','myTaskResults'];
 const required=new Set(['profile',...({messages:['chats','chatMembers','chatInvites','visibleProfiles','blocks'],communities:['communities','memberships'],people:['directory','blocks'],projects:['cooperations','cooperationMembers'],together:['cooperations','cooperationMembers']}[currentRoute]||[])]);
 const failed=[];
 const values=await Promise.all(names.map(async name=>{
  try{const rows=await client[name]();if(rows?.coverage&&rows.coverage.coverage!=='visible-query-complete')failed.push(name);return rows;}catch(error){
   if(required.has(name)||['AUTH_REQUIRED','STALE','POLICY_REQUIRED','INVITE_REQUIRED'].includes(error.code))throw error;
   failed.push(name);return [];
  }
 }));
 return {values,failed};
}
function purchaseStamp(process=data.purchaseProcess?.[0]){
 return JSON.stringify([process?.cooperation_id,process?.stage,process?.round_number,process?.round_token,process?.proposal_token]);
}
function roundConflict(){return Object.assign(new Error('VERSION_CONFLICT'),{code:'VERSION_CONFLICT'});}
async function load(){
 const v=version,u=currentUser();if(!u)return;
 if(guestDemo){data=demoSnapshot();return;}
 const incomingAction=actionLinks?.pending();
 if(incomingAction&&!selectedCoop&&['home','me','projects','together'].includes(route())&&!deals.route()&&!savings.route()){
  actionLinks.consume();
  resetEconomicFlowState();selectedCoop=incomingAction.id;
  const destination=incomingAction.kind==='project'?'#/projects':'#/together';
  if(location.hash!==destination)navigateNetwork(destination);
 }
 // Read only the account's own snapshot on demand. No saved public profile
 // content, stale fallback, ledger or request for every purchase.
 // Undefined means no result yet. Null is reserved for an actual failed request.
 data.savings=undefined;
 data.deals=undefined;
 const view=deals.route()?'deals':savings.route()?'savings':null;
 if(view){
  const current=()=>v===version&&currentUser()?.id===u.id&&(view==='deals'?deals:savings).route();
  const started=Date.now();
  render();
  try{
   const rows=await (view==='deals'?api.purchaseOpportunities():api.myPurchaseSavings());
   if(!current())return;
   data[view]=rows??null;
   data[view+'At']=started;
  }catch(error){
   if(!current())return;
   data[view]=null;
   throw error;
  }
  return;
 }
 api.takeCoverageWarnings?.();
 // Read the process on both sides of the detail requests. A restart during
 // loading must never attach a new consent token to an old price or unit.
 const observedId=['projects','together'].includes(route())&&selectedCoop;
 const knownKind=data.cooperations?.find(c=>c.id===observedId)?.kind;
 const observed=observedId&&(!knownKind||knownKind==='purchase')?(await api.purchaseProcess(observedId))[0]:null;
 const [sectionLoad,priceWatches]=await Promise.all([loadAccountSections(api,route()),api.myPriceWatches().catch(error=>{
  if(['AUTH_REQUIRED','STALE','POLICY_REQUIRED','INVITE_REQUIRED'].includes(error.code))throw error;
  return undefined;
 })]);
 if(priceWatches===undefined)sectionLoad.failed.push('priceWatches');
 if(['home','me','settings'].includes(route())){
  let page=null;
  try{page=await api.myPublicPage();}catch{sectionLoad.failed.push('publicPage');}
  if(v!==version||currentUser()?.id!==u.id)throw Object.assign(new Error('STALE'),{code:'STALE'});
  publicPageState=page;
 }
 const [profile,groups,memberships,directory,blocks,chats,chatMembers,chatInvites,chatProfiles,cooperations,coopMembers,coopChats,chatInbox,activityInbox,homePosts,assignedTasks,myConfirmations,allProcesses,myTaskResults]=sectionLoad.values;
 const posts=route()==='communities'&&selected&&memberships.some(m=>m.community_id===selected&&!m.banned)?await api.posts(selected):[];
 const ownChatMember=route()==='messages'&&selectedChat&&chatMembers.find(m=>m.conversation_id===selectedChat&&m.user_id===u.id);
 const searchAnchor=searchMessageTarget?.chat===selectedChat?searchMessageTarget:null;searchMessageTarget=null;
 const chatPage=ownChatMember?(searchAnchor?await api.chatMessageContext(selectedChat,searchAnchor.id):await api.chatMessagePage(selectedChat)):{messages:[],hasMore:false,before:null};
 const chatMessages=chatPage.messages;
 if(selectedChat!==loadedMessageChat)messageScrollTarget=selectedChat;
 loadedMessageChat=selectedChat;
 if(v!==version)throw Object.assign(new Error('STALE'),{code:'STALE'});
 const ownCoopMember=['projects','together'].includes(route())&&selectedCoop&&coopMembers.find(m=>m.cooperation_id===selectedCoop&&m.user_id===u.id);
 const selectedCooperation=['projects','together'].includes(route())&&selectedCoop&&cooperations.find(x=>x.id===selectedCoop);
 const [coopUpdates,projectTasks,commitments,coopActivity]=ownCoopMember?await Promise.all([
  api.cooperationUpdates(selectedCoop),
  selectedCooperation?.kind==='project'?api.projectTasks(selectedCoop):Promise.resolve([]),
  selectedCooperation?.kind==='purchase'?api.purchaseCommitments(selectedCoop):Promise.resolve([]),
  api.cooperationActivity(selectedCoop)
 ]):[[],[],[],[]];
 if(ownCoopMember){
  const inbox=activityInbox.find(x=>x.cooperation_id===selectedCoop);
  if(Number(inbox?.unread_count||0)>0){await api.markCooperationRead(selectedCoop);inbox.unread_count=0;}
 }
 const isPurchase=selectedCooperation?.kind==='purchase';
 const [purchaseOffers,purchaseChoice,purchaseConfirmations]=isPurchase?await Promise.all([
  api.purchaseOffers(selectedCoop),api.purchaseChoice(selectedCoop),ownCoopMember?api.purchaseConfirmations(selectedCoop):[]
 ]):[[],[],[]];
 let purchaseRounds;
 if(isPurchase&&ownCoopMember&&observed?.round_number!==undefined){
  try{
   const archive=await api.purchaseRounds(selectedCoop);
   purchaseRounds=archive.coverage?.coverage==='visible-query-complete'?archive:null;
  }catch(error){
   if(['STALE','AUTH_REQUIRED'].includes(error.code))throw error;
   purchaseRounds=null;
  }
 }
 const purchaseProcess=isPurchase?await api.purchaseProcess(selectedCoop):[];
 const latest=purchaseProcess[0];
 if(isPurchase&&(latest?.round_number!==undefined||observed?.round_number!==undefined)&&
    (observedId!==selectedCoop||purchaseStamp(observed||null)!==purchaseStamp(latest||null)||observed?.updated_at!==latest?.updated_at))throw roundConflict();
 const economicFlows=ownCoopMember&&['project','purchase'].includes(selectedCooperation?.kind)?await api.economicFlows(selectedCoop):[];
 const economicFlowRoles=economicFlows.length?await api.economicFlowRoles(economicFlows.map(x=>x.id)):[];
 let roomNotifications=[],roomNotificationsError=false;
 let contributionNotices;
 let meetingBudgetNotices;
 try{meetingBudgetNotices=await api.meetingBudgetNotices();if(!meetingBudgetNotices||!Array.isArray(meetingBudgetNotices.rows))throw new Error('INVALID_RESPONSE');meetingBudgetNotices.loadedAt=Date.now();}catch{meetingBudgetNotices={error:true};}
 try{contributionNotices=await api.contributionNotices();if(!contributionNotices||!Array.isArray(contributionNotices.rows))throw new Error('INVALID_RESPONSE');contributionNotices.loadedAt=Date.now();}catch{contributionNotices={error:true};}
 try{roomNotifications=await api.roomNotificationInbox();}catch{roomNotificationsError=true;}
 let meetingActions=[],meetingActionsError=false;
 try{meetingActions=await api.meetingActionInbox();}catch{meetingActionsError=true;}
 let meetingRoomAlerts=[],meetingRoomAlertsError=false;
 try{meetingRoomAlerts=await api.meetingRoomAlerts();}catch{meetingRoomAlertsError=true;}
 let meetingReminders=[],meetingRemindersError=false;
 let documentNotifications=[],documentNotificationsError=false;
 let taskBasisNotifications=[],taskBasisNotificationsError=false,taskBasisNotificationsLoadedAt=null;
 try{taskBasisNotifications=await api.taskBasisNotifications();taskBasisNotificationsLoadedAt=Date.now();}catch{taskBasisNotificationsError=true;}
 try{documentNotifications=await api.documentRevisionNotifications();}catch{documentNotificationsError=true;}
 try{meetingReminders=await api.meetingReminderInbox();}catch{meetingRemindersError=true;}
 let roomRequests=[],roomRequestsError=false,bookingPolicies=null;
 if((ownCoopMember&&selectedCooperation?.kind==='project')||(selectedCooperation?.kind==='resource'&&selectedCooperation.owner_id===u.id)){
  try{bookingPolicies={rows:await api.bookingPolicies(),loadedAt:Date.now(),error:false};}catch{bookingPolicies={error:true};}
  try{roomRequests=await api.roomRequests(selectedCoop,selectedCooperation.kind==='resource');}catch{roomRequestsError=true;}
 }
 let sharedNeed=null;
 if(ownCoopMember&&['need','project'].includes(selectedCooperation?.kind)){
  try{sharedNeed=await api.sharedNeed(selectedCoop,selectedCooperation.kind==='need');}catch{sharedNeed={error:true};}
 }
 let taskActions=[],taskActionsError=false;
 try{taskActions=await api.taskActionInbox();}catch{taskActionsError=true;}
 let decisions=null;
 let projectDocuments=null;
 let taskBases=null;
 let projectWelcomes;
 let projectBudget=null;
 try{projectWelcomes={rows:await api.projectWelcomes(),loadedAt:Date.now()};}catch{projectWelcomes={error:true};}
 if(ownCoopMember&&selectedCooperation?.kind==='project'){
  try{projectBudget=await api.projectBudget(selectedCoop);if(!projectBudget||Array.isArray(projectBudget))throw new Error('INVALID_RESPONSE');projectBudget.loadedAt=Date.now();}catch{projectBudget={error:true};}
  try{taskBases={rows:await api.taskBases(selectedCoop),loadedAt:Date.now()};}catch{taskBases={error:true};}
  try{decisions=await api.projectDecisions(selectedCoop);}catch{decisions={error:true};}
  try{projectDocuments={rows:await api.projectDocuments(selectedCoop)};
   try{projectDocuments.consents=await api.documentConsents(selectedCoop);projectDocuments.consentsLoadedAt=Date.now();}catch{projectDocuments.consentsError=true;}
  }catch{projectDocuments={error:true};}
 }
 let meeting=null;
 if(ownCoopMember&&selectedCooperation?.kind==='project'){
  try{meeting=await api.meetingSnapshot(selectedCoop);if(!meeting||Array.isArray(meeting))throw new Error('INVALID_RESPONSE');meeting.loadedAt=Date.now();
   if(selectedCooperation.owner_id===u.id){
    try{meeting.reminderLog=await api.meetingReminderLog(selectedCoop);}catch{meeting.reminderLog={error:true};}
    try{meeting.history=await api.meetingHistory(selectedCoop);}catch{meeting.history={error:true};}
   }
   try{meeting.outcome=await api.meetingOutcomeSnapshot(selectedCoop);if(!meeting.outcome||Array.isArray(meeting.outcome)||meeting.outcome.version!==meeting.terms?.version)throw new Error('INVALID_RESPONSE');}catch{meeting.outcome={error:true};}
  }
  catch{meeting={error:true};}
 }
 if(v!==version)throw Object.assign(new Error('STALE'),{code:'STALE'});
 if(purchaseStamp()!==purchaseStamp(latest||null))lifecycleDrafts={};
 data={partialLoad:[...new Set([...sectionLoad.failed,...(api.takeCoverageWarnings?.()||[])])],chatHasMore:chatPage.hasMore,chatBefore:chatPage.before,profile:profile[0]||{},groups,memberships,directory,blocks,posts,homePosts,chats,chatMembers,chatInvites,chatProfiles,chatMessages,chatInbox,cooperations,coopMembers,coopChats,coopActivity,activityInbox,assignedTasks,myConfirmations,allProcesses,myTaskResults,coopUpdates,projectTasks,commitments,purchaseOffers,purchaseChoice,purchaseProcess,purchaseConfirmations,purchaseRounds,economicFlows,economicFlowRoles,meeting,decisions,taskActions,taskActionsError,sharedNeed,roomRequests,roomRequestsError,bookingPolicies,roomNotifications,roomNotificationsError,meetingRoomAlerts,meetingRoomAlertsError};
 data.priceWatches=priceWatches;
 data.meetingActions=meetingActions;data.meetingActionsError=meetingActionsError;
 data.meetingReminders=meetingReminders;data.meetingRemindersError=meetingRemindersError;
 data.loadedAt=Date.now();data.muraOwner=u.id;liveRefreshError=false;
 if(forYouPending[selectedCoop]&&data.coopUpdates.some(x=>x.id===forYouPending[selectedCoop]))delete forYouPending[selectedCoop];
 data.projectDocuments=projectDocuments;
 data.taskBases=taskBases;
 data.projectWelcomes=projectWelcomes;
 data.projectBudget=projectBudget;
 data.contributionNotices=contributionNotices;
 data.meetingBudgetNotices=meetingBudgetNotices;
 data.documentNotifications=documentNotifications;data.documentNotificationsError=documentNotificationsError;
 data.taskBasisNotifications=taskBasisNotifications;data.taskBasisNotificationsError=taskBasisNotificationsError;data.taskBasisNotificationsLoadedAt=taskBasisNotificationsLoadedAt;
}
let routeLoadPending=false;
function loadCurrentRoute(){
 if(busy){routeLoadPending=true;return;}
 routeLoadPending=false;
 if(currentUser())run(async()=>{await load();notice='';});else render();
}
async function run(fn){
 if(busy)return;busy=true;host.querySelectorAll('button').forEach(b=>b.disabled=true);
 // Session restoration may start before the shell applies the saved language.
 notice='';
 if(!guestDemo){const status=host.querySelector('#netStatus');if(status)status.textContent=t('busy');}
 try{await fn();}catch(e){
  if(e.code==='VERSION_CONFLICT'&&selectedCoop&&!guestDemo&&data.cooperations?.some(c=>c.id===selectedCoop&&c.kind==='purchase')){
   lifecycleDrafts={};
   try{await load();}catch{data.loadedAt=0;} // Only refresh. Never retry a decision.
  }
  notice=e.code==='EMAIL_DELIVERY_UNKNOWN'?authRecoveryText(4):e.code==='EMAIL_RATE_LIMIT'?authRecoveryText(0):e.code==='AUTH_RATE_LIMIT'?t('limit'):e.code==='AUTH_SERVER'?authRecoveryText(1):e.code==='AUTH_CONNECTION'?authRecoveryText(2):e.code==='AUTH_LINK_EXPIRED'?linkText(3):e.code==='MESSAGE_UNCONFIRMED'?(uncertainMessageCopy[lang()]||uncertainMessageCopy.en):t(({AUTH_REQUIRED:'auth',INVITE_REQUIRED:'inviteRequired',POLICY_REQUIRED:'policyRequired',VERSION_CONFLICT:'stale',PROFILE_REQUIRED:'profile',DENIED:'denied',RATE_LIMIT:'limit',INVALID_INPUT:'invalid',STALE:'stale'})[e.code]||'error');}
 finally{busy=false;if(routeLoadPending)loadCurrentRoute();else render();}
}
host.addEventListener('input',e=>{
 const f=e.target.form;if(!f)return;const v=Object.fromEntries(new FormData(f));
 if(f.id==='netExchange'){exchangeDraft=exchangeForm(f);exchangePacket=null;exchangeError='';host.querySelector('[data-net="exchangeDownload"]')?.setAttribute('disabled','');}
 if(f.id==='netExchangeRead'&&e.target.name==='json'){
  exchangeInput=v.json||'';exchangeReadback=null;exchangeChanges=null;exchangeError='';
  f.querySelector('[data-exchange-file]').value='';
  f.parentElement.querySelectorAll('.exchange-preview,[data-exchange-diff]').forEach(x=>x.remove());
 }
 if(f.classList.contains('netWelcome'))welcomeDrafts[v.project]={...v,enabled:v.enabled==='on'};
 if(f.classList.contains('netMeetingBudget'))meetingBudgetDrafts[selectedCoop+':'+v.version]=Object.fromEntries(Object.entries(v).filter(([key])=>key.startsWith('need_')).map(([key,value])=>[key.slice(5),value]));
 if(f.classList.contains('netBudget')){
  const key=f.dataset.action+':'+f.dataset.target;
  (budgetDrafts[selectedCoop]||={})[key]=v;
 }
 if(f.classList.contains('netProjectDocument')){const key=selectedCoop+':'+(f.dataset.document||'new');documentDrafts[key]={...documentDrafts[key],...v,tasks:new FormData(f).getAll('tasks')};}
 if(f.classList.contains('netHandoff'))roomDrafts['handoff:'+v.request+':'+f.dataset.action]={...v};
 if(f.classList.contains('netBookingPolicy'))roomDrafts['booking-policy:'+v.resource]={...v};
 if(f.classList.contains('netBookingAction')){const key=f.dataset.new?'booking-new:'+v.project+':'+v.resource:'booking:'+v.id;roomDrafts[key]={...roomDrafts[key],...v};}
 if(f.classList.contains('netRoomAction')){const key=f.dataset.new?'new:'+v.project:v.id;const old=roomDrafts[key];roomDrafts[key]={...old,...v};if(f.dataset.new&&old?.resource!==v.resource)delete roomDrafts[key].id;}
 if(f.id==='netNeedResponse')needDrafts[selectedCoop]={interested:v.interested==='on',can_help:v.can_help==='on',preferences:v.preferences||''};
 if(f.classList.contains('netTaskWork'))taskWorkDrafts[v.task]={note:v.note||''};
 if(f.classList.contains('netTaskBasis'))taskBasisDrafts[v.task]={...v,signers:new FormData(f).getAll('signers')};
 if(f.classList.contains('netDecision')){
  const key=selectedCoop+':'+f.dataset.operation+':'+(f.dataset.decision||'');
  const prior=decisionDrafts[key];
  decisionDrafts[key]={...prior,...v};
  if(f.dataset.operation==='objection')decisionDrafts[key].id=v.id||prior?.id||'';
 }
 if(f.id==='netMeetingTerms')meetingDraft={...v,cooperationId:selectedCoop};
 if(f.id==='netMeetingOutcome')meetingOutcomeDraft={...v,cooperationId:selectedCoop};
 if(f.id==='netMeetingRepeat')meetingRepeatDraft={...v,cooperationId:selectedCoop};
 if(f.id==='netPublicProfile'){publicPageDraft=globalThis.FolkoopPublicProfile.readForm(f);const preview=f.querySelector('[data-public-preview]');if(preview)preview.innerHTML=globalThis.FolkoopPublicProfile.render(globalThis.FolkoopPublicProfile.project(publicPageDraft.content,publicPageDraft.visible));}
 if(f.id==='netProfile'){
  if(!profileDraft)profileBase=profileForms.get(f);
  profileDraft={...v,listed:v.listed==='on'};
 }
 if(f.id==='netGroup')groupDraft=v;
 if(f.id==='netPost')postDrafts[selected]=v.body;
 if(f.id==='netLogin'){email=v.email||'';otpCode=v.code||'';pilotInvite=v.inviteCode||'';policyAccepted=v.policyAccepted==='on';}
 if(f.id==='netEmailLink'){pilotInvite=v.inviteCode||'';policyAccepted=v.policyAccepted==='on';}
 if(f.id==='netDirect')directTarget=v.other||'';
 if(f.id==='netNewChat'){const fd=new FormData(f);chatDraft={title:String(fd.get('title')||''),members:fd.getAll('members').map(String)};}
 if(f.id==='netChatInvite')inviteTarget=v.user||'';
 if(f.id==='netMessage')messageDrafts[selectedChat]=v.body||'';
 if(f.id==='netCoopCreate'){coopDraft={repeat:!!coopDraft.repeat&&v.kind==='purchase',fromPurchase:coopDraft.fromPurchase,kind:v.kind||'project',title:v.title||'',description:v.description||'',location:v.location||'',targetQuantity:v.targetQuantity||'',unit:v.unit||''};if(e.target.name==='kind')render();}
 if(f.id==='netCoopEdit')coopEditDraft={title:v.title||'',description:v.description||'',location:v.location||'',status:v.status||'open',targetQuantity:v.targetQuantity||'',unit:v.unit||''};
 if(f.id==='netCoopUpdate')coopUpdateDraft=v.body||'';
 if(f.id==='netForYouContribution')forYouDrafts[selectedCoop]=v.body||'';
 if(f.id==='netTaskCreate')taskDraft={title:v.title||'',details:v.details||'',assignee:v.assignee||''};
 if(f.id==='netCommitment')commitDraft={quantity:v.quantity||'',note:v.note||''};
 if(f.id==='netEconomicFlowCreate')economicFlowDraft={kind:v.kind||'service',summary:v.summary||''};
 if(f.classList.contains('netEconomicFlowEdit'))economicFlowEditDrafts[f.dataset.flow]={stage:v.stage||'planning',summary:v.summary||''};
 if(f.classList.contains('netEconomicRoleAdd'))economicRoleDrafts[f.dataset.flow]={user:v.user||'',role:v.role||'contributor'};
 if(f.id==='netPurchaseOffer')offerDraft={cooperationId:selectedCoop,expectedUpdatedAt:f.dataset.offerStamp,priceTiers:globalThis.FolkoopTierEditor.read(f),unitPrice:v.unitPrice||'',currency:(v.currency||'').toUpperCase(),minQuantity:v.minQuantity||'',availableQuantity:v.availableQuantity||'',deliveryMode:v.deliveryMode||'pickup',deliveryFee:v.deliveryFee||'0',leadTimeDays:v.leadTimeDays||'0',validUntil:v.validUntil||'',note:v.note||''};
 if(e.target.matches('[data-explain-receipt]'))e.target.setCustomValidity(
  Array.from(e.target.value.trim()).length<10?globalThis.FolkoopPurchaseJourney.receiptWords(lang())[3]:'');
 if(f.id?.startsWith('netPurchase')&&f.id!=='netPurchaseOffer')lifecycleDrafts[f.id]=v;
});
// File contents stay in this tab. The selected file is never sent with a request.
host.addEventListener('change',async e=>{
 const input=e.target;if(!input.matches('[data-exchange-file]')||guestDemo||busy)return;
 const owner=currentUser()?.id,file=input.files?.[0];if(!owner||!file)return;
 const valid=()=>input.isConnected&&input.files?.[0]===file&&owner===currentUser()?.id&&!guestDemo&&!busy;
 try{
  if(file.size>800000)throw Error('INVALID_EXCHANGE');
  const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
  if(!valid())return;
  // Validate before the textarea can normalize or truncate the file.
  globalThis.FolkoopExchange.parse(raw);
  input.form.elements.namedItem('json').value=raw;
  input.form.requestSubmit();
 }catch{
  if(!valid())return;
  exchangeInput='';exchangeReadback=null;exchangeChanges=null;exchangeError='INVALID';render();
 }
});
host.addEventListener('submit',e=>{e.preventDefault();if(guestDemo){guestRequireAccount();return;}const f=e.target,values=Object.fromEntries(new FormData(f)),op=e.submitter?.value;
 const priceTiers=f.id==='netPurchaseOffer'&&f.querySelector('[data-tier-editor]')?globalThis.FolkoopTierEditor.validate(f,lang()):undefined;
 if(priceTiers===null)return;
 run(async()=>{
  const proc=data.purchaseProcess?.[0],round=proc?.round_number===undefined?undefined:proc.round_token??null;
  if(f.id.startsWith('netPurchase')&&f.dataset.roundStamp!==purchaseStamp())throw roundConflict();
  if(f.id==='netPurchaseReopen'){
   const coop=data.cooperations.find(row=>row.id===selectedCoop&&row.kind==='purchase');
   if(!coop||coop.owner_id!==currentUser()?.id||!globalThis.FolkoopPurchaseRounds.canReopen({coop,data,online:navigator.onLine})){
    await load();notice=t('stale');return;
   }
   await api.reopenPurchaseRound(selectedCoop,round,values.deadline,values.selectionReason);lifecycleDrafts={};await load();notice=t('saved');return;
  }
  const purchaseAction={netPurchaseStart:'start',netPurchaseOrdered:'order',netPurchaseConfirm:'reply'}[f.id];
  if(purchaseAction||f.id==='netCommitment'){
   const coop=data.cooperations.find(row=>row.id===selectedCoop&&row.kind==='purchase');
   if(!coop||!globalThis.FolkoopPurchaseJourney.fresh(data)){
    await load();notice=globalThis.FolkoopSharedProgress.text(4);return;
   }
   if(purchaseAction){
    const reason=globalThis.FolkoopPurchaseJourney.guard(data,coop,null,lang())[purchaseAction];
    if(purchaseAction==='reply'&&!['yes','no'].includes(op))return;
    const mayDecline=purchaseAction==='reply'&&op==='no'&&globalThis.FolkoopPurchaseJourney.canDecline(data,coop,currentUser()?.id);
    if(reason&&!mayDecline){notice=reason;return;}
   }
  }
  if(f.id==='netExchange'){
   exchangeDraft=exchangeForm(f);exchangePacket=null;exchangeError='';
   try{exchangePacket=globalThis.FolkoopExchange.build({rows:data.cooperations,user:currentUser(),...exchangeDraft,loadedAt:data.loadedAt});exchangeLoadedAt=data.loadedAt;exchangeOwner=currentUser()?.id;}catch{exchangeError=Date.now()-data.loadedAt>=60000?'STALE':'INVALID';}return;
  }
  if(f.id==='netExchangeRead'){
   exchangeInput=values.json||'';exchangeReadback=null;exchangeChanges=null;exchangeError='';
   try{
    const packet=globalThis.FolkoopExchange.parse(exchangeInput);
    if(exchangeBaseline)exchangeChanges=globalThis.FolkoopExchange.compare(exchangeBaseline,packet);
    exchangeBaseline=packet;exchangeReadback=packet;
   }catch{exchangeError='INVALID';}
   return;
  }

  if(f.classList.contains('netMeetingBudget')){
   const key=selectedCoop+':'+values.version;
   const choices=Object.fromEntries(Object.entries(values).filter(([name])=>name.startsWith('need_')).map(([name,value])=>[name.slice(5),value]));
   meetingBudgetDrafts[key]=choices;
   try{await api.saveMeetingBudget(selectedCoop,values.version,Object.entries(choices).filter(([,mode])=>mode).map(([need,mode])=>({need,mode})));}
   catch(e){if(['MEETING_VERSION_CONFLICT','BUDGET_CONFLICT'].includes(e.code)){delete meetingBudgetDrafts[key];await load();notice=globalThis.FolkoopBudget.text(42);return;}throw e;}
   delete meetingBudgetDrafts[key];await load();notice=t('saved');return;
  }
  if(f.classList.contains('netBudget')){
   const project=selectedCoop,action=f.dataset.action,key=action+':'+f.dataset.target;
   const v={...values};
   (budgetDrafts[project]||={})[key]=values;
   if(['need','pledge','expense'].includes(action))v.amount=globalThis.FolkoopBudget.amount(v.amount);
   // Keep the request ID across uncertain network failures, including a page reload of data.
   // A changed form is a different request; the server rejects stale state transitions.
   if(action==='terms'){const [document,revision]=String(v.document_choice||'').split(':');v.document=document;v.document_revision=revision;}
   const fingerprint=JSON.stringify(v),requestKey=project+':'+key;
   let request=budgetRequests[requestKey];
   if(request?.uncertain&&request.fingerprint!==fingerprint){
    // Resolve the previous command before accepting changed financial input.
    budgetDrafts[project][key]={...request.values};await load();notice=globalThis.FolkoopBudget.text(42);return;
   }
   if(!request||request.fingerprint!==fingerprint)request=budgetRequests[requestKey]={id:crypto.randomUUID(),fingerprint,values:{...values}};
   try{await api.budgetAction(project,request.id,action,v);}
   catch(e){if(e.code==='BUDGET_CONFLICT'){delete budgetRequests[requestKey];await load();notice=globalThis.FolkoopBudget.text(42);return;}request.uncertain=['NETWORK','REQUEST_FAILED','INVALID_RESPONSE'].includes(e.code);throw e;}
   delete budgetDrafts[project][key];delete budgetRequests[requestKey];
   await load();notice=t('saved');return;
  }
  if(f.classList.contains('netWelcome')){
   try{await api.saveProjectWelcome(values.project,{...values,enabled:values.enabled==='on'});}
   catch(e){if(e.code==='WELCOME_CONFLICT'){delete welcomeDrafts[values.project];await load();notice=globalThis.FolkoopWelcome.text(11);return;}throw e;}
   delete welcomeDrafts[values.project];await load();notice=t('saved');return;
  }
  if(f.classList.contains('netTaskBasis')||f.classList.contains('netTaskBasisConsent')){
   try{
    if(f.classList.contains('netTaskBasis')){
     const draft=taskBasisDrafts[values.task]={...values,signers:new FormData(f).getAll('signers')};
     await api.saveTaskBasis(draft);delete taskBasisDrafts[values.task];
    }else await api.respondTaskBasis(values.task,values.revision,op==='yes');
   }catch(e){
    if(['TASK_BASIS_CONFLICT','INVALID_BASIS_LINK','INVALID_SIGNER','TASK_BASIS_CLOSED'].includes(e.code)){
     delete taskBasisDrafts[values.task];await load();notice=globalThis.FolkoopTaskWork.text(19);return;
    }throw e;
   }
   await load();notice=t('saved');return;
  }
  if(f.classList.contains('netDocumentConsent')){
   await api.respondDocument(values.document,values.revision,op==='yes');await load();notice=t('saved');return;
  }
  if(f.classList.contains('netDocumentHistory')){
   documentHistories[values.document]=await api.documentHistory(values.document);notice='';return;
  }
  if(f.classList.contains('netProjectDocument')){
   const key=selectedCoop+':'+(f.dataset.document||'new');
   const draft=documentDrafts[key]={...documentDrafts[key],...values,tasks:new FormData(f).getAll('tasks')};
   draft.id=f.dataset.document||draft.id||crypto.randomUUID();
   await api.saveProjectDocument(selectedCoop,draft);delete documentDrafts[key];delete documentHistories[draft.id];await load();notice=t('saved');return;
  }
  if(f.classList.contains('netMeetingHistoryMore')){
   const history=data.meeting?.history;
   if(!history?.more||!history.cursor)return;
   const page=await api.meetingHistory(selectedCoop,history.cursor);
   data.meeting.history={...page,rows:[...history.rows,...page.rows]};notice='';return;
  }
  if(f.classList.contains('netMeetingReminder')){
   const sent=await api.sendMeetingReminder(selectedCoop,values.version,values.recipient,values.role);
   await load();notice=globalThis.FolkoopMeetings.reminderText(sent?2:3);return;
  }
  if(f.id==='netEmailLink'){
   if(!emailLinkIdentity||!emailLink?.token||emailLink.expiresAt<=Date.now()){expireEmailLink();notice=linkText(3);return;}
   try{await api.completeOAuth(emailLink.token,Math.floor((emailLink.expiresAt-Date.now())/1000),values.inviteCode||'',{termsAccepted:values.policyAccepted==='on',privacyAcknowledged:values.policyAccepted==='on'},emailLink.takeRefresh?.());}catch(e){if(['AUTH_LINK_EXPIRED','AUTH_REQUIRED'].includes(e.code)){expireEmailLink();e.code='AUTH_LINK_EXPIRED';}else if(e.code==='NETWORK')e.code='AUTH_CONNECTION';throw e;}
   clearEmailLink();await load();notice='';return;
  }
  if(['netMeetingTerms','netMeetingOutcome','netMeetingRepeat'].includes(f.id)||f.classList.contains('netMeetingResponse')||f.classList.contains('netMeetingRoom')){
   try{
    if(f.id==='netMeetingTerms'){await api.saveMeetingTerms(selectedCoop,globalThis.FolkoopMeetings.formValues(values));meetingDraft=null;}
    else if(f.id==='netMeetingOutcome'){await api.reportMeetingOutcome(selectedCoop,values.version,op==='withdrawn'?'withdrawn':values.result,values.note||'');meetingOutcomeDraft=null;}
    else if(f.id==='netMeetingRepeat'){selectedCoop=await api.repeatMeeting(selectedCoop,globalThis.FolkoopMeetings.formValues(values));meetingDraft=null;meetingRepeatDraft=null;}
    else if(f.classList.contains('netMeetingRoom')){await api.bindMeetingRoom(selectedCoop,values.version,values.request,values.revision);meetingDraft=null;}
    else await api.respondMeeting(selectedCoop,values.version,values.role,op==='yes');
    await load();notice=t('saved');
   }catch{data.meeting={error:true};notice=globalThis.FolkoopMeetings.text(24);}
   return;
  }
  if(f.id==='netLogin'){email=values.email;otpCode=values.code||'';pilotInvite=values.inviteCode||'';if(op==='code'){emailOpen=true;codeRequested=false;await api.requestCode(email);codeRequested=true;notice='';return;}await api.verify(email,otpCode,pilotInvite,{termsAccepted:policyAccepted,privacyAcknowledged:policyAccepted});email='';otpCode='';pilotInvite='';policyAccepted=false;codeRequested=false;await load();notice='';return;}
  if(f.id==='netDirect'){selectedChat=await api.startDirect(values.other);directTarget='';}
  if(f.id==='netNewChat'){const fd=new FormData(f);selectedChat=await api.createGroupChat(String(fd.get('title')||''),fd.getAll('members').map(String));chatDraft={title:'',members:[]};}
  if(f.id==='netChatInvite'){await api.inviteChat(selectedChat,values.user);inviteTarget='';}
  if(f.id==='netMessage'){await api.sendMessage(selectedChat,values.body);delete messageDrafts[selectedChat];messageScrollTarget=selectedChat;}
  if(f.id==='netCoopCreate'){const fd=new FormData(f),kind=String(fd.get('kind')||'project');selectedCoop=await api.createCooperation({kind,title:String(fd.get('title')||''),description:String(fd.get('description')||''),location:String(fd.get('location')||''),targetQuantity:String(fd.get('targetQuantity')||''),unit:String(fd.get('unit')||'')});coopDraft={kind:kind==='project'?'project':'need',title:'',description:'',location:'',targetQuantity:'',unit:''};coopCreateOpen=false;}
  if(f.id==='netCoopEdit'){const coop=data.cooperations.find(x=>x.id===selectedCoop);await api.updateCooperation(selectedCoop,{kind:coop.kind,title:values.title,description:values.description,location:values.location,status:values.status,targetQuantity:values.targetQuantity,unit:values.unit});coopEditDraft=null;}
  if(f.id==='netForYouContribution'){
   const id=selectedCoop,body=String(values.body||'').trim();
   if(body.length<2||body.length>1000)throw Object.assign(new Error('INVALID_INPUT'),{code:'INVALID_INPUT'});
   forYouPending[id]=await api.addCooperationUpdate(id,body);delete forYouDrafts[id];forYouFocus=id;
  }
  if(f.id==='netCoopUpdate'){await api.addCooperationUpdate(selectedCoop,values.body);coopUpdateDraft='';}
  if(f.id==='netCommitment'){await api.setPurchaseCommitment(selectedCoop,values.quantity,values.note);commitDraft={quantity:'',note:''};}
  if(f.id==='netEconomicFlowCreate'){economicSectionOpen=true;await api.createEconomicFlow(selectedCoop,{kind:values.kind,summary:values.summary});economicFlowDraft={kind:'service',summary:''};}
  if(f.id==='netPurchaseOffer'){await api.savePurchaseOffer(selectedCoop,{priceTiers,expectedUpdatedAt:f.dataset.offerStamp||null,unitPrice:values.unitPrice,currency:values.currency,minQuantity:values.minQuantity,availableQuantity:values.availableQuantity,deliveryMode:values.deliveryMode,deliveryFee:values.deliveryFee,leadTimeDays:values.leadTimeDays,validUntil:values.validUntil,note:values.note});offerDraft=null;}
  if(f.classList.contains('netEconomicFlowEdit')){economicSectionOpen=true;await api.updateEconomicFlow(f.dataset.flow,{stage:values.stage,summary:values.summary});delete economicFlowEditDrafts[f.dataset.flow];}
  if(f.classList.contains('netEconomicRoleAdd')){economicSectionOpen=true;await api.addEconomicFlowRole(f.dataset.flow,values.user,values.role);delete economicRoleDrafts[f.dataset.flow];}
  if(f.id==='netPurchaseStart'){await api.startPurchaseConfirmation(selectedCoop,values.deadline,proc,data.purchaseChoice?.[0]?.offer_id,values.selectionReason);delete lifecycleDrafts.netPurchaseStart;}
  if(f.id==='netPurchaseConfirm'){await api.confirmPurchaseParticipation(selectedCoop,op==='yes',values.note||'',round);delete lifecycleDrafts.netPurchaseConfirm;}
  if(f.id==='netPurchaseOrdered'){await api.markPurchaseOrdered(selectedCoop,{reference:values.reference,expectedDelivery:values.expectedDelivery,note:values.note,pickupPlace:values.pickupPlace,pickupStart:values.pickupStart,pickupEnd:values.pickupEnd},round);delete lifecycleDrafts.netPurchaseOrdered;}
  if(f.id==='netPurchaseDeliveryPlan'){await api.setPurchaseDeliveryPlan(selectedCoop,{expectedDelivery:values.expectedDelivery,note:values.note,pickupPlace:values.pickupPlace,pickupStart:values.pickupStart,pickupEnd:values.pickupEnd});delete lifecycleDrafts.netPurchaseDeliveryPlan;}
  if(f.id==='netPurchaseDelivered'){await api.markPurchaseDelivered(selectedCoop,values.note||'');delete lifecycleDrafts.netPurchaseDelivered;}
  if(f.id==='netPurchaseCollected'){await api.markPurchaseCollected(selectedCoop,op==='yes',values.note||'');delete lifecycleDrafts.netPurchaseCollected;}
  if(f.id==='netPurchaseFinish'){await api.finishPurchase(selectedCoop,values.note||'');delete lifecycleDrafts.netPurchaseFinish;}
  if(f.id==='netPurchaseCancel'){await api.cancelPurchase(selectedCoop,values.reason,proc);delete lifecycleDrafts.netPurchaseCancel;}
  if(f.classList.contains('netDecision')){
   const operation=f.dataset.operation,key=selectedCoop+':'+operation+':'+(f.dataset.decision||'');
   const previousId=decisionDrafts[key]?.id;
   const draft=decisionDrafts[key]={...decisionDrafts[key],...values};
   if(operation==='objection')draft.id=values.id||previousId||crypto.randomUUID();
   try{
   if(operation==='propose'){
    draft.id=draft.id||crypto.randomUUID();
    await api.proposeProjectDecision(selectedCoop,{...draft,options:globalThis.FolkoopDecisions.lines(draft.options)});
   }else if(operation==='response')await api.respondProjectDecision(f.dataset.decision,op==='withdraw'?null:values.option,values.note||'');
   else if(operation==='finish')await api.finishProjectDecision(f.dataset.decision,{...values,tasks:globalThis.FolkoopDecisions.lines(values.tasks)});
   else if(operation==='objection')await api.saveDecisionObjection({...draft,decision:f.dataset.decision,withdraw:op==='withdraw'});
   else if(operation==='answer')await api.answerDecisionObjection({...draft,id:f.dataset.decision});
   }catch(e){
    if(['DECISION_CONFLICT','DECISION_CLOSED','OBJECTIONS_PENDING','DISCUSSION_OPEN'].includes(e.code)){
     await load();notice=globalThis.FolkoopDecisions.ruleText(e.code==='OBJECTIONS_PENDING'?19:18);
     // Preserve the user's prose, but require explicit reload of stale edit forms.
     if(e.code==='DECISION_CONFLICT')delete decisionDrafts[key];
     return;
    }throw e;
   }
   delete decisionDrafts[key];
  }
  if(f.classList.contains('netRoomNotificationRead'))await api.readRoomNotifications(values.request,values.revision);
  if(f.classList.contains('netContributionNoticeRead')){await api.readContributionNotice(values.event);await load();notice=t('saved');return;}
  if(f.classList.contains('netMeetingBudgetNoticeRead')){await api.readMeetingBudgetNotice(values.project,values.version);await load();notice=t('saved');return;}
  if(f.classList.contains('netHandoff')){
   const key='handoff:'+values.request+':'+f.dataset.action;roomDrafts[key]={...values};
   try{await api.resourceHandoffAction(values,f.dataset.action);}
   catch(e){if(['HANDOFF_CONFLICT','HANDOFF_PENDING','HANDOFF_QUANTITY','ROOM_REVISION_CONFLICT','OWNER_CHANGED','BOOKING_CAPACITY_CONFLICT'].includes(e.code)){await load();notice=globalThis.FolkoopRooms.handoffText(22);return;}throw e;}
   delete roomDrafts[key];delete handoffHistories[values.request];
  }
  if(f.classList.contains('netBookingPolicy')||f.classList.contains('netBookingAction')){
   const policy=f.classList.contains('netBookingPolicy');
   const key=policy?'booking-policy:'+values.resource:f.dataset.new?'booking-new:'+values.project+':'+values.resource:'booking:'+values.id;
   const d=roomDrafts[key]={...roomDrafts[key],...values};
   if(!policy&&f.dataset.new)d.id=d.id||crypto.randomUUID();
   try{if(policy)await api.saveBookingPolicy(d);else await api.resourceUseAction(d,op);}
   catch(e){if(['HANDOFF_PENDING','BOOKING_POLICY_CONFLICT','BOOKING_CAPACITY_CONFLICT','ROOM_REVISION_CONFLICT','OWNER_CHANGED'].includes(e.code)){await load();notice=globalThis.FolkoopRooms.bookingText(15);return;}throw e;}
   delete roomDrafts[key];
  }
  if(f.classList.contains('netRoomAction')){
   const key=f.dataset.new?'new:'+values.project:values.id;
   const d=roomDrafts[key]={...roomDrafts[key],...values};
   if(f.dataset.new)d.id=d.id||crypto.randomUUID();
   await api.roomRequestAction(d,op);delete roomDrafts[key];
  }
  if(f.id==='netSwedishNeed'){
   selectedCoop=await api.createCooperation({kind:'need',title:globalThis.FolkoopNeeds.text(11),description:globalThis.FolkoopNeeds.text(12),location:'',targetQuantity:'',unit:''});
   resetEconomicFlowState();navigateNetwork('#/together');
  }
  if(f.id==='netNeedResponse'||f.id==='netNeedWithdraw'){
   await api.respondSharedNeed(selectedCoop,{interested:f.id==='netNeedResponse'&&values.interested==='on',can_help:f.id==='netNeedResponse'&&values.can_help==='on',preferences:f.id==='netNeedWithdraw'?'':values.preferences||''});
   delete needDrafts[selectedCoop];
  }
  if(f.id==='netNeedProject'){
   selectedCoop=await api.projectFromNeed(selectedCoop);resetEconomicFlowState();navigateNetwork('#/projects');
  }
  if(f.id==='netTaskCreate'){await api.createProjectTask(selectedCoop,{title:values.title,details:values.details,assignee:values.assignee});taskDraft={title:'',details:'',assignee:''};}
  if(f.classList.contains('netTaskHistory')){
   const task=data.projectTasks.find(x=>x.id===values.task);if(!task)return;
   const token=version,uid=currentUser()?.id;
   const previous=taskHistories[task.id]?.revision===task.work_revision?taskHistories[task.id]:null;
   const older=op==='more'&&previous?.more&&previous.rows.length;
   try{
    const page=await api.taskWorkHistory(task.id,older?previous.rows.at(-1).revision:null);
    if(token!==version||currentUser()?.id!==uid)return;
    taskHistories[task.id]={revision:task.work_revision,rows:older?[...previous.rows,...page.rows]:page.rows,more:page.more,error:false};
   }catch(e){
    if(token!==version||currentUser()?.id!==uid)return;
    taskHistories[task.id]={revision:task.work_revision,rows:[],more:false,error:true};
   }
   taskNotificationJump={project:selectedCoop,task:task.id};notice='';return;
  }
  if(f.classList.contains('netTaskWork')){
   try{await api.taskWorkAction(values.task,values.revision,op,values.note||'');delete taskWorkDrafts[values.task];}
   catch(e){if(['TASK_REVISION_CONFLICT','TASK_UNAVAILABLE','TASK_BASIS_PENDING'].includes(e.code)){await load();notice=e.code==='TASK_BASIS_PENDING'?globalThis.FolkoopTaskWork.basisText(8):globalThis.FolkoopTaskWork.text(19);return;}throw e;}
  }
  if(f.classList.contains('netTaskStatus'))await api.setProjectTaskStatus(values.task,values.status);
  if(f.classList.contains('netTaskAssign'))await api.assignProjectTask(values.task,values.assignee||null);
  if(f.id==='netPublicProfile'){await api.savePublicPage(globalThis.FolkoopPublicProfile.readForm(f));publicPageDraft=null;}
  if(f.id==='netProfile'&&!await saveProfileForm(f,values))return;
  if(f.id==='netGroup'){selected=await api.createCommunity(values.name,values.description);groupDraft={};}
  if(f.id==='netPost'){await api.publish(selected,values.body);delete postDrafts[selected];}
  await load();notice=t('saved');
 });
});
host.addEventListener('click',e=>{
 const button=e.target.closest('[data-discovery]');if(!button)return;
 e.stopImmediatePropagation();const u=currentUser();if(!u||busy)return;
 const action=button.dataset.discovery,id=button.dataset.id,discovery=globalThis.FolkoopDiscovery;
 if(['save','hide'].includes(action)&&!data.cooperations.some(x=>x.id===id))return;
 if(['start','cancel'].includes(action)&&guestDemo)return;
 discoveryLimit=false;
 if(['options','saved'].includes(action)){discoveryView=action;discoveryPage=0;}
 else if(action==='next')discoveryPage++;
 else if(action==='prev')discoveryPage=Math.max(0,discoveryPage-1);
 else if(['save','hide','restore','clear-saved','start','cancel'].includes(action)){
  const result=discovery.change(u.id,guestDemo,action,id);discoveryLimit=result.limit;
  if(['hide','restore','save','clear-saved'].includes(action))discoveryPage=0;
  if(button.hasAttribute('data-bookmark')){
   const saved=result.saved.includes(id);
   button.setAttribute('aria-pressed',String(saved));
   button.querySelector('span').textContent=discovery.text(saved?2:1);
   button.parentElement.querySelector('[role=status]').textContent=discovery.text(result.limit?23:!result.persistent?11:10);
   return; // Keep open forms, price comparisons and keyboard focus intact.
  }
 }else return;
 render();
 const focus=[...host.querySelectorAll('[data-discovery]')].find(x=>x.dataset.discovery===action&&x.dataset.id===id)||host.querySelector('#forYouResults');
 focus?.focus({preventScroll:true});
});
host.addEventListener('click',e=>{
 const sample=e.target.closest('[data-for-you-sample]'),back=e.target.closest('[data-for-you-back]');
 if(sample&&guestDemo&&forYouSelected===selectedCoop){
  e.stopImmediatePropagation();forYouSamples[selectedCoop]=Number(sample.dataset.forYouSample);render();
  const panel=host.querySelector('.for-you-journey');if(panel){panel.tabIndex=-1;panel.focus({preventScroll:true});}return;
 }
 if(back){e.stopImmediatePropagation();navigateNetwork('#/home');run(async()=>{await load();render();const pane=host.querySelector('.for-you-demo');if(pane)pane.open=true;host.querySelector('.for-you')?.scrollIntoView({block:'start'});});return;}
 const choice=e.target.closest('[data-for-you-wish],[data-for-you-mode]');
 if(!choice||busy)return;
 e.stopImmediatePropagation();
 if(choice.dataset.forYouWish){
  if(!globalThis.FolkoopForYou.wishes.includes(choice.dataset.forYouWish))return;
  forYouWish=choice.dataset.forYouWish;discoveryView='options';discoveryPage=0;
 }else{
  if(!['discover','work'].includes(choice.dataset.forYouMode))return;
  forYouMode=choice.dataset.forYouMode;
 }
 const attr=choice.dataset.forYouWish?'data-for-you-wish':'data-for-you-mode',value=choice.getAttribute(attr);
 render();
 [...host.querySelectorAll('['+attr+']')].find(el=>el.getAttribute(attr)===value)?.focus({preventScroll:true});
});
host.addEventListener('click',e=>{const db=e.target.closest('[data-demo]');if(db){window.dispatchEvent(new CustomEvent('folkoop:open-entry',{detail:{source:'guest-banner'}}));return;}const ab=e.target.closest('[data-auth]');if(ab){run(async()=>{
  const isTelegram=ab.dataset.auth==='telegram';
  if(isTelegram?!api.telegramOAuthEnabled:ab.dataset.auth!=='google'||!api.googleOAuthEnabled)return;
  if(!policyAccepted)throw Object.assign(new Error('POLICY_REQUIRED'),{code:'POLICY_REQUIRED'});
  const popup=window.open(isTelegram?api.telegramOAuthUrl():api.googleOAuthUrl(),isTelegram?'folkoop-telegram-auth':'folkoop-google-auth','popup,width=520,height=700');
  if(!popup){notice=isTelegram?telegramCopy()[5]:t('popupBlocked');return;}
  oauthPopup=popup;notice=t('oauthWaiting');
 });return;}const hb=e.target.closest('[data-home]');if(hb){const a=hb.dataset.home,id=hb.dataset.id;   const input=hb.closest('[data-discussion]')?.querySelector('input');
   if(input&&(!input.reportValidity()||input.value.trim().length<2))return;
  if(guestDemo&&a==='createCoop'){guestRequireAccount();return;}run(async()=>{
  if(a==='openCoop'){if(selectedCoop!==id)resetEconomicFlowState();dealOrigin=hb.hasAttribute('data-from-deals')?id:null;if(hb.hasAttribute('data-open-invite'))priceActions.dismiss();if(hb.hasAttribute('data-for-you-open')){forYouSelected=id;forYouFocus=id;}selectedCoop=id;const target=data.cooperations.find(x=>x.id===id);navigateNetwork(target?.kind==='project'?'#/projects':'#/together');}
  if(a==='openCommunity'){selected=id;navigateNetwork('#/communities');}
  if(a==='createCoop'){
   const kind=hb.dataset.kind;coopDraft={kind,title:input?.value.trim()||'',description:'',location:'',targetQuantity:'',unit:''};coopCreateOpen=true;selectedCoop=null;resetEconomicFlowState();navigateNetwork(kind==='project'?'#/projects':'#/together');}
  await load();notice='';
 });return;}const eb=e.target.closest('[data-economic]');if(eb){if(guestDemo){guestRequireAccount();return;}const a=eb.dataset.economic,flow=eb.dataset.flow;economicSectionOpen=true;run(async()=>{
  if(a==='deleteFlow'){if(!confirm(t('confirm')))return;await api.deleteEconomicFlow(flow);delete economicFlowEditDrafts[flow];delete economicRoleDrafts[flow];}
  if(a==='removeRole'){if(!confirm(t('confirm')))return;await api.removeEconomicFlowRole(flow,eb.dataset.user,eb.dataset.role);}
  await load();notice='';
 });return;}const cb=e.target.closest('[data-coop]');if(cb){const a=cb.dataset.coop,id=cb.dataset.id;const guestAllowed=new Set(['back','open','openLinkedChat','openNotify']);if(guestDemo&&!guestAllowed.has(a)){guestRequireAccount();return;}run(async()=>{
  if(a==='discardRepeat'&&coopDraft.repeat){
   const sourceId=coopDraft.fromPurchase;
   coopDraft={kind:'need',title:'',description:'',location:'',targetQuantity:'',unit:''};
   coopCreateOpen=false;selectedCoop=sourceId;await load();notice='';return;
  }
  if(a==='repeatPurchase'){
   const source=data.cooperations.find(x=>x.id===id&&x.id===selectedCoop);
   const draft=globalThis.FolkoopPurchaseJourney.repeatDraft(source,data.purchaseProcess?.[0],currentUser());
   if(!draft||guestDemo)return;
   if(['title','description','location','targetQuantity','unit'].some(k=>coopDraft[k])&&
     !confirm(globalThis.FolkoopPurchaseJourney.receiptWords(lang())[6]))return;
   draft.fromPurchase=id;coopDraft=draft;coopCreateOpen=true;selectedCoop=null;dealOrigin=null;
   commitDraft={quantity:'',note:''};offerDraft=null;lifecycleDrafts={};coopEditDraft=null;
   coopUpdateDraft='';taskDraft={title:'',details:'',assignee:''};resetEconomicFlowState();
   notice='';navigateNetwork('#/together');
   requestAnimationFrame(()=>{
    if(coopDraft!==draft)return;
    const form=host.querySelector('#netCoopCreate');
    form?.scrollIntoView({block:'start'});form?.elements.namedItem('title')?.focus({preventScroll:true});
   });
   return;
  }
  if(a==='handoffHistory'){const r=data.roomRequests?.find(r=>r.id===id);if(!r)return;const token=version,uid=currentUser()?.id;try{const rows=await api.resourceHandoffHistory(id);if(token!==version||uid!==currentUser()?.id)return;handoffHistories[id]={rows,revision:r.handoff_revision};}catch{if(token===version&&uid===currentUser()?.id)handoffHistories[id]={error:true};}return;}
  if(a==='back'){if(dealOrigin&&dealOrigin===selectedCoop)navigateNetwork('#/together/deals');dealOrigin=null;selectedCoop=null;coopEditDraft=null;coopUpdateDraft='';taskDraft={title:'',details:'',assignee:''};commitDraft={quantity:'',note:''};offerDraft=null;lifecycleDrafts={};resetEconomicFlowState();}
  if(a==='open'&&cb.hasAttribute('data-peer-match')&&selectedCoop!==id){
   if((coopEditDraft||coopUpdateDraft)&&!confirm(t('confirm')))return;
   coopEditDraft=null;coopUpdateDraft='';muraTogetherKind=null;
  }
  if(a==='open'){if(selectedCoop!==id)resetEconomicFlowState();selectedCoop=id;economicSectionOpen=false;}
  if(a==='meetingRefresh'&&data.meeting?.error)meetingDraft=null;
  if(a==='join')await api.joinCooperation(id);
  if(a==='leave'){if(!confirm(t('confirm')))return;await api.leaveCooperation(id);selectedCoop=null;}
  if(a==='delete'){if(!confirm(t('confirm')))return;await api.deleteCooperation(id);selectedCoop=null;}
  if(a==='removeMember'){if(!confirm(t('confirm')))return;await api.removeCooperationMember(selectedCoop,id);}
  if(a==='deleteUpdate'){if(!confirm(t('confirm')))return;await api.deleteCooperationUpdate(id);}
  if(a==='deleteTask'){if(!confirm(t('confirm')))return;await api.deleteProjectTask(id);}
  if(a==='removeCommit')await api.setPurchaseCommitment(selectedCoop,0,'');
  if(a==='resetConfirmation'){
   if(cb.dataset.roundStamp!==purchaseStamp())throw roundConflict();
   if(!confirm(t('confirm')))return;
   const process=data.purchaseProcess?.[0];
   await api.resetPurchaseConfirmation(selectedCoop,process?.round_number===undefined?undefined:process.round_token??null);lifecycleDrafts={};
  }
  if(a==='latestOffer'){await load();offerDraft=null;notice='';return;}
  if(a==='withdrawOffer'){if(!confirm(t('confirm')))return;await api.withdrawPurchaseOffer(selectedCoop);offerDraft=null;}
  if(a==='selectOffer')await api.choosePurchaseOffer(selectedCoop,id);
  if(a==='clearOffer')await api.choosePurchaseOffer(selectedCoop,null);
  if(a==='reportOffer'){const reason=prompt(t('reason'));if(reason===null)return;await api.reportPurchaseOffer(id,reason);notice=t('reported');}
  if(a==='blockProvider')await api.block(id);
  if(a==='messageProvider'){selectedChat=await api.startDirect(id);navigateNetwork('#/messages');}
  if(a==='openLinkedChat'){selectedChat=id;navigateNetwork('#/messages');}
  if(a==='openNotify'){if(selectedCoop!==id)resetEconomicFlowState();selectedCoop=id;const target=data.cooperations.find(x=>x.id===id);navigateNetwork(cb.dataset.task||(cb.dataset.targetKind||target?.kind)==='project'?'#/projects':'#/together');}
  await load();notice='';
  if(a==='openNotify'&&cb.dataset.room)roomNotificationJump={target:id,request:cb.dataset.room};
  if(a==='openNotify'&&cb.dataset.document)documentNotificationJump={project:id,document:cb.dataset.document};
  if(a==='openNotify'&&cb.dataset.task)taskNotificationJump={project:id,task:cb.dataset.task};
  if(a==='openNotify'&&cb.dataset.contribution)contributionNoticeJump={project:id,contribution:cb.dataset.contribution};
  if(a==='openNotify'&&cb.dataset.meetingBudget)meetingBudgetNoticeJump=id;
 });return;}const b=e.target.closest('[data-net]');if(!b)return;const a=b.dataset.net,id=b.dataset.id;if(a==='refresh'&&!savings.route()&&!deals.route())publicPageDraft=null;const guestAllowedNet=new Set(['back','open','backChats','openChat','refresh','logout']);if(guestDemo&&!guestAllowedNet.has(a)){guestRequireAccount();return;}
 if(a==='olderMessages'){
  if(busy)return;
  const chat=selectedChat,epoch=version,uid=api.user()?.id,anchor=host.querySelector('[data-message-id]');
  const anchorId=anchor?.dataset.messageId,top=anchor?.getBoundingClientRect().top;
  if(!chat||!data.chatHasMore||!data.chatBefore)return;
  run(async()=>{
   const page=await api.chatMessagePage(chat,data.chatBefore);
   if(epoch!==version||chat!==selectedChat||uid!==api.user()?.id)throw Object.assign(new Error('STALE'),{code:'STALE'});
   const ids=new Set(data.chatMessages.map(m=>m.id));
   data.chatMessages=[...page.messages.filter(m=>!ids.has(m.id)),...data.chatMessages];
   data.chatBefore=page.before;data.chatHasMore=page.hasMore;notice='';
  }).then(()=>{
   if(chat!==selectedChat||epoch!==version)return;
   const restored=[...host.querySelectorAll('[data-message-id]')].find(el=>el.dataset.messageId===anchorId);
   if(restored&&Number.isFinite(top))window.scrollBy(0,restored.getBoundingClientRect().top-top);
  });return;
 }
 run(async()=>{
  if(a==='localGuest'){showLocalGuest=true;render();return;}
  if(a==='logout'&&guestDemo){window.dispatchEvent(new CustomEvent('folkoop:open-entry',{detail:{source:'guest-exit'}}));notice='';return;}
  if(a==='logout'||a==='logoutAll'){await api.logout({allDevices:a==='logoutAll'});navigateNetwork('#/me');notice='';return;}
  if(a==='back')selected=null;if(a==='open')selected=id;
  if(a==='backChats')selectedChat=null;if(a==='openChat'){selectedChat=id;navigateNetwork('#/messages');}
  if(a==='acceptChat')await api.acceptChat(id);
  if(a==='declineChat'){await api.declineChat(id);if(selectedChat===id)selectedChat=null;}
  if(a==='leaveChat'){if(!confirm(t('confirm')))return;await api.leaveChat(id);selectedChat=null;}
  if(a==='deleteChat'){if(!confirm(t('confirm')))return;await api.deleteChat(id);selectedChat=null;}
  if(a==='removeChatMember'){if(!confirm(t('confirm')))return;await api.removeChatMember(selectedChat,id);}
  if(a==='deleteMessage'){if(!confirm(t('confirm')))return;await api.deleteMessage(id);notice=mt('deletedMessage');}
  if(a==='reportMessage'){const reason=prompt(t('reason'));if(reason===null)return;await api.reportMessage(id,reason);notice=t('reported');}

  if(a==='join')await api.join(id);if(a==='leave')await api.leave(id);
  if(a==='deletePost'||a==='deleteGroup'||a==='deleteProfile'){
   if(!confirm(t('confirm'))){notice='';return;}
   if(a==='deletePost')await api.deletePost(id);
   if(a==='deleteGroup'){await api.deleteCommunity(id);selected=null;}
   if(a==='deleteProfile'){await api.deleteProfile();resetProfileDraft();}
  }
  if(a==='block')await api.block(id);if(a==='unblock')await api.block(id,false);
  if(a==='ban'){if(!confirm(t('ban')+'?'))return;await api.ban(selected,id);}
  if(a==='report'){const reason=prompt(t('reason'));if(reason===null)return;await api.report(id,reason);notice=t('reported');return;}
  if(a==='exchangeClear'){resetExchangeRead();notice='';return;}
  if(a==='exchangeDownload'){
   if(!exchangePacket||exchangeOwner!==currentUser()?.id||exchangeLoadedAt!==data.loadedAt||Date.now()<exchangeLoadedAt||Date.now()-exchangeLoadedAt>=60000){exchangePacket=null;exchangeError='STALE';return;}
   globalThis.FolkoopExchange.validate(exchangePacket);
   const url=URL.createObjectURL(new Blob([JSON.stringify(exchangePacket,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='folkoop-selected-objects-v1.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
  }
  if(a==='export'){
   exportReport=null;
   const exportUser=api.user()?.id,exportVersion=version,result=await api.exportOwn();
   if(version!==exportVersion||api.user()?.id!==exportUser)throw Object.assign(new Error('STALE'),{code:'STALE'});
   const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='folkoop-network-export.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);exportReport=result.manifest;notice=t('exportNote');return;
  }
  await load();notice=a==='deleteProfile'?t('profileDeleted'):'';
 });
});
api?.onChange((account,reason)=>{if(!account){tgState={};telegramLinkPopup=null;}if(!account&&guestDemo){resetProfileDraft();return;}notice=reason==='expired'?t('auth'):'';publicPageState=null;publicPageDraft=null;emailOpen=false;email='';resetProfileDraft();if(!account){clearEmailLink();window.dispatchEvent(new CustomEvent('folkoop:search-scope-changed'));}if(api?.user?.()){guestDemo=false;try{sessionStorage.setItem('folkoop-entry-mode-v1','account');}catch{}window.dispatchEvent(new CustomEvent('folkoop:account-ready'));}version++;discoveryView='options';discoveryPage=0;discoveryLimit=false;selected=null;selectedChat=null;selectedCoop=null;if(oauthPopup&&!oauthPopup.closed)oauthPopup.close();oauthPopup=null;otpCode='';pilotInvite='';policyAccepted=false;codeRequested=false;showLocalGuest=false;profileDraft=null;groupDraft={};postDrafts={};chatDraft={title:'',members:[]};directTarget='';inviteTarget='';messageDrafts={};coopDraft={kind:'need',title:'',description:'',location:'',targetQuantity:'',unit:''};coopEditDraft=null;coopUpdateDraft='';taskDraft={title:'',details:'',assignee:''};commitDraft={quantity:'',note:''};offerDraft=null;lifecycleDrafts={};economicFlowDraft={kind:'service',summary:''};economicFlowEditDrafts={};economicRoleDrafts={};economicSectionOpen=false;data={profile:{},localDrafts:[],groups:[],memberships:[],posts:[],homePosts:[],directory:[],blocks:[],chats:[],chatMembers:[],chatInvites:[],chatProfiles:[],chatMessages:[],chatInbox:[],cooperations:[],coopMembers:[],coopChats:[],coopActivity:[],activityInbox:[],assignedTasks:[],myConfirmations:[],allProcesses:[],coopUpdates:[],projectTasks:[],commitments:[],purchaseOffers:[],purchaseChoice:[],purchaseProcess:[],purchaseConfirmations:[],economicFlows:[],economicFlowRoles:[]};render();});
window.addEventListener('message',e=>{
 if(e.origin===location.origin&&telegramLinkPopup&&e.source===telegramLinkPopup.popup&&e.data?.type==='folkoop-oauth'){
  const {owner,state,draw}=telegramLinkPopup;telegramLinkPopup=null;
  if(currentUser()?.id!==owner||tgState!==state)return;
  telegramIdentity('oidcStatus',owner).then(result=>{
   state.connected=result.connected===true;state.error=!state.connected;
  }).catch(()=>{state.error=true;}).finally(draw);
  return;
 }
 if(e.origin!==location.origin||!oauthPopup||e.source!==oauthPopup||e.data?.type!=='folkoop-oauth')return;
 const payload=e.data;oauthPopup=null;
 if(payload.ok!==true){notice=t('oauthFailed');render();return;}
 run(async()=>{await api.completeOAuth(payload.accessToken,payload.expiresIn,pilotInvite,{termsAccepted:policyAccepted,privacyAcknowledged:policyAccepted},payload.refreshToken);pilotInvite='';policyAccepted=false;await load();notice='';});
});
window.addEventListener('hashchange',()=>{if(internalHash&&location.hash===internalHash){internalHash='';return;}internalHash='';if(guestDemo){selected=null;selectedChat=null;selectedCoop=null;}if(deals.route())selectedCoop=null;dealOrigin=null;version++;loadCurrentRoute();});
window.addEventListener('folkoop:subsection',e=>{
 const parent=e.detail?.parent,key=e.detail?.key;
 if(parent==='projects')selectedCoop=null;
 if(parent==='messages')selectedChat=null;
 render();
 if(parent==='messages'&&['messages-direct','messages-groups','messages-invites'].includes(key)){
  // The shell completes subsection routing and its other click handlers after this event.
  // Focus only once that synchronous navigation has settled, not on a transient DOM node.
  requestAnimationFrame(()=>{
   if(route()!=='messages'||currentSubsection('messages')!==key)return;
   // querySelector on a selector list follows DOM order: the page h2 precedes the form.
   // Prefer a genuine input, falling back to a focusable heading for invitation lists.
   const target=host.querySelector('#netDirect select[name="other"]')
    ||host.querySelector('#netNewChat input[name="title"]')
    ||(key==='messages-invites'?host.querySelector('#messagesInvitationHeading'):null)
    ||host.querySelector('h2');
   if(!target)return;
   if(/^H[2-6]$/.test(target.tagName))target.tabIndex=-1;
   target.focus({preventScroll:true});
  });
 }
});
host.addEventListener('click',e=>{
 const button=e.target.closest('[data-shared-step]');if(!button||busy)return;
 const selectors={rounds:"[data-purchase-rounds]",changes:"[data-round-changes]",meeting:guestDemo?'.project-readiness':'.meeting-confirmations',outcome:guestDemo?'.meeting-outcome-story':'.meeting-outcome',meetingBudget:'.meeting-budget',budget:'.project-budget',tasks:'[data-coop-section="tasks"]',decisions:'.project-decisions',offers:'[data-coop-section="offers"]',members:'[data-coop-section="members"]','purchase-progress':'[data-coop-section="purchase-progress"]'};
 const selector=selectors[button.dataset.sharedStep],target=selector&&host.querySelector(selector);if(!target)return;
 e.preventDefault();e.stopImmediatePropagation();
 for(let node=target;node&&node!==host;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
 const id=button.dataset.logRow;
 const row=id?[...target.querySelectorAll('[data-contribution-row],[data-photo-task]')].find(x=>x.dataset.contributionRow===id||x.dataset.photoTask===id):
  button.hasAttribute('data-focus-next-task')?target.querySelector('[data-next-task-row]'):null;
 for(let node=row;node&&node!==target;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
 const destination=row||(target.tagName==='DETAILS'?target.querySelector('summary'):target.querySelector('h3')||target);
 destination.tabIndex=-1;destination.focus({preventScroll:true});(row||target).scrollIntoView({block:'start',behavior:'instant'});
});
host.addEventListener('click',e=>{
 const button=e.target.closest?.('[data-project-next]');
 if(!button||guestDemo||busy)return;
 const selectors={resources:'.resource-bookings',tasks:'[data-coop-section="tasks"]',meeting:'.meeting-confirmations',decisions:'.project-decisions',budget:'.project-budget',meetingBudget:'.meeting-budget'};
 const selector=selectors[button.dataset.projectNext];if(!selector)return;
 const target=host.querySelector(selector);if(!target)return;
 e.preventDefault();
 for(let node=target;node&&node!==host;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
 const focus=target.tagName==='DETAILS'?target.querySelector('summary'):target.querySelector('h3');
 const destination=focus||target;destination.tabIndex=-1;
 destination.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});
});
document.addEventListener('click',e=>{
 if(!e.target.closest?.('[data-readiness-task]'))return;
 e.preventDefault();
 if(!guestDemo||selectedCoop!==MEETING_PROJECT)return;
 const section=host.querySelector('[data-coop-section="tasks"]');
 if(section){section.open=true;section.scrollIntoView({block:'start',behavior:'instant'});section.querySelector('summary')?.focus();}
});
window.addEventListener('folkoop:start-cooperation',e=>{
 const detail=e.detail||{},kind=detail.kind;
 if(guestDemo||!currentUser()||!['need','offer','project','purchase','resource'].includes(kind))return;
 detail.handled=true;
 coopDraft={kind,title:'',description:'',location:'',targetQuantity:'',unit:''};
 coopCreateOpen=true;selectedCoop=null;resetEconomicFlowState();
 const target=kind==='project'?'#/projects':'#/together';
 if(location.hash!==target)navigateNetwork(target);
 loadCurrentRoute();
});
document.addEventListener('click',e=>{
 const contact=e.target.closest?.('[data-contact-id]');
 if(contact&&!guestDemo)directTarget=contact.dataset.contactId;
 const filter=e.target.closest?.('[data-message-kind]');if(!filter)return;
 const turnOff=filter.classList.contains('active');
 document.querySelectorAll('#networkPanel [data-message-kind]').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');});
 const kind=turnOff?'all':filter.dataset.messageKind;
 if(!turnOff){filter.classList.add('active');filter.setAttribute('aria-pressed','true');}
 document.querySelectorAll('#networkPanel [data-message-card]').forEach(card=>{
  const matches=kind==='all'||card.dataset.messageType===kind;
  card.hidden=!matches;
 });
});
const muraTogetherCopy={"ru":["Попробуем вместе","Что бы ты уточнил перед следующим шагом? Это проба в истории Муры: ничего не отправляется.","Уточнить условия","Считать уже готовым","Да. Сначала договоримся с людьми; открытая карточка ещё не означает согласия.","Пока рано: просмотр карточки не подтверждает договорённость.","К историям «Вместе»","Мне нужен плиткорез только на выходные. Найди в карточке, что и где я ищу. Осталось согласовать срок и возврат.","Я могу помочь с фотографиями. Посмотри, что предлагаю. Сначала нужно обсудить задачу и разрешение на съёмку.","Вот грузовой велосипед соседа. Посмотри, кому он принадлежит. Доступность, получение и возврат надо согласовать с владельцем.","Мы собираем общую закупку дров. Посмотри количество и участников. Участие в закупке не означает, что заказ оформлен или оплачен.","Обмен растениями начинался с идеи. Посмотри участников и задачи, открой чат проекта. Предложение помочь ещё нужно согласовать."],"en":["Let’s try together","What would you clarify next? This is practice in Mura’s story: nothing is sent.","Clarify the terms","Treat it as done","Yes. Agree with the people first; an open card is not consent.","Not yet: viewing a card does not confirm an agreement.","Back to Together stories","I need a tile cutter for one weekend. Find what and where I need it. We still need to agree on timing and return.","I can help with photos. See what I offer. We need to discuss the task and permission to take photos.","Here is a neighbour’s cargo bike. Look at its owner. Availability, collection and return need their agreement.","We are coordinating firewood. Look at quantities and participants. Joining does not mean an order is placed or paid.","Our plant exchange started as an idea. Explore people and tasks, and open its chat. An offer to help still needs agreement."],"sv":["Prova tillsammans","Vad vill du klargöra härnäst? Detta är en övning i Muras berättelse; inget skickas.","Klargör villkoren","Betrakta det som klart","Ja. Kom överens med personerna först; ett öppet kort är inget samtycke.","Inte än: att läsa kortet bekräftar ingen överenskommelse.","Tillbaka till berättelserna","Jag behöver en kakelskärare en helg. Hitta vad och var. Tid och återlämning måste avtalas.","Jag kan hjälpa med foton. Läs erbjudandet; uppgift och tillstånd att fotografera behöver diskuteras.","Här är grannens lastcykel. Se vem som äger den. Tillgänglighet, hämtning och återlämning kräver en överenskommelse.","Vi samordnar vedinköp. Titta på mängder och deltagare. Deltagande är ingen beställning eller betalning.","Vårt växtbyte började som en idé. Se deltagare och uppgifter och öppna chatten. Hjälpen behöver avtalas."],"uk":["Спробуймо разом","Що уточнити далі? Це вправа в історії Мури; нічого не надсилається.","Уточнити умови","Вважати завершеним","Так. Спочатку домовимося; відкрита картка не означає згоди.","Ще рано: перегляд не підтверджує домовленість.","До історій «Разом»","Мені потрібен плиткоріз на вихідні. Знайди місце й потребу; узгодьмо строк і повернення.","Я допомагаю з фото. Подивись пропозицію; потрібно обговорити завдання й дозвіл на зйомку.","Це вантажний велосипед сусіда. Знайди власника; отримання й повернення треба узгодити.","Купуємо дрова разом. Подивись кількість і учасників; участь не означає оплату чи замовлення.","Обмін рослинами почався з ідеї. Подивись завдання й чат; допомога потребує домовленості."],"es":["Probemos juntos","¿Qué aclararías? Es una práctica de la historia; no se envía nada.","Aclarar condiciones","Darlo por terminado","Sí. Primero hay que acordarlo; una tarjeta abierta no es consentimiento.","Todavía no: leer no confirma un acuerdo.","Volver a las historias","Necesito un cortador un fin de semana. Busca qué y dónde; falta acordar plazo y devolución.","Ofrezco fotos. Mira la oferta; hay que acordar la tarea y el permiso para fotografiar.","Es la bicicleta de carga de un vecino. Busca al dueño; hay que acordar recogida y devolución.","Coordinamos leña. Mira cantidades y participantes; unirse no es comprar ni pagar.","El intercambio empezó como idea. Mira tareas y abre el chat; ofrecer ayuda requiere acuerdo."],"fi":["Kokeillaan yhdessä","Mitä selvittäisit? Tämä on harjoitus; mitään ei lähetetä.","Selvitä ehdot","Pidä valmiina","Kyllä. Sovi ensin; avoin kortti ei ole suostumus.","Ei vielä: lukeminen ei vahvista sopimusta.","Takaisin tarinoihin","Tarvitsen laattaleikkurin viikonlopuksi. Etsi tarve ja paikka; sovi aika ja palautus.","Tarjoan valokuvausta. Katso tarjousta; sovi tehtävä ja kuvauslupa.","Tämä on naapurin tavarapyörä. Etsi omistaja; sovi nouto ja palautus.","Hankimme polttopuita. Katso määrät ja ihmiset; liittyminen ei ole tilaus tai maksu.","Kasvinvaihto alkoi ideasta. Katso tehtävät ja keskustelu; avusta pitää sopia."],"bs":["Probajmo zajedno","Šta treba razjasniti? Ovo je vježba; ništa se ne šalje.","Razjasniti uslove","Smatrati završenim","Da. Prvo se dogovorimo; otvorena kartica nije saglasnost.","Ne još: čitanje ne potvrđuje dogovor.","Nazad na priče","Treba mi rezač pločica za vikend. Pronađi potrebu i mjesto; dogovorimo rok i povrat.","Nudim fotografisanje. Pogledaj ponudu; dogovorimo zadatak i dozvolu za snimanje.","Ovo je susjedov teretni bicikl. Pronađi vlasnika; dogovorimo preuzimanje i povrat.","Nabavljamo drva zajedno. Pogledaj količine i učesnike; članstvo nije narudžba ni uplata.","Razmjena biljaka počela je idejom. Pogledaj zadatke i chat; pomoć treba dogovoriti."],"ar":["لنجرب معًا","ماذا توضح؟ هذا تمرين في القصة؛ لا يُرسل شيء.","توضيح الشروط","اعتباره منتهيًا","نعم، نتفق أولًا؛ البطاقة المفتوحة ليست موافقة.","ليس بعد: القراءة لا تؤكد الاتفاق.","العودة للقصص","أحتاج قاطع بلاط لعطلة الأسبوع. ابحث عن الحاجة والمكان؛ نتفق على المدة والإرجاع.","أعرض التصوير. اقرأ العرض؛ نتفق على المهمة وإذن التصوير.","هذه دراجة شحن لجار. ابحث عن المالك؛ نتفق على الاستلام والإرجاع.","ننسق شراء الحطب. انظر للكميات والمشاركين؛ الانضمام ليس طلبًا أو دفعًا.","بدأ تبادل النباتات بفكرة. انظر للمهام وافتح الدردشة؛ المساعدة تحتاج اتفاقًا."],"fa":["با هم امتحان کنیم","چه چیزی روشن شود؟ این تمرین است؛ چیزی ارسال نمی‌شود.","روشن کردن شرایط","تمام‌شده بدانیم","بله، اول توافق کنیم؛ کارت باز رضایت نیست.","هنوز نه: خواندن توافق را تأیید نمی‌کند.","بازگشت به داستان‌ها","کاشی‌بُر برای آخر هفته لازم دارم. نیاز و مکان را پیدا کن؛ زمان و بازگرداندن را توافق کنیم.","عکاسی پیشنهاد می‌کنم. پیشنهاد را ببین؛ درباره کار و اجازه عکاسی توافق کنیم.","این دوچرخه باری همسایه است. مالک را پیدا کن؛ تحویل و بازگرداندن توافق لازم دارد.","خرید هیزم را هماهنگ می‌کنیم. مقدار و افراد را ببین؛ پیوستن سفارش یا پرداخت نیست.","تبادل گیاه از ایده شروع شد. کارها و چت را ببین؛ کمک توافق لازم دارد."],"so":["Aan wada tijaabino","Maxaa la caddeeyaa? Waa tababar sheekada ku jira; waxba lama dirayo.","Caddee shuruudaha","U arag inay dhammaatay","Haa, marka hore heshiis; kaar furan ma aha oggolaansho.","Weli ma aha: akhrisku heshiis ma xaqiijiyo.","Ku noqo sheekooyinka","Waxaan u baahanahay qalab gooya marmarka dhammaadka toddobaadka. Eeg baahida iyo goobta; heshiis waqtiga iyo celinta.","Sawirro ayaan bixiyaa. Eeg dalabka; heshiis hawsha iyo oggolaanshaha sawirka.","Waa baaskiilka xamuulka ee deriska. Eeg milkiilaha; heshiis qaadashada iyo celinta.","Xaabo ayaan wada iibsanaynaa. Eeg tirada iyo dadka; ku biiristu ma aha dalab ama lacag bixin.","Dhir-isweydaarsigu fikrad ayuu ka bilowday. Eeg hawlaha iyo chat-ka; caawintu heshiis bay u baahan tahay."],"ku":["Bi hev re biceribînin","Çi zelal bikin? Ev ceribandin e; tiştek nayê şandin.","Mercan zelal bike","Qediyayî bihesibîne","Erê, pêşî li hev bikin; karta vekirî ne razîbûn e.","Hê ne: xwendin lihevkirinê piştrast nake.","Vegere çîrokan","Amûra fayansê ji bo dawiya hefteyê lazim e. Hewcedarî û cih bibîne; dem û vegerandin li hev bikin.","Ez wênekêşiyê pêşniyar dikim. Pêşniyarê bibîne; kar û destûra wêneyê li hev bikin.","Ev bisîkleta barê cîran e. Xwedî bibîne; wergirtin û vegerandin li hev bikin.","Em êzingê bi hev re dikirin. Mîqdar û mirovan bibîne; tevlîbûn ne siparîş an dayîn e.","Guherandina nebatan bi fikrekê dest pê kir. Erk û sohbetê bibîne; alîkarî lihevkirinê dixwaze."]};
const muraCenterCopy={"ru":["Иногда я захожу к соседям просто поболтать. Открой публикации сообщества: какой разговор тебе хочется поддержать? Сначала знакомимся с темой и правилами — вступление не обязывает брать задачу.","Вот люди, с которыми меня уже что-то связывает. Посмотри интересы и историю знакомства. Кому хотелось бы написать и о чём? Общий интерес — повод спросить, а не обещание помощи.","Наш обмен растениями — повод увидеться. Посмотри участников и подготовку встречи. Перед тем как идти, уточни время, место и кто встретит. Это событие из истории Муры, не живая афиша города."],"en":["Sometimes I visit my neighbours just to chat. Open the community posts: which conversation would you join? Read the topic and rules first; membership does not require taking a task.","These are people I already know. Explore their interests and how we met. Who would you write to, and about what? A shared interest is a reason to ask, not a promise of help.","Our plant exchange is a chance to meet. Explore participants and preparations. Before going, clarify time, place and who will welcome you. This is Mura’s story, not a live city event listing."],"sv":["Ibland besöker jag grannarna bara för att prata. Öppna gemenskapens inlägg: vilket samtal lockar dig? Läs ämnet och reglerna först; medlemskap kräver ingen uppgift.","Här är människor jag känner. Se deras intressen och hur vi möttes. Vem vill du skriva till och om vad? Ett gemensamt intresse är en anledning att fråga, inget löfte om hjälp.","Vårt växtbyte är ett tillfälle att träffas. Se deltagare och förberedelser. Kontrollera tid, plats och vem som välkomnar dig. Detta är Muras berättelse, ingen aktuell evenemangskalender."],"uk":["Іноді просто спілкуюся із сусідами. Відкрий дописи спільноти: яку розмову підтримаєш? Спочатку тема й правила; членство не зобов’язує брати завдання.","Це мої знайомі. Подивись інтереси й історію знайомства. Кому й про що напишеш? Спільний інтерес — привід запитати, не обіцянка допомоги.","Обмін рослинами — привід зустрітися. Подивись учасників і підготовку. Уточни час, місце й хто зустріне. Це історія Мури, не актуальна афіша."],"fi":["Joskus vain juttelen naapureille. Avaa yhteisön julkaisut: mihin keskusteluun osallistuisit? Tutustu aiheeseen ja sääntöihin; jäsenyys ei vaadi tehtävää.","Tässä ovat tuttavani. Tutki kiinnostuksia ja tutustumistarinoita. Kenelle kirjoittaisit ja mistä? Yhteinen kiinnostus ei ole lupaus avusta.","Kasvinvaihto tuo meidät yhteen. Katso osallistujat ja valmistelut. Selvitä aika, paikka ja vastaanottaja. Tämä on Muran tarina, ei ajantasainen tapahtumakalenteri."],"bs":["Ponekad samo razgovaram sa susjedima. Otvori objave zajednice: kojem razgovoru bi se pridružio? Prvo pročitaj temu i pravila; članstvo ne zahtijeva zadatak.","Ovo su moji poznanici. Pogledaj interesovanja i kako smo se upoznali. Kome bi pisao i o čemu? Zajednički interes nije obećanje pomoći.","Razmjena biljaka je prilika za susret. Pogledaj učesnike i pripreme. Razjasni vrijeme, mjesto i ko te dočekuje. Ovo je Murina priča, ne aktuelni kalendar."],"es":["A veces solo charlo con vecinos. Abre las publicaciones: ¿en qué conversación participarías? Lee el tema y las normas; pertenecer no obliga a asumir tareas.","Son personas que conozco. Mira sus intereses y cómo nos conocimos. ¿A quién escribirías y sobre qué? Un interés común no promete ayuda.","El intercambio de plantas nos reúne. Mira participantes y preparativos. Aclara hora, lugar y quién te recibirá. Es la historia de Mura, no una agenda en directo."],"ar":["أحيانًا أتحدث فقط مع الجيران. افتح منشورات المجتمع: أي حديث يهمك؟ اقرأ الموضوع والقواعد؛ العضوية لا تفرض مهمة.","هؤلاء معارفي. انظر لاهتماماتهم وكيف تعرفنا. لمن تكتب وعن ماذا؟ الاهتمام المشترك ليس وعدًا بالمساعدة.","تبادل النباتات فرصة للقاء. انظر للمشاركين والتحضيرات. وضح الوقت والمكان ومن يستقبلك. هذه قصة مورا وليست أجندة حية."],"fa":["گاهی فقط با همسایه‌ها گپ می‌زنم. نوشته‌های اجتماع را باز کن: کدام گفت‌وگو را دوست داری؟ موضوع و قواعد را بخوان؛ عضویت کار اجباری ندارد.","این‌ها آشنایان من‌اند. علاقه‌ها و داستان آشنایی را ببین. به چه کسی و درباره چه می‌نویسی؟ علاقه مشترک وعده کمک نیست.","تبادل گیاه فرصتی برای دیدار است. افراد و آماده‌سازی را ببین. زمان، مکان و استقبال‌کننده را روشن کن. این داستان مورا است، نه تقویم زنده."],"so":["Mararka qaar deriska ayaan la sheekaystaa. Fur qoraallada bulshada: sheekadee ku xiiso gelisa? Akhri mawduuca iyo xeerarka; xubinnimadu hawl kuguma khasbayso.","Waa dad aan aqaan. Eeg xiisahooda iyo sida aan isku barannay. Yaad u qori lahayd, maxaase ku saabsan? Xiise wadaaggu ma aha ballan caawimo.","Dhir-isweydaarsigu waa fursad kulan. Eeg dadka iyo diyaarinta. Caddee waqtiga, goobta iyo qofka ku soo dhoweynaya. Waa sheekada Mura, ma aha jadwal toos ah."],"ku":["Carinan tenê bi cîranan re diaxivim. Nivîsên civakê veke: kîjan axaftin bala te dikişîne? Mijar û rêzikan bixwîne; endamtî erkê mecbûr nake.","Ev nasên min in. Eleqe û çîroka nasînê bibîne. Ji kê re û li ser çi dinivîsî? Eleqeya hevbeş ne soza alîkariyê ye.","Guherandina nebatan derfeta hevdîtinê ye. Mirov û amadekarî bibîne. Dem, cih û pêşwaziyê zelal bike. Ev çîroka Mura ye, ne salnameya zindî."]};
const muraMessageCopy={"ru":["Лично","Группа","Чат проекта","Попробовать ответ","Это только черновик в истории — ничего не отправлено.","К историям сообщений","С Omar обсуждаю получение дров. Прочитай переписку и попробуй уточнить удобное время.","В группе планируем прогулку. Здесь можно просто общаться — брать задачу необязательно.","Здесь готовим обмен растениями. Обсуждение помогает договориться, а задачи остаются в проекте.","Во сколько тебе удобно встретиться?","Где встречаемся на прогулку?","Какая помощь ещё нужна для обмена?"],"en":["Personal","Group","Project chat","Try a reply","Story draft only — nothing sent.","Back to message stories","Omar and I discuss collecting firewood. Read our conversation and try asking about the time.","Our group plans a walk. You can simply chat; taking a task is optional.","We prepare the plant exchange here. Chat helps us agree; tasks stay in the project.","What time works for you?","Where shall we meet for the walk?","What help does the exchange still need?"],"sv":["Privat","Grupp","Projektchatt","Prova ett svar","Bara ett utkast i berättelsen — inget skickat.","Tillbaka till chattberättelser","Omar och jag pratar om vedhämtning. Läs samtalet och fråga om tiden.","Gruppen planerar en promenad. Det går bra att bara prata utan att ta en uppgift.","Här planerar vi växtbytet. Vi pratar i chatten; uppgifter finns i projektet.","Vilken tid passar dig?","Var träffas vi för promenaden?","Vilken hjälp behövs fortfarande?"],"uk":["Особисте","Група","Чат проєкту","Спробувати відповідь","Лише чернетка історії — нічого не надіслано.","До історій повідомлень","З Omar обговорюємо дрова. Прочитай і уточни час.","Плануємо прогулянку. Можна просто спілкуватися без завдання.","Готуємо обмін рослинами. Обговорення тут, завдання в проєкті.","Коли тобі зручно?","Де зустрінемося на прогулянку?","Яка допомога ще потрібна?"],"fi":["Yksityinen","Ryhmä","Projektikeskustelu","Kokeile vastausta","Vain tarinan luonnos — mitään ei lähetetty.","Takaisin keskustelutarinoihin","Puhun Omarin kanssa polttopuista. Lue ja kysy ajasta.","Suunnittelemme kävelyä. Voit vain jutella ilman tehtävää.","Valmistelemme kasvinvaihtoa. Keskustelu täällä, tehtävät projektissa.","Mikä aika sopii?","Missä tapaamme kävelyä varten?","Mitä apua vielä tarvitaan?"],"bs":["Privatno","Grupa","Projektni chat","Probaj odgovor","Samo nacrt priče — ništa nije poslano.","Nazad na priče poruka","S Omarom pričam o drvima. Pročitaj i pitaj za vrijeme.","Planiramo šetnju. Možeš samo razgovarati bez zadatka.","Pripremamo razmjenu biljaka. Razgovor je ovdje, zadaci u projektu.","Koje vrijeme ti odgovara?","Gdje se nalazimo za šetnju?","Kakva pomoć još treba?"],"es":["Personal","Grupo","Chat del proyecto","Probar respuesta","Solo un borrador de la historia; nada enviado.","Volver a las historias","Hablo con Omar sobre la leña. Lee y pregunta por la hora.","Planeamos un paseo. Puedes charlar sin asumir tareas.","Preparamos el intercambio de plantas. Hablamos aquí; las tareas están en el proyecto.","¿Qué hora te viene bien?","¿Dónde quedamos para el paseo?","¿Qué ayuda hace falta todavía?"],"ar":["خاص","مجموعة","دردشة المشروع","جرّب الرد","مسودة للقصة فقط؛ لم يُرسل شيء.","العودة لقصص الرسائل","أتحدث مع Omar عن الحطب. اقرأ واسأل عن الوقت.","نخطط لنزهة. يمكن الحديث دون مهمة.","نجهز تبادل النباتات. الحديث هنا والمهام في المشروع.","أي وقت يناسبك؟","أين نلتقي للنزهة؟","ما المساعدة المطلوبة؟"],"fa":["شخصی","گروه","چت پروژه","امتحان پاسخ","فقط پیش‌نویس داستان؛ چیزی ارسال نشد.","بازگشت به داستان پیام‌ها","با Omar درباره هیزم حرف می‌زنم. بخوان و زمان را بپرس.","برای پیاده‌روی برنامه می‌ریزیم. گفتگو بدون وظیفه هم ممکن است.","تبادل گیاه را آماده می‌کنیم. گفتگو اینجا و کارها در پروژه است.","چه زمانی مناسب است؟","برای پیاده‌روی کجا دیدار کنیم؟","چه کمکی هنوز لازم است؟"],"so":["Gaar","Koox","Chat-ka mashruuca","Tijaabi jawaab","Qabyo sheeko keliya; waxba lama dirin.","Ku noqo sheekooyinka farriimaha","Omar ayaan kala hadlayaa xaabada. Akhri oo waqtiga weydii.","Socod ayaan qorshaynaynaa. Waad sheekaysan kartaa hawl la’aan.","Dhir-isweydaarsi ayaan diyaarinaynaa. Sheekadu halkan, hawluhu mashruuca.","Waqtigee kugu habboon?","Xaggee socodka ku kulmaynaa?","Caawimo noocee ah baa weli loo baahan yahay?"],"ku":["Taybet","Kom","Sohbeta projeyê","Bersivê biceribîne","Tenê pêşnivîsa çîrokê; tiştek nehat şandin.","Vegere çîrokên peyaman","Bi Omar re li ser êzingê diaxivim. Bixwîne û demê bipirse.","Meşê plan dikin. Dikare bê erkê biaxivî.","Guherandina nebatan amade dikin. Axaftin li vir, erk di projeyê de ne.","Kîjan dem ji te re baş e?","Ji bo meşê li ku bicivin?","Hîn çi alîkarî lazim e?"]};
globalThis.FolkoopMuraMessageLabels=code=>(muraMessageCopy[code]||muraMessageCopy.en).slice(0,3);
let muraMessageStory=null;
function muraMessagePractice(){
 if(!guestDemo||!muraMessageStory||selectedChat!==muraMessageStory.chat)return '';
 const c=muraMessageCopy[lang()]||muraMessageCopy.en,i=muraMessageStory.index;
 return '<aside class="mura-message-story"><img src="./folkoop-guide-lean-in.webp" alt="" width="36" height="40"><div><strong id="muraMessageStoryTitle">'+esc(c[i])+'</strong><p>'+esc(c[6+i])+'</p><details><summary>'+esc(c[3])+'</summary><label class="sr-only" for="muraPracticeReply">'+esc(c[3])+'</label><textarea id="muraPracticeReply" class="mura-reply-preview" rows="2" maxlength="1000" autocomplete="off" aria-describedby="muraPracticeReplyNote">'+esc(c[9+i])+'</textarea><small id="muraPracticeReplyNote">'+esc(c[4])+'</small></details><button type="button" class="text-button" data-mura-message-return>'+esc(c[5])+'</button></div></aside>';
}
document.addEventListener('click',e=>{if(guestDemo&&e.target.closest('[data-mura-message-return]')){muraMessageStory=null;window.dispatchEvent(new CustomEvent('folkoop:mura-message-return'));}});
window.addEventListener('folkoop:mura-message-open',e=>{
 const index=['direct','group','project'].indexOf(e.detail?.kind);
 if(!guestDemo||index<0)return;
 selected=null;selectedCoop=null;selectedChat=null;
 muraCenterKind=null;muraTogetherKind=null;
 const snap=demoSnapshot(),links=new Set(snap.coopChats.map(x=>x.conversation_id));
 const chat=index===2?snap.chats.find(x=>snap.coopChats.some(link=>link.conversation_id===x.id&&link.cooperation_id==='00000000-0000-4000-8000-000000000301')):snap.chats.find(x=>x.kind===(index===0?'direct':'group')&&!links.has(x.id));
 if(!chat)return;
 selectedChat=chat.id;muraMessageStory={index,chat:chat.id};data=demoSnapshot();
 navigateNetwork('#/messages');render();
 requestAnimationFrame(()=>{const title=host.querySelector('#muraMessageStoryTitle');if(title){title.tabIndex=-1;title.focus({preventScroll:true});title.scrollIntoView({block:'start',behavior:'instant'});}});
});
const muraProfileCopy={"ru":["Интересы","Навыки","Связи","Личные идеи","Люблю растения. Из этого вырос наш обмен с соседями. Посмотри мой профиль: что у нас с тобой общего?","Немного фотографирую и могу помочь соседскому делу. Навык в профиле — повод обсудить помощь, а не готовое обещание.","С этими людьми меня связывают прогулки и общие дела. Открой истории знакомств: с кем тебе было бы интересно поговорить?","Не каждую мысль сразу публикую. Внизу мои личные черновики. Выбери идею и попробуй описать её первый маленький шаг.","Попробовать заметку","Только пробная заметка на этой странице. Профиль и черновики Муры не меняются."],"en":["Interests","Skills","Connections","Private ideas","I love plants. That became our neighbourhood exchange. Look at my profile: what do we have in common?","I do some photography and can help a local project. A profile skill starts a conversation, not a commitment.","Walks and shared activities connect me to these people. Explore how we met: whom would you like to talk to?","I don’t publish every thought. My private drafts are below. Choose an idea and try describing its first small step.","Try a note","Practice note on this page only. Mura’s profile and drafts stay unchanged."],"sv":["Intressen","Färdigheter","Kontakter","Privata idéer","Jag gillar växter. Det blev vårt växtbyte. Se min profil: vad har vi gemensamt?","Jag fotograferar lite och kan hjälpa ett lokalt projekt. En färdighet öppnar ett samtal, inte ett åtagande.","Promenader och gemensamma saker förbinder mig med dessa människor. Se hur vi möttes: vem vill du prata med?","Jag publicerar inte varje tanke. Mina privata utkast finns nedan. Välj en idé och beskriv ett första litet steg.","Prova en anteckning","Bara en övningsanteckning på sidan. Muras profil och utkast ändras inte."],"uk":["Інтереси","Навички","Зв’язки","Особисті ідеї","Люблю рослини — так почався наш обмін. Подивись профіль: що в нас спільного?","Фотографую й допомагаю сусідам. Навичка — привід поговорити, не обіцянка.","Прогулянки й справи пов’язують мене з цими людьми. Подивись історії знайомств.","Не кожну думку публікую. Внизу чернетки. Обери ідею й опиши перший крок.","Спробувати нотатку","Лише вправа на сторінці. Профіль і чернетки Мури не змінюються."],"fi":["Kiinnostukset","Taidot","Yhteydet","Omat ideat","Pidän kasveista; siitä syntyi vaihtotapahtuma. Katso profiilia: mitä yhteistä meillä on?","Valokuvaan ja autan naapureita. Taito aloittaa keskustelun, ei sitoumusta.","Kävelyt ja yhteiset asiat yhdistävät meidät. Tutki tutustumistarinoita.","En julkaise jokaista ajatusta. Luonnokset ovat alla. Valitse idea ja kuvaa ensimmäinen askel.","Kokeile muistiinpanoa","Vain harjoitus sivulla. Muran profiili ja luonnokset eivät muutu."],"bs":["Interesovanja","Vještine","Veze","Lične ideje","Volim biljke; tako je nastala razmjena. Pogledaj profil: šta nam je zajedničko?","Fotografišem i pomažem susjedima. Vještina započinje razgovor, nije obaveza.","Šetnje i zajedničke aktivnosti nas povezuju. Istraži priče poznanstava.","Ne objavljujem svaku misao. Nacrti su ispod. Izaberi ideju i opiši prvi korak.","Probaj bilješku","Samo vježba na stranici. Murin profil i nacrti se ne mijenjaju."],"es":["Intereses","Habilidades","Conexiones","Ideas privadas","Me gustan las plantas; así nació el intercambio. Mira mi perfil: ¿qué compartimos?","Hago fotos y ayudo a vecinos. Una habilidad invita a hablar, no es un compromiso.","Paseos y actividades nos conectan. Explora cómo nos conocimos.","No publico cada idea. Abajo están mis borradores. Elige uno y describe el primer paso.","Probar una nota","Solo una práctica en esta página. El perfil y los borradores no cambian."],"ar":["اهتمامات","مهارات","علاقات","أفكار خاصة","أحب النباتات ومنها بدأ التبادل. انظر لملفي: ماذا يجمعنا؟","أصور وأساعد الجيران. المهارة دعوة للحديث وليست التزامًا.","النزهات والأنشطة تربطني بهؤلاء. استكشف قصص التعارف.","لا أنشر كل فكرة. المسودات أدناه. اختر فكرة وصف أول خطوة.","جرّب ملاحظة","تمرين بالصفحة فقط. لا يتغير ملف مورا أو مسوداتها."],"fa":["علاقه‌ها","مهارت‌ها","ارتباط‌ها","ایده‌های شخصی","گیاهان را دوست دارم و تبادل از همین شروع شد. چه علاقه مشترکی داریم؟","عکاسی می‌کنم و به همسایه‌ها کمک می‌کنم. مهارت دعوت به گفتگو است، نه تعهد.","پیاده‌روی و کارها ما را پیوند می‌دهند. داستان آشنایی‌ها را ببین.","همه فکرها را منتشر نمی‌کنم. پیش‌نویس‌ها پایین‌اند. یک ایده و گام اولش را انتخاب کن.","امتحان یادداشت","فقط تمرین در صفحه. پروفایل و پیش‌نویس‌های مورا تغییر نمی‌کنند."],"so":["Xiisaha","Xirfadaha","Xiriirrada","Fikradaha gaarka ah","Dhirta ayaan jeclahay; halkaas ayuu isweydaarsigu ka bilowday. Maxaa ina wada xiiseeya?","Sawirro ayaan qaadaa oo deriska caawiyaa. Xirfaddu waa sabab wada hadal, ma aha ballan.","Socodka iyo hawluhu way na xiriiriyaan. Eeg sida aan isku barannay.","Fikrad kasta ma daabaco. Qabyadu hoos ayay taal. Dooro fikrad iyo tallaabadeeda koowaad.","Tijaabi qoraal","Tababar boggan keliya. Borofaylka iyo qabyada Mura ma beddelmaan."],"ku":["Eleqe","Jêhatîbûn","Têkilî","Fikrên taybet","Ez ji nebatan hez dikim; guherandin ji vir dest pê kir. Çi eleqeya me hevbeş e?","Wêne dikêşim û alîkariya cîranan dikim. Jêhatîbûn sedema axaftinê ye, ne soz.","Meş û karên hevbeş me girê didin. Çîrokên nasînê bibîne.","Her fikrê belav nakim. Pêşnivîs li jêr in. Fikrekê hilbijêre û gava yekem binivîse.","Nîşeyekê biceribîne","Tenê ceribandina rûpelê. Profîl û pêşnivîsên Mura naguherin."]};
globalThis.FolkoopMuraProfileLabels=code=>(muraProfileCopy[code]||muraProfileCopy.en).slice(0,4);
let muraProfileStory=null;
function muraProfilePractice(r){
 if(!guestDemo||savings.route()||muraProfileStory===null||r!==(muraProfileStory===2?'people':'me'))return '';
 const c=muraProfileCopy[lang()]||muraProfileCopy.en;
 return '<aside class="mura-message-story mura-profile-story"><img src="./folkoop-guide-wink.webp" alt="" width="36" height="40"><div><strong id="muraProfileStoryTitle">'+esc(c[muraProfileStory])+'</strong><p>'+esc(c[4+muraProfileStory])+'</p><details><summary>'+esc(c[8])+'</summary><label class="sr-only" for="muraProfileNote">'+esc(c[8])+'</label><textarea id="muraProfileNote" rows="2" maxlength="1000" autocomplete="off" aria-describedby="muraProfileNoteHint"></textarea><small id="muraProfileNoteHint">'+esc(c[9])+'</small></details><button type="button" class="text-button" data-mura-profile-return>'+esc(t('profile'))+'</button></div></aside>';
}
document.addEventListener('click',e=>{if(guestDemo&&e.target.closest('[data-mura-profile-return]')){muraProfileStory=null;window.dispatchEvent(new CustomEvent('folkoop:mura-profile-return'));}});
window.addEventListener('folkoop:mura-profile-open',e=>{
 const index=['interests','skills','connections','ideas'].indexOf(e.detail?.kind);
 if(!guestDemo||index<0)return;
 selected=null;selectedCoop=null;selectedChat=null;
 muraTogetherKind=null;muraCenterKind=null;muraMessageStory=null;
 muraProfileStory=index;data=demoSnapshot();
 navigateNetwork(index===2?'#/people':'#/me');render();
 requestAnimationFrame(()=>{const title=host.querySelector('#muraProfileStoryTitle');if(title){title.tabIndex=-1;title.focus({preventScroll:true});title.scrollIntoView({block:'start',behavior:'instant'});}});
});
const muraCenterKinds=['communities','people','events'];
let muraCenterKind=null;
function muraCenterPractice(r){
 if(!guestDemo||!muraCenterKind||r!==({communities:'communities',people:'people',events:'projects'})[muraCenterKind])return '';
 const c=muraTogetherCopy[document.documentElement.lang]||muraTogetherCopy.en;
 const stories=muraCenterCopy[document.documentElement.lang]||muraCenterCopy.en;
 const back={ru:'К историям Центра',en:'Back to Center stories',sv:'Tillbaka till Center',uk:'До історій Центру',fi:'Takaisin Centeriin',bs:'Nazad u Centar',es:'Volver al Centro',ar:'العودة إلى المركز',fa:'بازگشت به مرکز',so:'Ku noqo Xarunta',ku:'Vegere Navendê'}[document.documentElement.lang]||'Back to Center stories';
 return '<section class="card mura-center-practice" aria-labelledby="muraCenterPracticeTitle"><h2 id="muraCenterPracticeTitle">'+esc(c[0])+'</h2><p>'+esc(stories[muraCenterKinds.indexOf(muraCenterKind)])+'</p><p class="meta">'+esc(c[1])+'</p><div class="actions"><button type="button" class="button secondary" data-mura-center-answer="terms">'+esc(c[2])+'</button><button type="button" class="text-button" data-mura-center-answer="done">'+esc(c[3])+'</button></div><p data-mura-center-feedback role="status"></p><button type="button" class="text-button" data-mura-center-return>'+esc(back)+'</button></section>';
}
document.addEventListener('click',e=>{
 const answer=e.target.closest('[data-mura-center-answer]');
 if(answer&&guestDemo){
  const c=muraTogetherCopy[document.documentElement.lang]||muraTogetherCopy.en;
  answer.closest('.mura-center-practice').querySelector('[data-mura-center-feedback]').textContent=c[answer.dataset.muraCenterAnswer==='terms'?4:5];
  window.dispatchEvent(new CustomEvent('folkoop:mura-feedback',{detail:{text:c[answer.dataset.muraCenterAnswer==='terms'?4:5],choice:answer.textContent}}));
 }
 if(e.target.closest('[data-mura-center-return]')&&guestDemo){
  muraCenterKind=null;window.dispatchEvent(new CustomEvent('folkoop:mura-center-return'));
 }
});
window.addEventListener('folkoop:mura-center-open',e=>{
 if(!guestDemo||!muraCenterKinds.includes(e.detail?.kind))return;
 selected=null;selectedChat=null;selectedCoop=null;muraTogetherKind=null;
 const snapshot=demoSnapshot(),kind=e.detail.kind;
 if(kind==='communities'){
  const group=snapshot.groups[0];if(!group)return;selected=group.id;
 }
 if(kind==='events'){
  const event=snapshot.cooperations.find(x=>x.id==='00000000-0000-4000-8000-000000000301');
  if(!event)return;selectedCoop=event.id;
 }
 muraCenterKind=kind;data=demoSnapshot();
 navigateNetwork(kind==='events'?'#/projects':'#/'+kind);render();
 requestAnimationFrame(()=>{const title=host.querySelector('#muraCenterPracticeTitle');if(title){title.tabIndex=-1;title.focus({preventScroll:true});title.scrollIntoView({block:'start',behavior:'instant'});}});
});
const muraTogetherKinds=['need','offer','resource','purchase','project'];
let muraTogetherKind=null;
// The same questions have different consequences in a purchase, loan and project.
const muraChoices={
 ru:{
  purchase:['Хочу 2 м³ дров. Соседи уже берут 4. Вместе будет 6 при минимуме 5 м³.','С доставкой?','Уже заказали?','За мои 2 м³ получится 1 790 крон, если разделим доставку на все 6 м³.','Ещё нет. Ждём ответы соседей. Потом организатор сверит цену с продавцом.'],
  resource:['Как отвезти рассаду на обмен? У Анны есть грузовой велосипед.','Как договориться?','Уже можно забирать?','Я спрошу Анну, свободен ли велосипед в субботу. Предложу вернуть его вечером.','Сначала дождусь ответа Анны. Совпадение с моей просьбой ещё ничего не бронирует.'],
  project:['У меня рассада на всех соседей. Хочу устроить обмен. С чего начнём?','Кто поможет?','Что ещё нужно?','Я соберу соседей. Кто-то может принести стол, а кто-то — встретить новичков. Каждый выбирает свою задачу.','Нужны место и время. Изменим дату — снова спросим, кто сможет прийти.'],
  need:['Мне нужен плиткорез на выходные. Покупать ради одной комнаты жалко.','Что спросить?','Нашла подходящий?','Уточню, подходит ли он для моей плитки, когда забрать и когда вернуть.','Пока ищу. Если кто-то предложит плиткорез, сравню условия и спрошу владельца.'],
  offer:['Я могу сфотографировать вещи после ремонта. Что согласовать заранее?','Что снимать?','Можно публиковать?','Сначала спрошу, какие детали важны и когда отдать фотографии.','Съёмка и публикация — разные вещи. Перед публикацией спрошу разрешения.']
 },
 en:{
  purchase:['I need 2 m³ of firewood. My neighbours confirmed 4. My share takes us past the 5 m³ minimum.','With delivery?','Already ordered?','At 6 m³ in total, my 2 m³ would cost 1,790 SEK if we split delivery by volume.','Not yet. Once everyone responds, the organiser checks the price with the seller.'],
  resource:['I have seedlings to bring to our swap. Anna has a cargo bike.','What do you ask?','Can you pick it up?','I’ll ask Anna about Saturday and offer to return it in the evening.','I need Anna’s reply first. A match does not reserve anything.'],
  project:['I have enough plants for my whole street. How do we organise a swap?','Who can help?','What else?','I can invite the neighbours. Someone could bring a table or welcome newcomers. Each person chooses a task.','We need a place and time. If we change the date, we’ll ask everyone again.']
 },
 sv:{
  purchase:['Jag behöver 2 m³ ved. Grannarna har bekräftat 4. Med min del når vi över gränsen på 5 m³.','Med leverans?','Redan beställt?','Vid totalt 6 m³ blir det 1 790 kr för mina 2 m³ om vi delar frakten efter volym.','Inte än. När alla har svarat stämmer den som samordnar köpet av priset med säljaren.'],
  resource:['Hur får jag med mig plantorna till växtbytet? Anna har en lastcykel.','Vad frågar du?','Kan du hämta den?','Jag frågar Anna om lördag passar och föreslår att jag lämnar tillbaka cykeln på kvällen.','Jag väntar på Annas svar först. En träff i sökningen är ingen bokning.'],
  project:['Mina plantor räcker till hela gatan. Hur ordnar vi ett växtbyte?','Vem kan hjälpa?','Vad behövs mer?','Jag bjuder in grannarna. Någon kan ta med ett bord eller välkomna nya deltagare. Var och en väljer sin uppgift.','Vi behöver en tid och en plats. Ändrar vi datum frågar vi alla igen.']
 }
};
function muraTogetherPractice(coop){
 if(!guestDemo||coop.kind!==muraTogetherKind)return '';
 const c=muraTogetherCopy[document.documentElement.lang]||muraTogetherCopy.en;
 const replies=muraChoices[lang()]?.[coop.kind];
 return '<section class="card mura-together-practice" aria-labelledby="muraPracticeTitle"><h3 id="muraPracticeTitle">'+esc(c[0])+'</h3><p>'+esc(replies?.[0]||c[7+muraTogetherKinds.indexOf(coop.kind)])+'</p>'+(replies?'':'<p class="meta">'+esc(c[1])+'</p>')+'<div class="actions"><button type="button" class="button secondary" data-mura-answer="terms">'+esc(replies?.[1]||c[2])+'</button><button type="button" class="text-button" data-mura-answer="done">'+esc(replies?.[2]||c[3])+'</button></div><p data-mura-feedback role="status"></p><button type="button" class="text-button" data-mura-together-return>'+esc(c[6])+'</button></section>';
}
document.addEventListener('click',e=>{
 const answer=e.target.closest('[data-mura-answer]');
 if(answer&&guestDemo){
  const c=muraTogetherCopy[document.documentElement.lang]||muraTogetherCopy.en;
  const terms=answer.dataset.muraAnswer==='terms';
  const text=muraChoices[lang()]?.[muraTogetherKind]?.[terms?3:4]||c[terms?4:5];
  answer.closest('.mura-together-practice').querySelector('[data-mura-feedback]').textContent=text;
  window.dispatchEvent(new CustomEvent('folkoop:mura-feedback',{detail:{text,choice:answer.textContent}}));
 }
 if(e.target.closest('[data-mura-together-return]')&&guestDemo){
  muraTogetherKind=null;
  window.dispatchEvent(new CustomEvent('folkoop:mura-together-return'));
 }
});
window.addEventListener('folkoop:mura-together-open',e=>{
 if(!guestDemo||!muraTogetherKinds.includes(e.detail?.kind))return;
 muraCenterKind=null;
 selected=null;selectedCoop=null;selectedChat=null;
 const row=demoSnapshot().cooperations.find(x=>x.kind===e.detail.kind&&['open','active'].includes(x.status));
 if(!row)return;
 muraTogetherKind=e.detail.kind;
 selectedCoop=row.id;data=demoSnapshot();
 navigateNetwork(row.kind==='project'?'#/projects':'#/together');
 render();
 requestAnimationFrame(()=>{const title=host.querySelector('#muraPracticeTitle');if(title){title.tabIndex=-1;title.focus({preventScroll:true});title.scrollIntoView({block:'start',behavior:'instant'});}});
});
window.addEventListener('folkoop:mura-story',e=>{
 muraProfileStory=null;
 // This adapter can only browse authored fixtures. Never select account data
 // or accept arbitrary object IDs from the tour.
 if(!guestDemo||!['profile','project','chat'].includes(e.detail?.scene))return;
 // Snapshot relations are scoped by the current selection. Clear that scope
 // before resolving the story so another open activity cannot hide its chat.
 selected=null;selectedCoop=null;selectedChat=null;
 muraTogetherKind=null;
 muraCenterKind=null;
 const snapshot=demoSnapshot();
 const project=snapshot.cooperations.find(x=>x.id==='00000000-0000-4000-8000-000000000301');
 const chat=snapshot.coopChats.find(x=>x.cooperation_id===project?.id);
 if(!project||!chat)return;
 selectedCoop=e.detail.scene==='profile'?null:project.id;
 selectedChat=e.detail.scene==='chat'?chat.conversation_id:null;
 data=demoSnapshot();
 render();
});
window.addEventListener('folkoop:workshop-open',()=>{if(!guestDemo)return;selectedCoop=globalThis.FolkoopWorkshop.ids.project;navigateNetwork('#/projects');load().then(()=>render());});
window.addEventListener('folkoop:guest-demo',e=>{
 const detail=e.detail||{},temporary=detail.temporary===true;
 muraProfileStory=null;
 muraMessageStory=null;
 muraCenterKind=null;muraTogetherKind=null;
 guestDemo=detail.enabled!==false;
 if(!guestDemo){
  showLocalGuest=detail.target==='local';document.body.classList.remove('guest-preview-open','network-login-open');
  data={profile:{},localDrafts:[],groups:[],memberships:[],posts:[],homePosts:[],directory:[],blocks:[],chats:[],chatMembers:[],chatInvites:[],chatProfiles:[],chatMessages:[],chatInbox:[],cooperations:[],coopMembers:[],coopChats:[],coopActivity:[],activityInbox:[],assignedTasks:[],myConfirmations:[],allProcesses:[],coopUpdates:[],projectTasks:[],commitments:[],purchaseOffers:[],purchaseChoice:[],purchaseProcess:[],purchaseConfirmations:[],economicFlows:[],economicFlowRoles:[]};
  economicFlowDraft={kind:'service',summary:''};economicFlowEditDrafts={};economicRoleDrafts={};economicSectionOpen=false;
 }
 try{
  if(guestDemo&&!temporary)sessionStorage.setItem('folkoop-entry-mode-v1','guest');
  else if(!guestDemo&&detail.target==='account')sessionStorage.setItem('folkoop-entry-mode-v1','account');
  else if(!guestDemo&&sessionStorage.getItem('folkoop-entry-mode-v1')==='guest')sessionStorage.removeItem('folkoop-entry-mode-v1');
 }catch{}
 version++;selected=null;selectedChat=null;selectedCoop=null;notice='';
 if(guestDemo){showLocalGuest=false;resetProfileDraft();publicPageDraft=null;publicPageState=null;const visitVersion=version;const target=detail.workshop&&globalThis.FolkoopWorkshop.isPaused()?'#/home':detail.target==='tour'?'#/me':(['center','together','projects'].includes(detail.target)?'#/'+detail.target:'#/home');load().then(()=>{if(!guestDemo||version!==visitVersion)return;
  // The tour restores its own route. An intermediate hashchange to /me can
  // arrive after that restoration and clear the selected story/card.
  if(detail.target!=='tour')navigateNetwork(target);
  if(detail.workshop&&!globalThis.FolkoopWorkshop.isPaused())selectedCoop=globalThis.FolkoopWorkshop.ids.project;
  if(target==='#/together'&&['need','offer'].includes(detail.focusKind))selectedCoop=data.cooperations.find(x=>x.kind===detail.focusKind)?.id||null;render();if(detail.target==='tour')window.dispatchEvent(new CustomEvent('folkoop:mura-tour-ready'));}).catch(()=>render());}else if(detail.target==='account')run(async()=>{await restoreVisit();if(currentUser())await load();});else render();
});
api?.onChange(()=>{globalThis.FolkoopStories.reset();documentDrafts={};documentHistories={};documentNotificationJump=null;taskBasisDrafts={};welcomeDrafts={};forYouWish='browse';forYouMode='discover';forYouSelected=null;forYouDrafts={};forYouSamples={};forYouPending={};forYouFocus=null;});
// Refresh only a visible, idle real account. Never replace a form being edited.
let liveRefreshAt=0,liveRefreshError=false;
async function refreshAccount(){
 if(guestDemo||!currentUser()||busy||document.visibilityState!=='visible'||navigator.onLine===false)return;
 if(host.contains(document.activeElement)&&document.activeElement.matches('input,textarea,select,[contenteditable]'))return;
 if(document.querySelector('dialog[open]'))return;
 if(Date.now()-liveRefreshAt<15000)return;
 const pane=host.querySelector('.chat-messages');
 if(pane&&pane.scrollHeight-pane.scrollTop-pane.clientHeight>80)return;
 liveRefreshAt=Date.now();busy=true;const expected=version,uid=currentUser().id;
 try{await load();if(expected!==version||currentUser()?.id!==uid)return;liveRefreshError=false;}
 catch(e){if(expected===version&&currentUser()?.id===uid)liveRefreshError=true;}
 finally{busy=false;if(routeLoadPending)loadCurrentRoute();else if(expected===version&&currentUser()?.id===uid||!currentUser())render();}
}
setInterval(refreshAccount,60000);
window.addEventListener('focus',refreshAccount);
window.addEventListener('online',refreshAccount);
document.addEventListener('visibilitychange',refreshAccount);
window.addEventListener('offline',()=>{if(!guestDemo&&data.bookingPolicies){data.bookingPolicies.stale=true;render();}if(!guestDemo&&data.meeting){data.meeting.stale=true;render();}});
api?.onChange(()=>{meetingDraft=null;meetingOutcomeDraft=null;meetingRepeatDraft=null;decisionDrafts={};taskWorkDrafts={};taskHistories={};taskNotificationJump=null;needDrafts={};roomDrafts={};handoffHistories={};roomNotificationJump=null;});
// Expire the visible snapshot without writing or manufacturing a live status.
setInterval(()=>{if(!guestDemo&&data.bookingPolicies&&!data.bookingPolicies.error&&!data.bookingPolicies.stale&&Date.now()-data.bookingPolicies.loadedAt>=60000){data.bookingPolicies.stale=true;if(!busy)render();}if(!guestDemo&&data.projectBudget&&!data.projectBudget.error&&!data.projectBudget.stale&&Date.now()-data.projectBudget.loadedAt>=60000){data.projectBudget.stale=true;if(!busy)render();}if(!guestDemo&&data.meeting&&!data.meeting.error&&!data.meeting.stale&&Date.now()-data.meeting.loadedAt>=60000){data.meeting.stale=true;if(!busy)render();}},5000);
new MutationObserver(()=>{if(guestDemo)data=demoSnapshot();render();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
host.addEventListener('click',e=>{if(e.target.closest('[data-email-link-cancel]')){clearEmailLink();pilotInvite='';policyAccepted=false;notice='';render();}});
host.addEventListener('click',e=>{if(e.target.closest('[data-email-link-retry]'))run(inspectPendingEmailLink);});
if(emailLink){
 guestDemo=false;
 if(!emailLink.error)run(inspectPendingEmailLink);
 render();
}else if(guestDemo)load().then(render).catch(render);else run(async()=>{await restoreVisit();if(currentUser())await load();});
})();

// Presentation-only jump: existing permission-checked forms remain authoritative.
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-purchase-jump]');if(!b)return;
 const key=b.dataset.purchaseJump;if(!['offers','members','purchase-progress'].includes(key))return;
 const reopen=b.dataset.purchaseAction==='consent'&&document.querySelector('#netPurchaseReopen');
 const section=document.querySelector('[data-coop-section="'+key+'"]');if(!section)return;if(!reopen)section.open=true;
 const selectors={quantity:'#netCommitment:not([hidden])',consent:'#netPurchaseConfirm:not([hidden]), #netPurchaseStart:not([hidden])',collection:'#netPurchaseCollected:not([hidden]), #netPurchaseDeliveryPlan:not([hidden]), #netPurchaseDelivered:not([hidden])',outcome:'.card'};
 // A selector list uses document order. Focus the next action before any plan edit.
 const receipt=section.querySelector('[data-purchase-outcome]');
 const collection=section.querySelector('#netPurchaseDelivered')||
  (!section.querySelector('#netPurchaseCollected [value=no]')&&section.querySelector('#netPurchaseCollected'))||
  section.querySelector('#netPurchaseFinish')||receipt;
 const target=reopen||(b.dataset.purchaseAction==='outcome'&&receipt)||
  (b.dataset.purchaseAction==='collection'&&collection)||
  section.querySelector(selectors[b.dataset.purchaseAction]||'summary')||section.querySelector('summary');
 if(!target)return;
 const control=[...target.querySelectorAll('input:not([type=hidden]),select,textarea,button')].find(el=>!el.disabled&&!el.closest('[hidden],[inert]')&&el.getClientRects().length);
 const destination=target===receipt?target:control||target;
 if(!destination.matches('summary,input,select,textarea,button,a[href],[tabindex]'))destination.tabIndex=-1;
 destination.focus({preventScroll:true});
 destination.scrollIntoView({block:'center',behavior:'instant'});
});
