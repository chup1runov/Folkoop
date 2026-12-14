"""FK-WEB-010. Exercise the purchase feed in Mura's account, local GETs only."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
BASE=os.getenv('BASE_URL','http://127.0.0.1:4588/')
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
  el('[data-entry-example=purchase]').click()
  el('[data-mura-fold]').click()
  el('[data-onboarding=skip]').click()
  el('[data-coop=back]').click()
  el('.deals-link').click()
  cards=el('[data-deal]')
  action=lambda a:el('[data-deal-action="'+a+'"]')
  pick=lambda a,k:el('[data-deal-action="'+a+'"][data-value="'+k+'"]')
  def first(suffix):
   expect(cards.first).to_have_attribute('data-deal','00000000-0000-4000-8000-000000000'+suffix)
  expect(cards).to_have_count(3)
  first('680')
  expect(cards.first.locator('progress')).to_have_attribute('value','19000')
  expect(cards.first.locator('progress')).to_have_attribute('max','20000')
  expect(el('html')).to_have_attribute('data-theme',theme)
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
  assert el('[data-deals]').evaluate("e=>[e,...e.querySelectorAll('button,strong,bdi,h2,summary')].every(x=>x.scrollWidth<=x.clientWidth+1)")
  assert cards.first.evaluate("""e=>{
   const a=document.querySelector('#folkoopGuideActor'), b=e.getBoundingClientRect();
   if(!a||!a.offsetWidth)return true;
   const r=a.getBoundingClientRect();
   return r.right<=b.left || r.left>=b.right || r.bottom<=b.top || r.top>=b.bottom;
  }""")
  if lang=='ru':
   assert el('.deal-picks').evaluate("""e=>[...e.children].every(b=>{
    const r=document.createRange(); r.selectNodeContents(b); return r.getClientRects().length===1
   })""")
  p.screenshot(path=str(OUT/f'{lang}-{width}-{theme}.png'))
  el('.deal-options summary').focus()
  p.keyboard.press('Enter')
  expect(el('.deal-options details p')).to_be_visible()
  pick('topic','garden').click()
  first('681')
  pick('order','closest').click()
  first('680')
  pick('order','discount').click()
  first('681')
  action('near').click()
  expect(cards).to_have_count(2)
  first('680')
  action('near').click()
  action('save').first.click()
  expect(action('save').first).to_have_attribute('aria-pressed','true')
  action('hide').first.click()
  expect(cards).to_have_count(2)
  el('[data-deal-hidden] summary').click()
  action('restore').click()
  first('681')
  if lang=='ru':
   p.reload()
   expect(pick('topic','garden')).to_have_attribute('aria-pressed','true')
   expect(action('save').first).to_have_attribute('aria-pressed','true')
   expect(pick('order','discount')).to_have_attribute('aria-pressed','true')
  el('[data-from-deals]').first.click()
  expect(el('[data-volume-pricing]')).to_be_visible()
  el('[data-coop=back]').click()
  first('681')
  el('[data-deals-back]').click()
  expect(el('.deals-link')).to_be_visible()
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
