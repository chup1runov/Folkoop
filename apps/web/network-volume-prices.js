// One price for the entire lot. Stock, deadlines and the eligible population
// come from the same snapshot used to compare suppliers.
(()=>{
'use strict';
const copy={
 ru:'Цена от объёма|Ещё|Возможная экономия|На товаре|На доставке|Лучшая цена|По сравнению с базовой ценой товара|Нужен новый раунд|Расчёт не меняет вашу заявку.|Если после отказа сумма вырастет, нужно подтвердить заново.|Как считали|Если группа соберёт',
 en:'Volume price|Still needed|You save|On goods|On delivery|Best price|Compared to the base item price|New round needed|Preview only. Your pledge stays the same.|If a withdrawal raises the total, confirm again.|Show calculation|Choose quantity',
 sv:'Mängdpris|Kvar|Du sparar|På varan|På frakten|Bästa pris|Jämfört med varans grundpris|Ny omgång krävs|Förhandsvisningen ändrar inte din anmälan.|Om ett avhopp höjer beloppet krävs en ny bekräftelse.|Visa beräkning|Välj mängd',
 uk:'Ціна від обсягу|Ще потрібно|Ваша економія|На товарі|На доставці|Найкраща ціна|Порівняно з базовою ціною товару|Потрібен новий раунд|Перегляд не змінює заявку.|Якщо після відмови сума зросте, підтвердьте знову.|Показати розрахунок|Виберіть обсяг',
 es:'Precio por volumen|Faltan|Ahorras|En productos|En envío|Mejor precio|Frente al precio base del producto|Se necesita otra ronda|La vista previa no cambia tu solicitud.|Si una baja aumenta el importe, vuelve a confirmar.|Ver cálculo|Elige la cantidad',
 fi:'Määrähinta|Puuttuu|Säästösi|Tuotteista|Toimituksesta|Paras hinta|Verrattuna tuotteen perushintaan|Tarvitaan uusi kierros|Esikatselu ei muuta varaustasi.|Jos peruutus nostaa summaa, vahvista uudelleen.|Näytä laskelma|Valitse määrä',
 bs:'Cijena po količini|Još treba|Ušteda|Na robi|Na dostavi|Najbolja cijena|U odnosu na osnovnu cijenu robe|Potreban novi krug|Pregled ne mijenja prijavu.|Ako odustajanje poveća iznos, potvrdite ponovo.|Prikaži izračun|Odaberi količinu',
 ar:'سعر الكمية|المتبقي|توفيرك|في السلعة|في التوصيل|أفضل سعر|مقارنة بالسعر الأساسي للسلعة|يلزم دور جديد|المعاينة لا تغيّر طلبك.|إذا زاد المبلغ بعد انسحاب أحدهم، أكّد مجدداً.|عرض الحساب|اختر الكمية',
 fa:'قیمت بر اساس مقدار|باقی‌مانده|صرفه‌جویی شما|در کالا|در ارسال|بهترین قیمت|در مقایسه با قیمت پایه کالا|دور جدید لازم است|پیش‌نمایش درخواست شما را تغییر نمی‌دهد.|اگر با انصراف مبلغ بیشتر شد، دوباره تأیید کنید.|نمایش محاسبه|انتخاب مقدار',
 so:'Qiimaha tirada|Waxaa dhiman|Waxaad kaydsan|Alaabta|Gaarsiinta|Qiimaha ugu fiican|Marka loo eego qiimaha asalka ah|Wareeg cusub ayaa loo baahan yahay|Eegistu ma beddelayso dalabkaaga.|Haddii ka noqosho ay kordhiso lacagta, mar kale xaqiiji.|Muuji xisaabta|Dooro tirada',
 ku:'Bihayê li gorî mîqdarê|Maye|Qezenca te|Li ser malê|Li ser radestkirinê|Bihayê herî baş|Li gorî bihayê bingehîn ê malê|Dora nû pêwîst e|Pêşdîtin daxwaza te naguherîne.|Ger vegerandin mîqdarê zêde bike ji nû ve piştrast bike.|Hesabê nîşan bide|Mîqdarê hilbijêre'
};
function scale(x,digits){
 if(!['number','string'].includes(typeof x)||!/^\d{1,10}(?:\.\d{1,3})?$/.test(String(x))||Number(x)>1e9)return null;
 const [n,f='']=String(x).split('.');
 return f.length>digits?null:Number(n+f.padEnd(digits,'0'));
}
const units=x=>scale(x,3),cents=x=>scale(x,2);
function valid(o){
 const tiers=o?.price_tiers===undefined?[]:o.price_tiers;
 let min=units(o?.min_quantity),price=cents(o?.unit_price);
 const max=o?.available_quantity===null?Infinity:units(o?.available_quantity);
 if(!min||!price||!max||min>max||!Array.isArray(tiers)||tiers.length>8)return false;
 for(const t of tiers){
  if(typeof t?.min_quantity!=='number'||typeof t.unit_price!=='number'||Object.keys(t).length!==2)return false;
  const q=units(t.min_quantity),p=cents(t.unit_price);
  if(!q||!p||q<=min||q>max||p>=price)return false;
  min=q;price=p;
 }
 return true;
}
function rate(o,volume){
 if(!valid(o)||!Number.isSafeInteger(volume)||volume<=0)return null;
 let result=cents(o.unit_price);
 for(const row of o.price_tiers||[]){
  if(units(row.min_quantity)>volume)break;
  result=cents(row.unit_price);
 }
 return result;
}
function schedule(o,unit,lang,e){
 if(!o?.price_tiers?.length||!valid(o))return '';
 const n=new Intl.NumberFormat(lang);
 return o.price_tiers.map(t=>'<bdi>≥ '+n.format(t.min_quantity)+' '+e(unit)+' · '+n.format(t.unit_price)+' '+e(o.currency)+' / '+e(unit)+'</bdi>').join(' · ');
}
function order(offer,confirmed,unit,lang,e){
 const volume=Math.round(confirmed*1000),price=rate(offer,volume);
 if(!price||volume<units(offer.min_quantity)||(offer.available_quantity!==null&&volume>units(offer.available_quantity)))return '';
 const n=new Intl.NumberFormat(lang),c=globalThis.FolkoopPurchaseComparison.terms(lang);
 const modes=offer.delivery_mode==='both'?['delivery','pickup']:[offer.delivery_mode];
 const lines=modes.map(mode=>{
  const cost=globalThis.FolkoopPurchaseJourney.quote(offer,volume,volume,mode);
  return cost?'<p>'+c[9]+' · '+c[mode==='delivery'?8:7]+' <bdi>'+n.format(cost.cents/100)+' '+e(offer.currency)+'</bdi></p>':'';
 });
 return '<section data-confirmed-total><strong>'+c[2]+' · <bdi>'+n.format(confirmed)+' '+e(unit)+' · '+
  n.format(price/100)+' '+e(offer.currency)+' / '+e(unit)+'</bdi></strong>'+lines.join('')+'</section>';
}
function model(args,allowFlat=false){
 const {data,coop,now=Date.now(),online=globalThis.navigator?.onLine!==false}=args;
 const s=globalThis.FolkoopPurchaseComparison.basis({...args,now,online},true);
 if(!s||!Array.isArray(data.purchaseChoice)||data.purchaseRounds!=null&&!Array.isArray(data.purchaseRounds))return;
 const own=rows=>rows.filter(x=>x?.cooperation_id===coop.id);
 const p=own(data.purchaseProcess)[0],choices=own(data.purchaseChoice);
 if(!['offer_selected','confirming'].includes(p.stage)||choices.length!==1)return;
 const o=s.offers.find(x=>x.id===choices[0].offer_id);
 if(!o||(!allowFlat&&!o.price_tiers?.length)||own(data.purchaseOffers).filter(x=>x.id===o.id).length!==1)return;
 const {mine,volume}=s,journey=globalThis.FolkoopPurchaseJourney;
 if(o.available_quantity!==null&&volume>units(o.available_quantity))return;
 let potential=Infinity,until=s.until;
 if(p.stage==='confirming'){
  const answers=own(data.purchaseConfirmations),deadline=journey.deadlineAt(p.confirmation_deadline);
  if(answers.some(x=>x.decision==='pending')){
   if(now>deadline)return;
   until=Math.min(until,deadline);
  }
  if(now<=deadline&&answers.some(x=>x.decision==='declined'))until=Math.min(until,deadline);
  // Declined replies are not counted in the price. They can still change
  // before the deadline, so only volumes outside this roster require a restart.
  potential=answers.reduce((v,x)=>v+(x.decision==='declined'&&now>deadline?0:units(x.quantity)),0);
  if(!Number.isSafeInteger(potential))return;
 }
 const short=volume<units(o.min_quantity);
 const targets=short?[units(o.min_quantity)]:(o.price_tiers||[]).map(x=>units(x.min_quantity)).filter(n=>n>volume);
 const best=!targets.length;
 if(best)targets.push(volume);
 const modes=o.delivery_mode==='both'?['delivery','pickup']:[o.delivery_mode];
 function preview(target,mode){
  if(!targets.includes(target)||!modes.includes(mode))return;
  const to=rate(o,target),gap=target-volume;
  const info={to,gap,reopen:target>potential};
  if(short||!mine)return info;
  const before=journey.quote(best?{...o,price_tiers:[]}:o,volume,mine,mode);
  const after=journey.quote(o,target,mine,mode);
  if(!before||!after)return;
  return {...info,before,after,goods:before.goods-after.goods,delivery:before.delivery-after.delivery,
   saving:before.cents-after.cents};
 }
 return {o,stage:p.stage,volume,mine,label:s.label,until,targets,best,modes,preview,short,current:short?null:rate(o,volume)};
}
function render(args){
 const s=model(args);
 if(!s)return '';
 const {escape:e,coop,demo}=args,{o,volume,mine,targets,best,modes,preview,current,label,short}=s;
 const lang=Object.hasOwn(copy,args.language)?args.language:'en';
 const t=copy[lang].split('|'),c=globalThis.FolkoopPurchaseComparison.terms(lang);
 const n=new Intl.NumberFormat(lang);
 const qty=x=>'<bdi>'+n.format(x/1000)+' '+e(coop.unit)+'</bdi>';
 const fraction=new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2});
 const money=x=>'<bdi>'+(x%100?fraction:n).format(x/100)+' '+e(o.currency)+'</bdi>';
 const per=x=>money(x)+' / '+e(coop.unit);
 const quick=globalThis.FolkoopNeighborhood?.quick(lang);
 const group=label===3?qty(volume-mine)+' + '+qty(mine):qty(volume);
 const basis='<p class="volume-basis">'+(lang==='ru'&&label===3?(demo?'С заявкой Муры у группы':'С вашей заявкой у группы'):c[label])+' · '+qty(volume)+'</p>';
 const adjustable=demo&&mine>0&&mine%1000===0&&volume%1000===0&&volume>=2000&&volume<=10000&&coop.unit==='m³';
 function panel(target,mode){
  const v=preview(target,mode);
  if(!v)return '<p>'+c[21]+'</p>';
  const head=best?t[5]:t[1]+' <strong data-volume-gap>'+qty(v.gap)+'</strong>';
  const bar='<progress value="'+volume+'" max="'+target+'" aria-label="'+e(c[14])+'"></progress>';
  const band=best?t[6]:t[8];
  const price='<b data-volume-next>'+per(v.to)+'</b>';
  const basisLabel=lang==='ru'&&label===3?(demo?'С заявкой Муры':'С вашей заявкой'):c[label];
  const meter='<div class="volume-meter"><div class="volume-bracket"><small>'+e(basisLabel)+'</small>'+qty(volume)+' / <span>'+qty(target)+'</span><b>'+head+'</b></div>'+bar+'</div>';
  function breakdown(split){
   return '<details class="volume-detail"><summary>'+t[10]+'</summary>'+split+basis+(demo?'<p>'+t[8]+'</p>':'')+
    '<div class="volume-heading"><h3>'+t[0]+'</h3>'+(current!==null?'<b data-volume-current>'+per(current)+'</b>':'')+'</div>'+
    (split?'<div class="volume-rate"><span>'+qty(target)+'</span>'+price+'</div>':'')+
    (label===3?'<p>'+c[label]+' · '+group+' = '+qty(volume)+'</p>':'')+'<p>'+c[19]+'</p><p>'+t[9]+'</p><p>'+c[12]+' '+qty(units(o.min_quantity))+' · '+per(cents(o.unit_price))+' · '+schedule(o,coop.unit,lang,e)+'</p></details>';
  }
  // These are two fixed group sizes. Vary only the illustrative share.
  function split(q){
   const parts=globalThis.FolkoopPurchaseJourney;
   const before=q===mine?v.before:parts.quote(best?{...o,price_tiers:[]}:o,volume,q,mode);
   const after=q===mine?v.after:parts.quote(o,target,q,mode);
   if(!before||!after)return '';
   const comparison='<p class="volume-compare" dir="ltr">'+money(before.cents)+' → '+money(after.cents)+'</p>'+
    '<p class="volume-split">'+t[3]+' '+money(before.goods-after.goods)+(mode==='delivery'?' · '+t[4]+' '+money(before.delivery-after.delivery):'')+'</p>';
   return '<div class="volume-figures"><div class="volume-mine"><span>'+e(quick?.[7]||c[11])+' · '+qty(q)+'</span><span dir="ltr"><b>'+money(after.cents)+'</b></span></div>'+
    '<div class="volume-total"><span>'+e(quick?.[17]||t[2])+'</span><strong data-volume-saving>'+money(before.cents-after.cents)+'</strong></div></div>'+
    breakdown(comparison);
  }
  let saving=v.after?split(mine):'';
  const shares=volume/1000;
  if(adjustable&&saving){
   const example=lang==='ru'?'Доля в примере':globalThis.FolkoopNeighborhood?.words(lang)?.[8]||t[8];
   saving='<div class="share-estimate" data-limit="'+shares+'" data-initial="'+mine/1000+'">'+
    '<div class="share-control"><span>'+e(example)+'</span>'+
    '<button type="button" data-share-step="-1" aria-label="− 1 m³"'+(mine===1000?' disabled':'')+'>−</button><output>'+mine/1000+' m³</output>'+
    '<button type="button" data-share-step="1" aria-label="+ 1 m³"'+(mine===volume?' disabled':'')+'>+</button></div>'+
    '<div data-share-result>'+saving+'</div>'+
    Array.from({length:shares},(_,i)=>i+1).map(q=>'<template data-share="'+q+'">'+split(q*1000)+'</template>').join('')+'</div>';
  }
  const note=(v.reopen?'<b>'+t[7]+'.</b> ':'')+(short?c[16]:best||!demo?band:'');
  return meter+'<div class="volume-personal"><p class="volume-note">'+note+'</p>'+
   (saving||'<div class="volume-rate">'+price+'</div>'+breakdown(''))+'</div>';
 }
 const options=(key,a,f,title)=>a.length<2?'':'<div class="volume-options" role="group" aria-label="'+e(title)+'">'+
  a.map((v,i)=>'<button type="button" data-volume-'+key+'="'+i+'" aria-pressed="'+(i===0)+'">'+f(v)+'</button>').join('')+'</div>';
 const templates=targets.length*modes.length===1?'':targets.map((q,i)=>modes.map((m,j)=>
  '<template data-volume-panel="'+i+'-'+j+'">'+panel(q,m)+'</template>').join('')).join('');
 const practice=adjustable&&quick&&targets.length>1&&!short&&preview(targets[0],modes[0])?.after?
  '<div class="volume-practice"><button type="button" data-practice-start>'+e(quick[8])+'</button><span role="status"></span>'+
  '<button type="button" data-practice-compare hidden>'+e(globalThis.FolkoopPurchaseComparison.label(lang))+'</button></div>':'';
 return '<section class="volume-card volume-compact" data-volume-pricing data-until="'+s.until+'" data-volume-demo="'+!!demo+'" data-volume-lang="'+lang+'" aria-label="'+e(t[0])+'">'+
  '<div class="volume-choices"><div class="volume-goal"><span>'+e(best?t[5]:t[11])+'</span>'+
  (targets.length>1?options('pick',targets,qty,t[11]):qty(targets[0]))+'</div>'+
  (mine&&!short?options('mode',modes,m=>m==='pickup'?c[7]:c[8],c[8]):'')+
  '</div><div data-volume-result aria-live="polite" aria-atomic="true">'+panel(targets[0],modes[0])+'</div>'+practice+templates+'</section>';
}
function practice(card,action){
 const start=card.querySelector('[data-practice-start]');
 if(!start||!card.querySelector('.share-estimate'))return;
 const t=globalThis.FolkoopNeighborhood.quick(card.dataset.volumeLang);
 const status=card.querySelector('.volume-practice [role=status]');
 const compare=card.querySelector('[data-practice-compare]');
 const selected=()=>card.querySelector('[data-volume-pick][aria-pressed=true]')?.dataset.volumePick;
 if(action==='start'){
  card.dataset.lesson='share';compare.hidden=true;start.hidden=true;
  status.textContent=t[9];
  const first=card.querySelector('[data-share-step]:enabled');
  first?.focus({preventScroll:true});
  // Keep the next target clear of the floating search and bottom navigation.
  if(innerWidth<=760)card.scrollIntoView({block:'center',behavior:'instant'});
 }else if(card.dataset.lesson==='share'&&action==='share'){
  card.dataset.lesson='target';card.dataset.fromTarget=selected();status.textContent=t[10];
  if(innerWidth<=760)card.scrollIntoView({block:'center',behavior:'instant'});
 }else if(card.dataset.lesson==='target'&&action==='goal'&&selected()!==card.dataset.fromTarget){
  delete card.dataset.lesson;
  status.textContent=t[17]+' · '+card.querySelector('[data-volume-saving]').textContent+' · '+t[18];
  start.textContent=t[11];start.hidden=false;
  compare.hidden=!card.parentElement.querySelector('[data-coop-section="compare"]');
 }else if(!card.dataset.lesson&&status.textContent){
  status.textContent=t[17]+' · '+card.querySelector('[data-volume-saving]').textContent+' · '+t[18];
 }
}
let timer;
function watch(){
 clearTimeout(timer);
 const card=globalThis.document?.querySelector?.('#networkPanel [data-volume-pricing]');
 if(!card)return;
 if(!card.dataset.swipe){
  card.dataset.swipe='true';
  if(card.querySelector('[data-volume-pick]'))globalThis.FolkoopNeighborhood?.swipe(card,dir=>{
   const goals=[...card.querySelectorAll('[data-volume-pick]')];
   const i=goals.findIndex(b=>b.getAttribute('aria-pressed')==='true');
   if(i>=0)goals[i+dir]?.click();
  });
 }
 const left=Number(card.dataset.until)-Date.now();
 if(left>=0&&(card.dataset.volumeDemo==='true'||globalThis.navigator?.onLine!==false)){
  if(Number.isFinite(left))timer=setTimeout(watch,Math.min(left+1,2147483647));
  return;
 }
 card.textContent=globalThis.FolkoopPurchaseComparison.terms(card.dataset.volumeLang)[21];
 const live=globalThis.document?.querySelector?.('#networkPanel [data-live-rate]');
 if(live)live.textContent='—';
}
globalThis.document?.addEventListener?.('click',event=>{
 const step=event.target.closest?.('[data-share-step]');
 const button=step||event.target.closest?.('[data-volume-pick],[data-volume-mode],[data-practice-start],[data-practice-compare]');
 const card=button?.closest('[data-volume-pricing]');
 if(!card)return;
 watch();
 if(!card.contains(button))return;
 if(button.hasAttribute('data-practice-start')){practice(card,'start');return;}
 if(button.hasAttribute('data-practice-compare')){
  const pane=card.parentElement.querySelector('[data-coop-section="compare"]');
  if(pane){pane.open=true;pane.querySelector('summary').focus();pane.scrollIntoView({block:'center'});}
  return;
 }
 const expanded=card.querySelector('details')?.open;
 const restore=()=>{const info=card.querySelector('details');if(info&&expanded)info.open=true;};
 const adjust=(box,q)=>{
  const panel=box.querySelector('template[data-share="'+q+'"]');
  if(!panel)return;
  box.querySelector('[data-share-result]').replaceChildren(panel.content.cloneNode(true));
  box.querySelector('output').textContent=q+' m³';
  box.querySelector('[data-share-step="-1"]').disabled=q===1;
  box.querySelector('[data-share-step="1"]').disabled=q===Number(box.dataset.limit);
  card.dataset.previewShare=String(q);
 };
 if(step){
  const box=step.closest('.share-estimate');
  adjust(box,Number(card.dataset.previewShare||box.dataset.initial)+Number(step.dataset.shareStep));
  restore();practice(card,'share');return;
 }
 for(const b of button.parentElement.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
 const choice=key=>card.querySelector('[data-volume-'+key+'][aria-pressed="true"]')?.getAttribute('data-volume-'+key)||'0';
 const template=card.querySelector('template[data-volume-panel="'+choice('pick')+'-'+choice('mode')+'"]');
 if(template)card.querySelector('[data-volume-result]').replaceChildren(template.content.cloneNode(true));
 const share=card.querySelector('.share-estimate');
 if(share&&card.dataset.previewShare)adjust(share,Number(card.dataset.previewShare));
 restore();practice(card,'goal');
});
globalThis.addEventListener?.('offline',watch);
globalThis.addEventListener?.('pageshow',watch);
globalThis.document?.addEventListener?.('visibilitychange',watch);
globalThis.FolkoopVolumePrices=Object.freeze({valid,rate,schedule,model,render,watch,order,units,cents,terms:lang=>(copy[lang]||copy.en).split('|')});
})();
