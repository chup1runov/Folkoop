import test from 'node:test';
import assert from 'node:assert/strict';
import {extractSection, parsePlans, fetchOpenPlans} from '../../scripts/sources/fetch-goteborg-open-plans.mjs';

test('Göteborg open-plan section tolerates markup and entities inside headings', () => {
  const html = `
    <main>
      <h2>Planer <span>öppna</span> för&nbsp;synpunkter</h2>
      <article>
        <a href="/plan/example">Centrum - Exempel på detaljplan för blandstad</a>
        <p>Synpunkter tas emot till och med 2099-12-31</p>
        <p>Planen är ute på samråd.</p>
      </article>
      <h2>Byggs <em>just</em> nu</h2>
      <a href="/bygg/example">Detta ska inte ingå</a>
    </main>`;

  const section = extractSection(html);
  assert.match(section, /Centrum - Exempel/);
  assert.doesNotMatch(section, /Detta ska inte ingå/);

  const items = parsePlans(section, '2099-01-01');
  assert.equal(items.length, 1);
  assert.equal(items[0].deadline, '2099-12-31');
  assert.ok(items[0].sourceUrl.includes('goteborg.se/plan/example'));
});

test('Göteborg open-plan section still accepts plain-text headings', () => {
  const html = '<h2>Planer öppna för synpunkter</h2><p>samråd</p><h2>Markanvisningar</h2>';
  const section = extractSection(html);
  assert.match(section, /Planer öppna för synpunkter/);
  assert.doesNotMatch(section, /Markanvisningar/);
});

const path = '/wps/portal/start/goteborg-vaxer/sa-planeras-staden/plan-och-byggprojekt';
const link = n => path + '?projectId=00000000-0000-4000-8000-00000000000' + n;
const card = n => `<div class="c-card">
  <h3><a href="${link(n)}">Exempel ${n}</a></h3>
  <span>Öppen för synpunkter</span>
  <dl><dt>Stadsområden</dt><dd>Centrum</dd>
  <dt>Aktuell status</dt><dd>${n === 1 ? 'Samråd' : 'Granskning'}</dd></dl>
</div>`;
const grid = (cards, count = 2) => `<output>${count} plan- och byggprojekt</output><section>${cards}</section>`;
const period = range => `<p>Du kan lämna skriftliga synpunkter på förslaget från den ${range}.</p>`;
const detail = (n, range) => `<h1>Exempel ${n}</h1><h2>Öppen för synpunkter</h2>
  ${period(range)}<p>Utställning till och med den 30 december 2099.</p>`;
const first = detail(1, '2 december till och med den 23 december -2099');
const second = detail(2, '25 november – 15 december 2099');
const filtered = grid(card(1) + card(2));

function source({list = filtered, page = second} = {}) {
  const pages = new Map([
    ['/planochbyggprojekt', '<input name="openForComments"/>' + grid(card(3).replace('Öppen för synpunkter', ''), 877)],
    [path + '?openForComments=true', list],
    [link(1), first],
    [link(2), page]
  ]);
  return async url => {
    const {origin, pathname, search} = new URL(url);
    assert.equal(origin, 'https://goteborg.se');
    assert.ok(pages.has(pathname + search));
    return new Response(pages.get(pathname + search));
  };
}

test('filtered projects require explicit comment periods, sort by deadline and expire after the last day', async () => {
  const plans = await fetchOpenPlans(source(), '2099-12-15');
  assert.deepEqual(plans.map(p => [p.title, p.area, p.stage, p.deadline, p.sourceUrl]), [
    ['Exempel 2', 'Centrum', 'Granskning', '2099-12-15', 'https://goteborg.se' + link(2)],
    ['Exempel 1', 'Centrum', 'Samråd', '2099-12-23', 'https://goteborg.se' + link(1)]
  ]);
  assert.equal((await fetchOpenPlans(source(), '2099-12-16')).length, 1);
  assert.deepEqual(await fetchOpenPlans(source(), '2099-12-24'), []);
  const repeated = period('11 november till och med den 22 december 2099');
  const page = '<h1>Exempel 2</h1><h2>Öppen för synpunkter</h2>' + repeated + repeated;
  assert.equal((await fetchOpenPlans(source({page}), '2099-12-15'))[0].deadline, '2099-12-22');
});

test('reject incomplete, empty, unmarked, duplicate and unofficial filtered projects', async () => {
  for (const list of [
    '', grid('', 0), grid(card(1)), grid(card(1) + card(1)),
    filtered.replace('Öppen för synpunkter', ''), filtered.replace('Samråd', 'Färdigställt'),
    filtered.replace(link(2), 'https://example.org' + link(2)),
    filtered.replace(link(2), 'https://user@goteborg.se' + link(2)),
    filtered.replace(link(2), '/unrelated')
  ]) await assert.rejects(fetchOpenPlans(source({list})), /OPEN_PLANS_PARSE_MISMATCH/);
});

test('one mismatched, invalid or ambiguous detail aborts the whole feed', async () => {
  for (const page of [
    first, second.replace('Öppen för synpunkter', 'Tidigare samråd'),
    second.replace('15 december 2099', '31 februari 2099'),
    second.replace('15 december 2099', '15 december'),
    second + period('25 november – 16 december 2099'),
    second.replace('lämna skriftliga synpunkter', 'se utställningen')
  ]) await assert.rejects(fetchOpenPlans(source({page})), /OPEN_PLANS_PARSE_MISMATCH/);
});

test('card boundaries exclude trailing navigation and require one project link', async () => {
  const list = grid(card(1) + card(2) + '<a href="/more">More</a>');
  assert.equal((await fetchOpenPlans(source({list}), '2099-12-15')).length, 2);
  const extra = filtered.replace('<dl>', '<a href="/other">Other</a><dl>');
  await assert.rejects(fetchOpenPlans(source({list:extra})), /OPEN_PLANS_PARSE_MISMATCH/);
});

test('skip an unmarked result only when its matching detail has no open period', async () => {
  const list = grid(card(1) + card(2).replace('Öppen för synpunkter', ''));
  const page = '<h1>Exempel 2</h1><p>Granskning avslutad</p>';
  const items = await fetchOpenPlans(source({list,page}), '2099-12-15');
  assert.deepEqual(items.map(item=>item.title), ['Exempel 1']);
  await assert.rejects(fetchOpenPlans(source({list,page:'<h1>Other</h1>'})), /OPEN_PLANS_PARSE_MISMATCH/);
});

test('reviewed city list expires and a short year needs corroboration', async () => {
  const {reviewedPlans} = await import('../../scripts/sources/fetch-goteborg-open-plans.mjs');
  const now=Date.parse('2026-12-16T19:28:00Z');
  assert.equal(reviewedPlans(now).items.length,4);
  assert.equal(reviewedPlans(now+86400000),null);
  assert.equal(reviewedPlans(now-1),null);
  const page=detail(2,'16 december till den 9 februari - 27');
  await assert.rejects(fetchOpenPlans(source({page})),/OPEN_PLANS_PARSE_MISMATCH/);
  const items=await fetchOpenPlans(source({page:page+'<p>9 februari 2027</p>'}),'2026-12-16');
  assert.equal(items[0].deadline,'2027-02-09');
});

test('unmarked details with expired written periods do not poison other open plans',async()=>{
  const list=grid(card(1)+card(2).replace('Öppen för synpunkter',''));
  const page='<h1>Exempel 2</h1><h2>Vad händer just nu?</h2>'+period('25 november – 15 december 2099');
  assert.deepEqual((await fetchOpenPlans(source({list,page}),'2099-12-16')).map(x=>x.title),['Exempel 1']);
  await assert.rejects(fetchOpenPlans(source({list,page}),'2099-12-15'),/OPEN_PLANS_PARSE_MISMATCH/);
  const errors=[];
  const onlyChecked=await fetchOpenPlans(source({list,page}),'2099-12-14',errors);
  assert.equal(errors.length,1);
  assert.deepEqual(onlyChecked.map(x=>x.title),['Exempel 1']);
});

test('all unmarked projects need independent proof of expiration, including the last day',async()=>{
 const list=grid(card(2).replace('Öppen för synpunkter',''),1);
 const closed=second.replace('<h2>Öppen för synpunkter</h2>','');
 const read=(page,today='2099-12-16')=>fetchOpenPlans(source({list,page}),today);
 assert.deepEqual(await read(closed),[]);
 await assert.rejects(read(closed,'2099-12-15'),/OPEN_PLANS_PARSE_MISMATCH/);
 await assert.rejects(read('<h1>Exempel 2</h1>'),/OPEN_PLANS_PARSE_MISMATCH/);
 await assert.rejects(read(second),/OPEN_PLANS_PARSE_MISMATCH/);
});

test('marked city projects can place written dates in details outside the open heading',async()=>{
 const page='<h1>Exempel 2</h1><h2>Öppen för synpunkter</h2>Du kan lämna skriftliga synpunkter på förslaget. <h2>Aktuellt</h2>'+
 period('16 december till och med den 2 februari -27')+'Möte 19 januari 2027.';
 const read=(page,today='2026-12-26')=>fetchOpenPlans(source({list:grid(card(2),1),page}),today);
 assert.equal((await read(page))[0].deadline,'2027-02-02');
 assert.equal((await read(page,'2027-02-02')).length,1);
 for(const bad of [page.replace('16 december','32 december'),page.replace('-27','-28'),page+period('17 december till den 3 februari -27')])
  await assert.rejects(read(bad),/MISMATCH/);
});
