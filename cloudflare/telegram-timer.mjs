// No fetch handler, database binding, session key or bot token.
export default {async scheduled(event,env){
 const timestamp=String(Date.now());
 const key=await crypto.subtle.importKey('jwk',JSON.parse(env.TIMER_SIGNING_KEY),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const bytes=new TextEncoder().encode('folkoop:alerts:'+timestamp);
 const signature=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,bytes);
 const result=await fetch('https://folkoop.pages.dev/api/telegram/tick',{method:'POST',redirect:'manual',headers:{'X-Timer-Time':timestamp,'X-Timer-Signature':btoa(String.fromCharCode(...new Uint8Array(signature)))}});
 if(result.status!==204)throw Error('ALERT_TIMER_FAILED');
}};
