"""Two isolated browsers, one fake owner. No delivery, uploads or remote accounts."""
import asyncio, os, json
from playwright.async_api import async_playwright,expect
BASE=os.environ.get('BASE_URL','http://localhost:4490/')
UID='11111111-1111-4111-8111-111111111111'

async def scenario(browser):
 state=dict(name='Anna',skills='Text',about='Original',listed=False)
 attempts=[];errors=[];claims=[];failures=[];release=asyncio.Event()
 async def device(width):
  ctx=await browser.new_context(viewport={'width':width,'height':844},service_workers='block')
  await ctx.add_init_script("""localStorage.setItem('folkoop-language','ru');localStorage.setItem('folkoop-language-choice-v1','done');
   localStorage.setItem('folkoop-onboarding-v3','done');sessionStorage.setItem('folkoop-entry-mode-v1','account');""")
  async def respond(r):
   url=r.request.url
   if url.endswith('/network-config.js'):
    return await r.fulfill(content_type='text/javascript',body="globalThis.FolkoopNetworkConfig={enabled:true,serverSession:true,url:'https://abcdefghijklmnopqrst.supabase.co',publishableKey:'sb_publishable_example_for_tests_only'}")
   if '/api/network/session' in url:result={'id':UID,'expiresAt':4102444800000}
   elif '/api/network/' in url:
    if r.request.headers.get('x-folkoop-account')!=UID:errors.append('missing owner check')
    if '/rest/v1/fk_profiles?' in url:result=[dict(id=UID,**state)]
    elif url.endswith('/fk_save_profile_checked'):
     v=r.request.post_data_json;attempts.append(v)
     result=v['p_expected']==state
     if result:state.update({key:v['p_'+key] for key in state})
    elif url.endswith('/fk_sync_cheers'):
     if failures:
      failures.pop()
      return await r.fulfill(status=503,content_type='application/json',body='{}')
     first=not claims;claims.append(width)
     if first:await asyncio.wait_for(release.wait(),15)
     result={'counts':[3,0,0,0,0,0],'fresh':[0] if first else [],'cheers':[{'id':0,'level':2,'at':'2026-12-17T10:00:00Z'}]}
    elif url.endswith('/fk_my_benefits'):result={'history':[],'people':0,'saved':{},'received':0,'earned':None}
    else:result=[]
   elif url.startswith(BASE):return await r.continue_()
   else:return await r.abort()
   await r.fulfill(content_type='application/json',body=json.dumps(result))
  await ctx.route('**/*',respond)
  p=await ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(9000)
  await p.goto(BASE+'?intro=0#/me')
  await expect(p.locator('#netProfile [name=name]')).to_have_value('Anna')
  return p
 a=await device(1366)
 for _ in range(100):
  if claims:break
  await asyncio.sleep(.05)
 assert claims==[1366],claims
 await a.goto(BASE+'?intro=0#/settings')
 await expect(a.locator('.personal-identity')).to_have_count(0)
 release.set()
 b=await device(390)
 await a.goto(BASE+'?intro=0#/me')
 await expect(a.locator('.medal-cheer')).to_be_visible()
 await a.locator('.medal-cheer > button').first.click()
 await b.locator('.my-benefits > summary').click()
 await b.locator('.my-medals > summary').click()
 await b.locator('.cheer-log summary').click()
 await expect(b.locator('.cheer-log')).to_contain_text('Серебро')
 assert await b.locator('.medal-cheer').count()==0
 async def edit(p,value):
  if not await p.locator('.profile-editor[open]').count():await p.locator('.profile-editor > summary').click()
  await p.fill('#netProfile [name=name]',value)
 async def save(p):await p.locator('#netProfile > button').click()
 await edit(b,'Phone')
 await edit(a,'Desktop')
 await save(a)
 await expect(a.locator('.personal-identity')).to_contain_text('Desktop')
 await expect(a.locator('.medal-cheer')).to_have_count(0)
 await save(b)
 draft=b.locator('#netProfile [name=name]')
 await expect(b.locator('#netProfile [role=alert]')).to_contain_text('Desktop')
 await expect(draft).to_have_value('Phone')
 await expect(b.locator('#netProfile > button')).to_be_disabled()
 assert state['name']=='Desktop' and len(attempts)==2
 assert await b.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 await expect(b.locator('#netProfile [role=alert]')).to_be_focused()
 await b.locator('[data-profile-resolve=draft]').click()
 await expect(b.locator('[data-profile-resolve=draft]')).to_have_count(0)
 await expect(draft).to_have_value('Phone')
 assert state['name']=='Desktop'
 await save(b)
 await expect(b.locator('#netStatus')).to_contain_text('Сохранено на сервере')
 assert state['name']=='Phone' and len(attempts)==3
 await edit(a,'Desktop again')
 await save(a)
 await a.locator('[data-profile-resolve=server]').click()
 await expect(a.locator('#netProfile [name=name]')).to_have_value('Phone')
 assert state['name']=='Phone' and len(attempts)==4
 failures.append(503)
 await a.reload()
 await expect(a.locator('#netProfile [name=name]')).to_have_value('Phone')
 await a.wait_for_load_state('networkidle')
 assert not failures
 failures.append(503)
 await a.locator('.my-benefits > summary').click()
 await a.locator('[data-cheer-retry]').click()
 await expect(a.locator('[data-cheer-retry]')).to_have_count(0)
 await a.locator('.my-medals > summary').click()
 await expect(a.locator('.cheer-log summary')).to_be_visible()
 assert not errors,errors
 print('PASS 1366 + 390, late cheer, second-device history, both conflict choices, reload')
async def main():
 async with async_playwright() as pw:
  engine=os.environ.get('BROWSER_ENGINE','chromium')
  browser=await getattr(pw,engine).launch()
  try:await scenario(browser)
  finally:await browser.close()
asyncio.run(main())
