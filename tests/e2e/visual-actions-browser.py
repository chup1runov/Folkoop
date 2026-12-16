"""FK-WEB-015. Real controls, local illustrative data, no external traffic."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
base=os.getenv('BASE_URL','http://127.0.0.1:4685/')
assert urlparse(base).hostname in ['localhost','127.0.0.1']
out=Path(os.getenv('QA_OUTPUT','qa-output'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=getattr(pw,os.getenv('BROWSER_ENGINE','chromium')).launch()
 for lang,width in [('ru',320),('ru',390),('ar',360),('sv',1366)]:
  c=b.new_context(viewport={'width':width,'height':568 if width==320 else 844},service_workers='block',locale=lang,reduced_motion='reduce')
  c.add_init_script(f"""Object.defineProperty(navigator,'webdriver',{{get:()=>false}});
   localStorage.setItem('folkoop-language','{lang}');localStorage.setItem('folkoop-language-choice-v1','done');""")
  if width in (320,360):c.add_init_script("localStorage.setItem('folkoop-theme-v1','dark')")
  errors=[]
  def guard(r):
   if r.request.method=='GET' and r.request.url.startswith(base):r.continue_()
   else:errors.append(r.request.method);r.abort()
  c.route('**/*',guard)
  p=c.new_page();p.set_default_timeout(4500);l=p.locator
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base)
  def contrast(el):
   ratio=el.evaluate("""el=>{
    const lum=c=>c.match(/[0-9.]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)
    const a=lum(getComputedStyle(el).color)
    while(el && getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)')el=el.parentElement
    const b=lum(getComputedStyle(el).backgroundColor)
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
   }""")
   assert ratio>=4.5,(lang,width,ratio)
  def capture(name):
   p.screenshot(path=str(out/f'{lang}-{width}-{name}.png'))
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(lang,width,name)
  l('[data-browse-near]').click()
  saving=l('.near-benefit')
  expect(saving).to_be_visible()
  contrast(saving)
  capture('near')
  if lang=='ru':
   expect(saving).to_contain_text('157,50 SEK')
   assert saving.bounding_box()['y']+saving.bounding_box()['height']<=l('#mobileContextDock').bounding_box()['y']
  l('[data-together-card][data-kind=project] .near-open').first.click()
  button=l('[data-focus-next-task]')
  expect(button).to_be_visible()
  title=l('.coop-next-step strong').first.inner_text()
  contrast(button)
  capture('step')
  button.click()
  expect(l('[data-coop-section=tasks]')).to_have_attribute('open','')
  expect(l('[data-next-task-row]')).to_be_focused()
  expect(l('[data-next-task-row]')).to_contain_text(title)
  capture('task')
  p.evaluate("location.hash='#/messages'")
  for key in ['direct','groups','chats']:
   link=l('.messages-filter-row [data-subsection=messages-'+key+']')
   link.click()
   expect(link).to_have_attribute('aria-current','true')
  contrast(l('.messages-filter-row [aria-current=true]'))
  capture('messages')
  p.evaluate("location.hash='#/projects'")
  desc=l('.compact-description').first
  expect(desc).to_be_visible()
  contrast(l('[data-together-card] [data-coop=open]').first)
  capture('projects')
  desc.locator('summary').click()
  expect(desc.locator('p')).to_be_visible()
  capture('description')
  l('[data-together-card] [data-coop=open]').first.click()
  expect(l('.coop-summary')).to_be_visible()
  for route,selector in [('center','.center-live-grid'),('people','.mura-person-page-card'),('communities','.mura-community-card'),('settings','#placeCountry'),('me','.demo-profile-card'),('about','.mission')]:
   p.evaluate("location.hash='#/"+route+"'")
   expect(l(selector).first).to_be_visible()
   if route=='settings':
    for control in ['#placeCountry','#navigationStyle']:
     assert l(control).bounding_box()['height']>=44
   capture(route)
  assert not errors,errors
  print('PASS',lang,width,flush=True)
  c.close()
 b.close()
