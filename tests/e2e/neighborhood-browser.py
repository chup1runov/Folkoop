"""FK-WEB-011. Local, read-only journey through the illustrated home and mixed feed."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
BASE=os.getenv('BASE_URL','http://127.0.0.1:4589/')
assert urlparse(BASE).hostname in ('127.0.0.1','localhost','::1')
OUT=Path(os.getenv('QA_OUTPUT','qa-output'));OUT.mkdir(parents=True,exist_ok=True)

def check(browser,lang,width,height,theme):
 ctx=browser.new_context(viewport={'width':width,'height':height},locale=lang,service_workers='block',reduced_motion='reduce')
 errors=[];writes=[]
 def local(r):
  if r.request.method not in ('GET','HEAD'):writes.append(r.request.method)
  if r.request.url.startswith(BASE) and r.request.method in ('GET','HEAD'):r.continue_()
  else:r.abort()
 ctx.route('**/*',local)
 ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false});localStorage.setItem('folkoop-language','"+lang+"');localStorage.setItem('folkoop-language-choice-v1','done');localStorage.setItem('folkoop-theme-v1','"+theme+"');")
 p=ctx.new_page();p.set_default_timeout(6000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 el=p.locator
 try:
  p.goto(BASE)
  def fits():
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
  def shot(name):
   fits()
   if lang in ('ru','sv','ar'):
    p.screenshot(path=str(OUT/f'{lang}-{width}-{theme}-{name}.png'))
  expect(el('[data-entry-example]')).to_have_count(3)
  expect(el('[data-entry="email"]')).to_be_hidden()
  expect(el('.tile-purchase bdi')).to_contain_text('SEK')
  expect(el('[data-entry=guest]')).to_be_visible()
  p.evaluate("document.fonts.ready")
  shot('entry')
  original=el('.tile-purchase bdi').inner_text()
  for key,expected in [('save','purchase resource project'),('things','resource need purchase'),('people','people communities project'),('projects','project offer communities')]:
   button=el('[data-interest='+key+']')
   button.click()
   expect(button).to_have_attribute('aria-pressed','true')
   expect(el('[data-interest][aria-pressed=true]')).to_have_count(1)
   matches=el('.entry-match')
   assert matches.evaluate_all('xs=>xs.map(x=>x.dataset.entryExample)')==expected.split()
   assert matches.evaluate_all('xs=>xs.every(x=>x.scrollWidth<=x.clientWidth+1&&x.innerText.trim()&&!x.innerText.includes("undefined"))')
   expect(el('[data-entry=email]')).to_be_hidden()
   expect(el('[data-browse-near]')).to_be_visible()
   if key=='save':assert original in matches.first.inner_text()
   fits()
  el('[data-interest=all]').click()
  expect(el('.tile-purchase bdi')).to_have_text(original)
  el('[data-browse-near]').click()
  q=el('[data-near-query]')
  expect(q).to_be_visible()
  expect(el('#onboarding')).to_be_hidden()
  visible=el('[data-together-card]:visible')
  expect(visible).to_have_count(12)
  assert visible.evaluate_all("a=>a.slice(0,3).map(e=>e.dataset.kind)")==['purchase','resource','project']
  assert el('.near-filters button').evaluate_all("aa=>aa.length===6&&aa.every(x=>x.scrollWidth<=x.clientWidth+1&&x.getBoundingClientRect().height>=44)")
  shot('mixed')
  order=visible.evaluate_all('xs=>xs.map(x=>x.dataset.photoItem)')
  menu=el('.near-find [data-smart-feed]')
  menu.click()
  el('[data-smart-feed=food]').click()
  expect(el('[data-smart-feed=on]')).to_have_attribute('aria-pressed','true')
  expect(visible.first.locator('.feed-reason')).to_be_visible()
  if lang=='ru':expect(visible.first).to_contain_text('Кофе')
  assert el('.near-find').evaluate("e=>e.scrollWidth<=e.clientWidth+1")
  fits()
  el('[data-smart-feed=food]').click()
  el('[data-smart-feed=off]').click()
  menu.click()
  assert order==visible.evaluate_all('xs=>xs.map(x=>x.dataset.photoItem)')
  if width<760:
   strip=el('.near-filters')
   row=strip.bounding_box()['height']
   assert row<=48, row
   toggle=el('.near-expand-kinds')
   toggle.click()
   expect(toggle).to_have_attribute('aria-expanded','true')
   assert el('.near-filters').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
   toggle.click()
   expect(toggle).to_have_attribute('aria-expanded','false')
   assert abs(strip.bounding_box()['height']-row)<=1
   if lang=='ru':
    y=visible.first.bounding_box()['y']
    assert y <= (250 if width>=360 else height/2), (width,height,y)
  el('[data-near-more]').click()
  assert visible.count()>12
  for kind in ('purchase','need','offer','project','resource'):
   el('[data-together-kind='+kind+']').click()
   assert visible.count()>0 and visible.evaluate_all('aa=>aa.every(x=>x.dataset.kind==="'+kind+'")')
   expect(el('.near-paths')).to_be_hidden()
  q.fill('no-fixture-482916')
  expect(el('[data-near-empty]')).to_be_visible()
  expect(visible).to_have_count(0)
  el('[data-near-reset]').click()
  expect(q).to_be_focused()
  expect(visible).to_have_count(12)
  el('[data-together-kind=resource]').click()
  q.fill(' oLOFstorp ')
  expect(visible.first).to_have_attribute('data-kind','resource')
  visible.first.locator('button').click()
  expect(el('[data-peer-match]')).to_be_visible()
  el('[data-coop=back]').click()
  expect(q).to_have_value(' oLOFstorp ')
  expect(el('[data-together-kind=resource]')).to_have_attribute('aria-pressed','true')
  expect(el('#onboarding')).to_be_hidden()
  p.reload()
  expect(q).to_be_visible()
  expect(el('#onboarding')).to_be_hidden()
  expect(el('[data-net=logout]:visible')).to_have_count(0)
  if lang in ('ru','sv','ar'):
   el('.near-paths [href="#/center"]').click()
   expect(el('.center-live-grid')).to_be_visible()
   shot('center')
   el('.center-local-card summary').click()
   expect(el('.center-local-card p').first).to_be_visible()
   el('.center-local-card summary').click()
   el('.center-about summary').click()
   expect(el('.center-about h3').first).to_be_visible()
   el('[data-center-route=people] a').click()
   expect(p).to_have_url(BASE+'#/people')
   p.goto(BASE+'#/me')
   expect(el('.demo-profile-card')).to_be_visible()
   expect(el('#accountStories')).to_be_visible()
   assert el('#accountStories').evaluate("e=>e.getBoundingClientRect().bottom<=document.querySelector('.demo-profile-card').getBoundingClientRect().top+1 && e.getBoundingClientRect().top<innerHeight/3")
   el('.near-profile-route a').click()
   expect(q).to_be_visible()
   p.goto(BASE+'#/settings')
   el('#workspace [data-mobile-action=exitmura]').click()
   expect(el('[data-entry=email]')).to_be_visible()
   expect(el('[data-browse-near]')).to_be_hidden()
   fits()
  assert not errors and not writes,(errors,writes)
  print('PASS',lang,width,height,theme)
 except Exception:
  print('ERROR',lang,width,errors)
  p.screenshot(path=str(OUT/'failure.png'))
  raise
 finally:ctx.close()

with sync_playwright() as pw:
 browser=getattr(pw,os.getenv('BROWSER_ENGINE','chromium')).launch()
 for lang in 'ru sv en uk ar fa fi bs ku so es'.split():
  check(browser,lang,390,844,'dark' if lang in ('sv','ar') else 'light')
 check(browser,'ru',320,568,'dark')
 check(browser,'ru',1366,800,'light')
 browser.close()
