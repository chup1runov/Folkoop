import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const ctx={};
runInNewContext(await readFile('apps/web/neighborhood.js','utf8'),ctx);
const n=ctx.FolkoopNeighborhood;

test('FK-WEB-013 · action labels exist in all eleven languages',()=>{
 for(const lang of 'ru sv en uk ar fa fi bs ku so es'.split(' ')){
  assert.equal(n.quick(lang).length,20);
  assert(n.quick(lang).every(x=>x.trim()));
  assert(n.controls(lang,false,String).includes('data-near-area'));
 }
});

test('FK-WEB-013 · exact districts and countries, no invented country for untagged locations',()=>{
 const rows=['Olofstorp · Göteborg · SE','Göteborg','Göteborg · FI','Mölndal · SE','','online'].map(s=>n.placeOf(s));
 const groups=n.places(rows,{city:'Göteborg',country:'SE'},'ru');
 const matches=label=>rows.map([...groups.values()].find(x=>x.label===label).matches);
 assert.deepEqual(matches('Olofstorp · Рядом · Göteborg'),[true,false,false,false,false,false]);
 assert.deepEqual(matches('Göteborg · Город'),[true,true,false,false,false,false]);
 assert.deepEqual(matches('Göteborg · FI'),[false,false,true,false,false,false]);
 assert.deepEqual(matches('Страна · SE'),[true,false,false,true,false,false]);
 assert.equal(n.placeOf('Olofstorp').country,'');
 assert.equal(n.placeOf('Olofstorp',true).country,'SE');
 assert.equal(n.placeKey('Гётеборге'),n.placeKey('Gothenburg'));
 assert.equal(n.placeKey('Мёльндале'),n.placeKey('Mölndal'));
 assert.equal(n.placeOf('shop · 123').country,'');
});

test('FK-WEB-013 · only offer an explicit city shortcut, do not expose region or fill any input',()=>{
 assert.equal(n.placeButton('ru',String),'');
 ctx.FolkoopPreferences={location:()=>({city:'Oslo',country:'NO',region:'private'})};
 const tag=n.placeButton('en',String);
 assert.match(tag,/type="button"/);
 assert.match(tag,/Oslo · NO/);
 assert.doesNotMatch(tag,/private|input/);
 ctx.FolkoopPreferences={location:()=>({city:'x'.repeat(120),country:'NO'})};
 assert.equal(n.placeButton('ru',String),'');
});
