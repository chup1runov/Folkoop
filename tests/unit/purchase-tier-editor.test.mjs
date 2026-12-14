import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const listeners={};
const ctx=vm.createContext({document:{addEventListener(key,handler){listeners[key]=handler;}}});
vm.runInContext(readFileSync('apps/web/network-tier-editor.js','utf8'),ctx);
const {render,read,validate}=ctx.FolkoopTierEditor;
const plain=object=>JSON.parse(JSON.stringify(object));
const sample=(quantity,price)=>({min_quantity:quantity,unit_price:price});
const base={unitPrice:'45',minQuantity:'10',availableQuantity:'100',unit:'kg',currency:'SEK'};
const example=[sample('25','38'),sample('50','32'),sample('100','25')];

// Fake just the form controls read by the editor. Browser tests exercise
// actual native disclosure, input handling, removal and network submission.
function fixture(tiers=example,terms={}){
 let focused=null;
 function control(value){
  return {value,focus(){focused=this;},scrollIntoView(){},setAttribute(key,v){this[key]=v;},removeAttribute(key){delete this[key];}};
 }
 const fields=Object.fromEntries(Object.entries({...base,...terms}).map(([k,v])=>[k,control(v)]));
 const controls=Object.values(fields);
 const rows=tiers.map(t=>{
  const qty=control(t.min_quantity),price=control(t.unit_price);
  controls.push(qty,price);
  return {qty,price,querySelector:s=>({'[data-tier-min]':qty,'[data-tier-price]':price})[s]};
 });
 const error={hidden:true},status={},summary=control(''),editor={
  open:false,dataset:{tierLang:'en',tierUnit:'kg'},
  querySelector:s=>({'[data-tier-error]':error,'[data-tier-preview]':status,summary})[s],
  querySelectorAll:s=>s==='[data-tier-row]'?rows:[]
 };
 const form={id:'netPurchaseOffer',elements:fields,
  querySelector:s=>s==='[data-tier-editor]'?editor:null,
  querySelectorAll:s=>s==='[data-tier-row]'?rows:controls.filter(c=>c['aria-describedby']==='netTierError')
 };
 return {form,editor,rows,error,status,summary,get focus(){return focused;}};
}

test('flat-rate offers remain possible and unused controls stay folded',()=>{
 const x=fixture([]);
 assert.deepEqual(plain(validate(x.form,'en')),[]);
 assert.deepEqual(plain(validate({querySelector:()=>null},'en')),[]);
 assert.match(render('ru',base),/data-tier-editor[^>]*><*\s*<summary>Оптовые цены/);
 assert.doesNotMatch(render('ru',base),/ open>|data-tier-row role=/);
 assert.equal(x.status.hidden,true);
});
test('editing an existing offer retains tiers, count and the last rate at the correct quantity',()=>{
 const html=render('en',{...base,priceTiers:example});
 assert.match(html,/data-tier-editor[^>]* open>/);
 assert.match(html,/data-tier-count>3 \/ 8/);
 assert.equal(html.match(/data-tier-row role=/g).length,3);
 assert.match(html,/From 100 kg · 25 SEK · Less per unit 20 SEK/);
 const x=fixture();
 assert.deepEqual(plain(read(x.form)),example);
 assert.deepEqual(plain(validate(x.form,'en')),[sample(25,38),sample(50,32),sample(100,25)]);
 assert.equal(x.status.hidden,false);
 assert.equal(x.focus,null);
});
test('mobile decimal commas and local digits normalize only on submit, never by changing a draft',()=>{
 const raw=[sample('10,001','44,99'),sample('١١٫٠٢','٤٤٫٥'),sample('۹۹٫۹۹۹','.5')];
 const x=fixture(raw);
 assert.deepEqual(plain(validate(x.form,'ar')),[sample(10.001,44.99),sample(11.02,44.5),sample(99.999,.5)]);
 assert.deepEqual(plain(read(x.form)),raw);
 const z=fixture([sample('0.002','0.01')],{minQuantity:'0.001',unitPrice:'0.03',availableQuantity:''});
 assert.deepEqual(plain(validate(z.form,'en')),[sample(.002,.01)]);
 assert.match(z.status.textContent,/0.02 SEK/);
});
test('invalid quantities, prices and incomplete rows point to the exact field and never silently disappear',()=>{
 for(const qty of ['',0,-3,10,101,10.1234,'12.',NaN,'1e2','10.00.1','1 0','1000000001']){
  const x=fixture([sample(qty,'44')]);
  assert.equal(validate(x.form,'en'),null);
  assert.equal(x.editor.open,true);
  assert.equal(x.focus,x.rows[0].qty);
  assert.equal(x.focus['aria-invalid'],'true');
  assert.equal(x.error.hidden,false);
  assert.equal(x.status.hidden,true);
 }
 for(const price of ['',0,-1,'1.111','10,2.1','2e1',45,46,Infinity]){
  const x=fixture([sample(25,price)]);
  assert.equal(validate(x.form,'ru'),null);
  assert.equal(x.focus,x.rows[0].price);
 }
});
test('thresholds increase strictly while prices decrease strictly, errors and previews refresh during editing',()=>{
 const x=fixture([sample(25,30),sample(25,29)]);
 assert.equal(validate(x.form,'en'),null);
 assert.equal(x.focus,x.rows[1].qty);
 x.rows[1].qty.value='27';
 x.rows[1].price.value='30';
 assert.equal(validate(x.form,'en'),null);
 assert.equal(x.focus,x.rows[1].price);
 assert.match(x.error.textContent,/Lower the price/);
 x.rows[1].price.value='23';
 listeners.input({target:{form:x.form}});
 assert.equal(x.error.hidden,true);
 assert.equal(x.rows[1].price['aria-invalid'],undefined);
 assert.match(x.status.textContent,/From 27 kg · 23 SEK/);
 x.form.elements.availableQuantity.value='26';
 listeners.input({target:{form:x.form}});
 assert.equal(x.status.hidden,true);
 assert.match(x.error.textContent,/available quantity/);
});
test('stock bounds, base fields, maximum number of extra tiers and unlimited stock',()=>{
 for(const [key,value] of [['minQuantity','0'],['availableQuantity','8'],['unitPrice','-1']]){
  const x=fixture(example,{[key]:value});
  assert.equal(validate(x.form,'en'),null);assert.equal(x.focus,x.form.elements[key]);
 }
 const full=Array.from({length:8},(_,i)=>sample(11+i,44-i));
 assert.equal(validate(fixture(full).form,'en').length,8);
 assert.match(render('en',{...base,priceTiers:full}),/data-tier-add disabled/);
 assert.equal(validate(fixture([...full,sample(19,31)]).form,'en'),null);
 const max=fixture([sample('1000000000','1')],{availableQuantity:''});
 assert.equal(validate(max.form,'en')[0].min_quantity,1e9);
});
test('technical locale coverage and escaped edits include AR/FA. Language quality is unreviewed',()=>{
 const titles=new Set();
 for(const lang of 'ru en sv uk es fi bs ar fa so ku'.split(' ')){
  const html=render(lang,{...base,unit:'<svg>',priceTiers:example});
  titles.add(html.match(/<summary>([^<]*)/)[1]);
  assert.match(html,/&lt;svg&gt;/);
  assert.doesNotMatch(html,/<svg>|undefined|NaN|\[object/);
  const x=fixture([sample(11,99)]);
  assert.equal(validate(x.form,lang),null);
  assert.ok(x.error.textContent.length>8);
 }
 assert.equal(titles.size,11);
 assert.doesNotMatch(render('__proto__',{...base,priceTiers:[sample('"><script>','<img>')]}),/<script>|<img>/);
});
