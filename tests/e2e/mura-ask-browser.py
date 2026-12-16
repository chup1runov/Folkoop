"""Local demo only. All remote requests forbidden."""
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
 for engine in (pw.chromium,pw.webkit):
  browser=engine.launch()
  routes={'Одолжить дрель':'together','Хочу проект':'together','Хочу найти друзей':'center','Встреча':'center','Город':'city','Автобус':'city','Могу помочь':'together','Написать':'messages'}
  for lang,width,phrase in [('ru',390,'Хочу купить кофе'),('sv',320,'köpa kaffe'),('en',1280,'buy coffee')]+[('ru',390,k) for k in routes]:
   ctx=browser.new_context(viewport={'width':width,'height':750},locale=lang,service_workers='block',reduced_motion='reduce')
   ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false});localStorage.setItem('folkoop-language','"+lang+"');localStorage.setItem('folkoop-language-choice-v1','done');")
   p=ctx.new_page()
   errors=[]
   p.on('pageerror',lambda e: errors.append(str(e)))
   base='http://127.0.0.1:4676/'
   def local(r):
    if r.request.method=='GET' and r.request.url.startswith(base):r.continue_()
    elif routes.get(phrase)=='city' and r.request.method=='GET' and r.request.url in (
     'https://opendata-download-metfcst.smhi.se/api/category/snow1g/version/1/geotype/point/lon/11.97/lat/57.71/data.json',
     'https://opendata-download-warnings.smhi.se/ibww/api/version/1/warning.json'):r.abort()
    else:errors.append(r.request.method);r.abort()
   ctx.route('**/*',local)
   p.set_default_timeout(3900)
   p.goto(base)
   p.locator('[data-entry-example=purchase]').wait_for()
   p.locator('.entry-benefits button').nth(3).click()
   p.locator('#folkoopGuideActor').click()
   box=p.locator('[data-mura-ask]')
   field=box.locator('input')
   field.fill(phrase)
   field.press('Enter')
   opts=box.locator('.mura-options button')
   if phrase in routes:
    summary=box.locator('.mura-options summary')
    if summary.count():summary.click()
    opts.first.click()
    p.wait_for_function("() => JSON.parse(localStorage.getItem('folkoop-mura-map-v1')).last.story === '"+dict(zip(routes,['resource','project','people','events','city-services','city-transport','offer','direct']))[phrase]+"'")
    if routes[phrase]=="city":p.wait_for_timeout(900)
    assert not errors,errors
    print(engine.name,phrase,'passed',flush=True)
    ctx.close()
    continue
   # An exact match keeps the unrelated teaching story folded until requested.
   summary=box.locator('.mura-options summary')
   if summary.count():summary.click()
   if lang=='ru':assert 'дров' in opts.first.inner_text()
   expect(opts).to_have_count(2)
   assert box.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
   opts.last.click()
   expect(p.locator('#accountSearchInput')).to_have_value(phrase.split()[-1])
   p.keyboard.press('Escape')
   p.locator('#folkoopGuideActor').click()
   expect(field).to_have_value('')
   field.fill(phrase)
   field.press('Enter')
   if summary.count():summary.click()
   opts.first.click()
   expect(p.locator('[data-volume-saving]').first).to_be_visible()
   assert not errors,errors
   print(engine.name,lang,width,'passed',flush=True)
   ctx.close()
  browser.close()
