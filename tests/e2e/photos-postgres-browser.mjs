// Disposable synthetic accounts; database and application are real, Auth/REST transport local.
import {postgresContext,purchaseBrowserBase} from './workshop-postgres-browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
export async function checkPhotos({db,connect,owner,member}){
 const pw=await import(pathToFileURL(resolve(process.env.FK_PHOTO_BROWSER_MODULE,'index.mjs')));
 const engine=process.env.BROWSER_ENGINE||'chromium',browser=await pw[engine].launch();
 const BASE=purchaseBrowserBase(),states=[];
 const record=async(kind,status='open')=>(await db.query("insert into public.fk_cooperations(owner_id,kind,title,status,target_quantity,unit) values($1,$2,'Photo '||$2,$3,case when $2='purchase' then 10 end,case when $2='purchase' then 'kg' else '' end) returning id",[owner,kind,status])).rows[0].id;
 try{
  const project=await record('project'),purchase=await record('purchase'),offer=await record('offer'),done=await record('project','done');
  for(const id of [project,purchase,offer,done])await db.query("insert into public.fk_cooperation_members(cooperation_id,user_id,role) values($1,$2,'owner'),($1,$3,'member') on conflict do nothing",[id,owner,member]);
  const task=(await db.query("insert into public.fk_project_tasks(cooperation_id,creator_id,assignee_id,title,status,work_stage) values($1,$2,$3,'Task photo','doing','working') returning id",[project,owner,member])).rows[0].id;
  async function page(uid){
   const state=await postgresContext({browser,connect,uid,BASE,purchase:true});states.push(state);
   const p=await state.ctx.newPage();p.setDefaultTimeout(7500);
   p.on('pageerror',e=>state.errors.push(e.message));
   p.on('response',async r=>{if(r.url().endsWith('/fk_save_photo'))console.log('Photo write',r.status());});p.on('dialog',d=>d.accept());
   await p.goto(BASE+'?intro=0#/me');await p.waitForLoadState('networkidle');return p;
  }
  const a=await page(owner),b=await page(member);
  await b.setViewportSize({width:320,height:640});
  const file={name:'private-name.png',mimeType:'image/png',buffer:Buffer.from(await a.evaluate(()=>{
   const c=document.createElement('canvas');c.width=1800;c.height=1200;
   const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height);
   for(let i=0;i<img.data.length;i+=65536)crypto.getRandomValues(img.data.subarray(i,i+65536));
   ctx.putImageData(img,0,0);return c.toDataURL().split(',')[1];
  }),'base64')};
  async function upload(p,slot,invalid=false){
   const box=p.locator('.member-photo[data-slot="'+slot+'"]:not(.photo-mini)').first();
   const input=box.locator('input');
   await input.waitFor({state:'attached'});
   if(invalid){
    await input.setInputFiles({name:'invalid.jpg',mimeType:'image/jpeg',buffer:Buffer.from('<svg></svg>')});
    await box.locator('[role=status]').filter({hasText:'JPEG'}).waitFor();
   }
   await input.setInputFiles(file);
   await box.locator('.photo-save').waitFor();
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   const previous=await db.query('select revision from public.fk_photos where slot=$1',[slot]);
   const req=p.waitForRequest(r=>r.url().endsWith('/fk_save_photo'));
   await box.locator('.photo-save').click();
   const payload=(await req).postData();
   assert(payload.length<=65536&&!payload.includes(file.name));
   await box.locator('.photo-open img').waitFor();
   const row=(await db.query('select revision,jpeg from public.fk_photos where slot=$1 and target=$2',[slot,JSON.parse(payload).p_target])).rows[0];
   assert(!previous.rows.some(v=>v.revision===row.revision));
   const bytes=Buffer.from(row.jpeg,'base64');
   assert(bytes.length<=46080&&bytes.length<file.buffer.length&&!bytes.includes(Buffer.from('Exif')));
   assert.equal(bytes.readUInt16BE(0),65496);
   console.log('PASS photo',engine,slot,bytes.length);
  }
  async function open(p,id){
   await p.waitForLoadState('networkidle');
   if(await p.locator('.coop-summary').count())await p.locator('[data-coop=back]').first().click();
   await p.evaluate(()=>{location.hash='#/together';});
   await p.locator('[data-near-query]').waitFor();
   await p.locator('[data-near-query]').fill('Photo');
   await p.locator('[data-coop=open][data-id="'+id+'"]').first().click();
   await p.locator('.coop-summary').waitFor();
  }
  await upload(a,'profile',true);
  await a.waitForLoadState('networkidle');await a.reload();await a.locator('.personal-identity .photo-open').waitFor();
  await upload(a,'profile');
  await b.evaluate(()=>{location.hash='#/people';});
  await b.locator('[data-photo-person="'+owner+'"] .member-image').waitFor();
  await b.waitForLoadState('networkidle');
  await a.locator('.personal-identity .photo-open').click();
  await a.locator('.photo-view button').click();
  await a.locator('.personal-identity .member-photo button').filter({hasText:'Delete'}).click();
  await a.locator('.personal-identity .member-photo button').filter({hasText:'Choose'}).waitFor();
  assert.equal((await db.query("select from public.fk_photos where slot='profile' and target=$1",[owner])).rowCount,0);
  for(const id of [purchase,offer,project]){await open(a,id);await upload(a,'cover');}
  await open(b,project);await b.locator('.coop-summary .photo-open').waitFor();
  assert.equal(await b.locator('.coop-summary input[type=file]').count(),0);
  await b.locator('[data-coop-section=tasks] summary').first().click();
  await upload(b,'task');
  await db.query("update public.fk_project_tasks set work_stage='submitted',result_note='Delivered' where id=$1",[task]);
  await open(a,project);
  await a.locator('[data-coop-section=tasks] summary').first().click();
  await a.locator('[data-slot=task] .photo-open').waitFor();
  await open(a,done);await upload(a,'outcome');
  for(const s of states){assert.deepEqual(s.errors,[]);assert.deepEqual(s.unexpected,[]);}
 }finally{await browser.close();}
}
