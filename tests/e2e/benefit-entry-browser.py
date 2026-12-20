"""FK-WEB-005 / FK-WEB-006 · No external requests or user accounts. Local shell only."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect

BASE=os.getenv('BASE_URL','http://127.0.0.1:4583/')
assert urlparse(BASE).hostname in ('127.0.0.1','localhost','::1')
OUT=Path(os.getenv('QA_OUTPUT','qa-output'));OUT.mkdir(parents=True,exist_ok=True)
LANGS='ru sv en uk fi es bs ar fa so ku'.split()

def run(browser,lang,kind,w,h):
 c=browser.new_context(viewport={'width':w,'height':h},locale=lang,service_workers='block',reduced_motion="reduce")
 c.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false});localStorage.setItem('folkoop-language','"+lang+"');localStorage.setItem('folkoop-language-choice-v1','done');")
 writes=[];errors=[]
 def restrict(r):
  if r.request.method not in ('GET','HEAD'):writes.append(r.request.method)
  if r.request.url.startswith(BASE) and r.request.method in ('GET','HEAD'):r.continue_()
  else:r.abort()
 c.route('**/*',restrict)
 p=c.new_page();p.set_default_timeout(6000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 try:
  p.goto(BASE);loc=p.locator
  expect(loc('[data-entry-example]')).to_have_count(3)
  expect(loc('[data-entry="email"]')).to_be_hidden()
  assert loc('#folkoopEntryGate').get_attribute('dir')==('rtl' if lang in ('ar','fa') else 'ltr')
  assert loc('.entry-welcome-card').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  assert loc('[data-entry-example]').evaluate_all('xs=>xs.every(e=>e.getBoundingClientRect().height>=44&&e.innerText.length>10)')
  expect(loc('.entry-gap')).to_be_in_viewport()
  expect(loc('.tile-purchase .tile-go')).to_be_in_viewport()
  assert '#' not in loc('.entry-gap').inner_text()
  if lang in ('ru','sv','ar') and kind=='purchase':
   p.screenshot(path=str(OUT/f'{lang}-{w}-entry.png'))
  loc(f'[data-entry-example={kind}]').click()
  expect(loc('#onboarding[data-chat-story=true]')).to_be_visible()
  # Direct examples leave the underlying object readable until help is requested.
  expect(loc('[data-mura-fold]')).to_have_attribute('aria-expanded','false')
  expect(loc('#onboardingCopy')).to_be_hidden()
  loc('[data-mura-fold]').click()
  expect(loc('#onboardingCopy')).to_be_visible()
  expect(loc('#onboardingBody')).not_to_have_attribute('aria-busy','true')
  expect(loc('#muraChatStory [data-mura-answer]')).to_have_count(2)
  assert p.evaluate("sessionStorage.getItem('folkoop-entry-mode-v1')==='guest'")
  expect(loc('#netLogin:visible')).to_have_count(0)
  expect(loc('#networkPanel form:visible')).to_have_count(0)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  choice=loc('#muraChatStory [data-mura-answer=terms]')
  choice.click()
  expect(loc('#muraChatChoice')).to_have_text(choice.inner_text())
  expect(loc('#onboardingBody')).not_to_have_attribute('aria-busy','true')
  before=loc('#onboardingBody').inner_text()
  loc('[data-mura-fold]').click()
  expect(loc('[data-mura-fold]')).to_have_attribute('aria-expanded','false')
  expect(loc('#onboardingCopy')).to_be_hidden()
  assert loc('.onboarding-card').bounding_box()['height']<=66
  loc('[data-mura-fold]').click()
  expect(loc('#onboardingBody')).to_have_text(before)
  if kind=='purchase':
   if w<=760:
    assert loc('.mobile-primary-nav').evaluate("e=>!['transparent', 'rgba(0, 0, 0, 0)'].includes(getComputedStyle(e).backgroundColor)")
    assert loc('.topbar .location').evaluate('e=>e.getBoundingClientRect().top+scrollY>=0')
   p.screenshot(path=str(OUT/f'{lang}-{w}-chat.png'))
   if w>760:
    loc('[data-volume-pick="1"]').click()
    expect(loc('#onboardingCopy')).to_be_hidden()
    expect(loc('[data-volume-pick="1"]')).to_have_attribute('aria-pressed','true')
    loc('[data-volume-pick="0"]').click()
    loc('[data-mura-fold]').click()
    expect(loc('#onboardingBody')).to_have_text(before)
   loc('[data-mura-show-offers]').click()
   expect(loc('#onboardingCopy')).to_be_hidden()
   expect(loc('[data-purchase-comparison] table')).to_be_visible()
   expect(loc('[data-compare-group] td')).to_have_count(2)
   if lang in ('ru','sv','en'):
    def numbers(selector):
     return [''.join(x for x in cell if x.isdigit()) for cell in loc(selector+' td').all_inner_texts()]
    assert numbers('[data-compare-group]')==['5370','5510']
    assert numbers('[data-compare-share]')==['1790','183667']
    assert ''.join(x for x in loc('[data-compare-difference]').inner_text() if x.isdigit())=='4667'
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   if lang in ('ru','sv','ar'):p.screenshot(path=str(OUT/f'{lang}-{w}-suppliers.png'))
   loc('[data-coop-section=compare] summary').click()
   expect(loc('[data-current-round="2"]')).to_be_visible()
   loc('[data-round-changes] summary').click()
   loc('[data-round-history] summary').click()
   expect(loc('[data-closed-round="1"]')).to_be_visible()
   assert loc('[data-round-changes] dd').count()>=6
   loc('[data-purchase-rounds]').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
   if lang in ('ru','sv','ar'):p.screenshot(path=str(OUT/f'{lang}-{w}-history.png'))
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   loc('[data-round-history] summary').click()
   loc('[data-round-changes] summary').click()
   loc('[data-mura-fold]').click()
   expect(loc('#onboardingBody')).to_have_text(before)
   loc('[data-mura-show-price]').click()
   expect(loc('#onboardingCopy')).to_be_hidden()
   card=loc('[data-volume-pricing]')
   expect(card).to_be_focused()
   expect(card.locator('[data-volume-pick]')).to_have_count(2)
   assert card.locator('[data-volume-pick]').evaluate_all('xs=>xs.every(e=>e.getBoundingClientRect().height>=44)')
   assert card.locator('progress').evaluate('e=>e.value===6000&&e.max===8000')
   if lang=='ru':
    expect(card.locator('[data-volume-gap]')).to_contain_text('2 m³')
    expect(card.locator('[data-volume-saving]')).to_contain_text('157,5')
    expect(card.locator('.volume-split')).to_contain_text('37,5')
   if lang in ('ru','sv','ar'):p.screenshot(path=str(OUT/f'{lang}-{w}-volume.png'))
   card.locator('[data-volume-pick="1"]').click()
   expect(card.locator('[data-volume-pick="1"]')).to_have_attribute('aria-pressed','true')
   assert card.locator('progress').evaluate('e=>e.value===6000&&e.max===10000')
   if lang=='ru':
    expect(card.locator('[data-volume-saving]')).to_contain_text('260')
    expect(card.locator('.volume-note')).to_contain_text('Нужен новый раунд')
   card.locator('[data-volume-pick="0"]').click()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   tools=loc('[data-price-tools]')
   tools.locator('[data-price-action=watch]').click()
   price=tools.locator('[data-target-price]')
   price.fill('700')
   expect(tools.locator('[data-price-action=set]')).to_be_disabled()
   price.fill('760')
   expect(tools.locator('[data-price-action=set]')).to_be_enabled()
   if lang in ('ru','sv','ar'):p.screenshot(path=str(OUT/f'{lang}-{w}-watch.png'))
   tools.locator('[data-price-action=set]').click()
   expect(tools.locator('[data-watch-status]')).to_be_visible()
   tools.locator('[data-price-action=watch]').click()
   tools.locator('[data-price-action=cancel]').click()
   expect(tools.locator('[data-watch-status]')).to_have_count(0)
   tools.locator('[data-price-action=friends]').click()
   extra=tools.locator('[data-extra-volume]')
   extra.fill('2')
   expect(tools.locator('[data-friend-line=saving]')).to_be_visible()
   if lang=='ru':expect(tools.locator('[data-friend-line=saving]')).to_contain_text('157,50')
   extra.fill('7')
   expect(tools.locator('[data-friend-line=saving]')).to_have_count(0)
   extra.fill('4')
   if lang=='ru':expect(tools.locator('[data-friend-line=saving]')).to_contain_text('260')
   assert tools.locator('[data-invite-text],[data-price-action=copy],[data-price-action=share]').count()==0
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   if lang in ('ru','sv','ar'):p.screenshot(path=str(OUT/f'{lang}-{w}-friends.png'))
   tools.locator('[data-price-action=friends]').click()
   expect(loc('[data-price-estimate]')).to_be_visible()
   expect(loc('[data-compare-solo]')).to_have_attribute('data-cents','179000')
   loc('[data-price-estimate] summary').click()
   field=loc('[data-compare-solo]'); field.click();field.fill('1900')
   expect(loc('#folkoopEntryGate')).to_be_hidden()
   if lang=='ru':expect(loc('[data-price-difference]')).to_contain_text('110')
   positive=loc('[data-price-difference]').inner_text()
   assert positive.strip()
   field.fill('1690')
   assert loc('[data-price-difference]').inner_text()!=positive
   field.fill('1900')
   field.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
   p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))')
   expect(loc('#onboarding')).to_be_hidden()
   if lang in ('ru','sv','ar'):p.screenshot(path=str(OUT/f'{lang}-{w}-compare.png'))
   field.press('Tab')
   expect(loc('#networkPanel form:visible')).to_have_count(0)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   loc('[data-mura-fold]').click()
   expect(loc('#onboardingBody')).to_have_text(before)
   loc('[data-onboarding=next]').click()
   expect(loc('#onboardingProgress')).to_have_text('9 / 18')
  elif kind=='resource':
   loc('[data-mura-fold]').click()
   expect(loc('[data-peer-match]')).to_have_count(1)
   expect(loc('[data-peer-match]')).to_have_attribute('data-id','00000000-0000-4000-8000-000000000311')
   loc('[data-peer-match]').click()
   expect(loc('[data-peer-match]')).to_have_attribute('data-id','00000000-0000-4000-8000-000000000305')
   loc('[data-peer-match]').click()
   expect(loc('[data-peer-match]')).to_have_attribute('data-id','00000000-0000-4000-8000-000000000311')
   expect(loc('#networkPanel form:visible')).to_have_count(0)
  else:
   expect(loc('#onboardingProgress')).to_have_text('9 / 18')
   loc('[data-onboarding=skip]').click()
   expect(loc('#onboarding')).to_be_hidden()
  assert not errors,errors
  assert not writes,writes
  print('PASS',lang,kind,w,h,flush=True)
 finally:
  c.close()

with sync_playwright() as pw:
 browser=getattr(pw,os.getenv('BROWSER_ENGINE','chromium')).launch()
 for lang in LANGS:
  run(browser,lang,'purchase',390,844)
 for lang,kind,w,h in [('ru','purchase',320,568),('sv','purchase',1280,800),('ru','resource',390,844),('ar','resource',360,800),('ru','project',375,667),('en','project',1280,800)]:
  run(browser,lang,kind,w,h)
 browser.close()
