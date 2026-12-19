import test from 'node:test';
import assert from 'node:assert/strict';
import {requirePagesRelease} from '../../scripts/ci/require-pages-release.mjs';
import {readFile} from 'node:fs/promises';

const sha='a'.repeat(40),other='b'.repeat(40);
const local={revision:sha,version:'0.41.0',buildId:'1'.repeat(20),commonId:'2'.repeat(20)};
const github={...local,buildId:local.commonId};
const worker="const BUILD_ID='"+github.buildId+"';";
function mock(sequence,attempts=1){
 const requests=[];
 return {attempts,requests,sleep:async()=>{},fetch:async(url,options)=>{
  requests.push({url,options});
  const data=sequence.shift();
  if(data===null)return new Response('missing',{status:404});
  return typeof data==='string'?new Response(data):Response.json(data);
 }};
}
test('Cloudflare waits for the same tested static shell, including first rollout and stale worker',async()=>{
 const options=mock([null,{...github,revision:other},github,'old',github,worker],4);
 await requirePagesRelease(local,sha,options);
 assert.equal(options.requests.length,6);
 for(const {url,options:o} of options.requests){
  assert.match(url,/^https:\/\/chup1runov\.github\.io\/Folkoop\/(release\.json|sw\.js)\?check=/);
  assert.equal(o.redirect,'error');assert.equal(o.cache,'no-store');
 }
});
test('failed or unrelated CI and a mismatched public build cannot advance Cloudflare',async()=>{
 for(const data of [[null],['not json'],[{...github,revision:other}],[github,'stale worker']]){
  await assert.rejects(requirePagesRelease(local,sha,mock(data)),/did not publish/);
 }
 for(const change of [{commonId:local.buildId},{buildId:local.buildId},{version:'0.40.0'}]){
  await assert.rejects(requirePagesRelease(local,sha,mock([{...github,...change},worker])),/Different public shells/);
 }
 await assert.rejects(requirePagesRelease(local,other,mock([])),/Invalid local/);
});
test('the SQL and published site checks both guard the Cloudflare production command',async()=>{
 const source=await readFile('scripts/build/build-production.mjs','utf8');
 assert.match(source,/await requireDatabaseCheck\(\)/);
 assert.match(source,/if\(process.env.CF_PAGES==='1'\)[\s\S]+await requirePagesRelease\(release,process.env.CF_PAGES_COMMIT_SHA\)/);
 const workflow=await readFile('.github/workflows/pages.yml','utf8');
 assert.match(workflow,/needs: \[validate, webkit, database\]/);
});
