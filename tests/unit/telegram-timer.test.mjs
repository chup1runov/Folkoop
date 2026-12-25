import {test} from 'node:test';
import assert from 'node:assert/strict';
import timer from '../../cloudflare/telegram-timer.mjs';
import {verifyTimer,onRequest} from '../../functions/api/telegram/tick.js';
test('timer signs only current time, no access with a foreign key or altered time',async()=>{
 const keys=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
 const original=globalThis.fetch;
 try{
  globalThis.fetch=async(url,init)=>{
   const request=new Request(url,init);
   assert.equal(init.redirect,'manual');
   assert.equal(await verifyTimer(request,await crypto.subtle.exportKey('jwk',keys.publicKey)),true);
   assert.equal((await onRequest({request,env:{}})).status,403);
   request.headers.set('X-Timer-Time',String(Date.now()-120000));
   assert.equal(await verifyTimer(request,await crypto.subtle.exportKey('jwk',keys.publicKey)),false);
   return new Response(null,{status:204});
  };
  await timer.scheduled({},{TIMER_SIGNING_KEY:JSON.stringify(await crypto.subtle.exportKey('jwk',keys.privateKey))});
 }finally{globalThis.fetch=original;}
});
