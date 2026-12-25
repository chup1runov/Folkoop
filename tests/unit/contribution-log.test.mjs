import test from 'node:test';
import assert from 'node:assert/strict';
import '../../apps/web/network-budget.js';
import '../../apps/web/network-shared-progress.js';
import '../../apps/web/network-purchase-lifecycle.js';
import '../../apps/web/network-contribution-log.js';
globalThis.document={documentElement:{lang:'ru'}};
const {model}=globalThis.FolkoopContributionLog;
const now=Date.now(),created_at=new Date(now-1000).toISOString(),scope={cooperation_id:'c'};
function fixture(){
 const entry={id:'e',actor_id:'b',action:'submit',created_at,payload:{contribution:'x'}};
 return {now,user:{id:'a'},coop:{kind:'project',id:'c',owner_id:'a',status:'open'},data:{
  loadedAt:now,coopMembers:['a','b'].map(user_id=>({...scope,user_id})),projectTasks:[],
  projectBudget:{loadedAt:now,needs:[{id:'n',title:'Tea',amount:100,kind:'items'}],
   contributions:[{id:'x',need_id:'n',contributor_id:'b',created_at,status:'submitted',amount:100}],
   events:[entry,entry,{...entry,id:'f',action:'confirm'}]}}};
}
test('membership, duplicate reports, self-confirmation and closed cards',()=>{
 const a=fixture();
 assert.deepEqual(model(a).events.map(x=>x.type),['pledge','submit']);
 assert.equal(model(a).issues[0].id,'x');
 assert.equal(model({...a,user:{id:'b'}}).issues.length,0);
 assert.equal(model({...a,user:{id:'c'}}),undefined);
 assert.equal(model({...a,demo:true}),undefined);
 a.coop.status='closed';
 assert.equal(model(a).issues.length,0);
 assert.equal(model(a).events.length,2);
});
test('terms, isolation and expiry',()=>{
 const a=fixture();
 Object.assign(a.data.projectBudget.contributions[0],{status:'promised',terms_current:false});
 a.data.projectTasks.push({cooperation_id:'other',id:'y',work_stage:'submitted',assignee_id:'b'});
 assert.deepEqual(model(a).issues.map(x=>x.type),['terms']);
 assert.ok(model({...a,online:false}).stale);
 assert.ok(model({...a,now:now+60000}).stale);
});
test('collection requires a separate dated receipt and consistent quantities',()=>{
 const a=fixture(),pledge={...scope,user_id:'b',quantity:1,updated_at:created_at};
 Object.assign(a.coop,{kind:'purchase',unit:'kg'});
 a.user.id='b';
 const answer={...pledge,decision:'confirmed',decided_at:created_at};
 Object.assign(a.data,{purchaseProcess:[{...scope,stage:'distributing'}],commitments:[pledge],purchaseConfirmations:[answer]});
 assert.deepEqual(model(a).events.map(x=>x.type),['request','confirmed']);
 answer.collected_at=created_at;
 assert.equal(model(a).events.at(-1).type,'collected');
 answer.quantity=2;
 assert.ok(model(a).stale);
});
test('unrelated load failures do not hide reviewed work',()=>{
 const a=fixture();
 a.data.partialLoad=['chatInbox'];
 a.data.projectTasks=[{...scope,id:'t',work_stage:'verified',assignee_id:'b',reviewed_by:'a',reviewed_at:created_at}];
 assert.equal(model(a).events.at(-1).type,'verified');
 a.data.partialLoad.push('fk_project_tasks');
 assert.ok(model(a).stale);
});
test('organizer sees overdue replies separately from uncollected orders',()=>{
 const a=fixture(),pledge={...scope,user_id:'b',quantity:1,updated_at:created_at};
 Object.assign(a.coop,{kind:'purchase',unit:'kg'});
 const process={...scope,stage:'confirming',confirmation_deadline:created_at};
 const answer={...pledge,decision:'pending'};
 Object.assign(a.data,{purchaseProcess:[process],commitments:[pledge],purchaseConfirmations:[answer],
  purchaseChoice:[{...scope,offer_id:'o'}],purchaseOffers:[{...scope,id:'o',valid_until:'2000-01-01'}]});
 assert.equal(model(a).issues[0].type,'overdue');
 process.stage='distributing';
 Object.assign(answer,{decision:'confirmed',decided_at:created_at});
 assert.equal(model(a).issues[0].type,'collection');
});
