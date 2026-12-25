import test from 'node:test';
import assert from 'node:assert/strict';
import '../../apps/web/action-links.js';
import '../../apps/web/network-budget.js';
const links=globalThis.FolkoopLinks;
globalThis.document={documentElement:{lang:'ru'}};
test('purchase shortfall uses thousandths and never turns surplus into a negative need',()=>{
 assert.equal(links.gap(1.001,1),0.001);
 assert.equal(links.gap(0.3,0.1+0.2),0);
 assert.equal(links.gap(1,2),0);
 assert.equal(links.gap(2,NaN),null);
});
test('skill matching respects whole words, case and non-Latin alphabets',()=>{
 assert.equal(links.match('Ремонт, сварка','Нужна СВАРКА!'),'сварка');
 assert.equal(links.match('ремонт','ремонтник'),'');
 assert.equal(links.match('123','123'),'');
});
test('project uses current uncovered needs, skips cancelled rows and stale data',()=>{
 const now=Date.now();
 const data={profile:{skills:'ремонт'},loadedAt:now,projectBudget:{loadedAt:now,needs:[{id:'a',title:'Ремонт',kind:'money',amount:1500},{id:'b',title:'Cancelled',kind:'items',amount:100,cancelled:true}],contributions:[{id:'x',need_id:'a',amount:500,status:'promised'}]}};
 const opts={coop:{kind:'project'},data,user:'me',openTasks:[],esc:String,ct:String,ht:String};
 const html=links.focus(opts);
 assert.match(html,/10 SEK/);assert.match(html,/навыками/);assert.doesNotMatch(html,/Cancelled/);
 data.loadedAt=now-61000;assert.equal(links.focus(opts),'');
});
test('organizer filters by owner, status and kind and prioritizes unread items',()=>{
 const c={owner_id:'me',kind:'project',status:'active'};
 const html=links.organizer({cooperations:[{...c,id:'1',title:'One'},{...c,id:'2',kind:'purchase',title:'Two'},{...c,owner_id:'other',title:'Foreign'},{...c,status:'done',title:'Closed'}],activityInbox:[{cooperation_id:'2',unread_count:3}]},'me',String,String);
 assert.ok(html.includes('One')&&html.indexOf('Two')<html.indexOf('One'));
 assert.doesNotMatch(html,/Foreign|Closed/);
});
test('discussion draft offers three explicit choices without importing messages',()=>{
 const html=links.discussion(String,String);
 assert.equal(html.match(/data-home="createCoop"/g).length,3);
 assert.doesNotMatch(html,/message.body|value=|submit/);
});
test('a participant sees their assignment before a matching unclaimed task and never someone else’s work',()=>{
 const other={assignee_id:'other',title:'Repair'},mine={assignee_id:'me',title:'Planning'},free={title:'Repair'};
 assert.equal(links.nextTask([other,free,mine],'me','repair'),mine);
 assert.equal(links.nextTask([other,{title:'Other'},free],'me','repair'),free);
 assert.equal(links.nextTask([other],'me','repair'),undefined);
});
