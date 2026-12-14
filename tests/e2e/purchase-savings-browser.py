"""FK-WEB-009. Exercise the private page in Mura's account, local GETs only."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
BASE=os.getenv('BASE_URL','http://127.0.0.1:4587/')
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
  p.goto(BASE+'#/me')
  el('.savings-link').click()
  expect(el('[data-savings-total=next] strong')).to_be_visible()
  expect(el('[data-savings-total=received] strong')).to_have_text('—')
  if lang=='ru':expect(el('[data-savings-total=next] strong')).to_have_text('157,50 SEK')
  expect(el('[data-savings-item=next] progress')).to_have_attribute('value','6000')
  expect(el('[data-savings-item=next] progress')).to_have_attribute('max','8000')
  expect(el('#accountStories,.private-device-space:visible,#netLogin:visible')).to_have_count(0)
  expect(el('html')).to_have_attribute('data-theme',theme)
  assert el('[data-savings-item]').count()==1
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
  assert el('[data-savings]').evaluate("e=>[e,...e.querySelectorAll('button,strong,bdi,h2,h3')].every(x=>x.scrollWidth<=x.clientWidth+1)")
  assert el('[data-savings-item]').evaluate("""e=>{
   const a=document.querySelector('#folkoopGuideActor'), b=e.getBoundingClientRect();
   if(!a||!a.offsetWidth)return true;
   const r=a.getBoundingClientRect();
   return r.right<=b.left || r.left>=b.right || r.bottom<=b.top || r.top>=b.bottom;
  }""")
  p.screenshot(path=str(OUT/f'{lang}-{width}-{theme}.png'))
  el('[data-savings] summary').focus()
  p.keyboard.press('Enter')
  expect(el('[data-savings] details p').first).to_be_visible()
  el('[data-savings-item]').click()
  expect(el('[data-volume-pricing]')).to_be_visible()
  el('[data-coop=back]').click()
  el('.savings-link').click()
  expect(el('[data-savings-item]')).to_be_visible()
  el('.savings-top a').click()
  expect(el('.demo-profile-card')).to_be_visible()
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
