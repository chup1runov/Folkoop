// Scheduled handler only. No public endpoint and no caller-provided session selector.
import {createSessionHandler} from '../server/auth/session.mjs';
export async function tick(env,options={}){
 const now=Math.floor((options.clock||Date.now)()/1000);
 if(!env.TELEGRAM_BOT_TOKEN)throw Error('ALERT_CONFIG');
 const db=env.SESSIONS;
 await db.prepare('DELETE FROM telegram_alerts WHERE subject IN (SELECT l.subject FROM telegram_links l JOIN sessions s ON l.sid=s.id WHERE s.expires<=?)').bind(now).run();
 const jobs=await db.prepare('SELECT a.*,l.user_id,l.sid FROM telegram_alerts a JOIN telegram_links l USING(subject) JOIN sessions s ON s.id=l.sid WHERE a.due<=? AND s.expires>? ORDER BY a.due LIMIT 2').bind(now,now).all();
 const results=[];
 for(const job of jobs.results){
  const lock=await db.prepare('UPDATE telegram_alerts SET due=? WHERE revision=? AND due<=?').bind(now+300,job.revision,now).run();
  if(!lock.meta.changes)continue;
  const handle=createSessionHandler({...options,scheduledJob:job});
  const response=await handle(new Request('https://internal.invalid/alerts'),env);
  results.push(response.ok?(await response.json()).result:'failed');
 }
 return results;
}
export default {async scheduled(controller,env){
 const results=await tick(env);
 if(results.includes('failed'))throw Error('ALERT_JOB_FAILED');
}};
