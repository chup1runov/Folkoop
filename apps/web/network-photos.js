// Private-network photos. The original stays in browser memory until decoding.
(()=>{
'use strict';
const labels={
 ru:'Фото|Фото результата|Выбрать фото|Заменить|Удалить|Сохранить|Отмена|Выберите JPEG, PNG или WebP до 15 МБ. Попробуйте снимок меньшего размера.|Не удалось загрузить фото. Обновите страницу и повторите.|Удалить фотографию?|Видно тем, кому доступна карточка.|Видно в каталоге, если профиль открыт.|До сдачи видно только вам, после — участникам проекта.|Обработка…|Повторить',
 en:'Photo|Result photo|Choose photo|Replace|Delete|Save|Cancel|Choose a smaller JPEG, PNG or WebP up to 15 MB.|Photo unavailable. Refresh and retry.|Delete this photo?|Visible to everyone who can view this card.|Shown in the directory when listed.|Only you until submission, then project members.|Processing…|Retry',
 sv:'Foto|Resultatfoto|Välj foto|Byt|Ta bort|Spara|Avbryt|Välj en mindre JPEG, PNG eller WebP på högst 15 MB.|Fotot är inte tillgängligt. Ladda om och försök igen.|Ta bort fotot?|Syns för alla som kan se kortet.|Syns i katalogen om profilen listas.|Bara du före inlämning, sedan projektets medlemmar.|Bearbetar…|Försök igen',
 uk:'Фото|Фото результату|Вибрати фото|Замінити|Видалити|Зберегти|Скасувати|Виберіть менший JPEG, PNG або WebP до 15 МБ.|Оновіть сторінку та повторіть.|Видалити фото?|Доступне тим, хто бачить картку.|Видно в каталозі, якщо профіль відкритий.|До здачі лише вам, потім учасникам проєкту.|Обробка…|Повторити',
 fi:'Kuva|Tuloskuva|Valitse kuva|Vaihda|Poista|Tallenna|Peruuta|Valitse pienempi JPEG, PNG tai WebP, enintään 15 Mt.|Päivitä sivu ja yritä uudelleen.|Poistetaanko kuva?|Näkyy kortin näkeville.|Näkyy luettelossa, jos profiili on listattu.|Ennen palautusta vain sinulle, sitten projektin jäsenille.|Käsitellään…|Yritä uudelleen',
 es:'Foto|Foto del resultado|Elegir foto|Cambiar|Eliminar|Guardar|Cancelar|Elige un JPEG, PNG o WebP más pequeño de hasta 15 MB.|Actualiza la página e inténtalo de nuevo.|¿Eliminar foto?|Visible para quienes vean la ficha.|Visible en el directorio si el perfil está listado.|Solo tú antes de entregar, luego los miembros del proyecto.|Procesando…|Reintentar',
 ar:'صورة|صورة النتيجة|اختر صورة|تغيير|حذف|حفظ|إلغاء|اختر صورة أصغر JPEG أو PNG أو WebP حتى 15 ميغابايت.|حدّث الصفحة وحاول مجددًا.|حذف الصورة؟|لمن يمكنه رؤية البطاقة.|تظهر في الدليل إذا كان الملف مدرجًا.|لك فقط قبل التسليم ثم لأعضاء المشروع.|جارٍ المعالجة…|إعادة المحاولة',
 fa:'عکس|عکس نتیجه|انتخاب عکس|تغییر|حذف|ذخیره|لغو|یک JPEG، PNG یا WebP کوچک‌تر تا ۱۵ مگابایت انتخاب کنید.|صفحه را تازه کنید و دوباره تلاش کنید.|عکس حذف شود؟|برای بینندگان کارت.|اگر نمایه در فهرست باشد نمایش داده می‌شود.|پیش از تحویل فقط شما و سپس اعضای پروژه.|در حال پردازش…|تلاش دوباره',
 bs:'Slika|Slika rezultata|Odaberi sliku|Zamijeni|Izbriši|Sačuvaj|Otkaži|Odaberi manji JPEG, PNG ili WebP do 15 MB.|Osvježi stranicu i pokušaj ponovo.|Izbrisati sliku?|Vide je oni koji vide karticu.|Vidljivo u imeniku ako je profil naveden.|Do predaje samo vi, zatim članovi projekta.|Obrada…|Ponovi',
 ku:'Wêne|Wêneya encamê|Wêneyê hilbijêre|Biguherîne|Jê bibe|Tomar bike|Betal bike|JPEG, PNG an WebP biçûktir heta 15 MB hilbijêre.|Rûpelê nû bike û dîsa biceribîne.|Wêne jê bibe?|Ji bo kesên ku kartê dibînin.|Ger profîl di lîsteyê de be tê dîtin.|Berî radestkirinê tenê tu, paşê endamên projeyê.|Tê amadekirin…|Dîsa biceribîne',
 so:'Sawir|Sawirka natiijada|Dooro sawir|Beddel|Tirtir|Kaydi|Jooji|Dooro JPEG, PNG ama WebP ka yar 15 MB.|Cusboonaysii bogga oo isku day mar kale.|Tirtir sawirka?|Dadka arki kara kaarka.|Wuxuu muuqdaa haddii boggaagu liiska ku jiro.|Adiga keliya ka hor gudbinta, kadib xubnaha mashruuca.|Habaynta…|Isku day mar kale'
};
const url=s=>'data:image/jpeg;base64,'+s;
// Canvas encoders may add EXIF, ICC or APP13. Keep only the JPEG coding segments.
function clean(encoded){
 const bytes=atob(encoded.split(',')[1]);
 let i=2,out=bytes.slice(0,2);
 while(i+4<bytes.length&&bytes.charCodeAt(i)===255){
  const m=bytes.charCodeAt(i+1);
  if(m===218)return btoa(out+bytes.slice(i));
  const size=256*bytes.charCodeAt(i+2)+bytes.charCodeAt(i+3);
  if(size<2)break;
  if(m<224)out+=bytes.slice(i,i+size+2);
  i+=size+2;
 }
 throw Error('JPEG');
}
async function compress(file,avatar){
 if(!file.size||file.size>15*1024*1024)throw Error('SIZE');
 const h=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const magic=String.fromCharCode(...h);
 if(!(h[0]===255&&h[1]===216&&h[2]===255||magic.startsWith('\x89PNG\r\n\x1a\n')||magic.startsWith('RIFF')&&magic.endsWith('WEBP')))throw Error('FORMAT');
 const image=new Image();
 image.src=await new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file);
 });
 await image.decode();
 const w=image.naturalWidth,hgt=image.naturalHeight;
 if(!w||!hgt||w*hgt>50000000)throw Error('DIMENSIONS');
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 try{
  for(const size of avatar?[512,384,256,160]:[1280,960,720,540,400,280,160]){
   const scale=Math.min(1,size/Math.max(w,hgt));
   canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(hgt*scale));
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(image,0,0,canvas.width,canvas.height);
   for(const quality of [.84,.67]){
    const raw=canvas.toDataURL('image/jpeg',quality);
    if(raw.length>64000)continue;
    const jpeg=clean(raw);
    if(jpeg.length<=61440)return jpeg;
   }
  }
  throw Error('SIZE');
 }finally{canvas.width=canvas.height=0;image.removeAttribute('src');}
}
function node(tag,text){const el=document.createElement(tag);if(text)el.textContent=text;return el;}
function picture(jpeg,alt){
 const img=node('img');img.src=url(jpeg);img.alt=alt;img.className='member-image';return img;
}
let observer;
function mount(host,api,uid,data,selected,lang,edits=[]){
 observer?.disconnect();
 const t=(labels[lang]||labels.en).split('|'),targets=new Map();
 function add(parent,slot,id,edit=false,compact=false){
  if(!parent||!id)return;
  // Preserve the original revision for optimistic concurrency. Never transfer a draft across owners.
  const key=uid+':'+slot+':'+id;
  const pending=edit&&Array.from(edits).find(el=>el.dataset.photoEdit===key&&!el.isConnected);
  if(pending){parent.append(pending);return;}
  const box=node('span');box.className='member-photo';box.dataset.slot=slot;
  if(compact)box.classList.add('photo-mini');
  parent.append(box);
  if(!targets.has(parent))targets.set(parent,[]);
  targets.get(parent).push({box,slot,id,edit,compact});
 }
 if(data.profile?.id===uid)add(host.querySelector('.personal-identity'),'profile',uid,true);
 for(const person of host.querySelectorAll('[data-photo-person]'))add(person.querySelector('h3'),'profile',person.dataset.photoPerson,false,true);
 for(const item of host.querySelectorAll('[data-photo-item]')){
  const target=item.querySelector('.near-art,h3');
  if(target)add(target,'cover',item.dataset.photoItem,false,true);
 }
 const summary=host.querySelector('.coop-summary'),coop=data.cooperations?.find(c=>c.id===selected);
 if(summary&&coop){
  const owner=coop.owner_id===uid,active=['open','active'].includes(coop.status);
  add(summary,'cover',coop.id,owner&&active);
  if(coop.kind==='project'&&coop.status==='done')add(summary,'outcome',coop.id,owner);
  for(const el of host.querySelectorAll('[data-photo-task]')){
   const task=data.projectTasks.find(x=>x.id===el.dataset.photoTask);
   if(task&&['working','submitted','changes','verified'].includes(task.work_stage))
    add(el,'task',task.id,active&&task.assignee_id===uid&&['working','changes'].includes(task.work_stage));
  }
 }
 function render(item,record,failed=false){
  const {box,slot,id,edit,compact}=item;
  const current=()=>box.isConnected&&api.user()?.id===uid;
  if(!current())return;
  delete box.dataset.photoEdit;
  box.replaceChildren();
  const title=t[slot==='task'||slot==='outcome'?1:0];
  const button=(label,action)=>{
   const b=node('button',label);b.type='button';b.onclick=action;box.append(b);return b;
  };
  if(failed){
   if(edit)button(title+' · '+t[14],()=>load([item])).title=t[8];
   return;
  }
  if(record){
   const img=picture(record.jpeg,title);
   if(compact){box.append(img);return;}
   const view=button('',()=>{
    const modal=node('dialog');modal.className='photo-view';modal.setAttribute('aria-label',title);
    const close=node('button','×');close.type='button';close.setAttribute('aria-label',t[6]);close.onclick=()=>modal.close();
    modal.append(picture(record.jpeg,title),close);box.append(modal);modal.onclose=()=>modal.remove();modal.showModal();
   });
   view.className='photo-open';view.append(img);
   if(slot==='task'||slot==='outcome')box.append(node('small',title));
  }
  if(compact||!edit&&record?.author_id!==uid)return;
  const status=node('small');status.setAttribute('role','status');
  async function save(jpeg){
   if(!current())return;
   box.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent=t[13];
   try{
    const revision=await api.savePhoto(slot,id,record?.revision||null,jpeg);
    if(!current())return;
    if(jpeg&&!revision)throw Error('INVALID_RESPONSE');
    render(item,jpeg?{revision,jpeg,author_id:uid}:null);
   }catch{
    if(current()){box.querySelectorAll('button').forEach(b=>b.disabled=false);status.textContent=t[8];}
   }
  }
  if(edit){
   const input=node('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.hidden=true;
   input.setAttribute('aria-label',title);box.append(input);
   const pick=button(record?t[3]:'+ '+(slot==='task'||slot==='outcome'?title:t[2]),()=>{
    box.dataset.photoEdit=uid+':'+slot+':'+id;
    input.click();
   });
   input.oncancel=()=>{delete box.dataset.photoEdit;};
   input.onchange=async()=>{
    const file=input.files[0];if(!file)return;
    box.dataset.photoEdit=uid+':'+slot+':'+id;
    input.value='';pick.disabled=true;status.textContent=t[13];
    try{
     const jpeg=await compress(file,slot==='profile');
     if(!current()||!box.contains(input))return;
     box.replaceChildren(picture(jpeg,title),node('small',t[slot==='task'?12:slot==='profile'?11:10]));
     button(t[5],()=>save(jpeg)).className='photo-save';
     button(t[6],()=>render(item,record));status.textContent='';box.append(status);
    }catch{delete box.dataset.photoEdit;pick.disabled=false;status.textContent=t[7];}
   };
  }
  if(record?.author_id===uid)button(t[4],()=>{if(confirm(t[9]))save(null);});
  box.append(status);
 }
 async function load(items){
  for(let i=0;i<items.length;i+=12){
   const part=items.slice(i,i+12);
   if(!part.some(x=>x.box.isConnected)||api.user()?.id!==uid)return;
   try{
    const records=await api.photos(part.map(x=>x.id));
    for(const item of part)render(item,records.find(x=>x.slot===item.slot&&x.target===item.id));
   }catch{for(const item of part)render(item,null,true);}
  }
 }
 if(!targets.size)return;
 if(!globalThis.IntersectionObserver){load([...targets.values()].flat());return;}
 const watch=observer=new IntersectionObserver(entries=>{
  const items=[];
  for(const entry of entries)if(entry.isIntersecting){
   watch.unobserve(entry.target);
   items.push(...targets.get(entry.target));
  }
  if(items.length)load(items);
 },{rootMargin:'160px'});
 for(const parent of targets.keys())watch.observe(parent);
}
globalThis.FolkoopPhotos=Object.freeze({mount,compress});
})();
