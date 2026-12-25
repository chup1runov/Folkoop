import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const code=readFileSync('apps/web/email-link.js','utf8');
const id='12345678-1234-4123-a123-123456789abc';
function launch(search,hash='#tgWebAppVersion=8&tgWebAppData=synthetic'){
 let path;
 const context={location:{pathname:'/',search,hash},history:{replaceState(a,b,url){path=url;}},URLSearchParams};
 vm.runInNewContext(code,context);
 return [path,context.FolkoopLaunchView];
}
test('Telegram routing strips launch data, never treats it as an account',()=>{
 assert.deepEqual(launch('?fk_tg=buy_'+id),['/?intro=0#/together/purchase/'+id,'purchase']);
 assert.deepEqual(launch('?fk_tg=deals'),['/?intro=0#/together/deals','deals']);
 assert.deepEqual(launch('?fk_tg=deals&fk_tg=buy_'+id),['/',undefined]);
 assert.deepEqual(launch('?fk_tg=buy_'+id+'%23bad'),['/',undefined]);
 assert.deepEqual(launch('?fk_tg=deals','#error=expired'),['/?intro=0#/me',undefined]);
 assert.deepEqual(launch('','#/city'),[undefined,undefined]);
});
