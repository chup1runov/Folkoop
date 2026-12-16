"""FK-WEB-014. Real controls, local illustrative data, no external traffic."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
base=os.getenv('BASE_URL','http://127.0.0.1:4684/')
assert urlparse(base).hostname in ['localhost','127.0.0.1']
out=Path(os.getenv('QA_OUTPUT','qa-output'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=getattr(pw,os.getenv('BROWSER_ENGINE','chromium')).launch()
 for lang,width in [('ru',390),('ar',320),('sv',1366)]:
  c=b.new_context(viewport={'width':width,'height':844},service_workers='block',locale=lang,reduced_motion='reduce')
  c.add_init_script(f"""Object.defineProperty(navigator,'webdriver',{{get:()=>false}});
   localStorage.setItem('folkoop-language','{lang}');localStorage.setItem('folkoop-language-choice-v1','done');""")
  errors=[]
  def guard(r):
   if r.request.method=='GET' and r.request.url.startswith(base):r.continue_()
   else:errors.append(r.request.method);r.abort()
  c.route('**/*',guard)
  p=c.new_page();p.set_default_timeout(4500);l=p.locator
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base)
  l('[data-browse-near]').click()
  l('[data-together-card][data-kind=project] .near-open').first.click()
  title=l('.coop-summary h2').inner_text()
  l('[data-bookmark]').click()
  expect(l('[data-bookmark]')).to_have_attribute('aria-pressed','true')
  l('[data-mobile-nav=home]').click()
  l('[data-mobile-action=saved]').click()
  dialog=l('.saved-view')
  expect(dialog).to_be_visible()
  expect(dialog).to_contain_text(title)
  dialog.locator('[data-home=openCoop]').click()
  expect(l('.coop-summary h2')).to_have_text(title)
  expect(l('[data-mobile-nav=together]')).to_have_attribute('aria-current','page')
  nav=l('.project-index')
  expect(nav).to_be_visible()
  p.screenshot(path=str(out/f'{lang}-project.png'))
  for section in ['members','tasks']:
   target=l(f'[data-coop-section="{section}"]')
   text=target.locator('summary span').first.inner_text()
   link=nav.locator(f'[data-destination="{section}"]')
   expect(link).to_have_text(text)
   link.locator('xpath=ancestor::details/summary').click()
   link.click()
   expect(target).to_have_attribute('open','')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  assert not errors,errors
  print('PASS',lang,width,flush=True)
  c.close()
 b.close()
