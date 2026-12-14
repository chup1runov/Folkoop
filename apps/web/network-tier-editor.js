/* Optional all-units quantity breaks for #netPurchaseOffer. The form owner
   persists drafts and submits through the versioned purchasing client. */
(()=>{
'use strict';
const maxTiers=8;
const copy={
 en:'Volume prices|Once the group reaches a threshold, the lower price applies to every unit. Delivery is separate.|From|Unit price|Add a price|Remove|Less per unit|Enter a positive quantity with up to 3 decimal places.|Enter a positive price with up to 2 decimal places.|Increase the quantity at each step.|Lower the price at each step.|This exceeds your available quantity.|Check the base price, minimum and stock first.|Up to 8 extra prices.',
 ru:'Оптовые цены|Когда группа наберёт нужный объём, новая цена действует на весь заказ. Доставка отдельно.|От|Цена за единицу|Добавить цену|Убрать|Дешевле за единицу на|Укажите объём больше нуля. До 3 знаков после запятой.|Укажите цену больше нуля. До 2 знаков после запятой.|Каждый следующий объём должен быть больше предыдущего.|Каждая следующая цена должна быть ниже предыдущей.|Такого объёма нет в наличии.|Сначала проверьте базовую цену, минимум и наличие.|Можно добавить до 8 цен.',
 sv:'Mängdpriser|När gruppen når en gräns gäller det lägre priset för hela beställningen. Frakt tillkommer separat.|Från|Styckpris|Lägg till pris|Ta bort|Lägre pris per enhet med|Ange en mängd över noll med högst 3 decimaler.|Ange ett pris över noll med högst 2 decimaler.|Öka mängden för varje steg.|Sänk priset för varje steg.|Mängden överstiger tillgängligt lager.|Kontrollera först grundpris, minsta mängd och lager.|Högst 8 extra priser.',
 uk:'Оптові ціни|Коли група набере потрібний обсяг, нижча ціна діятиме на все замовлення. Доставка окремо.|Від|Ціна за одиницю|Додати ціну|Прибрати|Дешевше за одиницю на|Вкажіть обсяг понад нуль, до 3 знаків після коми.|Вкажіть ціну понад нуль, до 2 знаків після коми.|Кожен наступний обсяг має бути більшим.|Кожна наступна ціна має бути нижчою.|Обсяг перевищує наявний запас.|Спершу перевірте базову ціну, мінімум і наявність.|До 8 додаткових цін.',
 es:'Precios por volumen|Al alcanzar cada cantidad, el precio se aplica a todo el pedido. El envío se calcula aparte.|Desde|Precio unitario|Añadir precio|Quitar|Ahorro por unidad|Indica una cantidad positiva de hasta 3 decimales.|Indica un precio positivo de hasta 2 decimales.|Cada cantidad debe superar la anterior.|Cada precio debe ser menor que el anterior.|La cantidad supera las existencias.|Revisa primero el precio base, la cantidad mínima y las existencias.|Hasta 8 precios adicionales.',
 fi:'Määrähinnat|Kun ryhmä saavuttaa rajan, alempi hinta koskee koko tilausta. Toimitus lasketaan erikseen.|Alkaen|Yksikköhinta|Lisää hinta|Poista|Säästö yksiköltä|Anna nollaa suurempi määrä, enintään 3 desimaalia.|Anna nollaa suurempi hinta, enintään 2 desimaalia.|Jokaisen määrän on oltava edellistä suurempi.|Jokaisen hinnan on oltava edellistä pienempi.|Määrä ylittää varastosaldon.|Tarkista ensin perushinta, vähimmäismäärä ja varastosaldo.|Enintään 8 lisähintaa.',
 bs:'Cijene po količini|Kad grupa dostigne prag, niža cijena važi za cijelu narudžbu. Dostava se računa posebno.|Od|Cijena po jedinici|Dodaj cijenu|Ukloni|Ušteda po jedinici|Unesite pozitivnu količinu s najviše 3 decimale.|Unesite pozitivnu cijenu s najviše 2 decimale.|Svaka količina mora biti veća od prethodne.|Svaka cijena mora biti niža od prethodne.|Količina premašuje zalihe.|Prvo provjerite osnovnu cijenu, najmanju količinu i zalihe.|Do 8 dodatnih cijena.',
 ar:'أسعار الكميات|عند بلوغ الكمية المحددة يسري السعر الأقل على الطلب كله. يُحسب التوصيل على حدة.|من|سعر الوحدة|إضافة سعر|حذف|التوفير لكل وحدة|أدخل كمية موجبة بحد أقصى ٣ منازل عشرية.|أدخل سعرًا موجبًا بحد أقصى منزلتين عشريتين.|يجب أن تكون كل كمية أكبر من السابقة.|يجب أن يكون كل سعر أقل من السابق.|الكمية تتجاوز المخزون.|تحقق أولًا من السعر الأساسي والحد الأدنى والمخزون.|يمكنك إضافة ٨ أسعار كحد أقصى.',
 fa:'قیمت عمده|وقتی گروه به حد تعیین‌شده برسد، قیمت پایین‌تر برای کل سفارش اعمال می‌شود. هزینه ارسال جداست.|از|قیمت هر واحد|افزودن قیمت|حذف|صرفه‌جویی در هر واحد|مقدار مثبت با حداکثر ۳ رقم اعشار وارد کنید.|قیمت مثبت با حداکثر ۲ رقم اعشار وارد کنید.|هر مقدار باید از مقدار قبلی بیشتر باشد.|هر قیمت باید از قیمت قبلی کمتر باشد.|این مقدار از موجودی بیشتر است.|ابتدا قیمت پایه، حداقل مقدار و موجودی را بررسی کنید.|حداکثر ۸ قیمت اضافه کنید.',
 so:'Qiimaha jumlada|Marka kooxdu gaarto tirada, qiimaha hoose wuxuu khuseeyaa dalabka oo dhan. Gaarsiintu waa gooni.|Laga bilaabo|Qiimaha halkii unug|Ku dar qiime|Ka saar|Kaydka halkii unug|Geli tiro ka weyn eber oo leh ugu badnaan 3 jajab tobanle.|Geli qiime ka weyn eber oo leh ugu badnaan 2 jajab tobanle.|Tiro kastaa waa inay ka badan tahay tii hore.|Qiime kastaa waa inuu ka yaraadaa kii hore.|Tiradu waxay ka badan tahay inta la hayo.|Hubi qiimaha aasaasiga ah, tirada ugu yar iyo inta la hayo.|Ugu badnaan 8 qiime oo dheeraad ah.',
 ku:'Buhayên komê|Dema ku kom digihîje sînor, bihayê kêmtir ji bo tevahiya siparişê ye. Radestkirin cuda ye.|Ji|Bihayê yekê|Bihayek zêde bike|Rake|Qezenca her yekê|Hejmareke ji sifirê mezintir bi herî zêde 3 reqemên dehî binivîse.|Bihayekî ji sifirê mezintir bi herî zêde 2 reqemên dehî binivîse.|Her hejmar divê ji ya berê mezintir be.|Her biha divê ji yê berê kêmtir be.|Hejmar ji ya heyî zêdetir e.|Pêşî bihayê bingehîn, kêmtirîn hejmar û stokê kontrol bike.|Herî zêde 8 buhayên din.'
};
const language=key=>Object.hasOwn(copy,key)?key:'en';
const labels=lang=>copy[language(lang)].split('|');
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
function decimal(raw,places){
 const value=String(raw??'').trim().replace(/[\u0660-\u0669\u06f0-\u06f9]/g,x=>String(x.charCodeAt(0)%16)).replace(/[,\u066b]/g,'.');
 if(!(places===3?/^(?:\d{1,10}(?:\.\d{1,3})?|\.\d{1,3})$/:/^(?:\d{1,10}(?:\.\d{1,2})?|\.\d{1,2})$/).test(value))return null;
 const n=Number(value);
 return n>0&&n<=1e9?n:null;
}
// Never reorder or silently discard a row. Its visible position is its place
// in the supplier's price ladder, including when a draft is re-rendered.
function inspect(draft){
 const tiers=draft.priceTiers??[],values=[];
 if(!Array.isArray(tiers)||tiers.length>maxTiers)return {issue:13};
 if(!tiers.length)return {values};
 const base=decimal(draft.unitPrice,2),min=decimal(draft.minQuantity,3);
 const cap=String(draft.availableQuantity??'').trim()===''?Infinity:decimal(draft.availableQuantity,3);
 if(!base||!min||!cap||cap<min)return {issue:12,baseField:!base?'unitPrice':!min?'minQuantity':'availableQuantity'};
 let previous=min,rate=base;
 for(let i=0;i<tiers.length;i++){
  const tier=tiers[i],quantity=decimal(tier?.min_quantity,3),price=decimal(tier?.unit_price,2);
  if(!quantity)return {issue:7,i};
  if(quantity<=previous)return {issue:9,i};
  if(quantity>cap)return {issue:11,i};
  if(!price)return {issue:8,i};
  if(price>=rate)return {issue:10,i};
  previous=quantity;rate=price;
  values.push({min_quantity:quantity,unit_price:price});
 }
 return {values};
}
function preview(draft,result,t,lang){
 const row=result.values?.at(-1);
 if(!row)return '';
 const fmt=new Intl.NumberFormat(lang,{maximumFractionDigits:3});
 const currency=/^[A-Z]{3}$/.test(draft.currency)?' '+draft.currency:'';
 const delta=(Math.round(decimal(draft.unitPrice,2)*100)-Math.round(row.unit_price*100))/100;
 return t[2]+' '+fmt.format(row.min_quantity)+' '+(draft.unit||'')+' · '+fmt.format(row.unit_price)+currency+' · '+t[6]+' '+fmt.format(delta)+currency;
}
function rowHtml(row,t,index){
 return `<div data-tier-row role="group" aria-label="${t[0]} ${index+1}">
  <label>${t[2]}<input data-tier-min dir="ltr" type="text" inputmode="decimal" autocomplete="off" value="${esc(row?.min_quantity)}"></label>
  <label>${t[3]}<input data-tier-price dir="ltr" type="text" inputmode="decimal" autocomplete="off" value="${esc(row?.unit_price)}"></label>
  <button type="button" data-tier-remove aria-label="${t[5]} ${index+1}" title="${t[5]}"><span aria-hidden="true">×</span></button>
 </div>`;
}
function render(lang,draft={}){
 lang=language(lang);
 const t=labels(lang),rows=Array.isArray(draft.priceTiers)?draft.priceTiers:[],hint=preview(draft,inspect(draft),t,lang);
 return `<details data-tier-editor data-tier-lang="${lang}" data-tier-unit="${esc(draft.unit)}"${rows.length?' open':''}>
  <summary>${t[0]} <span data-tier-count>${rows.length} / ${maxTiers}</span></summary>
  <p>${t[1]}</p>
  <div data-tier-rows>${rows.map((r,i)=>rowHtml(r,t,i)).join('')}</div>
  <p data-tier-error id="netTierError" role="alert" hidden></p>
  <button type="button" data-tier-add${rows.length>=maxTiers?' disabled':''}><span aria-hidden="true">＋</span> ${t[4]}</button>
  <p data-tier-preview role="status"${hint?'':' hidden'}>${esc(hint)}</p>
 </details>`;
}
function read(form){
 return Array.from(form.querySelectorAll('[data-tier-row]'),row=>({
  min_quantity:row.querySelector('[data-tier-min]').value,
  unit_price:row.querySelector('[data-tier-price]').value
 }));
}
function refresh(form,lang,submit=false){
 const editor=form.querySelector('[data-tier-editor]');
 if(!editor)return [];
 const t=labels(lang),fields=form.elements;
 const draft={priceTiers:read(form),unitPrice:fields.unitPrice.value,minQuantity:fields.minQuantity.value,
  availableQuantity:fields.availableQuantity.value,unit:editor.dataset.tierUnit,currency:fields.currency.value.toUpperCase()};
 const result=inspect(draft),error=editor.querySelector('[data-tier-error]'),status=editor.querySelector('[data-tier-preview]');
 const rows=editor.querySelectorAll('[data-tier-row]');
 const show=!!result.issue&&(submit||!error.hidden||![7,8,12].includes(result.issue));
 form.querySelectorAll('[aria-describedby="netTierError"]').forEach(el=>{
  el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');
 });
 if(show){
  const cell=rows[result.i]?.querySelector([8,10].includes(result.issue)?'[data-tier-price]':'[data-tier-min]');
  const target=cell||fields[result.baseField]||editor.querySelector('summary');
  error.textContent=(result.i===undefined?'':(result.i+1)+' · ')+t[result.issue];
  error.hidden=false;
  target.setAttribute('aria-invalid','true');target.setAttribute('aria-describedby','netTierError');
  if(submit){editor.open=true;target.focus();target.scrollIntoView({block:'center',behavior:'instant'});}
 }else{error.hidden=true;error.textContent='';}
 status.textContent=preview(draft,result,t,language(lang));status.hidden=!status.textContent;
 return result.values??null;
}
function validate(form,lang){return refresh(form,lang,true);}
globalThis.document?.addEventListener?.('input',event=>{
 const form=event.target.form;
 if(form?.id==='netPurchaseOffer')refresh(form,form.querySelector('[data-tier-editor]')?.dataset.tierLang);
});
globalThis.document?.addEventListener?.('click',event=>{
 const button=event.target.closest?.('[data-tier-add],[data-tier-remove]');
 if(!button||button.disabled||button.form?.id!=='netPurchaseOffer')return;
 const editor=button.closest('[data-tier-editor]'),t=labels(editor.dataset.tierLang);
 const list=editor.querySelector('[data-tier-rows]'),add=editor.querySelector('[data-tier-add]');
 let focus;
 if(button===add){
  if(list.children.length>=maxTiers)return;
  list.insertAdjacentHTML('beforeend',rowHtml({},t,list.children.length));
  focus=list.lastElementChild.querySelector('[data-tier-min]');
 }else{
  const row=button.closest('[data-tier-row]');
  focus=row.nextElementSibling?.querySelector('[data-tier-min]')||add;
  row.remove();
  Array.from(list.children).forEach((el,i)=>{
   el.setAttribute('aria-label',t[0]+' '+(i+1));
   el.querySelector('[data-tier-remove]').setAttribute('aria-label',t[5]+' '+(i+1));
  });
 }
 add.disabled=list.children.length>=maxTiers;
 editor.querySelector('[data-tier-count]').textContent=list.children.length+' / '+maxTiers;
 // Reuse the host's input listener, including removal of the final row.
 focus.dispatchEvent(new Event('input',{bubbles:true}));
 focus.focus();
});
globalThis.FolkoopTierEditor=Object.freeze({render,read,validate});
})();
