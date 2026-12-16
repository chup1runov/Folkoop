"""Mura purchase overview, read-only, desktop/mobile."""
import asyncio,os,shutil
from pathlib import Path
from playwright.async_api import async_playwright,expect
BASE=os.getenv('BASE_URL','http://127.0.0.1:4507/');OUT=Path(os.getenv('QA_OUTPUT','/tmp/folkoop-purchase-journey'));OUT.mkdir(parents=True,exist_ok=True)
async def main():
 async with async_playwright() as pw:
  browser=await pw.webkit.launch() if os.getenv('BROWSER_ENGINE')=='webkit' else await pw.chromium.launch(executable_path=shutil.which('chromium'))
  for width in [390,1366]:
   c=await browser.new_context(viewport={'width':width,'height':844},service_workers='block',locale='ru-RU')
   await c.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false});localStorage.setItem('folkoop-language','ru');localStorage.setItem('folkoop-language-choice-v1','done');")
   await c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE) else r.abort())
   p=await c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   await p.goto(BASE);await p.locator('[data-entry="guest"]').click();await p.get_by_role('button',name='Осмотреться самому',exact=True).click()
   await p.goto(BASE+'#/settings');await p.locator('#appearanceTheme').select_option('dark')
   await p.locator('#mobilePrimaryNav [href="#/together"]').click();await p.locator('[data-coop="open"][data-id="00000000-0000-4000-8000-000000000302"]').click()
   shared=p.locator('[data-shared-progress]');await expect(shared).to_contain_text('вымышленные данные');await expect(shared.locator('[data-shared-key=terms]')).to_have_attribute('data-shared-state','done')
   await shared.locator('.shared-progress-next [data-shared-step]').click();await expect(p.locator('[data-coop-section=purchase-progress]')).to_have_attribute('open','')
   if await shared.locator('.progress-breakdown:not([open])').count():await shared.locator('.progress-breakdown > summary').click()
   await shared.locator('[data-shared-key=consent] summary').click();await shared.locator('[data-shared-key=consent] [data-shared-step]').click()
   await expect(p.locator('[data-coop-section=purchase-progress]')).to_have_attribute('open','')
   assert await p.locator('#networkPanel form:visible').count()==0
   journey=p.locator('[data-purchase-journey]');await expect(journey).to_be_visible();await expect(journey.locator('[aria-current="step"]')).to_have_text('3Согласие')
   await expect(journey).to_contain_text('Место выдачи ещё не согласовано')
   assert '1 окт. 2026' not in await journey.inner_text()
   contrast=await p.locator('.coop-summary-stats').evaluate(r"""el=>{
    const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number);
    const luminance=s=>rgb(s).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    return [...el.querySelectorAll('strong,small')].map(n=>{const a=luminance(getComputedStyle(n).color),b=luminance(getComputedStyle(n.parentElement).backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)});
   }""")
   assert contrast and min(contrast)>=4.5,contrast
   print('PASS dark stat contrast',min(contrast))
   card=p.locator('[data-volume-pricing]')
   await card.evaluate('el=>el.scrollIntoView({block:"center",behavior:"instant"})')
   await p.screenshot(path=str(OUT/f'volume-dark-{width}.png'))
   await card.locator('[data-volume-pick="1"]').click()
   await p.locator('[data-bookmark]').click()
   await expect(p.locator('[data-bookmark]')).to_have_attribute('aria-pressed','true')
   await expect(card.locator('[data-volume-saving]')).to_contain_text('260')
   await p.locator('[data-coop=back]').click()
   shortcut=p.locator('[data-saved-shortcut] button')
   await expect(shortcut).to_have_count(1)
   await shortcut.click()
   await expect(p.locator('[data-bookmark]')).to_have_attribute('aria-pressed','true')
   await p.locator('[data-bookmark]').click()
   await expect(p.locator('[data-bookmark]')).to_have_attribute('aria-pressed','false')
   print('PASS savings, local save, saved shortcut, unsave',width)
   await journey.locator('[data-purchase-jump]').click();await expect(p.locator('[data-coop-section="purchase-progress"]')).to_have_attribute('open','')
   assert await p.locator('#networkPanel form:visible').count()==0
   assert await p.locator('[data-coop-section="purchase-progress"] > summary').evaluate('(el)=>el===document.activeElement')
   await journey.scroll_into_view_if_needed();await p.screenshot(path=str(OUT/f'purchase-{width}.png'))
   assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert not errors,errors
   print('PASS purchase route, disclosure, no demo writes, viewport',width)
   await p.locator('[data-coop=back]').click()
   await p.locator('[data-together-kind="project"]').click()
   await p.locator('[data-coop=open][data-id="00000000-0000-4000-8000-000000000310"]').click()
   shared=p.locator('[data-shared-progress]');await expect(shared).to_contain_text('вымышленные данные')
   await expect(shared).not_to_contain_text('Нужно обновить данные');await shared.locator('.shared-progress-next [data-shared-step]').click();assert await p.locator('#meetingReadinessTitle').evaluate('(n)=>n===document.activeElement')
   for key,target in [('people','.project-readiness'),('room','.project-readiness'),('resources','.project-budget'),('outcome','.meeting-outcome-story')]:
    if await shared.locator('.progress-breakdown:not([open])').count():await shared.locator('.progress-breakdown > summary').click()
    await shared.locator(f'[data-shared-key={key}] summary').click();await shared.locator(f'[data-shared-key={key}] [data-shared-step]').click()
    assert await p.locator(target+' h3').first.evaluate('(n)=>n===document.activeElement'),key
   assert await p.locator('#networkPanel form:visible').count()==0
   print('PASS Mura meeting source jumps',width);await c.close()
  await browser.close()
asyncio.run(main())
