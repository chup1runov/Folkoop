// Operator tool. Never bundle into the site. No plaintext intermediate file.
import {randomBytes,scryptSync,createCipheriv,createDecipheriv} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const magic=Buffer.from('FOLKOOP1');
const quote=s=>'"'+s.replaceAll('"','""')+'"';
const table=t=>quote(t.schema)+'.'+quote(t.name);
function key(pass,salt){
 if(pass.length<20)throw Error('Use at least 20 characters');
 return scryptSync(pass,salt,32,{N:65536,maxmem:128*1024*1024});
}
export function seal(snapshot,pass){
 const salt=randomBytes(16),iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key(pass,salt),iv);
 return Buffer.concat([magic,salt,iv,c.update(JSON.stringify(snapshot)),c.final(),c.getAuthTag()]);
}
export function open(bytes,pass){
 if(!bytes.subarray(0,8).equals(magic))throw Error('Unknown format');
 const d=createDecipheriv('aes-256-gcm',key(pass,bytes.subarray(8,24)),bytes.subarray(24,36));
 d.setAuthTag(bytes.subarray(-16));
 return JSON.parse(Buffer.concat([d.update(bytes.subarray(36,-16)),d.final()]).toString());
}
async function catalog(db){
 const rows=(await db.query(`select n.nspname as schema,c.relname as name,
 json_agg(json_build_array(a.attname,format_type(a.atttypid,a.atttypmod),a.attidentity,a.attgenerated) order by a.attnum) as cols
 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 join pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped
 where c.relkind='r' and ((n.nspname='public' and left(c.relname,3)='fk_') or n.nspname='folkoop_private')
 group by 1,2 order by n.nspname collate "C",c.relname collate "C"`)).rows;
 for(const name of ['fk_photos','fk_messages','fk_cooperations','fk_project_tasks','fk_purchase_rounds','fk_purchase_confirmations'])
  if(!rows.some(t=>t.name===name&&t.schema==='public'))throw Error('Missing required table');
 return rows;
}
async function readRows(db,t){
 // Keep PostgreSQL JSON as text to preserve bigint, decimal and timestamp precision.
 return (await db.query('select row_to_json(r)::text as line from '+table(t)+' r order by row_to_json(r)::text collate "C"')).rows.map(r=>r.line);
}
async function transaction(db,mode,fn){
 await db.query('begin '+mode);
 try{
  await db.query("set local time zone 'UTC';set local datestyle='ISO, YMD';set local row_security=off;set local search_path=pg_catalog;set local lock_timeout='5s'");
  const result=await fn();await db.query('commit');return result;
 }catch(e){await db.query('rollback');throw e;}
}
export function capture(db){
 return transaction(db,'isolation level repeatable read read only',async()=>{
  const schema=await catalog(db),rows=[];
  await db.query('lock table '+schema.map(table).join(',')+' in access share mode');
  for(const t of schema)rows.push(await readRows(db,t));
  return {created:new Date().toISOString(),schema,rows};
 });
}
export function recover(db,snapshot){
 return transaction(db,'',async()=>{
  const {rows:[target]}=await db.query('select inet_server_addr()::text as host,current_database() as name');
  if(!['127.0.0.1/32','127.0.0.1','::1/128','::1'].includes(target.host)||!target.name.startsWith('folkoop_restore_'))throw Error('Isolated local restore database required');
  const schema=await catalog(db);
  if(JSON.stringify(schema)!==JSON.stringify(snapshot.schema)||snapshot.rows.length!==schema.length)throw Error('Schema mismatch');
  await db.query('lock table '+schema.map(table).join(',')+' in access exclusive mode');
  for(const t of schema)if((await db.query('select 1 from '+table(t)+' limit 1')).rowCount)throw Error('Target is not empty');
  // Do not replay business triggers or duplicate historical notifications.
  await db.query("set local session_replication_role='replica'");
  for(const [i,t] of schema.entries()){
   const cols=t.cols.filter(c=>!c[3]).map(c=>quote(c[0])).join(',');
   const sql='insert into '+table(t)+' ('+cols+') overriding system value select '+cols+' from json_populate_recordset(null::'+table(t)+',$1::json)';
   for(let j=0;j<snapshot.rows[i].length;j+=50)await db.query(sql,['['+snapshot.rows[i].slice(j,j+50).join(',')+']']);
  }
  await db.query("set local session_replication_role='origin'");
  for(const [i,t] of schema.entries()){
   const name=table(t);
   // Recheck every FK, including references to pre-provisioned auth.users.
   const fks=await db.query("select pg_get_constraintdef(oid) as def from pg_constraint where contype='f' and conrelid=$1::regclass",[name]);
   for(const fk of fks.rows){
    const temp=quote('verify_'+randomBytes(8).toString('hex'));
    await db.query('alter table '+name+' add constraint '+temp+' '+fk.def.replace(/ NOT VALID$/,''));
    await db.query('alter table '+name+' drop constraint '+temp);
   }
   for(const [column,,identity] of t.cols)if(identity){
    const {rows:[r]}=await db.query('select coalesce(max('+quote(column)+'),0)+1 as next from '+name);
    await db.query('alter table '+name+' alter column '+quote(column)+' restart with '+BigInt(r.next));
   }
   if(JSON.stringify(await readRows(db,t))!==JSON.stringify(snapshot.rows[i]))throw Error('Readback mismatch');
  }
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [mode,file]=process.argv.slice(2);
 try{
  if(!['backup','restore','verify'].includes(mode)||!file)throw Error();
  let pass='';for await(const chunk of process.stdin)pass+=chunk;
  pass=pass.replace(/\r?\n$/,'');
  const data=mode==='backup'?null:open(await readFile(file),pass);
  if(mode==='verify')console.log('Authenticated archive',data.created,data.schema.length);
  else{
   if(mode==='backup'&&!process.env.PGHOST)throw Error();
   const {default:pg}=await import(pathToFileURL(resolve(process.env.FK_PG_MODULES,'pg/lib/index.js')));
   const db=new pg.Client({host:mode==='restore'?'127.0.0.1':process.env.PGHOST,ssl:mode==='backup'?{rejectUnauthorized:true}:false});
   await db.connect();
   try{
    if(mode==='restore')await recover(db,data);
    else{
     const source=await capture(db);
     await writeFile(file,seal(source,pass),{mode:0o600,flag:'wx'});
     if(JSON.stringify(open(await readFile(file),pass))!==JSON.stringify(source))throw Error();
    }
    console.log(mode+' verified');
   }finally{await db.end();}
  }
 }catch{console.error('Operation failed. Check file, passphrase, database and schema.');process.exitCode=1;}
}
