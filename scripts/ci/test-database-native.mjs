// Disposable loopback PostgreSQL. No hosted URL, credentials or existing database accepted.
import {mkdtemp,readFile,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {resolve,join} from 'node:path';import {pathToFileURL} from 'node:url';import {execFileSync} from 'node:child_process';import {createServer} from 'node:net';import assert from 'node:assert/strict';
const tools=process.env.FK_TEST_MODULES;if(!tools)throw Error('Set FK_TEST_MODULES to isolated installed test dependencies');
const {default:pg}=await import(pathToFileURL(resolve(tools,'pg/lib/index.js')));const {Client}=pg;
const bin=resolve(tools,'@embedded-postgres/darwin-arm64/native/bin');
const folder=await mkdtemp(join(tmpdir(),'folkoop-t12-pg-'));
const port=await new Promise(r=>{const s=createServer();s.listen(0,'127.0.0.1',()=>{const n=s.address().port;s.close(()=>r(n));});});
const cfg={host:'127.0.0.1',port,user:'postgres',database:'postgres'};
const clients=[];let started=false;
async function connect(){const c=new Client(cfg);await c.connect();clients.push(c);return c;}
async function run(c,sql){
 sql=sql.replace(/^\\set ON_ERROR_STOP (?:on|1)\s*$/gm,'');const vars=new Map();
 const substitute=text=>text.replace(/:'([a-zA-Z_][a-zA-Z_0-9]*)'/g,(_,k)=>{assert(vars.has(k),'Unknown psql variable '+k);const v=vars.get(k);return v===null?'NULL':"'"+String(v).replaceAll("'","''")+"'";});
 const chunks=sql.split(/\\(gset|gexec)[ \t]*(?:\r?\n|$)/);
 for(let i=0;i<chunks.length;i+=2){assert(!/^\\/m.test(chunks[i]),'Unsupported psql meta-command');const value=await c.query(substitute(chunks[i])),result=Array.isArray(value)?value:[value];
 if(chunks[i+1]==='gset'){const rows=result.at(-1)?.rows;assert.equal(rows?.length,1);for(const [k,v] of Object.entries(rows[0]))vars.set(k,v);}
 if(chunks[i+1]==='gexec')for(const row of result.at(-1)?.rows||[])for(const v of Object.values(row))if(v!==null)await c.query(String(v));
 }
}
const uid='f1111111-1111-4111-8111-111111111111';
async function begin(c,actor=uid){await c.query("begin; set local role authenticated; set local statement_timeout='8s'");await c.query("select set_config('request.jwt.claim.sub',$1,true),set_config('request.jwt.claims',$2,true)",[actor,JSON.stringify({sub:actor,session_id:actor})]);}
const accept=(c,request,project,resource)=>c.query("select public.fk_resource_use_action($1,$2,$3,2,'accept',null,null,null,null,null,null,'piece')",[request,project,resource]);
async function blocked(admin,c){for(let i=0;i<80;i++){const r=await admin.query('select wait_event_type from pg_stat_activity where pid=$1',[c.processID]);if(r.rows[0]?.wait_event_type==='Lock')return;await new Promise(r=>setTimeout(r,25));}throw Error('Second real session did not wait for a lock');}
try{
 execFileSync(join(bin,'initdb'),['-D',join(folder,'data'),'-U','postgres','--auth=trust','--encoding=UTF8','--locale=C'],{stdio:'pipe'});
 execFileSync(join(bin,'pg_ctl'),['-D',join(folder,'data'),'-l',join(folder,'server.log'),'-o',`-h 127.0.0.1 -p ${port} -k ${folder}`,'-w','start'],{stdio:'pipe'});started=true;
 const db=await connect();console.log('ENGINE',(await db.query('select version()')).rows[0].version);
 await run(db,await readFile('supabase/tests/network-bootstrap.sql','utf8'));
 let migrations=0,tests=0;
 for(const f of (await readdir('supabase/migrations')).filter(x=>x.endsWith('.sql')).sort()){await run(db,await readFile('supabase/migrations/'+f,'utf8'));await run(db,await readFile('supabase/tests/data-api-assert-after-migration.sql','utf8'));migrations++;}
 for(const f of (await readdir('supabase/tests')).filter(x=>/^network-.*\.sql$/.test(x)&&x!=='network-bootstrap.sql').sort()){try{await run(db,await readFile('supabase/tests/'+f,'utf8'));}catch(e){throw Error(f+': '+e.message,{cause:e});}tests++;console.log('PASS',f);}
 const fixture=await readFile('supabase/tests/network-resource-booking.sql','utf8');const marker="select public.fk_resource_use_action('00000000-0000-4000-8000-000000000201',current_setting('test.meeting')::uuid,current_setting('test.resource')::uuid,2,'accept'";assert(fixture.includes(marker));await run(db,fixture.slice(0,fixture.indexOf(marker)));
 const ids=(await db.query("select current_setting('test.meeting') as p1,current_setting('test.project2') as p2,current_setting('test.resource') as r")).rows[0];await db.query('commit');
 const a=await connect(),b=await connect();assert.notEqual(a.processID,b.processID);
 await begin(a);await begin(b);await accept(a,'00000000-0000-4000-8000-000000000201',ids.p1,ids.r);
 const waiting=accept(b,'00000000-0000-4000-8000-000000000202',ids.p2,ids.r).then(()=>({ok:true}),e=>({ok:false,message:e.message}));await blocked(db,b);await a.query('commit');const loser=await waiting;assert.equal(loser.ok,false);assert.match(loser.message,/BOOKING_CAPACITY_CONFLICT/);await b.query('rollback');
 assert.equal((await db.query("select count(*)::int n from public.fk_room_requests where state='agreed'")).rows[0].n,1);console.log('PASS concurrent overlapping reservations: observed lock wait; exactly one succeeds');
 await begin(a);await begin(b);await accept(a,'00000000-0000-4000-8000-000000000201',ids.p1,ids.r);const retry=accept(b,'00000000-0000-4000-8000-000000000201',ids.p1,ids.r);await blocked(db,b);await a.query('commit');await retry;await b.query('commit');
 assert.equal((await db.query("select revision from public.fk_room_requests where id='00000000-0000-4000-8000-000000000201'")).rows[0].revision,3);console.log('PASS concurrent duplicate acceptance: same revision retained');
 if(process.env.FK_PLAYWRIGHT_MODULE){const {checkBrowser}=await import('../../tests/e2e/workshop-postgres-browser.mjs');await checkBrowser({connect,ids});}
 // Reuse the two buyers and selected offer, before the first confirmation.
 const rounds=await readFile('supabase/tests/network-purchase-rounds.sql','utf8');
 const start=rounds.indexOf("select public.fk_start_purchase_confirmation(:'cid'");
 assert(start>0,'Expected purchase fixture before round 1');
 await run(db,rounds.slice(0,start)+`
  select set_config('test.purchase',:'cid',true),set_config('test.buyer',:'buyer',true),
         set_config('test.member',:'second_buyer',true);`);
 const {cid,owner,member}=(await db.query("select current_setting('test.purchase') cid,current_setting('test.buyer') as owner,current_setting('test.member') as member")).rows[0];
 await db.query('commit');
 const startRound=()=>a.query("select public.fk_start_purchase_confirmation($1,now()+interval '1 day')",[cid]);
 async function expectBlockedBuyer(sql,args,message,checkSuccess){
  const result=b.query(sql,args).then(()=>null,e=>({code:e.code,message:e.message}));
  await blocked(db,b);
  assert((await db.query('select $1::int=any(pg_blocking_pids($2)) as waiting',[a.processID,b.processID])).rows[0].waiting);
  await a.query('commit');
  const error=await result;
  if(!error&&checkSuccess)await checkSuccess();
  else assert.deepEqual(error,{code:'P0001',message});
  await b.query('rollback');
 }
 async function pendingRound(n){
  const rows=(await db.query(`select p.round_token
   from public.fk_purchase_process p
   join public.fk_purchase_confirmations c using(cooperation_id,round_token)
   join public.fk_purchase_commitments k using(cooperation_id,user_id,quantity)
   where p.cooperation_id=$1 and p.stage='confirming' and p.round_number=$2 and p.round_size=2
   group by p.round_token having count(*)=2 and sum(c.quantity)=8
   and bool_and(c.decision='pending' and c.decided_at is null and c.note='')`,[cid,n])).rows;
  assert.equal(rows.length,1,'Both original pledges need fresh answers in round '+n);
  return rows[0].round_token;
 }
 // The old organizer removal RPC deletes commitments before membership. It must not
 // miss a first uncommitted pledge and silently orphan it after waiting.
 await begin(a,member);
 await a.query("select public.fk_set_purchase_commitment($1,0,'')",[cid]);
 await a.query('commit');
 await begin(a,member);await begin(b,owner);
 await a.query("select public.fk_set_purchase_commitment($1,5,'')",[cid]);
 await expectBlockedBuyer("select public.fk_remove_cooperation_member($1,$2)",[cid,member],'VERSION_CONFLICT',async()=>{
  // The process upsert may wait early enough to observe and delete both.
  // Read before rollback. Success with an orphaned pledge is never valid.
  const remaining=await b.query('select user_id from public.fk_purchase_commitments where cooperation_id=$1 and user_id=$2 union all select user_id from public.fk_cooperation_members where cooperation_id=$1 and user_id=$2',[cid,member]);
  assert.equal(remaining.rowCount,0);
 });
 assert.equal((await db.query('select 1 from public.fk_purchase_commitments join public.fk_cooperation_members using(cooperation_id,user_id) where cooperation_id=$1 and user_id=$2 and quantity=5',[cid,member])).rowCount,1);
 console.log('PASS concurrent first pledge and organizer removal cannot leave an orphan commitment');
 await begin(a,owner);await begin(b,member);await startRound();
 await expectBlockedBuyer("select public.fk_set_purchase_commitment($1,0,'')",[cid],'FROZEN_PROCESS');
 const first=await pendingRound(1);
 console.log('PASS concurrent pledge deletion waits for confirmation start and preserves both pledges');
 await begin(a,owner);await begin(b,member);
 await a.query('select public.fk_reset_purchase_round($1,$2)',[cid,first]);
 await startRound();
 await expectBlockedBuyer("select public.fk_reply_purchase_round($1,$2,true,'stale')",[cid,first],'VERSION_CONFLICT');
 assert.notEqual(await pendingRound(2),first);
 assert.equal((await db.query("select 1 from public.fk_purchase_rounds where cooperation_id=$1 and round_number=1 and reason='reset' and pending_count=2 and confirmed_count=0",[cid])).rowCount,1);
 console.log('PASS concurrent stale answer waits for restart and leaves both new answers pending');
 // A late collection could previously write a receipt and even move a
 // completed purchase back to distributing. Do not disturb the UI fixture.
 const makeDelivery=async()=>{
  await begin(a,owner);
  const x=(await a.query("select public.fk_create_cooperation('purchase','Handoff check','Concurrency test','Göteborg',8,'kg') id")).rows[0].id;
  await a.query("select public.fk_set_purchase_commitment($1,3,'')",[x]);
  await a.query('commit');
  await begin(a,member);
  await a.query('select public.fk_join_cooperation($1)',[x]);
  await a.query("select public.fk_set_purchase_commitment($1,5,'')",[x]);
  await a.query('commit');
  await begin(a,'30303030-3030-4030-8030-303030303030');
  const offer=(await a.query("select public.fk_save_purchase_offer($1,100,'SEK',5,8,'delivery',40,2,current_date+30,'') id",[x])).rows[0].id;
  await a.query('commit');
  await begin(a,owner);
  await a.query('select public.fk_choose_purchase_offer($1,$2)',[x,offer]);
  await a.query("select public.fk_start_purchase_confirmation($1,now()+interval '1 day')",[x]);
  await a.query("select public.fk_confirm_purchase_participation($1,true,'')",[x]);
  await a.query('commit');
  await begin(a,member);
  await a.query("select public.fk_confirm_purchase_participation($1,true,'')",[x]);
  await a.query('commit');
  await begin(a,owner);
  await a.query("select public.fk_mark_purchase_ordered($1,'',null,'','',null,null)",[x]);
  await a.query("select public.fk_mark_purchase_delivered($1,'')",[x]);
  await a.query('commit');
  return x;
 };
 const completed=await makeDelivery();
 await begin(a,owner);await begin(b,member);
 await a.query("select public.fk_finish_purchase($1,'Shares retained until collection')",[completed]);
 await expectBlockedBuyer("select public.fk_mark_purchase_collected($1,true,'')",[completed],'INVALID_STAGE');
 assert.deepEqual((await db.query("select stage,count(c.collected_at)::int n from public.fk_purchase_process p join public.fk_purchase_confirmations c using(cooperation_id) where p.cooperation_id=$1 group by stage",[completed])).rows,[{stage:'done',n:0}]);
 console.log('PASS concurrent receipt cannot reopen a finished purchase');
 const returned=await makeDelivery();
 for(const actor of [owner,member]){
  await begin(a,actor);await a.query("select public.fk_mark_purchase_collected($1,true,'')",[returned]);await a.query('commit');
 }
 await begin(a,member);await begin(b,owner);
 await a.query("select public.fk_mark_purchase_collected($1,false,'')",[returned]);
 await expectBlockedBuyer("select public.fk_finish_purchase($1,'')",[returned],'RESULT_NOTE_REQUIRED');
 assert.equal((await db.query("select stage from public.fk_purchase_process where cooperation_id=$1",[returned])).rows[0].stage,'distributing');
 console.log('PASS concurrent undo requires explicit reason for incomplete collection');
 {
 const {rows:[device]}=await db.query("insert into auth.sessions(id,user_id) values(gen_random_uuid(),$1) returning id",[member]);
 await db.query("insert into auth.sessions(id,user_id) values($1,$1),($2,$2) on conflict do nothing",[member,owner]);
 const syncCheers="select public.fk_sync_cheers(null) as result";
 await begin(a,member);
 assert.deepEqual((await a.query(syncCheers)).rows[0].result.fresh,[]);
 await a.query("select public.fk_mark_purchase_collected($1,true,'')",[returned]);await a.query('commit');
 await begin(a,owner);
 await a.query("select public.fk_finish_purchase($1,'')",[returned]);await a.query('commit');
 await begin(a,member);await begin(b,member);
 await b.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify({sub:member,session_id:device.id})]);
 const first=(await a.query(syncCheers)).rows[0].result;
 const other=b.query(syncCheers);
 await blocked(db,b);await a.query('commit');
 const second=(await other).rows[0].result;await b.query('commit');
 assert.deepEqual(first.fresh,[0]);assert.deepEqual(second.fresh,[]);
 assert.equal(first.cheers.length,1);assert.deepEqual(first.cheers,second.cheers);
 await begin(a,owner);
 assert.equal((await a.query('select * from public.fk_cheer_history')).rowCount,0);
 await a.query('rollback');
 console.log('PASS concurrent devices: one celebration, shared history, isolated owner');
 // Two editors opened the same private profile. Commit only the first change.
 await begin(a,member);await begin(b,member);
 await b.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify({sub:member,session_id:device.id})]);
 const {rows:[base]}=await a.query('select name,skills,about,listed from public.fk_profiles where id=$1',[member]);
 const change="select public.fk_save_profile_checked($1,'','',false,$2) as saved";
 assert.equal((await a.query(change,['First edit',base])).rows[0].saved,true);
 const competing=b.query(change,['Stale edit',base]);
 await blocked(db,b);await a.query('commit');
 assert.equal((await competing).rows[0].saved,false);
 assert.equal((await b.query('select name from public.fk_profiles where id=$1',[member])).rows[0].name,'First edit');
 await b.query('rollback');
 console.log('PASS concurrent profile edits: second device detected a conflict without replacing saved data');
 }
 if(process.env.FK_PHOTO_BROWSER_MODULE){
  const {checkPhotos}=await import('../../tests/e2e/photos-postgres-browser.mjs');
  await checkPhotos({db,connect,owner,member});
 }
 if(process.env.FK_PURCHASE_BROWSER_MODULE){
  const {checkPurchaseBrowser}=await import('../../tests/e2e/purchase-postgres-browser.mjs');
  await checkPurchaseBrowser({connect,db,owner,member,cid});
 }
 const {capture,recover,seal,open}=await import('../backup/accounts.mjs');
 const photos=(await readFile('supabase/tests/network-photos.sql','utf8')).replace(/(?:10101010|20202020|30303030)-/g,id=>'b'+id.slice(1));
 await run(db,photos.slice(0,photos.indexOf('select photo_test.ok(photo_test.denied'))+String.raw`
 select set_config('request.jwt.claim.sub',:'b',true);
 select public.fk_save_profile('Other','','',true);
 select public.fk_start_direct(:'a') as chat \gset
 select public.fk_send_message(:'chat','Recovery test');
 commit;`);
 const snapshot=await capture(db),password=crypto.randomUUID(),cipher=seal(snapshot,password);
 const archiveFile=join(folder,'backup.fk');
 await (await import('node:fs/promises')).writeFile(archiveFile,cipher,{flag:'wx',mode:0o600});
 const copy=open(await readFile(archiveFile),password);
 assert.deepEqual(copy,snapshot);
 const damaged=Buffer.from(cipher);damaged[42]^=1;
 assert.throws(()=>open(damaged,password));assert.throws(()=>open(cipher,crypto.randomUUID()));
 await assert.rejects(recover(db,snapshot),/Isolated/);
 await db.query('create database folkoop_restore_test');
 const target=new Client({...cfg,database:'folkoop_restore_test'});await target.connect();clients.push(target);
 await run(target,(await readFile('supabase/tests/network-bootstrap.sql','utf8')).replace(/^create role .*$/gm,''));
 for(const f of (await readdir('supabase/migrations')).filter(x=>x.endsWith('.sql')).sort())await run(target,await readFile('supabase/migrations/'+f,'utf8'));
 await assert.rejects(recover(target,{...snapshot,schema:[]}),/Schema mismatch/);
 await assert.rejects(recover(target,snapshot),e=>e.code==='23503');
 await target.query('insert into auth.users select unnest($1::uuid[])',[(await db.query('select id from auth.users')).rows.map(x=>x.id)]);
 await recover(target,copy);
 assert.deepEqual((await capture(target)).rows,snapshot.rows);
 await assert.rejects(recover(target,snapshot),/not empty/);
 for(const name of ['fk_photos','fk_messages','fk_cooperations','fk_purchase_rounds'])assert(snapshot.rows[snapshot.schema.findIndex(t=>t.name===name)].length>0,name);
 console.log('PASS encrypted backup and isolated restore',snapshot.schema.length,'tables');
 console.log(JSON.stringify({result:'passed',migrations,tests,concurrentCases:9,engine:'PostgreSQL 17.11',limits:['Synthetic auth schema/claims, no hosted Supabase Auth','Loopback disposable database; not deployment evidence']}));
}catch(e){console.error(e.stack);process.exitCode=1;}finally{for(const c of clients)await c.end().catch(()=>{});if(started)execFileSync(join(bin,'pg_ctl'),['-D',join(folder,'data'),'-m','fast','-w','stop'],{stdio:'pipe'});console.log('Disposable cluster stopped:',folder);}
