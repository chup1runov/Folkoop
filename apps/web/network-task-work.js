/* Personal acceptance and peer confirmation; server owns authorization and transitions. */
(() => {
'use strict';
const copy={
 ru:['Взять задачу','Вернуть в свободные','Что сделано? Опиши результат','Передать на подтверждение','Подтвердить результат','Вернуть на доработку','Комментарий: обязателен для доработки','Можно взять','В работе','Ждёт подтверждения','Нужна доработка','Результат подтверждён','Результат','Комментарий проверяющего','Предложение исполнителю — ещё не согласие. Результат подтверждает другой человек, а не система.','Мура: «Я взяла карточки с темами, подготовила их и передала на проверку. Только после подтверждения задача закрылась».','Подтвердил(а)','Предложить исполнителя','Обновить задачи','Данные изменились. Обнови задачи перед следующим действием.'],
 en:['Take task','Release task','What did you accomplish? Describe the result','Submit for review','Confirm result','Request changes','Comment: required for changes','Available','In progress','Awaiting review','Changes requested','Result confirmed','Result','Reviewer comment','An assignment is a proposal, not consent. Another person confirms the result, not the system.','Mura: “I took the topic cards task, prepared them and submitted them for review. Confirmation closed the task.”','Confirmed by','Suggest assignee','Refresh tasks','Data changed. Refresh tasks before your next action.'],
 sv:['Ta uppgiften','Lämna tillbaka uppgiften','Vad har du gjort? Beskriv resultatet','Skicka för granskning','Bekräfta resultat','Begär ändringar','Kommentar: krävs vid ändringar','Tillgänglig','Pågår','Väntar på granskning','Ändringar begärda','Resultatet bekräftat','Resultat','Granskarens kommentar','Tilldelning är ett förslag, inte samtycke. En annan person bekräftar resultatet, inte systemet.','Mura: ”Jag tog uppgiften med ämneskort, gjorde dem och skickade dem för granskning. Efter bekräftelsen avslutades uppgiften.”','Bekräftat av','Föreslå ansvarig','Uppdatera uppgifter','Uppgifterna har ändrats. Uppdatera före nästa åtgärd.'],
 uk:['Взяти завдання','Звільнити завдання','Що зроблено? Опиши результат','Передати на підтвердження','Підтвердити результат','Повернути на доопрацювання','Коментар: обов’язковий для доопрацювання','Можна взяти','У роботі','Чекає підтвердження','Потрібне доопрацювання','Результат підтверджено','Результат','Коментар перевіряльника','Призначення — пропозиція, не згода. Результат підтверджує інша людина, не система.','Мура: «Я взяла картки з темами, підготувала їх і передала на перевірку. Після підтвердження завдання закрилося».','Підтвердив(-ла)','Запропонувати виконавця','Оновити завдання','Дані змінилися. Онови завдання перед наступною дією.'],
 fi:['Ota tehtävä','Vapauta tehtävä','Mitä teit? Kuvaile tulos','Lähetä tarkistettavaksi','Vahvista tulos','Pyydä muutoksia','Kommentti: pakollinen muutospyynnössä','Vapaa','Työn alla','Odottaa tarkistusta','Muutoksia pyydetty','Tulos vahvistettu','Tulos','Tarkistajan kommentti','Nimeäminen on ehdotus, ei suostumus. Toinen ihminen vahvistaa tuloksen, ei järjestelmä.','Mura: ”Otin aihekorttitehtävän, tein kortit ja lähetin ne tarkistukseen. Vahvistus päätti tehtävän.”','Vahvistaja','Ehdota tekijää','Päivitä tehtävät','Tiedot muuttuivat. Päivitä tehtävät ennen seuraavaa toimintoa.'],
 bs:['Preuzmi zadatak','Oslobodi zadatak','Šta je urađeno? Opiši rezultat','Pošalji na provjeru','Potvrdi rezultat','Zatraži doradu','Komentar: obavezan za doradu','Dostupan','U radu','Čeka provjeru','Potrebna dorada','Rezultat potvrđen','Rezultat','Komentar provjeravača','Dodjela je prijedlog, ne saglasnost. Druga osoba potvrđuje rezultat, ne sistem.','Mura: „Preuzela sam kartice s temama, pripremila ih i poslala na provjeru. Potvrda je zatvorila zadatak.”','Potvrdio/la','Predloži izvršioca','Osvježi zadatke','Podaci su promijenjeni. Osvježi prije sljedeće radnje.'],
 es:['Asumir tarea','Liberar tarea','¿Qué has hecho? Describe el resultado','Enviar a revisión','Confirmar resultado','Solicitar cambios','Comentario: obligatorio para cambios','Disponible','En curso','Pendiente de revisión','Cambios solicitados','Resultado confirmado','Resultado','Comentario del revisor','Asignar es proponer, no obtener consentimiento. Otra persona confirma el resultado, no el sistema.','Mura: «Asumí las tarjetas de temas, las preparé y las envié a revisión. La confirmación cerró la tarea».','Confirmado por','Proponer responsable','Actualizar tareas','Los datos cambiaron. Actualiza antes de actuar.'],
 ar:['تولي المهمة','إتاحة المهمة مجددًا','ماذا أنجزت؟ صف النتيجة','إرسال للمراجعة','تأكيد النتيجة','طلب تعديلات','تعليق: مطلوب للتعديلات','متاحة','قيد العمل','بانتظار المراجعة','تعديلات مطلوبة','تم تأكيد النتيجة','النتيجة','تعليق المراجع','الإسناد اقتراح وليس موافقة. يؤكد شخص آخر النتيجة، لا النظام.','مورا: «توليت بطاقات المواضيع وأعددتها وأرسلتها للمراجعة. أُغلقت المهمة بعد التأكيد».','أكدها','اقتراح منفذ','تحديث المهام','تغيرت البيانات. حدّث المهام قبل الإجراء التالي.'],
 fa:['پذیرفتن کار','آزاد کردن کار','چه انجام دادی؟ نتیجه را شرح بده','ارسال برای بررسی','تأیید نتیجه','درخواست اصلاح','توضیح: برای اصلاح الزامی است','آزاد','در حال انجام','در انتظار بررسی','نیاز به اصلاح','نتیجه تأیید شد','نتیجه','نظر بررسی‌کننده','واگذاری پیشنهاد است نه رضایت. فرد دیگری نتیجه را تأیید می‌کند، نه سامانه.','مورا: «کار کارت‌های موضوع را پذیرفتم، آماده کردم و برای بررسی فرستادم. تأیید، کار را بست».','تأییدکننده','پیشنهاد مسئول','تازه‌سازی کارها','داده‌ها تغییر کرده‌اند. پیش از اقدام بعدی تازه‌سازی کنید.'],
 so:['Qaado hawsha','Sii daa hawsha','Maxaad qabatay? Sharax natiijada','U dir hubin','Xaqiiji natiijada','Codso sixid','Faallo: sixiddu way u baahan tahay','La heli karo','Waa la wadaa','Sugaysa hubin','Sixid ayaa loo baahan yahay','Natiijada la xaqiijiyey','Natiijada','Faallada hubiyaha','Xilsaarku waa soo jeedin, ma aha oggolaansho. Qof kale ayaa xaqiijiya natiijada, ma aha nidaamka.','Mura: “Waxaan qaatay kaararka mowduuca, diyaariyey oo u diray hubin. Xaqiijinta ayaa hawsha xirtay.”','Waxaa xaqiijiyey','Soo jeedi fuliyaha','Cusboonaysii hawlaha','Xogtu way is beddeshay. Cusboonaysii ka hor tallaabada xigta.'],
 ku:['Peywirê bigire','Peywirê berdê','Te çi kir? Encamê rave bike','Ji bo kontrolê bişîne','Encamê bipejirîne','Sererastkirinê bixwaze','Şîrove: ji bo sererastkirinê pêwîst e','Berdest','Di kar de','Li benda kontrolê','Sererastkirin pêwîst e','Encam hat pejirandin','Encam','Şîroveya kontrolker','Tayînkirin pêşniyar e, ne razîbûn. Kesekî din encamê dipejirîne, ne pergal.','Mura: «Min peywira kartên mijaran girt, amade kir û ji bo kontrolê şand. Pejirandinê peywir girt».','Pejirand','Kesek pêşniyar bike','Peywiran nû bike','Dane guherîn. Berî gavê din peywiran nû bike.']
};
const text=i=>(copy[document.documentElement.lang]||copy.en)[i];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=task=>text(({available:7,working:8,submitted:9,changes:10,verified:11})[task.work_stage]);
function render({task,user,organizer,name,draft,history,active=true,basisState}){
 const tx=i=>esc(text(i)),mine=task.assignee_id===user.id,review=task.work_stage==='submitted'&&!mine&&task.assignee_id&&(organizer===user.id||organizer===task.assignee_id);
 const start=`<form class="netTaskWork editor"><input type="hidden" name="task" value="${esc(task.id)}"><input type="hidden" name="revision" value="${task.work_revision}">`;
 const blocked=basisState!==undefined&&!basisAllowed(basisState,task.id);
 const button=(i,action)=>`<button class="button secondary" name="action" value="${action}"${blocked&&['claim','submit','approve'].includes(action)?' disabled':''}>${tx(i)}</button>`;
 let html=`<p class="meta">${tx(14)}</p>`;
 if(task.result_note)html+=`<p><strong>${tx(12)}</strong></p><p style="white-space:pre-wrap">${esc(task.result_note)}</p>`;
 if(task.review_note)html+=`<p><strong>${tx(13)}</strong></p><p style="white-space:pre-wrap">${esc(task.review_note)}</p>`;
 if(task.reviewed_at)html+=`<p class="meta">${tx(task.work_stage==='verified'?16:13)}: ${esc(name(task.reviewed_by))} · ${esc(new Date(task.reviewed_at).toLocaleString())}</p>`;
 html+=renderHistory(task,history,name);
 if(!active)return html;
 if(task.work_stage==='available'&&(!task.assignee_id||mine))html+=start+button(0,'claim')+'</form>';
 if(mine&&['working','changes'].includes(task.work_stage)){
  html+=start+`<label>${tx(2)}<textarea name="note" maxlength="2000" minlength="2" required>${esc(draft?.note||'')}</textarea></label>`+button(3,'submit')+'</form>';
  html+=start+button(1,'release')+'</form>';
 }
 if(review)html+=start+`<label>${tx(6)}<textarea name="note" maxlength="1000">${esc(draft?.note||'')}</textarea></label>`+button(4,'approve')+button(5,'changes')+'</form>';
 return html;
}
const notifications={
 ru:['взял(а) задачу','освободил(а) задачу','сдал(а) результат','вернул(а) на доработку','подтвердил(а) результат','Нужно твоё действие','Ждёт твоего подтверждения','Вернули тебе на доработку','Сейчас нет задач, требующих твоего действия.','Не удалось загрузить ожидающие задачи.','Обновить','Прочтение уведомления не закрывает задачу. Показаны первые задачи из общего количества.'],
 en:['took a task','released a task','submitted a result','requested changes','confirmed a result','Your action is needed','Awaiting your review','Returned to you for changes','No tasks need your action right now.','Could not load pending tasks.','Refresh','Reading a notification does not close a task. Showing the first tasks out of the total.'],
 sv:['tog en uppgift','lämnade tillbaka en uppgift','lämnade in ett resultat','begärde ändringar','bekräftade ett resultat','Din åtgärd behövs','Väntar på din granskning','Tillbaka till dig för ändringar','Inga uppgifter kräver din åtgärd just nu.','Kunde inte ladda väntande uppgifter.','Uppdatera','Att läsa en avisering avslutar inte uppgiften. De första uppgifterna av det totala antalet visas.'],
 uk:['взяв(-ла) завдання','звільнив(-ла) завдання','подав(-ла) результат','повернув(-ла) на доопрацювання','підтвердив(-ла) результат','Потрібна твоя дія','Чекає твого підтвердження','Повернули тобі на доопрацювання','Зараз немає завдань, що потребують твоєї дії.','Не вдалося завантажити завдання.','Оновити','Прочитання сповіщення не закриває завдання. Показано перші завдання із загальної кількості.'],
 fi:['otti tehtävän','vapautti tehtävän','lähetti tuloksen','pyysi muutoksia','vahvisti tuloksen','Toimintaasi tarvitaan','Odottaa tarkistustasi','Palautettu sinulle muutettavaksi','Ei toimintaasi vaativia tehtäviä.','Odottavia tehtäviä ei voitu ladata.','Päivitä','Ilmoituksen lukeminen ei sulje tehtävää. Näytetään ensimmäiset tehtävät kokonaismäärästä.'],
 bs:['preuzeo/la zadatak','oslobodio/la zadatak','predao/la rezultat','zatražio/la doradu','potvrdio/la rezultat','Potrebna je tvoja radnja','Čeka tvoju provjeru','Vraćeno tebi na doradu','Trenutno nema zadataka koji traže tvoju radnju.','Nije moguće učitati zadatke.','Osvježi','Čitanje obavijesti ne zatvara zadatak. Prikazani su prvi zadaci od ukupnog broja.'],
 es:['asumió una tarea','liberó una tarea','envió un resultado','solicitó cambios','confirmó un resultado','Se necesita tu acción','Pendiente de tu revisión','Devuelto para que hagas cambios','No hay tareas que requieran tu acción.','No se pudieron cargar las tareas pendientes.','Actualizar','Leer una notificación no cierra la tarea. Se muestran las primeras tareas del total.'],
 ar:['تولى مهمة','أعاد إتاحة مهمة','أرسل نتيجة','طلب تعديلات','أكد نتيجة','مطلوب إجراء منك','بانتظار مراجعتك','أعيدت إليك للتعديل','لا توجد مهام تتطلب إجراءك الآن.','تعذر تحميل المهام المعلقة.','تحديث','قراءة الإشعار لا تغلق المهمة. تُعرض أولى المهام من العدد الإجمالي.'],
 fa:['کاری را پذیرفت','کاری را آزاد کرد','نتیجه‌ای فرستاد','درخواست اصلاح کرد','نتیجه‌ای تأیید کرد','اقدام شما لازم است','در انتظار بررسی شما','برای اصلاح به شما برگشت','اکنون کاری نیازمند اقدام شما نیست.','بارگیری کارهای منتظر ممکن نشد.','تازه‌سازی','خواندن اعلان کار را نمی‌بندد. نخستین کارها از مجموع نمایش داده شده‌اند.'],
 so:['qaatay hawl','sii daayey hawl','soo gudbiyey natiijo','codsaday sixid','xaqiijiyey natiijo','Tallaabadaada ayaa loo baahan yahay','Sugaysa hubintaada','Dib loogu celiyey sixid','Hadda ma jiraan hawlo tallaabadaada u baahan.','Hawlaha sugaya lama soo dejin karin.','Cusboonaysii','Akhrinta ogeysiisku ma xirto hawsha. Waxaa la muujiyey hawlaha ugu horreeya ee wadarta.'],
 ku:['peywirek girt','peywirek berda','encamek şand','sererastkirin xwest','encamek pejirand','Gava te pêwîst e','Li benda kontrola te ye','Ji bo sererastkirinê ji te re vegeriya','Niha peywira ku gava te dixwaze tune ye.','Peywirên li bendê nehatin barkirin.','Nû bike','Xwendina agahiyê peywirê nagire. Peywirên yekem ji tevahiyê tên nîşandan.']
};
const notificationText=i=>(notifications[document.documentElement.lang]||notifications.en)[i];
const eventLabel=event=>{const index={task_claimed:0,task_released:1,task_submitted:2,task_changes:3,task_verified:4}[event];return index===undefined?null:notificationText(index);};
const historyCopy={
 ru:['История задачи','Загрузить историю','Показать раньше','Записей пока нет или они недоступны.','История не загрузилась. Попробуй ещё раз.','Участник недоступен','Обновить историю'],
 en:['Task history','Load history','Show earlier','No records yet, or records are unavailable.','History could not be loaded. Try again.','Participant unavailable','Refresh history'],
 sv:['Uppgiftshistorik','Ladda historik','Visa tidigare','Inga poster ännu, eller posterna är inte tillgängliga.','Historiken kunde inte laddas. Försök igen.','Deltagare ej tillgänglig','Uppdatera historik'],
 uk:['Історія завдання','Завантажити історію','Показати раніше','Записів ще немає або вони недоступні.','Не вдалося завантажити історію. Спробуй знову.','Учасник недоступний','Оновити історію'],
 fi:['Tehtävän historia','Lataa historia','Näytä aiemmat','Ei merkintöjä tai ne eivät ole saatavilla.','Historiaa ei voitu ladata. Yritä uudelleen.','Osallistuja ei saatavilla','Päivitä historia'],
 bs:['Historija zadatka','Učitaj historiju','Prikaži ranije','Nema zapisa ili nisu dostupni.','Historija nije učitana. Pokušaj ponovo.','Učesnik nije dostupan','Osvježi historiju'],
 es:['Historial de la tarea','Cargar historial','Mostrar anteriores','No hay registros o no están disponibles.','No se pudo cargar el historial. Inténtalo de nuevo.','Participante no disponible','Actualizar historial'],
 ar:['سجل المهمة','تحميل السجل','عرض الأقدم','لا توجد سجلات أو أنها غير متاحة.','تعذر تحميل السجل. حاول مجددًا.','المشارك غير متاح','تحديث السجل'],
 fa:['تاریخچه کار','بارگیری تاریخچه','نمایش قدیمی‌تر','رکوردی نیست یا در دسترس نیست.','تاریخچه بارگیری نشد. دوباره تلاش کنید.','شرکت‌کننده در دسترس نیست','تازه‌سازی تاریخچه'],
 so:['Taariikhda hawsha','Soo deji taariikhda','Muuji kuwii hore','Diiwaanno ma jiraan ama lama heli karo.','Taariikhda lama soo dejin. Mar kale isku day.','Ka qaybgale lama heli karo','Cusboonaysii taariikhda'],
 ku:['Dîroka peywirê','Dîrokê bar bike','Yên berê nîşan bide','Tomar tune ne an ne berdest in.','Dîrok nehat barkirin. Dîsa biceribîne.','Beşdar ne berdest e','Dîrokê nû bike']
};
function renderHistory(task,state,name){
 const tx=i=>esc((historyCopy[document.documentElement.lang]||historyCopy.en)[i]);
 const h=state?.revision===task.work_revision?state:null;
 const form=(label,mode)=>`<form class="netTaskHistory"><input type="hidden" name="task" value="${esc(task.id)}"><button class="button secondary" value="${mode}">${tx(label)}</button></form>`;
 const actions={claim:'task_claimed',release:'task_released',submit:'task_submitted',changes:'task_changes',approve:'task_verified'};
 return `<details class="task-history"${h?' open':''}><summary>${tx(0)}</summary>${h?.error?`<p role="status">${tx(4)}</p>`:''}${h?.rows?.length?`<ol>${h.rows.map(e=>`<li><strong>${e.actor_id?esc(name(e.actor_id)):tx(5)}</strong> ${esc(eventLabel(actions[e.action])||e.action)}<p class="meta"><time datetime="${esc(e.created_at)}">${esc(new Date(e.created_at).toLocaleString())}</time></p>${e.note?`<p style="white-space:pre-wrap">${esc(e.note)}</p>`:''}</li>`).join('')}</ol>`:h&&!h.error?`<p>${tx(3)}</p>`:''}${form(h?6:1,'refresh')}${h?.more?form(2,'more'):''}</details>`;
}
// Draft translations; linguistic acceptance remains pending for every locale.
const basisCopy={
 ru:'Основание задачи|Решение|Документ и версия|Чьё согласие необходимо (1–50)|Сохранить основание|Подтверждаю основание этой задачи|Отозвать моё согласие|Все необходимые согласия получены|Выполнение ждёт согласования|Основание не задано — прежний порядок работы|Данные недоступны или устарели. Обнови задачи.|Подтверждено|Ждём ответ|Согласие отозвано|Участник недоступен или вышел|Прочитать решение и документ|Новая версия документа: организатору нужно обновить основание и собрать новые согласия.|Смена решения, документа или списка участников требует новых согласий. Согласие не назначает тебя исполнителем.|Настроить основание|Версия основания|Выбери|Документ или решение недоступны|Согласие относится только к этой задаче, решению и версии документа. Это не юридическое голосование.|Отказ от согласия не удаляет выполненную работу. Для новых действий потребуется согласование.|После сохранения нельзя брать задачу, сдавать или подтверждать результат, пока необходимые участники не согласятся.',
 en:'Task basis|Decision|Document and version|Whose consent is required (1–50)|Save basis|I confirm this task basis|Withdraw my consent|All required consents received|Execution awaits consent|No basis set — existing workflow|Data unavailable or stale. Refresh tasks.|Confirmed|Awaiting response|Consent withdrawn|Participant unavailable or left|Read decision and document|New document version: the organizer must update the basis and collect new consents.|Changing the decision, document or participant list requires new consents. Consent does not assign you the task.|Configure basis|Basis version|Choose|Document or decision unavailable|Consent applies only to this task, decision and document version. This is not a legal vote.|Withdrawal does not erase completed work. New actions require consent.|Once saved, taking the task, submitting and approving the result require all selected participants to consent.',
 sv:'Uppgiftens underlag|Beslut|Dokument och version|Vems samtycke krävs (1–50)|Spara underlag|Jag godkänner detta uppgiftsunderlag|Återkalla mitt samtycke|Alla nödvändiga samtycken finns|Utförandet väntar på samtycke|Inget underlag angivet — befintligt arbetsflöde|Uppgifter saknas eller är inaktuella. Uppdatera uppgifterna.|Bekräftat|Väntar på svar|Samtycke återkallat|Deltagaren saknas eller har lämnat|Läs beslut och dokument|Ny dokumentversion: arrangören behöver uppdatera underlaget och samla nya samtycken.|Ändrat beslut, dokument eller deltagarlista kräver nya samtycken. Samtycke tilldelar dig inte uppgiften.|Ange underlag|Underlagsversion|Välj|Dokument eller beslut saknas|Samtycket gäller bara denna uppgift, detta beslut och denna dokumentversion. Ingen juridisk omröstning.|Återkallelse raderar inte utfört arbete. Nya åtgärder kräver samtycke.|Efter sparande krävs allas valda samtycken för att ta uppgiften, lämna in eller godkänna resultatet.',
 uk:'Підстава завдання|Рішення|Документ і версія|Чия згода потрібна (1–50)|Зберегти підставу|Підтверджую підставу цього завдання|Відкликати мою згоду|Усі потрібні згоди отримано|Виконання чекає згоди|Підставу не задано — попередній порядок|Дані недоступні або застарілі. Онови завдання.|Підтверджено|Чекаємо відповідь|Згоду відкликано|Учасник недоступний або вийшов|Прочитати рішення й документ|Нова версія документа: організатор має оновити підставу й зібрати нові згоди.|Зміна рішення, документа чи учасників потребує нових згод. Згода не призначає тебе виконавцем.|Налаштувати підставу|Версія підстави|Обери|Документ або рішення недоступні|Згода лише на це завдання, рішення і версію документа. Це не юридичне голосування.|Відкликання не видаляє виконану роботу. Нові дії потребують згоди.|Після збереження взяти завдання, здати й підтвердити результат можна лише після згоди всіх обраних учасників.',
 fi:'Tehtävän peruste|Päätös|Asiakirja ja versio|Keiden suostumus tarvitaan (1–50)|Tallenna peruste|Hyväksyn tämän tehtävän perusteen|Peru suostumukseni|Kaikki tarvittavat suostumukset saatu|Toteutus odottaa suostumusta|Ei perustetta — nykyinen työnkulku|Tiedot puuttuvat tai ovat vanhentuneet. Päivitä tehtävät.|Vahvistettu|Odottaa vastausta|Suostumus peruttu|Osallistuja ei saatavilla tai poistunut|Lue päätös ja asiakirja|Uusi asiakirjaversio: järjestäjän pitää päivittää peruste ja kerätä uudet suostumukset.|Päätöksen, asiakirjan tai osallistujien muuttaminen vaatii uudet suostumukset. Suostumus ei määrää tehtävää sinulle.|Määritä peruste|Perusteen versio|Valitse|Asiakirja tai päätös ei saatavilla|Suostumus koskee vain tätä tehtävää, päätöstä ja asiakirjaversiota. Ei oikeudellinen äänestys.|Peruminen ei poista tehtyä työtä. Uudet toimet vaativat suostumuksen.|Tallennuksen jälkeen tehtävän ottaminen, tuloksen lähetys ja hyväksyntä vaativat kaikkien valittujen suostumuksen.',
 bs:'Osnova zadatka|Odluka|Dokument i verzija|Čija saglasnost je potrebna (1–50)|Sačuvaj osnovu|Potvrđujem osnovu ovog zadatka|Povuci moju saglasnost|Sve potrebne saglasnosti su primljene|Izvršenje čeka saglasnost|Osnova nije postavljena — postojeći tok|Podaci nisu dostupni ili su zastarjeli. Osvježi zadatke.|Potvrđeno|Čeka odgovor|Saglasnost povučena|Učesnik nedostupan ili je otišao|Pročitaj odluku i dokument|Nova verzija dokumenta: organizator treba ažurirati osnovu i prikupiti nove saglasnosti.|Promjena odluke, dokumenta ili učesnika zahtijeva nove saglasnosti. Saglasnost ti ne dodjeljuje zadatak.|Postavi osnovu|Verzija osnove|Odaberi|Dokument ili odluka nisu dostupni|Saglasnost važi samo za ovaj zadatak, odluku i verziju dokumenta. Nije pravno glasanje.|Povlačenje ne briše završen rad. Nove radnje zahtijevaju saglasnost.|Nakon čuvanja, preuzimanje zadatka, predaja i potvrda rezultata zahtijevaju saglasnost svih odabranih učesnika.',
 es:'Base de la tarea|Decisión|Documento y versión|De quién se requiere consentimiento (1–50)|Guardar base|Confirmo la base de esta tarea|Retirar mi consentimiento|Recibidos todos los consentimientos necesarios|Ejecución pendiente de consentimiento|Sin base definida — flujo existente|Datos no disponibles o antiguos. Actualiza las tareas.|Confirmado|Pendiente de respuesta|Consentimiento retirado|Participante no disponible o retirado|Leer decisión y documento|Nueva versión: el organizador debe actualizar la base y recopilar nuevos consentimientos.|Cambiar decisión, documento o participantes requiere nuevos consentimientos. Consentir no te asigna la tarea.|Configurar base|Versión de la base|Elegir|Documento o decisión no disponible|El consentimiento solo se aplica a esta tarea, decisión y versión. No es una votación legal.|Retirarlo no borra trabajo completado. Las nuevas acciones requieren consentimiento.|Al guardar, asumir la tarea, enviar y aprobar el resultado requiere el consentimiento de todos los participantes seleccionados.',
 ar:'أساس المهمة|القرار|المستند والإصدار|موافقة من مطلوبة (1–50)|حفظ الأساس|أوافق على أساس هذه المهمة|سحب موافقتي|تم تلقي جميع الموافقات المطلوبة|التنفيذ ينتظر الموافقة|لم يحدد أساس — سير العمل السابق|البيانات غير متاحة أو قديمة. حدّث المهام.|تم التأكيد|بانتظار الرد|سُحبت الموافقة|المشارك غير متاح أو غادر|قراءة القرار والمستند|إصدار جديد: على المنظم تحديث الأساس وجمع موافقات جديدة.|تغيير القرار أو المستند أو المشاركين يتطلب موافقات جديدة. الموافقة لا تسند المهمة إليك.|تحديد الأساس|إصدار الأساس|اختر|المستند أو القرار غير متاح|الموافقة لهذه المهمة والقرار وإصدار المستند فقط. ليست تصويتًا قانونيًا.|السحب لا يمحو العمل المنجز. الإجراءات الجديدة تتطلب موافقة.|بعد الحفظ يتطلب تولي المهمة وإرسال النتيجة واعتمادها موافقة جميع المشاركين المختارين.',
 fa:'مبنای کار|تصمیم|سند و نسخه|رضایت چه کسانی لازم است (1–50)|ذخیره مبنا|مبنای این کار را تأیید می‌کنم|پس گرفتن رضایتم|همه رضایت‌های لازم دریافت شد|اجرا در انتظار رضایت|مبنا تعیین نشده — روند قبلی|داده‌ها در دسترس نیستند یا قدیمی‌اند. کارها را تازه‌سازی کنید.|تأیید شده|در انتظار پاسخ|رضایت پس گرفته شد|شرکت‌کننده در دسترس نیست یا خارج شده|خواندن تصمیم و سند|نسخه جدید سند: برگزارکننده باید مبنا را به‌روز کند و رضایت تازه بگیرد.|تغییر تصمیم، سند یا فهرست افراد نیازمند رضایت تازه است. رضایت کار را به شما واگذار نمی‌کند.|تعیین مبنا|نسخه مبنا|انتخاب|سند یا تصمیم در دسترس نیست|رضایت فقط برای این کار، تصمیم و نسخه سند است. رأی‌گیری حقوقی نیست.|پس گرفتن رضایت کار انجام‌شده را حذف نمی‌کند. اقدامات جدید رضایت می‌خواهند.|پس از ذخیره، پذیرفتن کار، ارسال و تأیید نتیجه نیازمند رضایت همه افراد انتخاب‌شده است.',
 so:'Aasaaska hawsha|Go’aanka|Dukumenti iyo nooc|Oggolaanshaha yaa loo baahan yahay (1–50)|Kaydi aasaaska|Waxaan xaqiijinayaa aasaaska hawshan|Ka noqo oggolaanshahayga|Dhammaan oggolaanshihii loo baahnaa waa la helay|Fulintu waxay sugaysaa oggolaansho|Aasaas lama dejin — habkii hore|Xogtu ma jirto ama waa duug. Cusboonaysii hawlaha.|La xaqiijiyey|Jawaab ayaa la sugayaa|Oggolaanshaha waa laga noqday|Ka qaybgaluhu ma jiro ama wuu baxay|Akhri go’aanka iyo dukumentiga|Nooc dukumenti cusub: qabanqaabiyuhu ha cusboonaysiiyo aasaaska oo ha ururiyo oggolaansho cusub.|Beddelka go’aanka, dukumentiga ama dadka wuxuu u baahan yahay oggolaansho cusub. Oggolaanshuhu hawsha kuguma xilsaaryo.|Deji aasaaska|Nooca aasaaska|Dooro|Dukumenti ama go’aan lama heli karo|Oggolaanshuhu hawshan, go’aankan iyo noocan dukumenti oo keliya ayuu khuseeyaa. Ma aha codbixin sharci ah.|Ka noqoshadu ma tirtirto shaqadii la qabtay. Tallaabooyin cusub waxay u baahan yihiin oggolaansho.|Marka la kaydiyo, qaadashada hawsha, gudbinta iyo xaqiijinta natiijada waxay u baahan yihiin oggolaanshaha dhammaan dadka la doortay.',
 ku:'Bingeha peywirê|Biryar|Belge û guherto|Razîbûna kê pêwîst e (1–50)|Bingehê tomar bike|Ez bingeha vê peywirê dipejirînim|Razîbûna min paşve bigire|Hemû razîbûnên pêwîst hatin|Pêkanîn li benda razîbûnê ye|Bingeh nehatiye danîn — pêvajoya berê|Dane ne berdest in an kevn in. Peywiran nû bike.|Pejirandî|Li benda bersivê|Razîbûn hate paşvekişandin|Beşdar ne berdest e an derketiye|Biryar û belgeyê bixwîne|Guhertoyeke nû: organîzator divê bingehê nû bike û razîbûnên nû berhev bike.|Guhertina biryarê, belgeyê an beşdaran razîbûnên nû dixwaze. Razîbûn peywirê nade te.|Bingehê saz bike|Guhertoya bingehê|Hilbijêre|Belge an biryar ne berdest e|Razîbûn tenê ji bo vê peywirê, biryarê û guhertoya belgeyê ye. Ev dengdana qanûnî nîne.|Paşvekişandin karê qediyayî jê nabe. Gavên nû razîbûn dixwazin.|Piştî tomarkirinê girtina peywirê, şandin û pejirandina encamê razîbûna hemû beşdarên hilbijartî dixwaze.'
};
const basisText=i=>(basisCopy[document.documentElement.lang]||basisCopy.en).split('|')[i];
const basisFresh=s=>!!s&&!s.error&&Array.isArray(s.rows)&&Number.isFinite(s.loadedAt)&&Date.now()-s.loadedAt<60000&&globalThis.navigator?.onLine!==false;
function basisAllowed(state,id){if(!basisFresh(state))return false;const b=state.rows.find(b=>b.task_id===id);return !b||b.ready===true;}
function renderBasis({task,state,documents,decisions,members,user,owner,active,name,draft}){
 const tx=i=>esc(basisText(i));
 let out=`<section class="task-basis" id="task-basis-${esc(task.id)}"><h4>${tx(0)}</h4>`;
 if(!basisFresh(state))return out+`<p role="status">${tx(10)}</p></section>`;
 const b=state.rows.find(x=>x.task_id===task.id),mine=b?.signers.find(s=>s.user_id===user.id);
 const stale=b&&b.document_revision!==b.latest_document_revision,missing=b&&(!b.document||!b.decision);
 if(b){
  out+=`<p class="meta">${tx(19)} ${b.revision} · ${tx(b.ready?7:8)}</p>${stale?`<p role="status">${tx(16)}</p>`:''}${missing?`<p role="status">${tx(21)}</p>`:''}<p class="meta">${tx(22)}</p>`;
  out+=`<details><summary>${tx(15)}</summary><h5>${tx(1)}: ${esc(b.decision?.question||basisText(21))}</h5><p>${esc(b.decision?.options?.[b.decision.selected_option]||'')}</p><p style="white-space:pre-wrap">${esc(b.decision?.rationale||'')}</p><h5>${esc(b.document?.title||basisText(21))} · v${esc(b.document_revision)}</h5><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(b.document?.body||'')}</p></details>`;
  out+=`<ul>${b.signers.map(s=>`<li>${esc(s.user_id?name(s.user_id):basisText(14))} — ${tx(!s.member?14:s.confirmed===true?11:s.confirmed===false?13:12)}${s.responded_at?' · '+esc(new Date(s.responded_at).toLocaleString()):''}</li>`).join('')}</ul>`;
  if(mine&&(mine.confirmed||active&&task.work_stage!=='verified'&&!stale&&!missing))out+=`<form class="netTaskBasisConsent"><input type="hidden" name="task" value="${esc(task.id)}"><input type="hidden" name="revision" value="${b.revision}"><button class="button secondary" value="${mine.confirmed?'no':'yes'}">${tx(mine.confirmed?6:5)}</button></form>`;
  if(task.work_stage==='verified')out+=`<p class="meta">${tx(23)}</p>`;
 }else out+=`<p class="meta">${tx(9)}</p>`;
 if(owner&&active&&task.work_stage!=='verified'&&(!b||b.revision<100)){
  if(!documents||documents.error||!decisions||decisions.error)return out+`<p role="status">${tx(10)}</p></section>`;
  const d=draft||{revision:b?.revision||0,decision:b?.decision_id||task.source_decision_id||'',document:b?.document_id?b.document_id+':'+b.document_revision:'',signers:b?.signers.filter(s=>s.member).map(s=>s.user_id)||[]};
  const docs=documents.rows.filter(x=>['rules','estimate'].includes(x.kind)),ds=decisions.decisions.filter(x=>x.decided_at);
  out+=`<details${draft?' open':''}><summary>${tx(18)}</summary><form class="editor netTaskBasis"><input type="hidden" name="task" value="${esc(task.id)}"><input type="hidden" name="revision" value="${esc(d.revision)}"><p class="meta">${tx(17)}</p><p>${tx(24)}</p><label>${tx(1)}<select name="decision" required><option value="">${tx(20)}</option>${ds.map(x=>`<option value="${esc(x.id)}"${x.id===d.decision?' selected':''}>${esc(x.question)}</option>`).join('')}</select></label><label>${tx(2)}<select name="document" required><option value="">${tx(20)}</option>${d.document&&!docs.some(x=>x.document_id+':'+x.revision===d.document)?`<option selected disabled value="${esc(d.document)}">${esc(b?.document?.title||basisText(21))} · ${esc(d.document.split(':')[1])}</option>`:''}${docs.map(x=>`<option value="${esc(x.document_id+':'+x.revision)}"${x.document_id+':'+x.revision===d.document?' selected':''}>${esc(x.title)} · v${x.revision}</option>`).join('')}</select></label><fieldset><legend>${tx(3)}</legend>${members.map(m=>`<label><input type="checkbox" name="signers" value="${esc(m.user_id)}"${d.signers.includes(m.user_id)?' checked':''}>${esc(name(m.user_id))}</label>`).join('')}</fieldset><button class="button">${tx(4)}</button></form></details>`;
 }
 return out+'</section>';
}
// Feedback belongs to an approved result. Aggregates are limited by project visibility.
const feedbackCopy={
 ru:'Совместные дела|Принято работ|Авторов отзывов|По одному последнему отзыву от каждого человека в общих проектах.|Отзыв о работе|Понятный результат|Помощь команде|Можно положиться|Пришлось уточнять|Отозвать отзыв|Сохранить|Обновите данные и повторите|Видят участники проекта',
 en:'Work together|Accepted results|Reviewers|One latest review per person across shared projects.|Work review|Clear result|Helped the team|Dependable|Needed clarification|Withdraw review|Save|Refresh and retry|Visible to project members',
 sv:'Gemensamt arbete|Godkända resultat|Omdömesgivare|Senaste omdömet per person i gemensamma projekt.|Omdöme|Tydligt resultat|Hjälpte gruppen|Pålitlig|Behövde förtydligas|Ta bort omdömet|Spara|Uppdatera och försök igen|Synligt för projektdeltagare',
 uk:'Спільні справи|Прийнято робіт|Авторів відгуків|Один останній відгук кожної людини у спільних проєктах.|Відгук|Зрозумілий результат|Допомога команді|Можна покластися|Потрібні уточнення|Відкликати|Зберегти|Оновіть і повторіть|Видно учасникам проєкту',
 fi:'Yhteiset työt|Hyväksytyt tulokset|Arvioijat|Viimeisin arvio kultakin yhteisissä projekteissa.|Palaute|Selkeä tulos|Auttoi ryhmää|Luotettava|Vaati tarkennusta|Peru palaute|Tallenna|Päivitä ja yritä uudelleen|Näkyy projektin jäsenille',
 es:'Trabajo conjunto|Resultados aceptados|Personas que opinaron|Última opinión de cada persona en proyectos comunes.|Opinión|Resultado claro|Ayudó al equipo|De confianza|Requirió aclaraciones|Retirar opinión|Guardar|Actualiza e inténtalo de nuevo|Visible para el equipo',
 ar:'عمل مشترك|نتائج مقبولة|المقيّمون|آخر تقييم لكل شخص في المشاريع المشتركة.|تقييم العمل|نتيجة واضحة|ساعد الفريق|موثوق|احتاج إلى توضيح|سحب التقييم|حفظ|حدّث وحاول مجددًا|يراه أعضاء المشروع',
 fa:'کار مشترک|نتایج پذیرفته شده|ارزیابان|آخرین نظر هر نفر در پروژه‌های مشترک.|نظر|نتیجه روشن|کمک به تیم|قابل اعتماد|نیاز به توضیح|حذف نظر|ذخیره|تازه کنید و دوباره تلاش کنید|اعضای پروژه می‌بینند',
 bs:'Zajednički rad|Prihvaćeni rezultati|Autori osvrta|Zadnji osvrt svake osobe u zajedničkim projektima.|Osvrt|Jasan rezultat|Pomoć timu|Pouzdano|Trebalo pojašnjenje|Povuci osvrt|Sačuvaj|Osvježi i pokušaj ponovo|Vide članovi projekta',
 ku:'Karên hevpar|Encamên pejirandî|Nirxîner|Nirxandina dawî ya her kesî di projeyên hevpar de.|Nirxandin|Encama zelal|Alîkariya tîmê|Pêbawer|Ravekirin pêwîst bû|Nirxandinê rake|Tomar bike|Nû bike û dîsa biceribîne|Endamên projeyê dibînin',
 so:'Shaqo wadajir ah|Natiijooyin la aqbalay|Dadka qiimeeyay|Qiimeyntii ugu dambaysay qofkiiba ee mashaariicda la wadaago.|Qiimeyn|Natiijo cad|Caawiyay kooxda|Lagu kalsoon yahay|Sharaxaad u baahday|Ka noqo|Kaydi|Cusboonaysii oo ku celi|Xubnaha mashruuca ayaa arka'
};
const medalGoals=[[1,3,10,25],[1,3,10,25],[1,3,10,25],[5,10,25,50],[10,25,50,100],[100000,250000,500000,1000000]];
const medalRanks=values=>medalGoals.map((steps,i)=>steps.filter(v=>v<=values[i]).length);
const cheerCopy={
 ru:'Мура|Есть новый значок!|Новый уровень!|Закрыть|Дальше|Вместе покупать приятнее!|Первый заказ уже у людей!|Твоя вещь пригодилась!|Твою работу приняли!|Уже десять человек с твоей помощью!|Вот это экономия!',
 en:'Mura|New badge!|Level up!|Close|Next',sv:'Mura|Nytt märke!|Ny nivå!|Stäng|Nästa',
 uk:'Мура|Нова відзнака!|Новий рівень!|Закрити|Далі',es:'Mura|¡Nueva insignia!|¡Nuevo nivel!|Cerrar|Siguiente',
 fi:'Mura|Uusi merkki!|Uusi taso!|Sulje|Seuraava',bs:'Mura|Nova značka!|Novi nivo!|Zatvori|Dalje',
 ku:'Mura|Nîşana nû!|Asta nû!|Bigire|Pêş',so:'Mura|Calaamad cusub!|Heer cusub!|Xir|Xiga',
 ar:'مورا|شارة جديدة!|مستوى جديد!|إغلاق|التالي',fa:'مورا|نشان جدید!|سطح جدید!|بستن|بعدی'
};
// Local display state only. It never grants a level or changes public visibility.
const medalSeen=new Map();
function newMedals(uid,ranks){
 const key='folkoop-medals-seen-v1:'+uid;
 let prior=medalSeen.get(uid);
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved)&&saved.length===6&&saved.every(x=>Number.isInteger(x)&&x>=0&&x<=4))
   prior=saved.map((v,i)=>Math.max(v,prior?.[i]||0));
 }catch{}
 const high=ranks.map((v,i)=>Math.max(v,prior?.[i]||0));
 medalSeen.set(uid,high);
 if(!prior||high.some((v,i)=>v!==prior[i]))try{localStorage.setItem(key,JSON.stringify(high));}catch{}
 return prior?ranks.map((_,i)=>i).filter(i=>ranks[i]>prior[i]):[];
}
const medalCopy={
 ru:'Мои значки|Получен|До цели|Первая закупка|Организатор|Делюсь вещами|Мастер дела|Круг помощи|Тысяча крон',
 en:'My badges|Earned|Remaining|First purchase|Organizer|Sharing|Skilled hands|Helping circle|Thousand kronor',
 sv:'Mina märken|Uppnått|Kvar|Första köpet|Arrangör|Utlånare|Händig|Hjälpkrets|Tusen kronor',
 uk:'Мої відзнаки|Отримано|Залишилось|Перша закупівля|Організатор|Ділюся речами|Майстер|Коло допомоги|Тисяча крон',
 es:'Mis insignias|Logrado|Falta|Primera compra|Organización|Compartir|Destreza|Red de ayuda|Mil coronas',
 fi:'Omat merkit|Ansaittu|Jäljellä|Ensiostos|Järjestäjä|Jakaminen|Taitaja|Apupiiri|Tuhat kruunua',
 bs:'Moje značke|Osvojeno|Preostalo|Prva kupovina|Organizator|Dijeljenje|Majstor|Krug pomoći|Hiljadu kruna',
 ku:'Nîşanên min|Hat bidestxistin|Mayî|Kirîna yekem|Rêxistîner|Parvekirin|Hosta|Dora alîkariyê|Hezar kron',
 so:'Calaamadahayga|Helay|Haray|Iibsiga koowaad|Qabanqaabiye|Wadaag|Xirfad|Caawimo|Kun karoon',
 ar:'شاراتي|تم الإنجاز|المتبقي|أول شراء|المنظم|المشاركة|الإتقان|دائرة العون|ألف كرونة',
 fa:'نشان‌های من|کسب شده|مانده|اولین خرید|برگزارکننده|اشتراک|ماهر|حلقه کمک|هزار کرون'
};
const medalArt=[
 ['#78f1cc','M17 27h30l-4 17H21z M24 27l6-9m10 9-6-9m-6 15v5m8-5v5'],
 ['#ffb485','M17 24l15-7 15 7v16l-15 8-15-8z M17 24l15 8 15-8M32 32v16M25 21l14 7'],
 ['#b2a1ff','M17 27h29l-7-7m8 17H18l7 7'],
 ['#fee476','M32 16l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z'],
 ['#ff9fc6','M32 46C27 42 16 34 16 26c0-9 10-12 16-4 6-8 16-5 16 4 0 8-11 16-16 20z'],
 ['#bfea67','M45 32a13 13 0 1 1-26 0 13 13 0 1 1 26 0M28 25v14m8-14-8 7 8 7']
];
function medalIcon(i){
 const [fill,d]=medalArt[i];
 const node=(name,attrs)=>{
  const n=document.createElementNS('http://www.w3.org/2000/svg',name);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  return n;
 };
 const svg=node('svg',{viewBox:'0 0 64 64','aria-hidden':'true'});
 const points=Array.from({length:32},(_,j)=>{
  const a=j*Math.PI/16,r=j%2?28:32;
  return [32+r*Math.cos(a),32+r*Math.sin(a)].join(',');
 });
 svg.append(node('polygon',{points:points.join(' '),fill}),
  node('circle',{cx:32,cy:32,r:24,fill:'none',stroke:'#171735','stroke-opacity':'.35','stroke-width':1.5}),
  node('path',{d,fill:'none',stroke:'#171735','stroke-width':3.3,'stroke-linecap':'round','stroke-linejoin':'round'}));
 return svg;
}
const levelCopy={
 ru:'Бронза|Серебро|Золото|Платина|На публичной странице|Сохранить для всех|Сохранено|Сначала опубликуй страницу в профиле. Уровни обновляются при сохранении.',
 en:'Bronze|Silver|Gold|Platinum|On my public page|Save publicly|Saved|Publish your profile first. Levels refresh on save.',
 sv:'Brons|Silver|Guld|Platina|På min offentliga sida|Spara offentligt|Sparat|Publicera din profil först. Nivåerna uppdateras när du sparar.',
 uk:'Бронза|Срібло|Золото|Платина|На публічній сторінці|Зберегти для всіх|Збережено|Спочатку опублікуй профіль. Рівні оновлюються при збереженні.',
 es:'Bronce|Plata|Oro|Platino|En mi página pública|Guardar públicamente|Guardado|Publica tu perfil primero. Los niveles cambian al guardar.',
 fi:'Pronssi|Hopea|Kulta|Platina|Julkisella sivulla|Tallenna julkisesti|Tallennettu|Julkaise ensin profiili. Tasot päivittyvät tallennettaessa.',
 bs:'Bronza|Srebro|Zlato|Platina|Na javnoj stranici|Sačuvaj javno|Sačuvano|Prvo objavi profil. Nivoi se ažuriraju pri spremanju.',
 ku:'Bronz|Zîv|Zêr|Platîn|Li rûpela giştî|Giştî tomar bike|Hat tomarkirin|Pêşî profîlê biweşîne. Ast bi tomarkirinê nû dibin.',
 so:'Maar|Qalin|Dahab|Balaatiin|Bogga dadweynaha|U kaydi dadweynaha|La kaydiyey|Marka hore daabac boggaaga. Heerarku way cusboonaadaan markaad kaydiso.',
 ar:'برونز|فضة|ذهب|بلاتين|على صفحتي العامة|حفظ للجميع|تم الحفظ|انشر صفحتك أولاً. تتحدث المستويات عند الحفظ.',
 fa:'برنز|نقره|طلا|پلاتین|صفحه عمومی من|ذخیره عمومی|ذخیره شد|ابتدا صفحه را منتشر کن. سطح هنگام ذخیره تغییر می‌کند.'
};
function rankedIcon(i,level){
 const svg=medalIcon(i);
 if(level){
  const ring=svg.querySelector('circle');
  ring.setAttribute('stroke',['','#a7542e','#e6edff','#ffbf14','#6de9ff'][level]);
  ring.setAttribute('stroke-width',5);ring.setAttribute('stroke-opacity',1);
  svg.dataset.level=level;
 }
 return svg;
}
function publicMedals(parent,items){
 if(!parent||!Array.isArray(items))return;
 const lang=document.documentElement.lang,t=(medalCopy[lang]||medalCopy.en).split('|'),levels=(levelCopy[lang]||levelCopy.en).split('|');
 const row=document.createElement('div');row.className='profile-medals';
 for(const item of items.slice(0,3)){
  const i=item?.id,n=item?.level;
  if(!Number.isInteger(i)||i<0||i>5||!Number.isInteger(n)||n<1||n>4)continue;
  const tile=document.createElement('div'),level=document.createElement('b');
  level.textContent=levels[n-1];tile.append(rankedIcon(i,n),t[i+3],level);row.append(tile);
 }
 if(row.childElementCount)parent.after(row);
}
const posterCopy={
 ru:'Картинка|Текст|Сохранить PNG',en:'Image|Text|Save PNG',sv:'Bild|Text|Spara PNG',
 uk:'Зображення|Текст|Зберегти PNG',es:'Imagen|Texto|Guardar PNG',fi:'Kuva|Teksti|Tallenna PNG',
 bs:'Slika|Tekst|Sačuvaj PNG',ku:'Wêne|Nivîs|PNG tomar bike',so:'Sawir|Qoraal|Kaydi PNG',
 ar:'صورة|نص|حفظ PNG',fa:'تصویر|متن|ذخیره PNG'
};
// Only selected aggregate labels and values enter the drawing surface.
function drawMonthPoster(canvas,month,year,items,badge=false){
 const c=canvas.getContext('2d'),ink='#141232',mint='#84ffcf',pink='#ff97ca',lemon='#ecff70',ivory='#fff9eb';
 canvas.width=1080;canvas.height=1920;
 c.fillStyle=ink;c.fillRect(0,0,1080,1920);
 function text(value,x,y,size,color,width=920,weight=800){
  c.font=weight+' '+size+'px Arial, sans-serif';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
  c.fillText(String(value),x,y,width);
 }
 function spark(x,y,r,color){
  c.save();c.translate(x,y);c.fillStyle=color;c.beginPath();c.moveTo(0,-r);
  for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,r,0);c.rotate(Math.PI/2);}
  c.fill();c.restore();
 }
 function loops(x,y,color){
  c.strokeStyle=color;c.lineWidth=27;
  for(let i=0;i<7;i++){
   c.beginPath();c.ellipse(x,y,620-i*45,295-i*32,-.44,0,Math.PI*2);c.stroke();
  }
 }
 loops(100,0,'#7057ff');loops(963,1920,'#7057ff');
 spark(875,140,110,pink);spark(211,1770,106,mint);
 text('FOLKOOP    /    '+year,540,313,45,ivory);
 text(month,540,439,134,ivory,900);
 const cy=badge?913:items.length===1?1010:items.length===2?916:821;
 const radius=items.length===1?494:items.length===2?440:394;
 c.fillStyle=mint;c.beginPath();
 for(let i=0;i<720;i++){
  const a=i*Math.PI/360,r=radius*(1+.047*Math.sin(16*a));
  c.lineTo(540+1.15*r*Math.cos(a),cy+.77*r*Math.sin(a));
 }
 c.closePath();c.fill();
 spark(106,cy-203,84,lemon);spark(955,cy+180,91,pink);
 const [label,value]=items[0],parts=String(value).split(' · ');
 text(label,540,cy-127,54,ink,740,700);
 const rows=Math.min(4,parts.length);
 for(let i=0;i<rows;i++){
  const row=parts.filter((_,j)=>j%rows===i).join(' · ');
  text(row,540,cy+52+(i-(rows-1)/2)*(225/rows),rows===1?164:194/rows,ink,730);
 }
 const top=items.length===2?1320:1180;
 items.slice(1).forEach(([name,n],i)=>{
  const y=top+i*145;
  c.fillStyle=[lemon,pink,ivory][i];c.beginPath();c.roundRect(90,y,900,128,64);c.fill();
  text(name,432,y+65,52,ink,590,700);text(n,860,y+65,82,ink,195);
 });
 text('folkoop.pages.dev',540,1680,40,ivory,550,600);
}
const monthCopy={
 ru:'Твой % в FOLKOOP|Впервые вместе|Общих дел|Выбери, чем поделиться|Поделиться|Скопировать|Скопировано|Пока нет подтверждённых дел|Мой % в FOLKOOP|За всё время|Впервые вместе — первое общее дело в доступной истории.',
 en:'Your % in FOLKOOP|New collaborators|Shared activities|Choose what to share|Share|Copy|Copied|No verified activity yet|My % in FOLKOOP|All time|New means your first shared activity on record.',
 sv:'Din % i FOLKOOP|Nya kontakter|Gemensamma aktiviteter|Välj vad du vill dela|Dela|Kopiera|Kopierat|Inga bekräftade aktiviteter än|Min % i FOLKOOP|Totalt|Ny kontakt betyder första gemensamma aktiviteten i historiken.',
 uk:'Твій % у FOLKOOP|Вперше разом|Спільні справи|Обери, чим поділитися|Поділитися|Копіювати|Скопійовано|Ще немає справ|Мій % у FOLKOOP|За весь час|Вперше разом за доступною історією.',
 es:'Tu % en FOLKOOP|Nuevos contactos|Actividades|Elige qué compartir|Compartir|Copiar|Copiado|Sin actividad confirmada|Mi % en FOLKOOP|Total|Primer encuentro registrado en una actividad.',
 fi:'Sinun % FOLKOOPissa|Uudet tuttavuudet|Yhteiset teot|Valitse jaettavat tiedot|Jaa|Kopioi|Kopioitu|Ei vielä toimintaa|Minun % FOLKOOPissa|Yhteensä|Ensimmäinen yhteinen teko historiassa.',
 bs:'Tvoj % u FOLKOOP-u|Novi kontakti|Zajedničke aktivnosti|Odaberi šta dijeliš|Podijeli|Kopiraj|Kopirano|Nema potvrđenih aktivnosti|Moj % u FOLKOOP-u|Ukupno|Prva zajednička aktivnost u historiji.',
 ku:'% ya te li FOLKOOP|Têkiliyên nû|Karên hevpar|Hilbijêre|Parve bike|Kopî bike|Hat kopîkirin|Hê çalakî tune|% ya min li FOLKOOP|Giştî|Karê yekem ê hevpar di dîrokê de.',
 so:'% ee FOLKOOP|Dad cusub|Hawlo wadajir ah|Dooro waxa la wadaagayo|La wadaag|Nuqul|La guuriyey|Weli wax hawl ah ma jiraan|% ee FOLKOOP|Dhammaan|Hawsha ugu horreysa ee wadajirka ah.',
 ar:'شهرك % في FOLKOOP|تعاون جديد|أنشطة مشتركة|اختر ما تشاركه|مشاركة|نسخ|تم النسخ|لا أنشطة مؤكدة|شهري % في FOLKOOP|الإجمالي|أول نشاط مشترك مسجل.',
 fa:'ماه تو % در FOLKOOP|همکاران جدید|فعالیت مشترک|برای اشتراک انتخاب کن|اشتراک|کپی|کپی شد|فعالیتی ثبت نشده|ماه من % در FOLKOOP|مجموع|اولین فعالیت مشترک ثبت شده.'
};
const benefitCopy={
 ru:'Моя польза|Сэкономлено|Заработано|Помог людям|Получено|Работа принята|Мне помогли|Покупка|Взял вещь|Дал вещь|Выдал заказ|Моя запись, SEK|Показать ещё|Только мне. Скидка без доставки. Доход отмечаю сам. Получено — покупки, вещи и принятые работы.',
 en:'My benefits|Saved|Earned|People helped|Received|Work accepted|Help received|Purchase|Borrowed|Lent|Order handed over|My entry, SEK|Show more|Private. Savings exclude delivery. Earnings are self-reported. Received counts purchases, loans and tasks.',
 sv:'Min nytta|Sparat|Tjänat|Personer hjälpta|Mottaget|Arbete godkänt|Fick hjälp|Köp|Lånat|Lånat ut|Lämnat ut|Min notering, SEK|Visa fler|Privat. Rabatt utan frakt. Egen inkomstnotering. Mottaget räknar köp, lån och uppgifter.',
 uk:'Моя користь|Економія|Зароблено|Людей підтримано|Отримано|Роботу прийнято|Мені допомогли|Покупка|Позичено|Надано|Видано|Мій запис, SEK|Ще|Приватно. Знижка без доставки. Дохід вказую сам. Отримано покупки, речі й роботи.',
 es:'Mi actividad|Ahorro|Ingresos|Personas ayudadas|Recibido|Trabajo aceptado|Ayuda recibida|Compra|Tomé prestado|Presté|Entrega|Mi registro, SEK|Ver más|Privado. Ahorro sin envío. Ingresos anotados por mí. Recibido incluye compras, préstamos y tareas.',
 fi:'Oma hyöty|Säästö|Ansiot|Autettuja|Saatu|Työ hyväksytty|Sain apua|Osto|Lainasin|Annoin lainaan|Luovutus|Oma merkintä, SEK|Lisää|Yksityinen. Säästö ilman kuljetusta. Itse kirjatut tulot. Ostot, lainat ja tehtävät.',
 bs:'Moja korist|Ušteda|Zarada|Pomognuto ljudi|Primljeno|Rad prihvaćen|Primljena pomoć|Kupovina|Posuđeno|Dato na zajam|Predato|Moj unos, SEK|Više|Privatno. Ušteda bez dostave. Lični unos zarade. Kupovine, zajmovi i zadaci.',
 ku:'Feydeya min|Teserûf|Dahat|Kesên alîkarîkirî|Wergirtî|Kar hat pejirandin|Alîkarî|Kirîn|Deyn girt|Deyn da|Radest kir|Tomara min, SEK|Zêdetir|Taybet. Bê veguhastin. Dahata ku min tomar kir. Kirîn, deyn û kar.',
 so:'Faa’iidadayda|Kayd|Dakhli|Dad aan caawiyay|Helay|Shaqo la aqbalay|Caawimo|Iibsi|Amaahday|Amaahiyay|Wareejin|Diiwaankayga, SEK|Dheeraad|Gaar ah. Kayd aan rarid lahayn. Dakhli aan qoray. Iibsi, amaah iyo shaqo.',
 ar:'فائدتي|التوفير|الدخل|أشخاص ساعدتهم|المستلم|عمل مقبول|مساعدة|شراء|استعرت|أعرت|سلّمت|تسجيلي، SEK|المزيد|خاص. خصم دون توصيل. الدخل أسجله بنفسي. مشتريات واستعارات ومهام.',
 fa:'سود من|صرفه‌جویی|درآمد|افراد کمک‌شده|دریافتی|کار تأیید شد|کمک گرفتم|خرید|قرض گرفتم|قرض دادم|تحویل|ثبت من، SEK|بیشتر|خصوصی. تخفیف بدون ارسال. درآمد را خودم ثبت می‌کنم. خرید، امانت و کار.'
};
const trustCopy={
 ru:'Карточка доверия|Закупок с выдачей|Вещей в срок|Скидка для других|По доступным вам делам. Скидка от базовой цены за полученные товары, без доставки.',
 en:'Trust card|Group buys delivered|Items on time|Others saved|Visible activity only. Discount from base price on collected goods, excluding delivery.',
 sv:'Förtroendekort|Slutförda inköp|Saker i tid|Andras rabatt|Synlig aktivitet. Rabatt på hämtade varor jämfört med grundpriset, utan frakt.',
 uk:'Картка довіри|Видані закупівлі|Речей вчасно|Знижка іншим|Доступні справи. Знижка від базової ціни отриманих товарів без доставки.',
 es:'Confianza|Compras entregadas|Objetos a tiempo|Ahorro de otros|Actividad visible. Descuento sobre el precio base de bienes recogidos, sin envío.',
 fi:'Luottamus|Valmiit ostot|Ajallaan|Muiden säästö|Näkyvät tiedot. Noudettujen tuotteiden alennus perushinnasta ilman toimitusta.',
 bs:'Povjerenje|Završene kupovine|Vraćeno na vrijeme|Ušteda drugih|Vidljivi podaci. Popust na osnovnu cijenu preuzete robe bez dostave.',
 ku:'Pêbawerî|Kirînên qediyayî|Di wextê de|Erzanî ji bo kesên din|Tenê karên xuya. Erzanî li gorî bihayê bingehîn, bê veguhastin.',
 so:'Kalsooni|Iibsiyo dhammaaday|Waqtigooda|Kaydka dadka kale|Xogta muuqata. Qiimo dhimista alaabta la qaatay, gaarsiin la’aan.',
 ar:'بطاقة الثقة|مشتريات مكتملة|إرجاع في الموعد|توفير الآخرين|النشاط المرئي فقط. الخصم من السعر الأساسي للسلع المستلمة دون التوصيل.',
 fa:'کارت اعتماد|خریدهای تکمیل شده|بازگشت به موقع|صرفه‌جویی دیگران|فعالیت قابل مشاهده. تخفیف از قیمت پایه کالای دریافتی بدون ارسال.'
};
const peerCopy={
 ru:'Надёжность|Организатор закупки|Поставщик|Организатор встречи|Владелец вещи|Получатель|Договорённости выполнены?|Да|Частично|Нет|Нужно 3 автора|Оставить отзыв|Мой отзыв',
 en:'Reliability|Purchase organizer|Supplier|Meeting host|Lender|Borrower|Were commitments met?|Yes|Partly|No|3 reviewers needed|Review|My review',
 sv:'Pålitlighet|Inköpsansvarig|Leverantör|Mötesvärd|Utlånare|Låntagare|Hölls avtalet?|Ja|Delvis|Nej|3 omdömen krävs|Ge omdöme|Mitt omdöme',
 uk:'Надійність|Організатор закупівлі|Постачальник|Організатор зустрічі|Власник речі|Отримувач|Домовленості виконано?|Так|Частково|Ні|Потрібні 3 автори|Залишити відгук|Мій відгук',
 fi:'Luotettavuus|Ostojärjestäjä|Toimittaja|Kokouksen vetäjä|Lainaaja|Lainansaaja|Pidettiinkö lupaukset?|Kyllä|Osittain|Ei|Tarvitaan 3 arvioijaa|Arvioi|Oma arvio',
 es:'Fiabilidad|Organizador de compra|Proveedor|Anfitrión|Prestamista|Prestatario|¿Se cumplió lo acordado?|Sí|En parte|No|Se requieren 3 autores|Valorar|Mi valoración',
 ar:'الموثوقية|منظم الشراء|المورد|منظم اللقاء|المعير|المستعير|هل تم الوفاء بالاتفاق؟|نعم|جزئياً|لا|يلزم ٣ مقيّمين|قيّم|تقييمي',
 fa:'اعتماد|مسئول خرید|تأمین‌کننده|میزبان|امانت‌دهنده|امانت‌گیرنده|توافق رعایت شد؟|بله|تا حدی|خیر|۳ ارزیاب لازم است|ارزیابی|نظر من',
 bs:'Pouzdanost|Organizator kupovine|Dobavljač|Domaćin|Vlasnik|Korisnik|Dogovor ispunjen?|Da|Djelimično|Ne|Potrebna su 3 autora|Ocijeni|Moja ocjena',
 ku:'Pêbawerî|Rêxistînerê kirînê|Dabînker|Mêvandar|Deynker|Deyngir|Peyman pêk hat?|Erê|Hinek|Na|3 nirxîner lazim in|Binirxîne|Nirxa min',
 so:'Kalsooni|Qabanqaabiyaha iibsiga|Alaab-qeybiye|Martigeliye|Amaahiye|Amaahde|Heshiiska ma la fuliyay?|Haa|Qayb|Maya|3 qof ayaa loo baahan yahay|Qiimee|Qiimayntayda'
};
// A render (including local discovery filters) does not end a session.
// Keep pending claims in memory until the user can see and dismiss them.
const cheerSessions=new WeakMap(),observedClients=new WeakSet();
function cheerSession(api,uid){
 if(!observedClients.has(api)){
  observedClients.add(api);
  api.onChange?.(()=>cheerSessions.delete(api));
 }
 let session=cheerSessions.get(api);
 if(session?.uid!==uid){
  session={uid,queue:new Map()};
  cheerSessions.set(api,session);
 }
 return session;
}
const retryCheers={
 ru:'История поздравлений недоступна. Повторить',en:'Congratulations unavailable. Retry',sv:'Gratulationer saknas. Försök igen',
 uk:'Історія привітань недоступна. Повторити',fi:'Onnittelut eivät latautuneet. Yritä uudelleen',es:'No se cargaron las felicitaciones. Reintentar',
 bs:'Čestitke nisu učitane. Pokušaj ponovo',so:'Hambalyada lama helin. Isku day mar kale',ku:'Pîrozbahî nehatin barkirin. Dîsa biceribîne',
 ar:'تعذر تحميل التهاني. إعادة المحاولة',fa:'تبریک‌ها بارگیری نشدند. تلاش دوباره'
};
function mountFeedback(host,api,uid,data,selected){
 const l=(feedbackCopy[document.documentElement.lang]||feedbackCopy.en).split('|');
 const keys=['clear','helpful','reliable','clarify'];
 const el=(name,value)=>{const e=document.createElement(name);if(value)e.textContent=value;return e;};
 const alive=e=>e.isConnected&&api.user()?.id===uid;
 const words=(peerCopy[document.documentElement.lang]||peerCopy.en).split('|');
 const roles=['organizer','supplier','host','lender','borrower'];
 const roleName=key=>words[roles.indexOf(key)+1];
 const split=s=>[s.yes,s.partial,s.n-s.yes-s.partial].map((v,i)=>words[i+7]+' '+v).join(' · ');
 const labels=[];
 function reliability(parent,person,role,lazy=false){
  if(!parent||!person||!role||!api.peerSummary)return;
  const panel=el('details'),title=el('summary',roleName(role)+' · '+words[0]),body=el('small');
  panel.className='result-trust peer-rating';panel.append(title,body);parent.append(panel);
  let request=0;
  async function refresh(){
   const token=++request;
   body.textContent='…';
   try{
    const stats=await api.peerSummary(person);
    if(!alive(panel)||token!==request)return;
    const s=stats[role];
    title.textContent=roleName(role)+' · '+(s?words[7]+' '+s.yes+'/'+s.n:words[10]);
    body.textContent=words[6]+' '+(s?split(s):words[10]);
   }catch{if(alive(panel)&&token===request){title.textContent=roleName(role)+' · '+words[0];body.textContent=l[11];}}
  }
  labels.push({person,refresh});
  panel.ontoggle=()=>{if(panel.open)refresh();};
  if(!lazy)refresh();
 }
 function editor(parent,item){
  const panel=el('details'),title=el('summary'),actions=el('div'),msg=el('small');
  const name=[...(data.directory||[]),...(data.chatProfiles||[])].find(p=>p.id===item.person)?.name;
  const label=item.role==='host'?new Date(item.label).toLocaleString():item.label;
  const verdicts=['yes','partial','no'];
  panel.className='result-trust peer-vote';msg.setAttribute('role','status');
  panel.append(title,el('small',[name,label].filter(Boolean).join(' · ')),el('div',words[6]),actions,msg);
  parent.append(panel);
  function draw(){
   title.textContent=roleName(item.role)+' · '+(item.verdict?words[12]+' — '+words[7+verdicts.indexOf(item.verdict)]:words[11]);
   actions.replaceChildren();
   [...verdicts,null].forEach((value,i)=>{
    if(!value&&!item.verdict)return;
    const b=el('button',value?words[7+i]:l[9]);
    b.type='button';b.disabled=value===item.verdict;
    b.setAttribute('aria-pressed',String(b.disabled));
    b.onclick=async()=>{
     if(!alive(panel))return;
     for(const btn of actions.children)btn.disabled=true;
     msg.textContent='…';
     try{
      const rev=await api.reviewPeer(item,value);
      if(!alive(panel))return;
      item.revision=rev;item.verdict=value;
      msg.textContent='';panel.open=false;
      labels.filter(x=>x.person===item.person).forEach(x=>x.refresh());
     }catch{msg.textContent=l[11];}
     draw();
    };
    actions.append(b);
   });
  }
  draw();
 }
 const card=host.querySelector('.coop-summary');
 const coop=data.cooperations?.find(c=>c.id===selected);
 if(card&&coop&&api.peerOptions){
  reliability(card,coop.owner_id,({purchase:'organizer',resource:'lender',project:'host'})[coop.kind]);
  for(const node of host.querySelectorAll('[data-review-provider]'))reliability(node,node.dataset.reviewProvider,'supplier',true);
  api.peerOptions(selected).then(items=>{
   if(alive(card))items.forEach(item=>editor(card,item));
  }).catch(()=>{if(alive(card))card.append(el('small',words[11]+' · '+l[11]));});
 }
 function summary(parent,id){
  if(!parent||!id)return;
  const panel=el('details'),body=el('div');
  const labels=(trustCopy[document.documentElement.lang]||trustCopy.en).split('|');
  panel.className='result-trust';panel.append(el('summary',api.trustCard?labels[0]:l[0]),body);parent.append(panel);
  body.setAttribute('role','status');
  let loading=false;
  panel.ontoggle=async()=>{
   if(!panel.open||loading||!alive(panel))return;
   loading=true;body.textContent='…';
   try{
    const [stats,trust]=await Promise.all([api.resultSummary(id),api.trustCard?.(id).catch(()=>null)]);
    if(!alive(panel))return;
    if(!stats||!Number.isInteger(stats.results))throw Error('INVALID_RESPONSE');
    body.replaceChildren();
    if(trust&&Number.isInteger(trust.purchases)){
     const grid=el('div');grid.className='trust-grid';
     const money=Object.entries(trust.savings).map(([code,n])=>n.toLocaleString(document.documentElement.lang)+' '+code);
     for(const [name,value] of [[l[1],stats.results],[labels[1],trust.purchases],
      [labels[2],trust.returned?trust.timely+'/'+trust.returned:'—'],[labels[3],money.join(' · ')||'—']]){
      const cell=el('div');cell.append(el('strong',String(value)),el('small',name));grid.append(cell);
     }
     body.append(grid,el('small',labels[4]),el('div',l[2]+' '+stats.people));
    }else{
     body.textContent=l[1]+' '+stats.results+' · '+l[2]+' '+stats.people;
     if(api.trustCard)body.append(el('small',l[11]));
    }
    keys.forEach((key,i)=>{if(stats[key])body.append(el('div',l[5+i]+' × '+stats[key]));});
    body.append(el('small',l[3]));
    if(api.peerSummary){
     const peers=await api.peerSummary(id).catch(()=>{body.append(el('small',l[11]));return {};});
     for(const role of roles)if(peers[role])body.append(el('div',roleName(role)+' · '+split(peers[role])));
    }
   }catch{if(alive(panel))body.textContent=l[11];}finally{loading=false;}
  };
 }
 function benefits(parent){
  if(!parent||!api.myBenefits||data.profile?.id!==uid)return;
  const lang=document.documentElement.lang||'en';
  const w=(benefitCopy[lang]||benefitCopy.en).split('|');
  const panel=el('details'),body=el('div'),more=el('button',w[12]);
  panel.className='result-trust my-benefits';more.type='button';
  panel.append(el('summary',w[0]),body);parent.append(panel);
  const money=(n,c='SEK')=>Number(n).toLocaleString(lang,{maximumFractionDigits:2})+' '+c;
  const cheer=(cheerCopy[lang]||cheerCopy.en).split('|');
  const names=(medalCopy[lang]||medalCopy.en).split('|'),levels=(levelCopy[lang]||levelCopy.en).split('|');
  const shareLabel=(monthCopy[lang]||monthCopy.en).split('|')[4];
  function shareMedal(i,rank){
   const menu=el('details'),label=names[i+3],level=levels[rank-1];
   menu.className='medal-share';menu.append(el('summary',shareLabel));
   menu.ontoggle=()=>{
    if(!menu.open||menu.childElementCount>1||!alive(menu))return;
    const canvas=el('canvas'),save=el('button',(posterCopy[lang]||posterCopy.en).split('|')[2]),send=el('button',shareLabel),msg=el('small');
    save.type=send.type='button';save.disabled=send.hidden=true;
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label+' · '+level);
    menu.append(canvas,send,save,msg);
    try{
     drawMonthPoster(canvas,label,'0'+rank,[[names[0],level]],true);
     const ctx=canvas.getContext('2d');
     ctx.save();ctx.translate(402,1335);ctx.scale(4.3125,4.3125);
     ctx.fillStyle=medalArt[i][0];ctx.beginPath();ctx.arc(32,32,31,0,Math.PI*2);ctx.fill();
     ctx.strokeStyle='#171735';ctx.lineWidth=3.3;ctx.lineJoin=ctx.lineCap='round';
     ctx.stroke(new Path2D(medalArt[i][1]));ctx.restore();
     canvas.toBlob(blob=>{
      if(!alive(menu))return;
      if(!blob){msg.textContent=l[11];return;}
      const file=new File([blob],'FOLKOOP-badge-'+(i+1)+'-'+rank+'.png',{type:'image/png'});
      save.disabled=false;
      save.onclick=()=>{
       if(!alive(menu))return;
       const link=el('a'),url=URL.createObjectURL(file);
       link.href=url;link.download=file.name;document.body.append(link);link.click();link.remove();
       setTimeout(()=>URL.revokeObjectURL(url),60000);
      };
      try{send.hidden=!(navigator.share&&navigator.canShare?.({files:[file]}));}catch{}
      send.onclick=async()=>{
       if(!alive(menu))return;
       try{await navigator.share({files:[file]});}catch(err){if(err.name!=='AbortError')msg.textContent=save.textContent;}
      };
     },'image/png');
    }catch{msg.textContent=l[11];}
   };
   return menu;
  }
  let greeting,requestNo=0;
  const session=cheerSession(api,uid);
  const current=()=>cheerSessions.get(api)===session&&api.user()?.id===uid;
  function accountMedals(){
   if(!api.syncCheers)return api.myMedals?.();
   if(session.pending)return session.pending;
   if(session.state&&session.snapshot===data.profile)return Promise.resolve(session.state);
   let legacy=null;
   try{
    const old=JSON.parse(localStorage.getItem('folkoop-medals-seen-v1:'+uid));
    if(Array.isArray(old)&&old.length===6&&old.every(n=>Number.isInteger(n)&&n>=0&&n<=4))legacy=old;
   }catch{}
   const snapshot=data.profile;
   session.pending=api.syncCheers(legacy).then(state=>{
    if(!current())return null;
    if(!Array.isArray(state?.counts)||state.counts.length!==6||!Array.isArray(state.fresh)||!Array.isArray(state.cheers))throw new Error('Invalid history');
    const ranks=medalRanks(state.counts);
    for(const i of state.fresh)if(Number.isInteger(i)&&ranks[i])session.queue.set(i,ranks[i]);
    session.state=state;session.snapshot=snapshot;
    return state;
   }).catch(async()=>{
    if(!current())return null;
    const fallback=await api.myMedals?.().catch(()=>null);
    return {...fallback,historyUnavailable:true};
   }).finally(()=>{session.pending=null;});
   return session.pending;
  }
  async function checkMedals(){
   const token=++requestNo;
   const state=await accountMedals()?.catch(()=>null);
   if(!alive(panel)||!current()||token!==requestNo||greeting?.isConnected)return state;
   if(!api.syncCheers&&state?.counts?.length===6){
    const ranks=medalRanks(state.counts);
    for(const i of newMedals(uid,ranks))session.queue.set(i,ranks[i]);
   }
   const ranks=Object.fromEntries(session.queue),fresh=[...session.queue.keys()];
   if(!fresh.length)return state;
   const note=el('aside'),face=el('img'),close=el('button','×'),line=el('div'),actions=el('div');
   greeting=note;note.className='medal-cheer';face.src='./folkoop-guide-wink.webp';face.alt='';
   close.type='button';close.setAttribute('aria-label',cheer[3]);close.onclick=()=>{
    for(const i of fresh)if(session.queue.get(i)===ranks[i])session.queue.delete(i);
    note.remove();
   };
   line.setAttribute('role','status');note.append(face,line,close,actions);
   function display(pos){
    const i=fresh[pos],rank=ranks[i];
    line.replaceChildren(rankedIcon(i,rank),el('small',cheer[0]+' · '+(rank>1?cheer[2]:cheer[5+i]||cheer[1])),el('b',names[i+3]+' · '+levels[rank-1]));
    actions.replaceChildren(shareMedal(i,rank));
    if(fresh.length>1){
     const next=el('button',cheer[4]+' '+(pos+1)+'/'+fresh.length);
     next.type='button';next.onclick=()=>display((pos+1)%fresh.length);actions.append(next);
    }
   }
   display(0);panel.before(note);return state;
  }
  if(api.myMedals)void checkMedals();
  function medals(b,state){
   const t=(medalCopy[lang]||medalCopy.en).split('|'),levels=(levelCopy[lang]||levelCopy.en).split('|');
   const has=kind=>Number(b.history.some(row=>row.kind===kind));
   const tasks=new Set(b.history.filter(row=>row.kind==='help'&&row.task).map(row=>row.task));
   const values=state?.counts||[has('buy'),has('organized'),has('lend'),tasks.size,b.people,Math.round((b.saved.SEK||0)*100)];
   const targets=medalGoals,ranks=medalRanks(values);
   const goals=ranks.map((rank,i)=>targets[i][Math.min(3,rank)]),criteria=[w[7],w[10],w[9],w[5],w[3],w[1]];
   const collection=el('details'),tiles=el('div'),info=el('div'),head=el('summary',t[0]+' · '+ranks.filter(Boolean).length+'/6');
   collection.className='my-medals';tiles.className='medal-tiles';info.setAttribute('role','status');
   const mini=el('span');
   ranks.forEach((rank,i)=>{if(rank&&mini.childElementCount<3)mini.append(rankedIcon(i,rank));});
   head.append(mini);collection.append(head,tiles,info);
   const picks=el('div'),save=el('button',levels[5]),status=el('small'),title=el('small');
   let saved=state?.favorites||[],chosen=[...saved],busy=false;
   function update(){
    title.textContent=levels[4]+' · '+chosen.length+'/3';
    for(const box of picks.querySelectorAll('input')){
     const i=Number(box.value);
     box.checked=chosen.includes(i);
     box.disabled=busy||(!box.checked&&(!ranks[i]||chosen.length>=3));
    }
    save.disabled=busy||chosen.some(i=>!ranks[i]);
   }
   function select(i){
    collection.querySelector('.medal-share')?.remove();
    if(ranks[i]&&state)info.after(shareMedal(i,ranks[i]));
    const value=values[i],goal=goals[i],fmt=n=>i===5?money(n/100):String(n);
    for(const button of tiles.children)button.setAttribute('aria-pressed',String(button===tiles.children[i]));
    info.textContent=criteria[i]+' · '+fmt(value)+(ranks[i]===4?' · ✓ '+levels[3]:' / '+fmt(goal)+' → '+levels[ranks[i]]);
   }
   goals.forEach((goal,i)=>{
    const rank=ranks[i],button=el('button'),icon=rankedIcon(i,rank),label=t[i+3];
    button.type='button';button.className=rank?'collected':'pending';
    const progress=rank?levels[rank-1]:i===5?Math.floor(values[i]/1000)+'%':values[i]+'/'+goal;
    button.append(icon,el('span',label),el('b',progress));
    button.setAttribute('aria-label',label+' · '+criteria[i]+' · '+progress);
    button.onclick=()=>select(i);tiles.append(button);
    if(state?.published&&(rank||saved.includes(i))){
     const check=el('input'),line=el('label');check.type='checkbox';check.value=String(i);
     line.append(check,label);picks.append(line);
     check.onchange=()=>{
      if(check.checked&&chosen.length<3)chosen.push(i);
      if(!check.checked)chosen=chosen.filter(x=>x!==i);
      status.textContent='';update();
     };
    }
   });
   const next=values.reduce((best,n,i)=>ranks[i]<4&&(best<0||n/goals[i]>values[best]/goals[best])?i:best,-1);
   select(Math.max(0,next));
   if(state?.published&&picks.childElementCount){
    picks.className='medal-picks';save.type='button';status.setAttribute('role','status');
    collection.append(title,picks,save,status);update();
    save.onclick=async()=>{
     if(busy||!alive(collection))return;
     busy=true;update();status.textContent='…';
     try{
      await api.saveMedals(chosen,saved,state.revision);session.state=null;
      saved=[...chosen];status.textContent=levels[6];
     }catch{status.textContent=l[11];}finally{busy=false;update();}
    };
   }else if(!state?.published)collection.append(el('small',state?levels[7]:l[11]));
   if(state?.cheers?.length){
    const history=el('details'),caption=({ru:'Поздравления Муры',en:'Mura’s congratulations',sv:'Grattis från Mura',uk:'Вітання Мури',es:'Felicitaciones de Mura',fi:'Muran onnittelut',bs:'Čestitke od Mure',ku:'Pîrozbahiyên Mura',so:'Hambalyada Mura',ar:'تهاني مورا',fa:'تبریک‌های مورا'})[lang]||'Mura';
    history.className='cheer-log';history.append(el('summary',caption+' · '+state.cheers.length));
    for(const entry of state.cheers){
     const row=el('div'),date=el('time',new Date(entry.at).toLocaleDateString(lang));
     date.dateTime=entry.at;
     row.append(rankedIcon(entry.id,entry.level),el('span',names[entry.id+3]+' · '+levels[entry.level-1]),date);
     history.append(row);
    }
    collection.append(history);
   }
   return collection;
  }
  function monthReport(months){
   const t=(monthCopy[lang]||monthCopy.en).split('|');
   const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit'}).format(new Date());
   const date=key=>new Date(key+'-15T12:00:00Z');
   const format=(key,year)=>new Intl.DateTimeFormat(lang,{month:'long',year:year?'numeric':undefined,calendar:'gregory',timeZone:'UTC'}).format(date(key));
   const report=el('details'),head=el('summary'),picker=el('select'),content=el('div');
   report.className='month-report';report.append(head,picker,content);
   picker.setAttribute('aria-label',t[0].replace('%',format(now,false)));
   const choices=[...new Set([now,...Object.keys(months)])].sort().reverse();
   for(const key of choices)picker.add(new Option(format(key,true),key));
   picker.value=months[now]?now:choices.find(k=>months[k])||now;
   function show(){
    const key=picker.value,m=months[key];
    head.textContent=t[0].replace('%',format(key,key.slice(0,4)!==now.slice(0,4)));
    content.replaceChildren();
    if(!m){content.append(el('small',t[7]));return;}
    const grid=el('div'),preview=el('textarea'),send=el('button',t[4]),copy=el('button',t[5]),status=el('small');
    grid.className='trust-grid';preview.readOnly=true;preview.rows=4;
    preview.setAttribute('aria-label',t[3]);status.setAttribute('role','status');
    send.type=copy.type='button';
    const amounts=Object.entries(m.saved).filter(([c,n])=>/^[A-Z]{3}$/.test(c)&&Number.isFinite(n)&&n>0);
    const metrics=[[w[1],amounts.map(([c,n])=>money(n,c)).join(' · ')],[t[1],m.newcomers],[t[2],m.deals],[w[3],m.people]];
    const words=(posterCopy[lang]||posterCopy.en).split('|');
    const modes=el('div'),imageMode=el('button',words[0]),textMode=el('button',words[1]);
    const canvas=el('canvas'),save=el('button',words[2]);
    modes.className='poster-modes';modes.append(imageMode,textMode);
    imageMode.type=textMode.type=save.type='button';canvas.setAttribute('role','img');
    let image=true,file=null,generation=0;
    imageMode.onclick=()=>{image=true;refresh();};
    textMode.onclick=()=>{image=false;refresh();};
    save.onclick=()=>{
     if(!file||!alive(report))return;
     const link=el('a'),url=URL.createObjectURL(file);
     link.href=url;link.download=file.name;document.body.append(link);link.click();link.remove();
     setTimeout(()=>URL.revokeObjectURL(url),60000);
    };
    function refresh(){
     const selected=Array.from(grid.querySelectorAll('input:checked'),box=>metrics[Number(box.value)]);
     const token=++generation;
     file=null;status.textContent='';
     preview.value=[t[8].replace('%',format(key,true)),...selected.map(([n,v])=>n+' · '+v)].join('\n');
     modes.hidden=!selected.length;
     preview.hidden=copy.hidden=image||modes.hidden;
     canvas.hidden=save.hidden=!image||modes.hidden;
     send.hidden=preview.hidden||!navigator.share;
     imageMode.setAttribute('aria-pressed',String(image));textMode.setAttribute('aria-pressed',String(!image));
     if(canvas.hidden){canvas.width=1;return;}
     save.disabled=true;
     function failed(){
      if(token!==generation)return;
      image=false;refresh();status.textContent=l[11];
     }
     try{
      canvas.setAttribute('aria-label',preview.value);
      drawMonthPoster(canvas,format(key,false),key.slice(0,4),selected);
      canvas.toBlob(blob=>{
       if(token!==generation||!alive(canvas))return;
       if(!blob){failed();return;}
       file=new File([blob],'FOLKOOP-'+key+'.png',{type:'image/png'});
       save.disabled=false;
       try{send.hidden=!(navigator.share&&navigator.canShare?.({files:[file]}));}catch{send.hidden=true;}
      },'image/png');
     }catch{failed();}
    }
    metrics.forEach(([name,value],i)=>{
     const tile=el('label'),check=el('input');
     check.type='checkbox';check.value=String(i);check.disabled=!value;check.onchange=refresh;
     tile.append(check,el('strong',String(value||'—')),el('small',name));grid.append(tile);
    });
    function fallback(){preview.focus();preview.select();}
    copy.onclick=async()=>{
     if(!alive(report)||preview.hidden)return;
     try{await navigator.clipboard.writeText(preview.value);status.textContent=t[6];}catch{fallback();}
    };
    send.onclick=async()=>{
     if(!alive(report)||send.hidden)return;
     if(image){
      if(file)try{await navigator.share({files:[file]});}catch(err){if(err.name!=='AbortError')status.textContent=words[2];}
      return;
     }
     try{await navigator.share({text:preview.value});}catch(err){if(err.name!=='AbortError')fallback();}
    };
    content.append(el('small',t[3]),grid,el('small',t[10]),modes,canvas,preview,send,save,copy,status);refresh();
   }
   picker.onchange=show;show();
   report.ontoggle=()=>{if(!report.open)show();};
   body.prepend(report,el('small',t[9]));
  }
  let count=3,busy=false;
  async function load(){
   if(busy||!panel.open||!alive(panel))return;
   busy=true;body.textContent='…';
   try{
    const [b,medalState]=await Promise.all([api.myBenefits(),checkMedals()]);
    if(!alive(panel))return;
    const grid=el('div');grid.className='trust-grid';
    const savings=Object.entries(b.saved).map(([c,n])=>money(n,c)).join(' · ');
    [savings||'—',b.earned==null?'—':money(b.earned/100),b.people,b.received].forEach((value,i)=>{
     const cell=el('div');cell.append(el('strong',String(value)),el('small',w[i+1]));grid.append(cell);
    });
    const list=el('div');body.replaceChildren(grid,medals(b,medalState),el('small',w[13]),list);
    if(medalState?.historyUnavailable){
     const retry=el('button',retryCheers[lang]||retryCheers.en);
     retry.type='button';retry.className='text-button';retry.dataset.cheerRetry='';
     retry.onclick=()=>{session.state=null;void load();};
     body.insertBefore(retry,list);
    }
    if(b.monthly)monthReport(b.monthly);
    function draw(){
     list.replaceChildren();
     for(const item of b.history.slice(0,count)){
      const row=el('div'),kind=w[5+['help','work','buy','borrow','lend','organized'].indexOf(item.kind)];
      row.className='benefit-line';
      const amount=item.ore!=null?money(item.ore/100):item.discount!=null&&item.currency?money(item.discount,item.currency):'';
      row.append(el('small',[new Date(item.dt).toLocaleDateString(lang),kind,amount].filter(Boolean).join(' · ')),el('span',item.title));
      if(item.task){
       const edit=el('details'),input=el('input'),save=el('button',l[10]),msg=el('small');
       input.inputMode='decimal';input.maxLength=11;input.placeholder='0,00';input.setAttribute('aria-label',w[11]);
       input.value=item.ore==null?'':(item.ore/100).toFixed(2);
       save.type='button';msg.setAttribute('role','status');
       edit.append(el('summary',w[11]),input,save,msg);row.append(edit);
       async function update(value){
        if(busy||!alive(panel))return;
        busy=true;msg.textContent='…';
        try{
         await api.noteReceipt(item.task,value,item.ore??null);session.state=null;
         busy=false;
         if(alive(panel))await load();
        }catch{busy=false;msg.textContent=l[11];}
       }
       save.onclick=()=>{
        const value=input.value.trim().replace(',','.');
        if(!/^\d{1,8}(?:\.\d{1,2})?$/.test(value)||Number(value)<=0){msg.textContent='0,01 – 99 999 999,99 SEK';return;}
        update(Math.round(Number(value)*100));
       };
       if(item.ore!=null){
        const clear=el('button',l[9]);clear.type='button';clear.onclick=()=>update(null);edit.append(clear);
       }
      }
      list.append(row);
     }
     if(b.history.length>count)list.append(more);
    }
    more.onclick=()=>{count+=5;draw();};draw();
   }catch{if(alive(panel))body.textContent=l[11];}finally{busy=false;}
  }
  panel.ontoggle=load;
 }
 benefits(host.querySelector('.personal-identity'));
 summary(host.querySelector('.personal-identity'),uid);
 for(const person of host.querySelectorAll('[data-photo-person]'))summary(person,person.dataset.photoPerson);
 for(const row of host.querySelectorAll('[data-photo-task]')){
  const task=data.projectTasks?.find(t=>t.id===row.dataset.photoTask);
  if(task?.work_stage!=='verified'||task.status!=='done'||!task.assignee_id||!task.reviewed_by||task.reviewed_by===task.assignee_id)continue;
  renderEditor(row,task);
 }
 function renderEditor(row,task){
  const tag=task.feedback_tag||null;
  if(task.reviewed_by!==uid){
   if(keys.includes(tag))row.append(el('small',l[4]+' · '+l[5+keys.indexOf(tag)]));
   return;
  }
  const panel=el('details'),select=el('select'),save=el('button',l[10]),msg=el('small');
  panel.className='result-trust';
  panel.append(el('summary',tag?l[4]+' · '+l[5+keys.indexOf(tag)]:l[4]),el('small',l[12]));
  select.setAttribute('aria-label',l[4]);msg.setAttribute('role','status');
  select.add(new Option(tag?l[9]:'—',''));
  keys.forEach((k,i)=>select.add(new Option(l[i+5],k)));
  select.value=tag||'';save.type='button';save.disabled=true;
  select.onchange=()=>{save.disabled=(select.value||null)===tag;};
  save.onclick=async()=>{
   const value=select.value||null;
   if(!alive(panel)||value===tag)return;
   select.disabled=save.disabled=true;msg.textContent='…';
   try{
    await api.reviewResult(task.id,task.work_revision,tag,value);
    if(!alive(panel))return;
    task.feedback_tag=value;row.querySelector('.result-trust')?.remove();
    renderEditor(row,task);
   }catch{if(alive(panel)){msg.textContent=l[11];select.disabled=save.disabled=false;}}
  };
  panel.append(select,save,msg);row.append(panel);
 }
}
globalThis.FolkoopTaskWork=Object.freeze({publicMedals,mountFeedback,render,label,text,notificationText,eventLabel,renderBasis,basisAllowed,basisText});
})();
