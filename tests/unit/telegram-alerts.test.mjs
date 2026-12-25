import {test} from 'node:test';
import assert from 'node:assert/strict';
import {events,settings,message,reader} from '../../server/auth/alerts.mjs';
const id='11111111-1111-4111-8111-111111111111';
const pref=settings({types:['volume','terms','price','pickup','near'],hours:24,place:'Göteborg',word:'Kaffe',lang:'ru'});
function fixture(){
 const common={cooperation_id:id,round_token:'new'};
 const data={
  fk_purchase_process:[{...common,round_number:2,stage:'confirming'}],
  fk_purchase_confirmations:[{...common,user_id:'me',quantity:1,decision:'pending'},
    {...common,user_id:'a',quantity:0.1,decision:'confirmed'},
    {...common,user_id:'b',quantity:0.2,decision:'confirmed'},
    {...common,user_id:'c',quantity:100,round_token:'old',decision:'confirmed'}],
  fk_cooperations:[{id,target_quantity:0.3}],
  fk_purchase_price_watches:[{cooperation_id:id,watch_id:'watch',hit_at:'2026-12-25'}],
  'rpc/fk_purchase_opportunities':[{id,basis:'listing',title:'Kaffe med grannar',place:'GÖTEBORG centrum'}]
 };
 return {data,get:async()=>events(pref,'me',path=>data[path.split('?')[0]])};
}
test('only confirmed volume in current round, outstanding assent, price and place + interest',async()=>{
 const {data,get}=fixture();
 assert.deepEqual((await get()).map(x=>x.kind),['terms','price','volume','near']);
 data.fk_purchase_confirmations[2].decision='pending';
 data.fk_purchase_process[0].round_number=1;
 data.fk_purchase_price_watches[0].hit_at=null;
 data['rpc/fk_purchase_opportunities'][0].place='Malmö';
 assert.deepEqual(await get(),[]);
});
test('distribution requires personal outstanding pickup and a non-expired window',async()=>{
 const {data,get}=fixture();
 const proc=data.fk_purchase_process[0],mine=data.fk_purchase_confirmations[0];
 proc.stage='distributing';
 const pickup=async()=> (await get()).filter(x=>x.kind==='pickup').length;
 assert.equal(await pickup(),0);
 mine.decision='confirmed';assert.equal(await pickup(),1);
 mine.collected_at='done';assert.equal(await pickup(),0);
 mine.collected_at=null;proc.pickup_end='2020-01-01';assert.equal(await pickup(),0);
});
test('categories and frequency use an allowlist, no location without deliberate selection',()=>{
 for(const bad of [{types:[]},{hours:1},{types:['other']},{place:''}])assert.throws(()=>settings({...pref,...bad}));
 assert.equal(settings({...pref,types:['price']}).place,'');
});
test('digest contains fixed links without titles, chat details or addresses',async()=>{
 const m=message((await fixture().get()).slice(1),'ru');
 assert(!JSON.stringify(m).includes('Kaffe'));assert(!JSON.stringify(m).includes('GÖTEBORG'));
 assert.equal(m.reply_markup.inline_keyboard.length,3);
 assert.equal(m.reply_markup.inline_keyboard[0][0].web_app.url,'https://folkoop.pages.dev/?fk_tg=buy_'+id);
});
test('missing totals and partial responses fail closed',async()=>{
 for(const range of ['0-0/2','0-0/*',''])await assert.rejects(reader(async()=>Response.json([{}],{headers:{'Content-Range':range}}),'fake')('fk_cooperations'),/ALERT_PARTIAL/);
});
