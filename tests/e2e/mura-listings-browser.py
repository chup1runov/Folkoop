"""Loopback only. No account writes, microphone, or live model."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright,expect
base='http://127.0.0.1:4676/'
out=Path(os.environ.get('QA_OUTPUT','qa-output'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 for engine in [pw.chromium,pw.webkit]:
  browser=engine.launch()
  for width,theme in [(390,'dark'),(320,'light'),(1280,'light')]:
   ctx=browser.new_context(viewport={'width':width,'height':750},locale='ru',service_workers='block',reduced_motion='reduce')
   errors=[]
   def guard(r):
    if r.request.method=='GET' and r.request.url.startswith(base):r.continue_()
    else:errors.append(r.request.method);r.abort()
   ctx.route('**/*',guard)
   ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false});localStorage.setItem('folkoop-language','ru');localStorage.setItem('folkoop-language-choice-v1','done');localStorage.setItem('folkoop-theme-v1','"+theme+"')")
   p=ctx.new_page()
   p.on('pageerror',lambda e: errors.append(str(e)))
   p.set_default_timeout(3700)
   p.goto(base)
   p.locator('[data-browse-near]').click()
   p.locator('[data-near-query]').wait_for()
   actor=p.locator('#folkoopGuideActor')
   actor.click()
   chat=p.locator('[data-mura-ask]')
   field=chat.locator('input')
   hits=chat.locator('.mura-listings button')
   def ask(text):
    field.fill(text)
    field.press('Enter')
   ask('Хочу купить кофе')
   expect(chat.locator('.mura-options details button')).to_be_hidden()
   p.screenshot(path=str(out/f'ask-{width}.png'))
   expect(hits.first).to_contain_text('Кофе')
   assert chat.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
   ask('Хочу покупать продукты дешевле')
   expect(hits.first).to_be_visible()
   ask('Купить телескоп')
   expect(hits).to_have_count(0)
   expect(chat.locator('[role=status]')).to_contain_text('совпадений нет')
   ask('Купить кофе или одолжить дрель')
   expect(chat.locator('[role=status]')).to_contain_text('вариант')
   ask('Хочу попрактиковать шведский')
   expect(hits.first).to_contain_text('шведском')
   ask('Одолжить велосипед')
   expect(hits.first).to_contain_text('велосипед')
   chat.get_by_text('Запомнить тему',exact=False).click()
   p.locator('#folkoopHelperClose').click()
   actor.click()
   expect(field).to_have_value('')
   chat.locator('.mura-memory button').first.click()
   expect(hits.first).to_contain_text('велосипед')
   chat.get_by_text('Забыть тему').click()
   ask('Купить дрова')
   hits.first.click()
   expect(p.locator('.coop-summary h2')).to_contain_text('дрова')
   card=p.locator('[data-volume-pricing]')
   plus=card.locator('[data-share-step="1"]')
   minus=card.locator('[data-share-step="-1"]')
   plus.click()
   expect(card.locator('[data-volume-saving]')).to_contain_text('236,25')
   actor.click()
   ask('Сколько я сэкономлю?')
   expect(chat.locator('[role=status]')).to_contain_text('236,25')
   # An underlying preview can change through the keyboard while the modeless chat stays open.
   minus.evaluate('b=>b.click()')
   expect(chat.locator('[role=status]')).to_contain_text('157,50')
   plus.evaluate('b=>b.click()')
   expect(chat.locator('[role=status]')).to_contain_text('236,25')
   chat.get_by_text('Как считали',exact=True).click()
   expect(card.locator('details')).to_have_attribute('open','')
   card.locator('[data-volume-pick="1"]').click()
   expect(card.locator('[data-volume-saving]')).to_contain_text('390')
   for _ in range(3):plus.click()
   expect(plus).to_be_disabled()
   for _ in range(5):minus.click()
   expect(minus).to_be_disabled()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   if width<500:
    p.goto(base+'#/settings')
    p.locator('#workspace [data-mobile-action="exitmura"]').click()
    p.locator('[data-entry=email]').click()
    expect(p.locator('#netLogin')).to_be_visible()
    p.screenshot(path=str(out/f'login-{width}.png'))
    policy=p.locator('#netLogin .pilot-policy')
    if width==390:
     bounds=p.locator('[data-net=localGuest]').bounding_box()
     assert bounds['y']+bounds['height']<=p.locator('#mobileContextDock').bounding_box()['y']
    if policy.count():
     expect(policy.first).to_be_visible()
     ratio=policy.first.evaluate('''box=>{
      function l(c){return c.match(/[0-9.]+/g).slice(0,3).map(n=>n/255).reduce((a,v,i)=>a+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4),0)}
      const bg=l(getComputedStyle(box).backgroundColor);
      return Math.min(...Array.from(box.querySelectorAll('span,a'),el=>{const fg=l(getComputedStyle(el).color);return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)}));
     }''')
     print('consent contrast',ratio,flush=True)
     assert ratio>=4.5
    p.locator('[data-net=localGuest]').click()
    expect(p.locator('[data-action=toggle-my-place-editor]')).to_have_count(1)
    p.screenshot(path=str(out/f'local-{width}.png'))
    p.locator('[data-action=toggle-my-place-editor]').click()
    expect(p.locator('#profileForm')).to_be_visible()
   assert not errors,errors
   print('PASS',engine.name,width,flush=True)
   ctx.close()
  browser.close()
