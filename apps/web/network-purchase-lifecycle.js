/* Shared-purchase lifecycle presentation domain for the network UI.
   RPC execution, authorization, draft mutation and state ownership stay in network-ui.js. */
(() => {
'use strict';

function create({
  escape,
  getData,
  getProfile,
  getDrafts,
  lifecycleText,
  chatText,
  cooperationText,
  formatWhen,
  localDateTime,
  button
}){
  if(
    typeof escape!=='function'||
    typeof getData!=='function'||
    typeof getProfile!=='function'||
    typeof getDrafts!=='function'||
    typeof lifecycleText!=='function'||
    typeof chatText!=='function'||
    typeof cooperationText!=='function'||
    typeof formatWhen!=='function'||
    typeof localDateTime!=='function'||
    typeof button!=='function'
  ) throw new Error('FOLKOOP_NETWORK_PURCHASE_LIFECYCLE_DEPENDENCIES');

  function render(user,coop,owner,demo=false){
    const data=getData()||{};
    const drafts=getDrafts()||{};
    const purchaseProcess=Array.isArray(data.purchaseProcess)?data.purchaseProcess:[];
    const purchaseChoice=Array.isArray(data.purchaseChoice)?data.purchaseChoice:[];
    const confirmations=Array.isArray(data.purchaseConfirmations)?data.purchaseConfirmations:[];
    const process=purchaseProcess[0]||{stage:purchaseChoice.length?'offer_selected':'collecting'};
    const stage=process.stage||'collecting';
    const mine=confirmations.find(item=>item.user_id===user.id);
    const pending=confirmations.filter(item=>item.decision==='pending').length;
    const confirmed=confirmations.filter(item=>item.decision==='confirmed');
    const declined=confirmations.filter(item=>item.decision==='declined').length;
    const confirmedTotal=globalThis.FolkoopPurchaseJourney.quantityTotal(confirmed);
    const profileName=id=>id===user.id
      ?chatText('you')
      :(getProfile(id)?.name||cooperationText('noProfile'));

    let html=`<section class="card"><div class="row"><h3>${escape(lifecycleText('lifecycle'))}</h3><span class="badge">${escape(lifecycleText(stage))}</span></div><p class="meta">${escape(lifecycleText('selfReported'))}</p>`;
    if(process.confirmation_deadline)html+=`<p><strong>${escape(lifecycleText('confirmationDeadline'))}:</strong> ${escape(formatWhen(process.confirmation_deadline))}</p>`;
    if(process.external_order_reference)html+=`<p><strong>${escape(lifecycleText('externalReference'))}:</strong> ${escape(process.external_order_reference)}</p>`;
    if(process.expected_delivery_at)html+=`<p><strong>${escape(lifecycleText('expectedDelivery'))}:</strong> ${escape(formatWhen(process.expected_delivery_at))}</p>`;
    if(process.pickup_place)html+=`<p><strong>${escape(lifecycleText('pickupPlace'))}:</strong> ${escape(process.pickup_place)}</p>`;
    if(process.pickup_start)html+=`<p><strong>${escape(lifecycleText('pickupStart'))}:</strong> ${escape(formatWhen(process.pickup_start))}${process.pickup_end?' – '+escape(formatWhen(process.pickup_end)):''}</p>`;
    if(process.delivery_note)html+=`<p style="white-space:pre-wrap">${escape(process.delivery_note)}</p>`;
    const resultNote=process.result_note?`<p style="white-space:pre-wrap"><strong>${escape(lifecycleText('resultNote'))}:</strong> ${escape(process.result_note)}</p>`:'';
    const showReceipt=!demo&&coop.kind==='purchase'&&['delivered','distributing','done','cancelled'].includes(stage);
    if(!showReceipt)html+=resultNote;
    html+='</section>';

    const journey=globalThis.FolkoopPurchaseJourney;
    const words=journey.receiptWords(globalThis.document?.documentElement?.lang);
    const handoff=!demo&&journey.receiptSummary(data,coop,user);
    const repeat=!demo&&journey.repeatDraft(coop,process,user);
    const qty=value=>`<bdi>${escape(String(value))} ${escape(coop.unit)}</bdi>`;
    if(showReceipt){
      html+='<section class="purchase-receipt" data-purchase-outcome tabindex="-1">';
      if(['done','cancelled'].includes(stage))html+='<strong>'+escape(lifecycleText(stage))+'</strong>'+resultNote;
      if(handoff){
        const {received,count,amount,total,mine:personal,rows}=handoff;
        html+=`<div data-received="${received}" data-expected="${count}"><strong>${escape(words[0])} · <bdi>${received} / ${count}</bdi></strong>
          <progress aria-label="${escape(words[0])}" max="${count}" value="${received}"></progress>
          <div class="meta"><bdi>${escape(String(amount))} / ${qty(total)}</bdi></div></div>`;
        if(personal)html+=`<p>${escape(words[8])} · ${qty(personal.quantity)} · ${escape(personal.received?words[0]:words[1])}</p>`;
        if(owner&&rows.length)html+=`<details data-receipt-list><summary>${escape(words[2])} · ${escape(words[1])} ${handoff.missing}</summary>`+
          rows.map(row=>`<div class="coop-compact-row"><div><strong>${escape(profileName(row.user_id))}</strong><span class="meta">${row.collected_at?'✓ '+escape(formatWhen(row.collected_at)):escape(words[1])}</span></div>${qty(row.quantity)}</div>`).join('')+'</details>';
      }else if(stage!=='cancelled')html+='<p class="meta">'+escape(words[9])+'</p>';
      if(repeat)html+=`<button type="button" class="button secondary" data-coop="repeatPurchase" data-id="${escape(coop.id)}">${escape(words[4])}</button>`;
      html+='</section>';
    }

    // The standalone renderer also accepts legacy presentation-only records
    // without purchase metadata. Real purchases always use the full guard.
    const scoped=coop.kind==='purchase'||'purchaseOffers' in data||'loadedAt' in data;
    const limits=scoped?globalThis.FolkoopPurchaseJourney.guard(data,coop,confirmedTotal,globalThis.document?.documentElement?.lang,Date.now(),demo):{};
    if(stage==='offer_selected'&&owner&&limits.start){
      html+=`<p class="meta">${escape(limits.start)}</p>`;
    }else if(stage==='offer_selected'&&owner){
      const draft=drafts.netPurchaseStart||{};
      const selected=data.purchaseOffers?.find(o=>o.id===purchaseChoice[0]?.offer_id);
      const reason=process.round_number===undefined?'':globalThis.FolkoopPurchaseRounds.reasonSelect(globalThis.document?.documentElement?.lang,draft,selected?.delivery_mode);
      html+=`<form id="netPurchaseStart" class="editor card"><h3>${escape(lifecycleText('startConfirmation'))}</h3><p class="meta">${escape(lifecycleText('frozen'))}</p>${reason}<label>${escape(lifecycleText('confirmationDeadline'))}<input name="deadline" type="datetime-local" required value="${escape(draft.deadline||'')}"></label><button class="button">${escape(lifecycleText('startConfirmation'))}</button></form>`;
    }

    if(stage==='confirming'){
      html+=`<h3>${escape(lifecycleText('confirmations'))}</h3><div class="draft-grid">${confirmations.map(item=>`<article class="card"><strong>${escape(profileName(item.user_id))}</strong><p>${escape(String(item.quantity))} ${escape(coop.unit)}</p><span class="badge">${escape(lifecycleText(item.decision))}</span>${item.note?`<p class="meta">${escape(item.note)}</p>`:''}</article>`).join('')||`<div class="empty"><p>${escape(lifecycleText('noSnapshot'))}</p></div>`}</div><p><strong>${escape(lifecycleText('confirmedTotal'))}: ${escape(String(confirmedTotal))} ${escape(coop.unit)}</strong> · ${escape(lifecycleText('pending'))}: ${pending} · ${escape(lifecycleText('declined'))}: ${declined}</p>`;
      const declineOnly=!demo&&mine&&limits.reply&&globalThis.FolkoopPurchaseJourney.canDecline(data,coop,user.id);
      if(mine&&limits.reply){
        html+=`<p class="meta">${escape(limits.reply)}</p>`;
        if(declineOnly)html+=`<form id="netPurchaseConfirm" class="editor card"><label>${escape(lifecycleText('responseNote'))}<input name="note" maxlength="500" value="${escape(drafts.netPurchaseConfirm?.note??mine.note??'')}"></label><button name="operation" value="no" class="button secondary">${escape(lifecycleText('confirmNo'))}</button></form>`;
      }else if(mine){
        const draft=drafts.netPurchaseConfirm||{};
        html+=`<form id="netPurchaseConfirm" class="editor card"><label>${escape(lifecycleText('responseNote'))}<input name="note" maxlength="500" value="${escape(draft.note||mine.note||'')}"></label><div class="actions"><button name="operation" value="yes" class="button">${escape(lifecycleText('confirmYes'))}</button><button name="operation" value="no" class="button secondary">${escape(lifecycleText('confirmNo'))}</button></div></form>`;
      }else{
        html+=`<aside class="notice"><p>${escape(lifecycleText('noSnapshot'))}</p></aside>`;
      }
      if(owner){
        html+=`<div class="actions">${button('resetConfirmation','resetConfirmation',coop.id)}</div>`;
        if(pending===0&&limits.order){
          html+=`<p class="meta">${escape(limits.order)}</p>`;
        }else if(pending===0&&confirmed.length>0){
          const draft=drafts.netPurchaseOrdered||{};
          const offer=data.purchaseOffers?.find(o=>o.id===purchaseChoice[0]?.offer_id&&o.cooperation_id===coop.id);
          const recap=offer?.price_tiers?.length?globalThis.FolkoopVolumePrices.order(offer,confirmedTotal,coop.unit,globalThis.document?.documentElement?.lang||'en',escape):'';
          html+=`<form id="netPurchaseOrdered" class="editor card"><h3>${escape(lifecycleText('markOrdered'))}</h3>${recap}<p class="meta">${escape(lifecycleText('externalOrderNotice'))}</p><label>${escape(lifecycleText('externalReference'))}<input name="reference" maxlength="120" value="${escape(draft.reference||'')}"></label><label>${escape(lifecycleText('expectedDelivery'))}<input name="expectedDelivery" type="datetime-local" value="${escape(draft.expectedDelivery||'')}"></label><label>${escape(lifecycleText('pickupPlace'))}<input name="pickupPlace" maxlength="200" value="${escape(draft.pickupPlace||'')}"></label><label>${escape(lifecycleText('pickupStart'))}<input name="pickupStart" type="datetime-local" value="${escape(draft.pickupStart||'')}"></label><label>${escape(lifecycleText('pickupEnd'))}<input name="pickupEnd" type="datetime-local" value="${escape(draft.pickupEnd||'')}"></label><label>${escape(lifecycleText('deliveryNote'))}<textarea name="note" maxlength="1000" rows="3">${escape(draft.note||'')}</textarea></label><button class="button">${escape(lifecycleText('markOrdered'))}</button></form>`;
        }else{
          html+=`<p class="meta">${escape(lifecycleText('allResponsesNeeded'))}</p>`;
        }
      }
    }

    if(['ordered','delivered','distributing'].includes(stage)){
      if(owner){
        const draft=drafts.netPurchaseDeliveryPlan||{
          expectedDelivery:localDateTime(process.expected_delivery_at),
          pickupPlace:process.pickup_place||'',
          pickupStart:localDateTime(process.pickup_start),
          pickupEnd:localDateTime(process.pickup_end),
          note:process.delivery_note||''
        };
        html+=`<form id="netPurchaseDeliveryPlan" class="editor card"><h3>${escape(lifecycleText('saveDeliveryPlan'))}</h3><label>${escape(lifecycleText('expectedDelivery'))}<input name="expectedDelivery" type="datetime-local" value="${escape(draft.expectedDelivery||'')}"></label><label>${escape(lifecycleText('pickupPlace'))}<input name="pickupPlace" maxlength="200" value="${escape(draft.pickupPlace||'')}"></label><label>${escape(lifecycleText('pickupStart'))}<input name="pickupStart" type="datetime-local" value="${escape(draft.pickupStart||'')}"></label><label>${escape(lifecycleText('pickupEnd'))}<input name="pickupEnd" type="datetime-local" value="${escape(draft.pickupEnd||'')}"></label><label>${escape(lifecycleText('deliveryNote'))}<textarea name="note" maxlength="1000" rows="3">${escape(draft.note||'')}</textarea></label><button class="button secondary">${escape(lifecycleText('saveDeliveryPlan'))}</button></form>`;
      }
      if(stage==='ordered'&&owner){
        const draft=drafts.netPurchaseDelivered||{};
        html+=`<form id="netPurchaseDelivered" class="editor card"><p class="meta">${escape(lifecycleText('deliverySelfReport'))}</p><label>${escape(lifecycleText('deliveryNote'))}<input name="note" maxlength="1000" value="${escape(draft.note||'')}"></label><button class="button">${escape(lifecycleText('markDelivered'))}</button></form>`;
      }
    }

    if(['delivered','distributing'].includes(stage)){
      if(mine?.decision==='confirmed'){
        const draft=drafts.netPurchaseCollected||{};
        html+=`<form id="netPurchaseCollected" class="editor card"><label>${escape(lifecycleText('collectionNote'))}<input name="note" maxlength="500" value="${escape(draft.note||mine.collected_note||'')}"></label><div class="actions"><button name="operation" value="yes" class="button">${escape(lifecycleText('markCollected'))}</button>${mine.collected_at?`<button name="operation" value="no" class="button secondary">${escape(lifecycleText('undoCollected'))}</button>`:''}</div></form>`;
      }
      if(owner){
        const draft=drafts.netPurchaseFinish||{};
        const explain=handoff?.missing>0;
        html+=`<form id="netPurchaseFinish" class="editor card"><p class="meta">${escape(explain?words[3]:lifecycleText('resultSelfReport'))}</p><label>${escape(lifecycleText('resultNote'))}<textarea name="note" maxlength="2000" rows="3"${explain?' required minlength="10" data-explain-receipt':''}>${escape(draft.note||'')}</textarea></label><button class="button">${escape(lifecycleText('finishPurchase'))}</button></form>`;
      }
    }

    if(owner&&!['done','cancelled'].includes(stage)){
      const draft=drafts.netPurchaseCancel||{};
      html+=`<form id="netPurchaseCancel" class="editor card"><label>${escape(lifecycleText('cancelReason'))}<input name="reason" maxlength="2000" minlength="3" required value="${escape(draft.reason||'')}"></label><button class="button secondary">${escape(lifecycleText('cancelPurchase'))}</button></form>`;
    }
    return html;
  }

  return Object.freeze({render});
}

globalThis.FolkoopNetworkPurchaseLifecycle=Object.freeze({create});
})();

/* Economic Flow v0 presentation only. Authorization stays in Supabase RLS/RPCs. */
(() => {
'use strict';

const COPY={
 en:{section:'Economic coordination',intro:'Shows what economic coordination is happening inside this Project or Shared Purchase. It is not a second project system.',truth:'Flow stage is coordination state only. Closed does not mean paid, delivered or independently verified.',create:'Add economic flow',kind:'Flow kind',role:'Role',summary:'Purpose summary',stage:'Stage',roles:'Coordination roles',addRole:'Add role',save:'Save flow',delete:'Delete planning flow',empty:'No economic flow yet.',planning:'Planning',active:'Active',closed:'Closed',cancelled:'Cancelled',procurement:'Procurement',production:'Production',sale:'Sale',service:'Service',distribution:'Distribution',coordinator:'Coordinator',contributor:'Contributor',producer:'Producer',buyer:'Buyer',seller:'Seller',logistics:'Logistics',roleNote:'Roles describe coordination only; they are not employment, qualification or legal authority.',terminal:'Terminal flows stay as history and cannot reopen.',purchaseBoundary:'For Shared Purchase this does not replace supplier offers, confirmation, external order, delivery or pickup.',you:'You',removeRole:'Remove role'},
 ru:{section:'Экономическая координация',intro:'Показывает, какая экономическая координация происходит внутри проекта или совместной закупки. Это не вторая система проектов.',truth:'Этап потока — только состояние координации. «Закрыт» не означает оплату, доставку или независимо подтверждённый результат.',create:'Добавить экономический поток',kind:'Тип потока',role:'Роль',summary:'Краткая цель',stage:'Этап',roles:'Роли координации',addRole:'Добавить роль',save:'Сохранить поток',delete:'Удалить поток в планировании',empty:'Экономических потоков пока нет.',planning:'Планирование',active:'В работе',closed:'Закрыт',cancelled:'Отменён',procurement:'Закупка',production:'Производство',sale:'Продажа',service:'Услуга',distribution:'Распределение',coordinator:'Координатор',contributor:'Участник',producer:'Производитель',buyer:'Покупатель',seller:'Продавец',logistics:'Логистика',roleNote:'Роли описывают только координацию; это не трудовые отношения, квалификация и не юридические полномочия.',terminal:'Терминальный поток сохраняется как история и не может быть снова открыт.',purchaseBoundary:'Для совместной закупки этот слой не заменяет предложения поставщиков, подтверждение, внешний заказ, доставку и выдачу.',you:'Вы',removeRole:'Удалить роль'},
 sv:{section:'Ekonomisk samordning',intro:'Visar vilken ekonomisk samordning som sker inom projektet eller det gemensamma köpet. Det är inte ett andra projektsystem.',truth:'Flödets steg är bara samordningsstatus. Stängt betyder inte betalt, levererat eller oberoende verifierat.',create:'Lägg till ekonomiskt flöde',kind:'Flödestyp',role:'Roll',summary:'Kort syfte',stage:'Steg',roles:'Samordningsroller',addRole:'Lägg till roll',save:'Spara flöde',delete:'Radera planeringsflöde',empty:'Inget ekonomiskt flöde ännu.',planning:'Planering',active:'Aktivt',closed:'Stängt',cancelled:'Avbrutet',procurement:'Inköp',production:'Produktion',sale:'Försäljning',service:'Tjänst',distribution:'Distribution',coordinator:'Samordnare',contributor:'Deltagare',producer:'Producent',buyer:'Köpare',seller:'Säljare',logistics:'Logistik',roleNote:'Rollerna beskriver bara samordning; de är inte anställning, kvalifikation eller juridisk behörighet.',terminal:'Terminala flöden sparas som historik och kan inte öppnas igen.',purchaseBoundary:'För gemensamt köp ersätter lagret inte leverantörserbjudanden, bekräftelse, extern beställning, leverans eller hämtning.',you:'Du',removeRole:'Ta bort roll'},
 es:{section:'Coordinación económica',intro:'Muestra qué coordinación económica ocurre dentro de este Proyecto o Compra compartida. No es un segundo sistema de proyectos.',truth:'La etapa del flujo solo describe la coordinación. Cerrado no significa pagado, entregado ni verificado de forma independiente.',create:'Añadir flujo económico',kind:'Tipo de flujo',role:'Rol',summary:'Resumen del propósito',stage:'Etapa',roles:'Roles de coordinación',addRole:'Añadir rol',save:'Guardar flujo',delete:'Eliminar flujo en planificación',empty:'Aún no hay flujo económico.',planning:'Planificación',active:'Activo',closed:'Cerrado',cancelled:'Cancelado',procurement:'Adquisición',production:'Producción',sale:'Venta',service:'Servicio',distribution:'Distribución',coordinator:'Coordinador',contributor:'Colaborador',producer:'Productor',buyer:'Comprador',seller:'Vendedor',logistics:'Logística',roleNote:'Los roles describen solo la coordinación; no implican empleo, cualificación ni autoridad legal.',terminal:'Los flujos terminales quedan como historial y no pueden reabrirse.',purchaseBoundary:'En una Compra compartida esto no sustituye ofertas de proveedores, confirmación, pedido externo, entrega ni recogida.',you:'Tú',removeRole:'Quitar rol'},
 uk:{section:'Економічна координація',intro:'Показує, яка економічна координація відбувається в межах Проєкту або Спільної закупівлі. Це не друга система проєктів.',truth:'Етап потоку — лише стан координації. «Закрито» не означає оплату, доставку чи незалежно підтверджений результат.',create:'Додати економічний потік',kind:'Тип потоку',role:'Роль',summary:'Коротка мета',stage:'Етап',roles:'Ролі координації',addRole:'Додати роль',save:'Зберегти потік',delete:'Видалити потік у плануванні',empty:'Економічних потоків ще немає.',planning:'Планування',active:'Активний',closed:'Закритий',cancelled:'Скасований',procurement:'Закупівля',production:'Виробництво',sale:'Продаж',service:'Послуга',distribution:'Розподіл',coordinator:'Координатор',contributor:'Учасник',producer:'Виробник',buyer:'Покупець',seller:'Продавець',logistics:'Логістика',roleNote:'Ролі описують лише координацію; це не трудові відносини, кваліфікація чи юридичні повноваження.',terminal:'Термінальні потоки зберігаються як історія і не можуть бути знову відкриті.',purchaseBoundary:'Для Спільної закупівлі цей шар не замінює пропозиції постачальників, підтвердження, зовнішнє замовлення, доставку чи видачу.',you:'Ви',removeRole:'Видалити роль'},
 fi:{section:'Taloudellinen koordinointi',intro:'Näyttää, mitä taloudellista koordinointia tapahtuu tämän projektin tai yhteisoston sisällä. Se ei ole toinen projektijärjestelmä.',truth:'Virran vaihe kuvaa vain koordinoinnin tilaa. Suljettu ei tarkoita maksettua, toimitettua tai riippumattomasti varmennettua.',create:'Lisää taloudellinen virta',kind:'Virran tyyppi',role:'Rooli',summary:'Tarkoituksen yhteenveto',stage:'Vaihe',roles:'Koordinointiroolit',addRole:'Lisää rooli',save:'Tallenna virta',delete:'Poista suunnitteluvaiheen virta',empty:'Taloudellisia virtoja ei vielä ole.',planning:'Suunnittelu',active:'Aktiivinen',closed:'Suljettu',cancelled:'Peruttu',procurement:'Hankinta',production:'Tuotanto',sale:'Myynti',service:'Palvelu',distribution:'Jakelu',coordinator:'Koordinaattori',contributor:'Osallistuja',producer:'Tuottaja',buyer:'Ostaja',seller:'Myyjä',logistics:'Logistiikka',roleNote:'Roolit kuvaavat vain koordinointia; ne eivät tarkoita työsuhdetta, pätevyyttä tai oikeudellista toimivaltaa.',terminal:'Päättyneet virrat säilyvät historiassa eikä niitä voi avata uudelleen.',purchaseBoundary:'Yhteisostossa tämä ei korvaa toimittajatarjouksia, vahvistusta, ulkoista tilausta, toimitusta tai noutoa.',you:'Sinä',removeRole:'Poista rooli'},
 bs:{section:'Ekonomska koordinacija',intro:'Prikazuje kakva se ekonomska koordinacija odvija unutar ovog Projekta ili Zajedničke kupovine. To nije drugi sistem projekata.',truth:'Faza toka opisuje samo stanje koordinacije. Zatvoreno ne znači plaćeno, isporučeno ili nezavisno potvrđeno.',create:'Dodaj ekonomski tok',kind:'Vrsta toka',role:'Uloga',summary:'Sažetak svrhe',stage:'Faza',roles:'Koordinacijske uloge',addRole:'Dodaj ulogu',save:'Sačuvaj tok',delete:'Izbriši tok u planiranju',empty:'Još nema ekonomskog toka.',planning:'Planiranje',active:'Aktivan',closed:'Zatvoren',cancelled:'Otkazan',procurement:'Nabavka',production:'Proizvodnja',sale:'Prodaja',service:'Usluga',distribution:'Distribucija',coordinator:'Koordinator',contributor:'Učesnik',producer:'Proizvođač',buyer:'Kupac',seller:'Prodavac',logistics:'Logistika',roleNote:'Uloge opisuju samo koordinaciju; nisu zaposlenje, kvalifikacija niti pravno ovlaštenje.',terminal:'Završeni tokovi ostaju u historiji i ne mogu se ponovo otvoriti.',purchaseBoundary:'Kod Zajedničke kupovine ovo ne zamjenjuje ponude dobavljača, potvrdu, vanjsku narudžbu, dostavu ili preuzimanje.',you:'Vi',removeRole:'Ukloni ulogu'},
 ar:{section:'التنسيق الاقتصادي',intro:'يوضح نوع التنسيق الاقتصادي داخل هذا المشروع أو الشراء المشترك. وهو ليس نظام مشاريع ثانياً.',truth:'مرحلة التدفق تصف حالة التنسيق فقط. الإغلاق لا يعني الدفع أو التسليم أو التحقق المستقل.',create:'إضافة تدفق اقتصادي',kind:'نوع التدفق',role:'الدور',summary:'ملخص الغرض',stage:'المرحلة',roles:'أدوار التنسيق',addRole:'إضافة دور',save:'حفظ التدفق',delete:'حذف تدفق التخطيط',empty:'لا يوجد تدفق اقتصادي بعد.',planning:'تخطيط',active:'نشط',closed:'مغلق',cancelled:'ملغى',procurement:'مشتريات',production:'إنتاج',sale:'بيع',service:'خدمة',distribution:'توزيع',coordinator:'منسق',contributor:'مساهم',producer:'منتج',buyer:'مشتري',seller:'بائع',logistics:'لوجستيات',roleNote:'الأدوار تصف التنسيق فقط؛ ولا تعني التوظيف أو التأهيل أو السلطة القانونية.',terminal:'تبقى التدفقات المنتهية كسجل ولا يمكن إعادة فتحها.',purchaseBoundary:'في الشراء المشترك لا يحل هذا محل عروض الموردين أو التأكيد أو الطلب الخارجي أو التسليم أو الاستلام.',you:'أنت',removeRole:'إزالة الدور'},
 fa:{section:'هماهنگی اقتصادی',intro:'نشان می‌دهد چه هماهنگی اقتصادی درون این پروژه یا خرید مشترک انجام می‌شود. این یک سامانهٔ دوم پروژه نیست.',truth:'مرحلهٔ جریان فقط وضعیت هماهنگی است. بسته شدن به معنی پرداخت، تحویل یا تأیید مستقل نیست.',create:'افزودن جریان اقتصادی',kind:'نوع جریان',role:'نقش',summary:'خلاصهٔ هدف',stage:'مرحله',roles:'نقش‌های هماهنگی',addRole:'افزودن نقش',save:'ذخیرهٔ جریان',delete:'حذف جریان در حال برنامه‌ریزی',empty:'هنوز جریان اقتصادی وجود ندارد.',planning:'برنامه‌ریزی',active:'فعال',closed:'بسته',cancelled:'لغوشده',procurement:'تدارکات',production:'تولید',sale:'فروش',service:'خدمت',distribution:'توزیع',coordinator:'هماهنگ‌کننده',contributor:'مشارکت‌کننده',producer:'تولیدکننده',buyer:'خریدار',seller:'فروشنده',logistics:'لجستیک',roleNote:'نقش‌ها فقط هماهنگی را توصیف می‌کنند؛ به معنی استخدام، صلاحیت یا اختیار قانونی نیستند.',terminal:'جریان‌های پایان‌یافته به‌عنوان سابقه باقی می‌مانند و دوباره باز نمی‌شوند.',purchaseBoundary:'در خرید مشترک این لایه جایگزین پیشنهادهای تأمین‌کننده، تأیید، سفارش خارجی، تحویل یا دریافت نمی‌شود.',you:'شما',removeRole:'حذف نقش'},
 so:{section:'Isku-duwid dhaqaale',intro:'Waxay muujinaysaa isku-duwidda dhaqaale ee ka dhex dhacaysa Mashruucan ama Iibsiga Wadajirka ah. Ma aha nidaam mashruuc labaad.',truth:'Marxaladda qulqulku waa xaaladda isku-duwidda oo keliya. Xirnaansho macnaheedu ma aha in la bixiyey, la geeyey ama si madax-bannaan loo xaqiijiyey.',create:'Ku dar qulqul dhaqaale',kind:'Nooca qulqulka',role:'Door',summary:'Soo koobid ujeeddo',stage:'Marxalad',roles:'Doorarka isku-duwidda',addRole:'Ku dar door',save:'Kaydi qulqulka',delete:'Tirtir qulqulka qorshaynta',empty:'Weli ma jiro qulqul dhaqaale.',planning:'Qorshayn',active:'Firfircoon',closed:'Xiran',cancelled:'La joojiyey',procurement:'Soo-iibin',production:'Wax-soo-saar',sale:'Iib',service:'Adeeg',distribution:'Qaybin',coordinator:'Isku-duwe',contributor:'Ka-qaybgale',producer:'Soo-saare',buyer:'Iibsade',seller:'Iibiye',logistics:'Saadka',roleNote:'Doorarku waxay tilmaamayaan isku-duwid keliya; ma aha shaqaalayn, aqoon-xirfadeed ama awood sharci.',terminal:'Qulqulka dhammaaday wuxuu ahaanayaa taariikh mana dib loo furi karo.',purchaseBoundary:'Iibsiga Wadajirka ah tani ma beddelayso dalabyada alaab-qeybiyeyaasha, xaqiijinta, dalabka dibadda, gaarsiinta ama qaadashada.',you:'Adiga',removeRole:'Ka saar door'},
 ku:{section:'Hevkariya aborî',intro:'Nîşan dide ka di vê Projeyê an Kirîna Hevbeş de çi hevkariya aborî tê kirin. Ev pergala projeyek duyemîn nîne.',truth:'Qonaxa herikînê tenê rewşa hevkariyê ye. Girtî nayê wateya dayîn, radestkirin an piştrastkirina serbixwe.',create:'Herikîna aborî lê zêde bike',kind:'Cureyê herikînê',role:'Rol',summary:'Kurteya armancê',stage:'Qonax',roles:'Rolên hevkariyê',addRole:'Rol lê zêde bike',save:'Herikînê tomar bike',delete:'Herikîna planê jê bibe',empty:'Hîn herikîna aborî tune.',planning:'Plan',active:'Çalak',closed:'Girtî',cancelled:'Betalkirî',procurement:'Dabînkirin',production:'Hilberîn',sale:'Firotin',service:'Xizmet',distribution:'Belavkirin',coordinator:'Hevrêvebir',contributor:'Beşdar',producer:'Hilberîner',buyer:'Kiryar',seller:'Firoşkar',logistics:'Lojîstîk',roleNote:'Rol tenê hevkariyê diyar dikin; ew ne kar, ne jêhatîbûn û ne desthilata qanûnî ne.',terminal:'Herikînên dawî wek dîrok dimînin û nayên vekirin.',purchaseBoundary:'Di Kirîna Hevbeş de ev ne cihê pêşniyarên dabînker, pejirandin, sipariya derve, radestkirin an standinê digire.',you:'Tu',removeRole:'Rolê rake'}
};

function create({escape,getLanguage,getProfile}){
 if(typeof escape!=='function'||typeof getLanguage!=='function'||typeof getProfile!=='function')throw new Error('FOLKOOP_ECONOMIC_FLOW_DEPENDENCIES');
 const text=k=>COPY[getLanguage()]?.[k]||COPY.en[k]||k;
 const name=(uid,user)=>uid===user.id?text('you'):(getProfile(uid)?.name||text('roles'));
 const stageOptions=stage=>stage==='planning'?['planning','active','cancelled']:stage==='active'?['active','closed','cancelled']:[stage];
 const kinds=coop=>coop.kind==='purchase'?['procurement','distribution']:['procurement','production','sale','service','distribution'];
 const roles=['coordinator','contributor','producer','buyer','seller','logistics'];

 function render({user,coop,owner,members,flows,flowRoles,createDraft,editDrafts,roleDrafts,readOnly=false}){
  const cards=(flows||[]).map(flow=>{
   const terminal=['closed','cancelled'].includes(flow.stage);
   const assigned=(flowRoles||[]).filter(r=>r.flow_id===flow.id);
   const roleHtml=assigned.map(r=>{
    const protectedCoordinator=r.user_id===coop.owner_id&&r.role==='coordinator';
    const remove=owner&&!readOnly&&!terminal&&!protectedCoordinator
      ?`<button type="button" class="text-button" data-economic="removeRole" data-flow="${escape(flow.id)}" data-user="${escape(r.user_id)}" data-role="${escape(r.role)}" aria-label="${escape(text('removeRole')+': '+name(r.user_id,user)+' · '+text(r.role))}">×</button>`
      :'';
    return `<span class="badge economic-role">${escape(name(r.user_id,user))} · ${escape(text(r.role))}${remove}</span>`;
   }).join('')||`<span class="meta">${escape(text('empty'))}</span>`;
   const edit=editDrafts?.[flow.id]||{stage:flow.stage,summary:flow.summary};
   const manage=owner&&!readOnly&&!terminal?`<form class="netEconomicFlowEdit editor card" data-flow="${escape(flow.id)}">
    <label>${escape(text('stage'))}<select name="stage">${stageOptions(flow.stage).map(v=>`<option value="${v}"${edit.stage===v?' selected':''}>${escape(text(v))}</option>`).join('')}</select></label>
    <label>${escape(text('summary'))}<textarea name="summary" maxlength="500" required rows="2">${escape(edit.summary||'')}</textarea></label>
    <div class="actions"><button class="button">${escape(text('save'))}</button>${flow.stage==='planning'?`<button type="button" class="button secondary" data-economic="deleteFlow" data-flow="${escape(flow.id)}">${escape(text('delete'))}</button>`:''}</div>
   </form>`:'';
   const roleDraft=roleDrafts?.[flow.id]||{user:'',role:'contributor'};
   const roleForm=owner&&!readOnly&&!terminal?`<form class="netEconomicRoleAdd editor card" data-flow="${escape(flow.id)}">
    <h4>${escape(text('addRole'))}</h4>
    <label>${escape(text('roles'))}<select name="user" required><option value=""></option>${members.map(m=>`<option value="${escape(m.user_id)}"${roleDraft.user===m.user_id?' selected':''}>${escape(name(m.user_id,user))}</option>`).join('')}</select></label>
    <label>${escape(text('role'))}<select name="role">${roles.map(r=>`<option value="${r}"${roleDraft.role===r?' selected':''}>${escape(text(r))}</option>`).join('')}</select></label>
    <button class="button secondary">${escape(text('addRole'))}</button>
   </form>`:'';
   return `<article class="card economic-flow-card" data-economic-flow="${escape(flow.id)}"><div class="row"><span class="badge">${escape(text(flow.kind))}</span><span class="badge muted-badge">${escape(text(flow.stage))}</span></div><p style="white-space:pre-wrap">${escape(flow.summary)}</p><h4>${escape(text('roles'))}</h4><div class="economic-role-list">${roleHtml}</div><p class="meta">${escape(text('roleNote'))}</p>${terminal?`<p class="meta">${escape(text('terminal'))}</p>`:''}${manage}${roleForm}</article>`;
  }).join('');
  const draft=createDraft||{kind:coop.kind==='purchase'?'procurement':'service',summary:''};
  const createForm=owner&&!readOnly&&['open','active'].includes(coop.status)?`<form id="netEconomicFlowCreate" class="editor card"><h3>${escape(text('create'))}</h3><label>${escape(text('kind'))}<select name="kind">${kinds(coop).map(k=>`<option value="${k}"${draft.kind===k?' selected':''}>${escape(text(k))}</option>`).join('')}</select></label><label>${escape(text('summary'))}<textarea name="summary" maxlength="500" required rows="2">${escape(draft.summary||'')}</textarea></label><button class="button">${escape(text('create'))}</button></form>`:'';
  return `<div class="economic-flow-zone"><p>${escape(text('intro'))}</p><aside class="notice"><p>${escape(text('truth'))}</p>${coop.kind==='purchase'?`<p>${escape(text('purchaseBoundary'))}</p>`:''}</aside><div class="draft-grid">${cards||`<div class="empty"><p>${escape(text('empty'))}</p></div>`}</div>${createForm}</div>`;
 }

 return Object.freeze({render,text});
}

globalThis.FolkoopNetworkEconomicFlow=Object.freeze({create});
})();

/* A read-only route through the existing purchase controls; never creates consent. */
(() => {
'use strict';
const COPY={
 uk:'Перебіг закупівлі|Умови|Кількість|Згода|Отримання|Наступний крок|Переглянути умови|Вказати кількість|Перевірити згоду|Переглянути отримання|Ціну ще не обрано|Місце видачі ще не визначено|Організатор|Заявлено|Залишилося до мети|Це заявлена кількість, а не оплата чи остаточне замовлення.|Зі слів організатора. Підтвердження від майданчика немає.|Для оцінки економії бракує перевіреної роздрібної ціни.|Переглянути учасників|Результат закупівлі|Закупівлю скасовано|Знайти місце в Центрі|Ресурси міста|Спершу приєднайся до закупівлі вище.|Історія Мури. Умови й учасники — приклад.|Доставка окремо. Розподіл вартості слід уточнити.'.split('|'),
 fi:'Yhteisoston vaiheet|Ehdot|Määrä|Suostumus|Nouto|Seuraava askel|Tarkista ehdot|Ilmoita määrä|Tarkista suostumus|Tarkista nouto|Hintaa ei ole valittu|Noutopaikkaa ei ole sovittu|Järjestäjä|Ilmoitettu|Tavoitteesta puuttuu|Tämä on ilmoitettu määrä, ei maksu tai lopullinen tilaus.|Järjestäjän ilmoittama. Paikka ei ole vahvistanut tietoa.|Säästöä ei lasketa ilman vahvistettua vertailuhintaa.|Näytä osallistujat|Oston tulos|Osto peruttu|Etsi paikka keskuksesta|Kaupungin resurssit|Liity ensin yllä olevaan yhteisostoon.|Muran tarina. Ehdot ja osallistujat ovat esimerkkejä.|Toimitus veloitetaan erikseen. Tarkista kulujen jako.'.split('|'),
 bs:'Tok kupovine|Uslovi|Količina|Saglasnost|Preuzimanje|Sljedeći korak|Provjeri uslove|Unesi količinu|Provjeri saglasnost|Provjeri preuzimanje|Cijena još nije odabrana|Mjesto preuzimanja nije dogovoreno|Organizator|Prijavljeno|Preostalo do cilja|Prijavljuješ količinu, bez plaćanja i konačne narudžbe.|Navodi organizator. Nema potvrde od mjesta preuzimanja.|Nema provjerene maloprodajne cijene za računanje uštede.|Prikaži učesnike|Ishod kupovine|Kupovina je otkazana|Nađi mjesto u Centru|Gradski resursi|Prvo se pridruži kupovini iznad.|Murina priča. Uslovi i učesnici su primjer.|Dostava se plaća posebno. Provjeri podjelu troškova.'.split('|'),
 es:'Pasos de la compra|Condiciones|Cantidad|Consentimiento|Recogida|Siguiente paso|Ver condiciones|Indicar cantidad|Revisar consentimiento|Revisar recogida|Precio sin elegir|Punto de recogida sin acordar|Organiza|Solicitado|Falta para la meta|Solo se indica una cantidad. No implica pago ni pedido definitivo.|Lo indica quien organiza. El local no ha confirmado.|No hay precio minorista comparable y verificado para calcular el ahorro.|Ver participantes|Resultado de la compra|Compra cancelada|Buscar un lugar en Centro|Recursos de la ciudad|Primero únete a la compra de arriba.|Historia de Mura. Los términos y participantes son ejemplos.|El envío se cobra aparte. Consulta el reparto de costes.'.split('|'),
 ar:'مراحل الشراء|الشروط|الكمية|الموافقة|الاستلام|الخطوة التالية|مراجعة الشروط|تحديد الكمية|مراجعة الموافقة|مراجعة الاستلام|لم يحدد السعر|لم يتفق على مكان الاستلام|المنظم|الكمية المطلوبة|المتبقي إلى الهدف|هذه كمية مبدئية وليست دفعة أو طلبًا نهائيًا.|حدده المنظم. لا يوجد تأكيد من المكان.|لا يوجد سعر تجزئة موثوق للمقارنة وحساب التوفير.|عرض المشاركين|نتيجة الشراء|ألغي الشراء|ابحث عن مكان في المركز|موارد المدينة|انضم أولاً للشراء أعلاه.|قصة مورا. الشروط والمشاركون مجرد مثال.|كلفة التوصيل منفصلة. تحقق من طريقة توزيعها.'.split('|'),
 fa:'مراحل خرید|شرایط|مقدار|موافقت|دریافت|گام بعدی|بررسی شرایط|تعیین مقدار|بررسی موافقت|بررسی دریافت|قیمت هنوز انتخاب نشده است|محل دریافت تعیین نشده است|برگزارکننده|مقدار درخواستی|تا هدف|این تنها مقدار درخواستی است و به معنای پرداخت یا سفارش نهایی نیست.|برگزارکننده اعلام کرده است. تأیید محل ثبت نشده است.|برای محاسبهٔ صرفه‌جویی قیمت خرده‌فروشی قابل مقایسه و تأییدشده نداریم.|دیدن شرکت‌کنندگان|نتیجهٔ خرید|خرید لغو شد|یافتن مکان در مرکز|منابع شهر|ابتدا به خرید بالا بپیوندید.|داستان مورا. شرایط و افراد نمونه هستند.|هزینهٔ ارسال جداست. نحوهٔ تقسیم آن را بررسی کنید.'.split('|'),
 so:'Tallaabooyinka iibsiga|Shuruudaha|Tirada|Oggolaanshaha|Qaadashada|Tallaabada xigta|Eeg shuruudaha|Sheeg tirada|Eeg oggolaanshaha|Eeg qaadashada|Qiime lama dooran|Meesha laga qaadanayo lama isla garan|Qabanqaabiye|La codsaday|Inta ka dhiman yoolka|Waa tiro la codsaday oo keliya, ma aha lacag bixin ama dalab kama dambays ah.|Qabanqaabiyaha ayaa sheegay. Goobtu ma xaqiijin.|Ma jiro qiime tafaariiqeed oo la xaqiijiyay si loo xisaabiyo kaydka.|Eeg ka qaybgalayaasha|Natiijada iibsiga|Iibsiga waa la joojiyay|Ka hel goob Xarunta|Khayraadka magaalada|Marka hore ku biir iibsiga sare.|Sheekada Mura. Shuruudaha iyo dadka waa tusaale.|Gaarsiinta gooni ayaa loo bixiyaa. Hubi sida loo qaybinayo.'.split('|'),
 ku:'Gavên kirînê|Şert|Mîqdar|Razîbûn|Wergirtin|Gava din|Şertan bibîne|Mîqdarê binivîse|Razîbûnê bibîne|Wergirtinê bibîne|Nirx nehatiye hilbijartin|Cihê wergirtinê ne diyar e|Organîzator|Daxwazkirî|Heta armancê|Ev tenê mîqdara daxwazkirî ye, ne pere dan an fermana dawî ye.|Organîzator dibêje. Cihê wergirtinê piştrast nekiriye.|Nirxê firotina yekane yê piştrastkirî ji bo berawirdkirinê tune ye.|Beşdaran bibîne|Encama kirînê|Kirîn hate betalkirin|Di Navendê de cih bibîne|Çavkaniyên bajarî|Pêşî tevlî kirîna li jor bibe.|Çîroka Mûra. Şert û beşdar mînak in.|Gihandin ji hev ve tê dayîn. Dabeşkirinê kontrol bike.'.split('|'),
 ru:['Как идёт закупка','Условия','Количество','Согласие','Получение','Следующий шаг','Посмотреть условия','Указать количество','Проверить согласие','Посмотреть получение','Цена пока не выбрана','Место выдачи ещё не согласовано','Организатор','Заявлено','Осталось до цели','Это количество, а не оплата или окончательный заказ.','Указано организатором; подтверждения площадки здесь нет.','Экономия не рассчитана: нет сопоставимой подтверждённой розничной цены.','Открыть участников','Итог закупки','Закупка отменена','Найти место в Центре','Ресурсы города','Сначала присоединись к закупке выше.','История Муры: условия и участники — пример.','Доставка оплачивается отдельно; распределение стоимости нужно уточнить.'],
 en:['Purchase journey','Terms','Quantity','Consent','Collection','Next step','Review terms','Set quantity','Review consent','Review collection','No price selected yet','Pickup place is not agreed yet','Organiser','Pledged','Remaining to target','This is a quantity pledge, not payment or a final order.','Specified by the organiser; venue confirmation is not recorded here.','Savings are not calculated: no comparable verified retail price.','View participants','Purchase outcome','Purchase cancelled','Find a place in Center','City resources','First join the purchase above.','Mura’s story: illustrative terms and participants.','Delivery is separate; clarify how its cost is shared.'],
 sv:['Inköpets steg','Villkor','Antal','Samtycke','Hämtning','Nästa steg','Granska villkor','Ange antal','Granska samtycke','Granska hämtning','Inget pris valt ännu','Hämtningsplats är inte överenskommen','Samordnare','Anmält','Kvar till målet','Detta är anmält antal, inte betalning eller slutlig beställning.','Angivet av samordnaren; lokalens bekräftelse registreras inte här.','Besparing beräknas inte: jämförbart verifierat butikspris saknas.','Visa deltagare','Inköpets resultat','Inköpet avbrutet','Hitta plats i Center','Stadens resurser','Gå först med i inköpet ovan.','Muras berättelse: exempel på villkor och deltagare.','Leverans tillkommer; klargör hur kostnaden fördelas.']
};
// Draft interface copy. Optional comparison always uses the same quantity and currency.
const estimates={
 ru:'Моя сумма ≈|Если я подтвержу|Минимум|Доступно|Цель|Товар|Доставка|Для примера делим доставку по объёму. Итог может измениться.|Если подтвердят все ожидающие|Отдельно за тот же объём со всеми расходами|Вместе дешевле на|Вместе дороже на|Стоит одинаково|Укажи цену больше нуля с точностью до двух знаков после запятой.|Срок ответа истёк|Проверь актуальные условия у организатора|Пока не хватает до минимума|Больше доступного объёма|Подтверждено|Самовывоз. Сумма ориентировочная.|Сравнить с покупкой в одиночку',
 en:'My estimate ≈|With my confirmation|Minimum|Available|Goal|Goods|Delivery|Delivery split by volume for this estimate. Actual cost depends on responses and group terms.|If all pending participants confirm|Solo price for the same quantity, all costs included|Together costs less by|Together costs more by|Same cost|Enter a positive price with up to two decimals.|Response deadline passed|Check the current terms with the organiser|Still below minimum|Exceeds available quantity|Confirmed|Estimate for pickup.|Compare with buying alone',
 sv:'Min kostnad ≈|Om jag tackar ja|Minst|Tillgängligt|Mål|Varor|Leverans|I exemplet delas frakten efter mängd. Priset beror på svaren och vad gruppen bestämmer.|Om alla som inte svarat tackar ja|Pris på egen hand för samma mängd, allt inräknat|Tillsammans blir det billigare med|Tillsammans blir det dyrare med|Samma kostnad|Ange ett positivt pris med högst två decimaler.|Svarstiden har gått ut|Kontrollera aktuella villkor med samordnaren|Minimimängden har inte nåtts|Överstiger tillgänglig mängd|Bekräftat|Uppskattat pris vid hämtning.|Jämför med att köpa själv',
 uk:'Моя сума ≈|Якщо я підтверджу|Мінімум|Доступно|Мета|Товар|Доставка|Доставка розподілена за обсягом для прикладу. Сума залежить від відповідей та умов групи.|Якщо підтвердять усі, хто ще не відповів|Окремо за той самий обсяг з усіма витратами|Разом дешевше на|Разом дорожче на|Однакова ціна|Вкажи додатну ціну з точністю до двох знаків після коми.|Строк відповіді минув|Уточни актуальні умови в організатора|Ще не досягнуто мінімуму|Перевищено доступну кількість|Підтверджено|Орієнтовна сума за самовивозу.|Порівняти приватно',
 fi:'Oma arvio ≈|Jos vahvistan|Vähintään|Saatavilla|Tavoite|Tuotteet|Kuljetus|Tässä arviossa kuljetus jaetaan määrän mukaan. Hinta riippuu vastauksista ja ryhmän ehdoista.|Jos kaikki vastausta vaille jääneet vahvistavat|Saman määrän hinta yksin kaikkine kuluineen|Yhdessä halvempi, ero|Yhdessä kalliimpi, ero|Sama hinta|Anna positiivinen hinta enintään kahden desimaalin tarkkuudella.|Vastausaika on päättynyt|Tarkista ehdot järjestäjältä|Vähimmäismäärä puuttuu vielä|Määrä ylittää saatavuuden|Vahvistettu|Arvio noutohinnasta.|Vertaa yksityisesti',
 bs:'Moj iznos ≈|Ako potvrdim|Minimum|Dostupno|Cilj|Roba|Dostava|U procjeni je dostava podijeljena prema količini. Iznos zavisi od odgovora i uslova grupe.|Ako potvrde svi koji još nisu odgovorili|Cijena za istu količinu pojedinačno sa svim troškovima|Zajedno je jeftinije za|Zajedno je skuplje za|Ista cijena|Unesi pozitivnu cijenu s najviše dvije decimale.|Rok za odgovor je prošao|Provjeri važeće uslove s organizatorom|Minimum još nije dostignut|Više od dostupne količine|Potvrđeno|Procjena za lično preuzimanje.|Uporedi privatno',
 es:'Mi importe ≈|Si confirmo|Mínimo|Disponible|Meta|Producto|Envío|Este cálculo reparte el envío según la cantidad. El importe depende de las respuestas y las condiciones del grupo.|Si confirman todos los pendientes|Precio individual por la misma cantidad con todos los gastos|En grupo pagaría menos, diferencia|En grupo pagaría más, diferencia|Mismo precio|Introduce un precio positivo con hasta dos decimales.|Terminó el plazo para responder|Consulta las condiciones vigentes con quien organiza|Aún no se alcanza el mínimo|Supera la cantidad disponible|Confirmado|Estimación para recogida en persona.|Comparar en privado',
 ar:'تقدير حصتي ≈|إذا أكدت|الحد الأدنى|المتاح|الهدف|البضاعة|التوصيل|في هذا التقدير توزع كلفة التوصيل حسب الكمية. يعتمد المبلغ على الردود وشروط المجموعة.|إذا أكد كل من لم يرد بعد|سعر الشراء الفردي للكمية نفسها شاملًا كل التكاليف|الشراء معًا أرخص بمقدار|الشراء معًا أغلى بمقدار|السعر نفسه|أدخل سعرًا موجبًا بما لا يزيد على منزلتين عشريتين.|انتهت مهلة الرد|تحقق من الشروط الحالية مع المنظم|لم نبلغ الحد الأدنى بعد|يتجاوز الكمية المتاحة|مؤكد|تقدير للاستلام الشخصي.|مقارنة خاصة',
 fa:'سهم تقریبی من ≈|اگر تأیید کنم|حداقل|موجود|هدف|کالا|ارسال|در این برآورد هزینهٔ ارسال به نسبت مقدار تقسیم شده است. مبلغ به پاسخ‌ها و شرایط گروه بستگی دارد.|اگر همهٔ کسانی که هنوز پاسخ نداده‌اند تأیید کنند|قیمت خرید تکی همین مقدار با همهٔ هزینه‌ها|خرید گروهی ارزان‌تر است به اندازهٔ|خرید گروهی گران‌تر است به اندازهٔ|قیمت یکسان است|قیمت مثبت با حداکثر دو رقم اعشار وارد کنید.|مهلت پاسخ تمام شد|شرایط کنونی را از برگزارکننده بپرسید|هنوز به حداقل نرسیده‌ایم|بیشتر از مقدار موجود است|تأییدشده|برآورد برای دریافت حضوری.|مقایسهٔ خصوصی',
 so:'Qiyaastayda ≈|Haddii aan xaqiijiyo|Ugu yaraan|La heli karo|Yoolka|Alaabta|Gaarsiinta|Qiyaastan kharashka gaarsiinta waxaa loo qaybinayaa inta la dalbaday. Wadartu waxay ku xiran tahay jawaabaha iyo shuruudaha kooxda.|Haddii dhammaan kuwa aan weli jawaabin ay xaqiijiyaan|Qiimaha isla tiradan haddii aad kaligaa iibsato, kharashyada oo dhan|Wadajir ayaa ka jaban, farqigu waa|Wadajir ayaa ka qaalisan, farqigu waa|Qiimuhu waa isku mid|Geli qiime ka weyn eber oo leh ugu badnaan laba jajab tobanle.|Waqtigii jawaabtu waa dhammaaday|Kala hubi qabanqaabiyaha shuruudaha hadda jira|Weli lama gaarin tirada ugu yar|Waxay ka badan tahay inta la heli karo|La xaqiijiyay|Qiyaasta marka aad adigu soo qaadanayso.|Si gaar ah u barbar dhig',
 ku:'Texmîna min ≈|Ger ez piştrast bikim|Herî kêm|Heyî|Armanc|Mal|Gihandin|Di vê texmînê de lêçûna gihandinê li gorî mîqdarê hatiye dabeşkirin. Nirx girêdayî bersiv û şertên komê ye.|Ger hemû kesên ku hîn bersiv nedane piştrast bikin|Nirxê heman mîqdarê bi tenê, bi hemû lêçûnan|Bi hev re erzantir e, ferq|Bi hev re bihaytir e, ferq|Heman nirx|Nirxekî ji sifirê mezintir bi herî zêde du reqemên dehî binivîse.|Dema bersivê qediya|Şertên niha ji organîzator bipirse|Hîn negihîştine herî kêm|Ji mîqdara heyî zêdetir e|Piştrastkirî|Texmîna ji bo wergirtina bi xwe.|Bi taybetî berawird bike'
};
const terms=language=>(estimates[language]||estimates.en).split('|');
const joinCheck={
 ru:'Вступить, если набор открыт',en:'Join if still open',sv:'Gå med om det är öppet',fi:'Liity, jos se on mahdollista',
 uk:'Долучитися, якщо набір відкрито',es:'Unirme si sigue abierto',bs:'Pridruži se ako je još otvoreno',
 ar:'انضم إذا كان التسجيل مفتوحًا',fa:'اگر ثبت‌نام باز است بپیوندید',so:'Ku biir haddii ay weli furan tahay',ku:'Heke vekirî be tevlî bibe'
};
// Compact member receipt. These labels describe self-reports, never verified delivery.
const receipts={
 ru:'Получение подтвердили|Без отметки|Кто забрал|Не все отметили получение. Чтобы закрыть закупку, напиши причину (от 10 знаков). После закрытия изменить отметки нельзя.|Повторить закупку|Новый черновик. Перенесли только название, цель и единицу. Цену и участие согласуем заново.|Заменить текущий черновик закупкой из этой карточки?|Проверь данные и создай закупку|Моя доля|Обнови данные, чтобы увидеть все отметки.',
 en:'Collection confirmed|No receipt yet|Collection list|Some receipts are missing. To close, explain why (at least 10 characters). Receipts cannot change after closing.|Repeat purchase|New draft with title, target and unit only. Agree on the price and participation again.|Replace your current draft with this purchase?|Review and create purchase|My share|Refresh to see all receipts.',
 sv:'Bekräftat hämtning|Utan bekräftelse|Hämtningslista|Alla har inte bekräftat hämtningen. Ange varför du avslutar (minst 10 tecken). Bekräftelser kan inte ändras efteråt.|Upprepa inköpet|Nytt utkast med endast namn, mål och enhet. Pris och deltagande måste godkännas på nytt.|Ersätta ditt utkast med det här inköpet?|Granska och skapa inköp|Min andel|Uppdatera för att se alla hämtningar.',
 uk:'Отримання підтвердили|Без відмітки|Хто забрав|Не всі підтвердили отримання. Для завершення вкажи причину (від 10 символів). Після завершення змінити відмітки не можна.|Повторити закупівлю|У новій чернетці лише назва, ціль та одиниця. Ціну й участь узгоджуємо знову.|Замінити чернетку цією закупівлею?|Перевірити й створити закупівлю|Моя частка|Онови дані, щоб побачити всі відмітки.',
 fi:'Noudon vahvistaneet|Ei vahvistusta|Noutolista|Kaikki eivät ole vahvistaneet noutoa. Perustele päättäminen (vähintään 10 merkkiä). Merkintöjä ei voi muuttaa myöhemmin.|Toista yhteisosto|Uudessa luonnoksessa on vain nimi, tavoite ja yksikkö. Hinta ja osallistuminen sovitaan uudelleen.|Korvataanko luonnos tällä yhteisostolla?|Tarkista ja luo yhteisosto|Oma osuuteni|Päivitä nähdäksesi kaikki vahvistukset.',
 es:'Recogida confirmada|Sin confirmar|Lista de recogida|Faltan confirmaciones. Para cerrar, explica el motivo (mínimo 10 caracteres). Después no se podrán modificar las confirmaciones.|Repetir compra|El borrador solo conserva título, objetivo y unidad. Hay que volver a acordar el precio y la participación.|¿Sustituir tu borrador por esta compra?|Revisar y crear compra|Mi parte|Actualiza para ver todas las confirmaciones.',
 bs:'Preuzimanje potvrđeno|Bez potvrde|Spisak preuzimanja|Nisu svi potvrdili preuzimanje. Objasni razlog zatvaranja (najmanje 10 znakova). Potvrde se kasnije ne mogu mijenjati.|Ponovi kupovinu|Novi nacrt sadrži samo naziv, cilj i jedinicu. Ponovo dogovorite cijenu i učešće.|Zamijeniti nacrt ovom kupovinom?|Provjeri i kreiraj kupovinu|Moj dio|Osvježi prikaz za sve potvrde.',
 ar:'تأكيد الاستلام|بلا تأكيد|قائمة الاستلام|لم يؤكد الجميع الاستلام. اشرح سبب الإغلاق في 10 أحرف على الأقل. لا يمكن تغيير التأكيدات بعد الإغلاق.|تكرار الشراء|تحتوي المسودة الجديدة على الاسم والهدف والوحدة فقط. اتفقوا على السعر والمشاركة من جديد.|هل تريد استبدال مسودتك بهذا الشراء؟|راجع وأنشئ عملية الشراء|حصتي|حدّث الصفحة لرؤية كل التأكيدات.',
 fa:'دریافت تأیید شده|بدون تأیید|فهرست دریافت|همه دریافت را تأیید نکرده‌اند. برای بستن دلیل را با دست‌کم ۱۰ نویسه بنویسید. بعداً امکان تغییر تأییدها نیست.|تکرار خرید|فقط نام، هدف و واحد به پیش‌نویس جدید منتقل شده‌اند. بر سر قیمت و مشارکت دوباره توافق کنید.|این خرید جایگزین پیش‌نویس شود؟|بررسی و ایجاد خرید|سهم من|برای دیدن همه تأییدها صفحه را تازه کنید.',
 so:'Qaadashada la xaqiijiyey|Lama xaqiijin|Liiska qaadashada|Dhammaan ma xaqiijin qaadashada. Sharax sababta aad u xirayso (ugu yaraan 10 xaraf). Xaqiijinta lama beddeli karo kadib.|Ku celi iibsiga|Qabyo cusub oo leh magaca, yoolka iyo halbeegga oo keliya. Mar kale ku heshiiya qiimaha iyo ka qaybgalka.|Ma ku beddeshaa qabyadaada iibsigan?|Hubi oo abuur iibsiga|Qaybtayda|Cusboonaysii si aad u aragto dhammaan xaqiijinnada.',
 ku:'Wergirtin hatiye piştrastkirin|Bê piştrastkirin|Lîsteya wergirtinê|Hemûyan wergirtin piştrast nekiriye. Sedema girtinê binivîse (herî kêm 10 tîp). Piştî girtinê nayê guhertin.|Kirînê dubare bike|Di reşnivîsa nû de tenê nav, armanc û yekîne hene. Li ser biha û beşdariyê dîsa li hev bikin.|Reşnivîsê bi vê kirînê biguherînî?|Kontrol bike û kirînê çêbike|Para min|Ji bo dîtina hemû piştrastkirinan nû bike.'
};
const receiptWords=lang=>(receipts[lang]||receipts.en).split('|');
function receiptSummary(data,coop,user,now=Date.now(),online){
 if(!coop?.id||coop.kind!=='purchase'||!user?.id||!fresh(data,now,online))return null;
 const processes=ownRows(data.purchaseProcess,coop);
 const p=processes[0],answers=ownRows(data.purchaseConfirmations,coop),members=ownRows(data.coopMembers,coop);
 if(processes.length!==1||!['delivered','distributing','done'].includes(p.stage)||
    !members.some(x=>x.user_id===user.id)||!globalThis.FolkoopSharedProgress?.purchaseSnapshot(
      ownRows(data.commitments,coop),answers,members,p))return null;
 const confirmed=answers.filter(x=>x.decision==='confirmed');
 if(!confirmed.length||answers.some(x=>x.decision==='pending'||x.collected_at!==null&&
   (x.decision!=='confirmed'||!Number.isFinite(deadlineAt(x.collected_at)))))return null;
 const yes=confirmed.filter(x=>x.collected_at),waiting=confirmed.filter(x=>!x.collected_at);
 const mine=confirmed.find(x=>x.user_id===user.id);
 return {count:confirmed.length,received:yes.length,total:quantityTotal(confirmed),amount:quantityTotal(yes),
  missing:waiting.length,mine:mine&&{quantity:mine.quantity,received:!!mine.collected_at},
  rows:user.id===coop.owner_id?[...waiting,...yes].map(({user_id,quantity,collected_at})=>({user_id,quantity,collected_at})):[]};
}
function repeatDraft(coop,process,user){
 if(!user?.id||!coop?.id||coop.owner_id!==user.id||coop.kind!=='purchase'||coop.id!==process?.cooperation_id||
   !['done','cancelled'].includes(process.stage)||process.stage!==coop.status)return null;
 return {kind:'purchase',title:coop.title||'',description:'',location:'',
  targetQuantity:units(coop.target_quantity)?String(coop.target_quantity):'',unit:coop.unit||'',repeat:true};
}

const joinLabel=language=>joinCheck[language]||joinCheck.en;

// SQL quantities have 3 decimals; offer prices and delivery have 2. Keep the
// intermediate product exact, then round each preview line to the nearest cent.
function scaled(value,places){
 if(typeof value!=='string'&&typeof value!=='number')return null;
 const s=String(value);
 if(!/^\d{1,10}(?:\.\d{1,3})?$/.test(s)||Number(s)>1e9)return null;
 const [whole,fraction='']=s.split('.');
 return fraction.length>places?null:Number(whole+fraction.padEnd(places,'0'));
}
const units=value=>scaled(value,3);
const quantityTotal=rows=>rows.reduce((n,x)=>n+(units(x.quantity)||0),0)/1000;
function checkOffer(offer,now){
 if(!offer||offer.withdrawn_at||offer.hidden)return false;
 const day=offer.valid_until;
 return day===null||(typeof day==='string'&&/^\d{4}-\d\d-\d\d$/.test(day)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day&&day>=new Date(now).toISOString().slice(0,10));
}
function bounds(offer,volume,now){
 const min=units(offer?.min_quantity),cap=offer?.available_quantity===null?Infinity:units(offer?.available_quantity);
 if(!checkOffer(offer,now)||!min||!cap||cap<min)return 15;
 return volume<min?16:volume>cap?17:null;
}

function validOffer(offer,now=Date.now()){
 if(offer?.price_tiers!==undefined&&!globalThis.FolkoopVolumePrices?.valid(offer))return false;
 if(!offer?.id||!checkOffer(offer,now)||typeof offer.currency!=='string'||!/^[A-Z]{3}$/.test(offer.currency)||
    !['pickup','delivery','both'].includes(offer.delivery_mode)||bounds(offer,0,now)===15)return false;
 const price=scaled(offer.unit_price,2),fee=scaled(offer.delivery_fee,2);
 return !!price&&fee!==null&&(offer.delivery_mode!=='pickup'||fee===0);
}
function fresh(data,now=Date.now(),online=globalThis.navigator?.onLine!==false){
 const partial=data.partialLoad??[];
 return online&&Number.isFinite(data.loadedAt)&&now>=data.loadedAt&&now-data.loadedAt<60000&&Array.isArray(partial)&&
  !partial.some(x=>/^fk_purchase_|^purchase|^commitments$|^coopMembers$|^(?:cooperations|cooperationMembers|fk_cooperations|fk_cooperation_members)$/.test(x));
}
function deadlineAt(value){
 // Date.parse alone accepts 2027-02-31 and non-ISO strings. SQL sends a timestamp with offset.
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?(?:Z|[+-]\d\d:\d\d)$/.test(value))return NaN;
 const day=value.slice(0,10);
 return Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day?Date.parse(value):NaN;
}
const ownRows=(rows,coop)=>Array.isArray(rows)?rows.filter(row=>row?.cooperation_id===coop.id):[];
function snapshot(data,coop,now,online,demo){
 if(!coop.id||!['open','active'].includes(coop.status)||(!demo&&!fresh(data,now,online)))return null;
 const choices=ownRows(data.purchaseChoice,coop),processes=ownRows(data.purchaseProcess,coop);
 if(choices.length!==1||processes.length!==1)return null;
 const offers=ownRows(data.purchaseOffers,coop).filter(x=>x.id===choices[0].offer_id);
 if(offers.length!==1||!validOffer(offers[0],now)||!Array.isArray(data.blocks??[])||
    data.blocks?.some(b=>b?.target_id===offers[0].provider_id)||data.partialLoad?.some(k=>['blocks','fk_blocks'].includes(k)))return null;
 const pledges=ownRows(data.commitments,coop),answers=ownRows(data.purchaseConfirmations,coop);
 const members=ownRows(data.coopMembers,coop),offer=offers[0],process=processes[0];
 if(process.stage==='offer_selected'){
  const users=new Set(members.map(m=>m.user_id));
  const eligible=pledges.length&&!answers.length&&pledges.every(x=>x.user_id&&units(x.quantity)&&users.delete(x.user_id));
  return eligible?{offer,stage:process.stage}:null;
 }
 const deadline=deadlineAt(process.confirmation_deadline);
 if(process.stage!=='confirming'||!Number.isFinite(deadline)||
    ownRows(data.purchaseRounds,coop).some(r=>r.round_number>=process.round_number)||
    !globalThis.FolkoopSharedProgress?.purchaseSnapshot?.(pledges,answers,members,process))return null;
 const total=decision=>answers.reduce((v,row)=>row.decision===decision?v+units(row.quantity):v,0);
 const confirmed=total('confirmed'),pending=total('pending');
 return Number.isSafeInteger(confirmed+pending)?{offer,answers,confirmed,pending,deadline,stage:process.stage}:null;
}

// Quantities are in thousandths. Costs are in cents. One rounding rule for
// the estimate, the supplier table and a proposed smaller group.
function quote(offer,volume,quantity,mode){
 if(![volume,quantity].every(n=>Number.isSafeInteger(n)&&n>0)||!['delivery','pickup'].includes(mode))return null;
 const price=offer.price_tiers===undefined?scaled(offer.unit_price,2):globalThis.FolkoopVolumePrices?.rate(offer,volume),fee=mode==='pickup'?0:scaled(offer.delivery_fee,2);
 if(!price||fee===null)return null;
 const rounded=(a,b,c)=>Number((BigInt(a)*BigInt(b)+BigInt(Math.floor(c/2)))/BigInt(c));
 const goods=rounded(price,quantity,1000),delivery=rounded(fee,quantity,volume);
 const cents=goods+delivery;
 return goods>0&&Number.isSafeInteger(cents)&&cents<=Number.MAX_SAFE_INTEGER/100?{goods,delivery,cents}:null;
}
function estimate({coop,data,user,member,demo=false,now=Date.now(),online=globalThis.navigator?.onLine!==false}){
 if(!member||!user?.id||!coop.id||!['open','active'].includes(coop.status))return null;
 if(ownRows(data.purchaseProcess,coop)[0]?.stage!=='confirming')return null;
 const invalid={issue:15},s=snapshot(data,coop,now,online,demo);
 if(!s)return invalid;
 const {offer,answers,confirmed,pending,deadline}=s;
 const mine=answers.find(x=>x.user_id===user.id);
 const returning=mine?.decision==='declined'&&offer.price_tiers?.length&&now<=deadline;
 if(!mine||(mine.decision==='declined'&&!returning))return null;
 if(now>deadline&&pending)return {issue:14};
 const quantity=units(mine.quantity);
 const volume=confirmed+(mine.decision==='pending'||returning?quantity:0),all=confirmed+pending+(returning?quantity:0);
 if(!Number.isSafeInteger(all))return invalid;
 const issue=bounds(offer,volume,now);
 if(issue===15)return invalid;
 const mode=offer.delivery_mode==='pickup'?'pickup':'delivery',cost=quote(offer,volume,quantity,mode);
 if(!cost)return invalid;
 const {goods,delivery}=cost;
 const alternative=all>volume&&deadline>=now&&bounds(offer,all,now)===null
  ?quote(offer,all,quantity,mode)?.cents??null:null;
 return {issue,quantity,volume,confirmed,all,goods,delivery,cents:issue===null?goods+delivery:null,
         alternative,offer,deadline};
}
function amount(value,language){
 return new Intl.NumberFormat(language,{maximumFractionDigits:3}).format(value);
}
function compare(raw,cents,currency,language){
 const t=terms(language),value=raw.trim().replace(/[\u0660-\u0669\u06f0-\u06f9]/g,x=>String(x.charCodeAt(0)%16)).replace(/[,\u066b]/g,'.');
 if(!value)return '';
 const grouped=/^\d{1,3}(?:[ \u00a0\u202f\u066c]\d{3})+(?:\.\d{1,2})?$/.test(value);
 const input=scaled(grouped?value.replace(/[ \u00a0\u202f\u066c]/g,''):value,2);
 if(!input)return t[13];
 const delta=input-cents;
 return delta===0?t[12]:t[delta>0?10:11]+' '+amount(Math.abs(delta)/100,language)+' '+currency;
}
// Expire even if the user keeps focus in the comparison input, which
// deliberately pauses automatic account refresh. Never rebuild a draft.
let estimateTimer;
function watchEstimate(){
 clearTimeout(estimateTimer);
 const card=globalThis.document?.querySelector?.('#networkPanel [data-price-estimate]');
 if(!card||card.dataset.expired)return;
 const {until,estimateDemo:demo,language}=card.dataset;
 const left=Number(until)-Date.now();
 if(left>=0&&(demo==='true'||globalThis.navigator?.onLine!==false)){
  if(Number.isFinite(left))estimateTimer=setTimeout(watchEstimate,Math.min(left+1,2147483647));
  return;
 }
 card.dataset.expired='true';
 for(const item of card.querySelectorAll(':scope > div,:scope > p,:scope > strong,details > p,output'))item.hidden=true;
 card.querySelector('[data-price-expired]').textContent=globalThis.FolkoopSharedProgress?.text?.(4)||terms(language)[15];
}
globalThis.addEventListener?.('offline',watchEstimate);
globalThis.addEventListener?.('pageshow',watchEstimate);
globalThis.document?.addEventListener?.('visibilitychange',watchEstimate);
// Inside the existing purchase card, outside every form. Never bind this
// comparison to the participant draft, local storage, analytics or a request.
globalThis.document?.getElementById?.('networkPanel')?.addEventListener?.('input',event=>{
 const input=event.target;
 if(!input.matches?.('[data-compare-solo]'))return;
 const {cents,currency,language,until,estimateDemo:demo}=input.dataset;
 const card=input.closest('[data-price-estimate]');
 if(card.dataset?.expired)return;
 const output=card.querySelector('[data-price-difference]');
 const stale=Date.now()>Number(until)||(demo!=='true'&&globalThis.navigator?.onLine===false);
 if(stale&&card.dataset){watchEstimate();return;}
 output.textContent=stale?terms(language)[15]:compare(input.value,Number(cents),currency,language);
});

function renderEstimate(args,q){
 if(!q)return '';
 const {escape:e,coop,language='en'}=args,t=terms(language),offer=q.offer;
 if(!offer)return '<p class="meta">'+e(t[q.issue])+'</p>';
 const qty=x=>'<bdi>'+e(amount(x/1000,language))+' '+e(coop.unit)+'</bdi>';
 const money=x=>'<bdi>'+e(amount(x/100,language))+' '+e(offer.currency)+'</bdi>';
 const volume=q.volume===q.confirmed?t[18]+' '+qty(q.confirmed):t[1]+' '+qty(q.confirmed)+' → '+qty(q.volume);
 const limits=[t[2]+' '+qty(units(offer.min_quantity))];
 if(offer.available_quantity!==null)limits.push(t[3]+' '+qty(units(offer.available_quantity)));
 if(units(coop.target_quantity))limits.push(t[4]+' '+qty(units(coop.target_quantity)));
 const alternative=q.alternative!==null&&q.alternative!==q.cents
  ?'<p>'+t[8]+' ('+qty(q.all)+') · '+money(q.alternative)+'</p>':'';
 let details=q.issue===null?'':'<strong>'+e(t[q.issue])+'</strong>'+alternative;
 const until=Math.min(args.demo?Infinity:args.data.loadedAt+59999,q.all>q.confirmed?q.deadline:Infinity,offer.valid_until===null?Infinity:Date.parse(offer.valid_until)+86400000-1);
 if(q.cents!==null){
  details='<div class="price-head"><strong>'+t[0]+' '+money(q.cents)+'</strong><span>'+qty(q.quantity)+'</span></div>'+
   '<div class="meta">'+t[offer.delivery_mode==='pickup'?19:7]+'</div>'+
   '<details><summary>'+t[20]+'</summary>'+
   '<p>'+t[5]+' '+money(q.goods)+(offer.delivery_mode==='pickup'?'':' + '+t[6]+' '+money(q.delivery))+'</p>'+
   (q.delivery?'<p>'+money(scaled(offer.delivery_fee,2))+' × '+qty(q.quantity)+' ÷ '+qty(q.volume)+' ≈ '+money(q.delivery)+'</p>':'')+alternative+
   '<label>'+t[9]+' ('+e(offer.currency)+')'+
   '<input data-compare-solo data-estimate-demo="'+String(!!args.demo)+'" inputmode="decimal" autocomplete="off" maxlength="16" data-language="'+e(language)+'" data-currency="'+e(offer.currency)+'" data-cents="'+q.cents+'" data-until="'+until+'"></label>'+
   '<output data-price-difference aria-live="polite"></output></details>';
 }
 return '<div class="price-estimate" data-price-estimate data-estimate-demo="'+String(!!args.demo)+'" data-language="'+e(language)+'" data-until="'+until+'"><span data-price-expired role="status"></span><div>'+volume+'</div><div class="meta">'+limits.join(' · ')+'</div>'+details+'</div>';
}
// Preserve the distinction between an elapsed reply window and a valid
// order after all replies. The SQL procedures remain authoritative.
// A supplier can become hidden after consent. The participant can still
// withdraw their own response until the server closes this round (v020).
function canDecline(data,coop,id,now=Date.now()){
 if(!id||!coop?.id||!['active','open'].includes(coop.status)||!fresh(data,now))return false;
 const rounds=ownRows(data.purchaseProcess,coop);
 const own=rows=>ownRows(rows,coop).filter(row=>row.user_id===id);
 const replies=own(data.purchaseConfirmations),pledges=own(data.commitments);
 const choices=ownRows(data.purchaseChoice,coop),offers=ownRows(data.purchaseOffers,coop);
 if(choices.length>1||offers.some(x=>x.id===choices[0]?.offer_id&&!x.hidden&&!data.blocks?.some?.(b=>b.target_id===x.provider_id)))return false;
 return replies.length===1&&replies[0].round_token===rounds[0]?.round_token&&
  pledges.length===1&&units(pledges[0].quantity)===units(replies[0]?.quantity)&&rounds.length===1&&rounds[0].stage==='confirming'&&deadlineAt(rounds[0].confirmation_deadline)>=now&&
  own(data.coopMembers).length===1&&!!units(replies[0].quantity)&&
  ['confirmed','pending'].includes(replies[0].decision);
}
function guard(data,coop,total,language,now=Date.now(),demo=false){
 const t=terms(language),blocked={reply:t[15],order:t[15],start:t[15]};
 const s=snapshot(data,coop,now,globalThis.navigator?.onLine!==false,demo);
 if(!s)return blocked;
 if(s.stage==='offer_selected')return {...blocked,start:''};
 const reason=bounds(s.offer,s.confirmed,now);
 const mismatch=total!=null&&Math.round(total*1000)!==s.confirmed;
 const order=s.pending||mismatch?t[15]:reason===null?'':t[reason];
 return {...blocked,reply:s.deadline<now?t[14]:'',order};
}
function model({coop,data,user,member}){
 const process=data.purchaseProcess?.[0]||{},stage=process.stage||(data.purchaseChoice?.length?'offer_selected':'collecting');
 const offer=data.purchaseOffers?.find(x=>x.id===data.purchaseChoice?.[0]?.offer_id)||null;
 const pledges=data.commitments||[],responses=data.purchaseConfirmations||[];
 const total=quantityTotal(pledges),mine=pledges.find(x=>x.user_id===user.id),answer=responses.find(x=>x.user_id===user.id);
 const terminal=['done','cancelled'].includes(stage)||['done','cancelled'].includes(coop.status);
 const step=terminal?3:['ordered','delivered','distributing'].includes(stage)?3:stage==='confirming'?2:offer?1:0;
 const action=terminal?'outcome':!member?'join':stage==='confirming'?'consent':['ordered','delivered','distributing'].includes(stage)?'collection':!offer?'terms':!mine?'quantity':'consent';
 return {stage,offer,process,total,remaining:Math.max(0,(units(coop.target_quantity)||0)-Math.round(total*1000))/1000,mine,answer,step,action,terminal};
}
function render(args){
 const {escape:e,language,coop,user,data,member,name,demo,lifecycleText,formatWhen}=args,c=COPY[language]||COPY.en,m=model(args);
 const section=m.action==='terms'?'offers':m.action==='join'?'members':'purchase-progress';
 const actionText={terms:6,quantity:7,consent:8,collection:9,outcome:19,join:18}[m.action];
 const q=estimate(args);
 const current=m.offer&&m.offer.cooperation_id===coop.id&&(m.step===3||validOffer(m.offer,args.now??Date.now()));
 const excluded=m.stage==='confirming'&&m.process.round_subset&&!m.answer&&user.id!==coop.owner_id;
 const showNext=(member&&!excluded)||(!m.terminal&&!!m.process.stage&&['collecting','offer_selected'].includes(m.stage)&&['open','active'].includes(coop.status));
 let unitPrice=m.offer?.unit_price,liveLabel='';
 if(current&&m.offer.price_tiers?.length){
  const archive=m.step===3&&ownRows(data.purchaseRounds,coop).find(r=>r.reason==='ordered'&&r.round_number===m.process.round_number);
  const quote=globalThis.FolkoopVolumePrices.model(args);
  const rate=quote?.current;
  if(rate)liveLabel=globalThis.FolkoopPurchaseComparison.terms(language)[quote.label];
  unitPrice=archive?.effective_unit_price??(rate?rate/100:globalThis.FolkoopVolumePrices.valid(m.offer)
    ?m.offer.price_tiers.at(-1).unit_price+'–'+m.offer.unit_price:'—');
 }
 const price=current?`${unitPrice} ${m.offer.currency} / ${coop.unit}`:m.offer?'—':c[10];
 return `<section class="purchase-journey card" aria-label="${e(c[0])}" data-purchase-journey data-stage="${e(m.stage)}"><h3>${e(c[0])}</h3><ol class="purchase-steps">${c.slice(1,5).map((label,i)=>`<li${i===m.step?' aria-current="step"':''}><span aria-hidden="true">${i+1}</span>${e(label)}</li>`).join('')}</ol><dl class="purchase-facts"><div><dt>${e(c[1])}</dt><dd${liveLabel?' data-live-rate':''}>${liveLabel?e(liveLabel)+' · ':''}${e(price)}</dd></div><div><dt>${e(c[12])}</dt><dd>${e(name(coop.owner_id)||'—')}</dd></div><div><dt>${e(c[13])}</dt><dd>${e(String(m.total))} / ${e(String(coop.target_quantity||0))} ${e(coop.unit||'')}</dd></div><div><dt>${e(c[14])}</dt><dd>${e(String(m.remaining))} ${e(coop.unit||'')}</dd></div></dl>${renderEstimate(args,q)}${m.answer&&lifecycleText?`<p><strong>${e(lifecycleText(m.answer.decision))}</strong> · ${e(String(m.answer.quantity))} ${e(coop.unit)}</p>`:''}${m.process.confirmation_deadline&&lifecycleText&&formatWhen?`<p class="meta">${e(lifecycleText('confirmationDeadline'))}: ${e(formatWhen(m.process.confirmation_deadline))}</p>`:''}<p class="meta">${e(c[15])}</p><p>${e(m.process.pickup_place||c[11])}</p>${m.process.pickup_place?`<p class="meta">${e(c[16])}</p>`:''}${!q?.cents&&current&&m.offer.delivery_mode!=='pickup'&&m.offer.delivery_fee!=null?`<p class="meta">${e(c[25])} ${e(String(m.offer.delivery_fee))} ${e(m.offer.currency)}</p>`:''}${showNext?`<div class="purchase-next"><strong>${e(m.stage==='cancelled'||coop.status==='cancelled'?c[20]:c[5])}</strong>${member?`<button type="button" class="button" data-purchase-jump="${section}" data-purchase-action="${m.action}">${e(c[actionText])}</button>`:`<p>${e(c[23])}</p>`}</div>`:''}<details><summary>${e(c[1])}</summary>${q?.cents?'':`<p>${e(c[17])}</p>`}${demo?`<p>${e(c[24])}</p>`:''}<div class="actions"><a href="#/center">${e(c[21])}</a><a href="#/city">${e(c[22])}</a></div></details></section>`;
}
globalThis.FolkoopPurchaseJourney=Object.freeze({receiptWords,receiptSummary,repeatDraft,model,render,estimate,quote,compare,guard,validOffer,fresh,deadlineAt,quantityTotal,canDecline,watchEstimate,joinLabel});
})();
