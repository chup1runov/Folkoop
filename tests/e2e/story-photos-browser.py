"""FK-WEB-016. Real controls, local illustrative data, no external traffic."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
base=os.getenv('BASE_URL','http://127.0.0.1:4686/')
assert urlparse(base).hostname in ['localhost','127.0.0.1']
out=Path(os.getenv('QA_OUTPUT','qa-output'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=getattr(pw,os.getenv('BROWSER_ENGINE','chromium')).launch()
 for lang,width,missing in [("ru",320,False),("ru",390,False),("ar",360,False),("sv",1366,False),("ru",390,True)]:
  c=b.new_context(viewport={'width':width,'height':568 if width==320 else 844},service_workers='block',locale=lang,reduced_motion='reduce')
  c.add_init_script(f"""Object.defineProperty(navigator,'webdriver',{{get:()=>false}});
   localStorage.setItem('folkoop-language','{lang}');localStorage.setItem('folkoop-language-choice-v1','done');""")
  if width in (320,360):c.add_init_script("localStorage.setItem('folkoop-theme-v1','dark')")
  errors=[]
  def guard(r):
   if missing and r.request.url.startswith(base) and r.request.url.endswith('.jpg'):
    r.abort()
    return
   if r.request.method=='GET' and r.request.url.startswith(base):r.continue_()
   else:errors.append(r.request.method);r.abort()
  c.route('**/*',guard)
  p=c.new_page();p.set_default_timeout(4500);l=p.locator
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base)
  def capture(name):
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),name
   p.screenshot(path=str(out/f'{lang}-{width}-{missing}-{name}.png'))
  expect(l('[data-entry-example] .story-photo')).to_have_count(3)
  if not missing:
   assert p.evaluate("""async()=>await Promise.all(['scenes','faces'].map(async name=>{
    const img=new Image();img.src='./mura-'+name+'-v1.jpg';await img.decode();return img.naturalWidth
   }))""")==[528,336]
  assert p.evaluate("""()=>{const f=FolkoopNeighborhood.storyPhoto;
   return !f(false,'00000000-0000-4000-8000-000000000002')&&!f(true,'Anna')&&!f(true,'fake-302')}""")
  capture('entry')
  l('[data-browse-near]').click()
  expect(l('.near-list [data-photo=wood]')).to_be_visible()
  expect(l('.near-list .art-purchase svg.scene')).to_be_visible()
  capture('near')
  p.evaluate("location.hash='#/projects'")
  result=l('.draft-grid .story-result')
  expect(result).to_have_count(1)
  expect(result).to_contain_text('11')
  expect(result).to_contain_text('3')
  if width==390:
   third=l('[data-together-card]').nth(2).bounding_box()
   assert third['y']+third['height']<=l('#mobileContextDock').bounding_box()['y']
  capture('projects')
  l('[data-together-card]:has([data-photo=repair]) [data-coop=open]').click()
  expect(l('.coop-summary .story-result')).to_be_visible()
  capture('result')
  p.evaluate("location.hash='#/people'")
  expect(l('.mura-person-page-card .story-photo')).to_have_count(6)
  expect(l('.mura-person-page-card:has([data-photo=omar]) h3')).to_have_text('Omar')
  capture('people')
  p.evaluate("location.hash='#/messages'")
  expect(l('.mura-chat-card:has([data-photo=omar]) h3')).to_contain_text('Omar')
  expect(l('.mura-chat-card [data-photo=plants]')).to_be_visible()
  capture('messages')
  assert not errors,errors
  print('PASS',lang,width,'fallback' if missing else 'images',flush=True)
  c.close()
 b.close()
