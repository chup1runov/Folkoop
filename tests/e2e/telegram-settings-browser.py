"""Local provider and bot states, with all non-local requests blocked."""
import asyncio, json, os
from playwright.async_api import async_playwright, expect
BASE=os.environ.get('BASE_URL','http://127.0.0.1:4507/')
UID='11111111-1111-4111-8111-111111111111'

async def scenario(engine,width):
 browser=await engine.launch()
 try:
  ctx=await browser.new_context(viewport={'width':width,'height':844},service_workers='block')
  await ctx.add_init_script("""localStorage.setItem('folkoop-language','ru');localStorage.setItem('folkoop-language-choice-v1','done');
   localStorage.setItem('folkoop-onboarding-v3','done');sessionStorage.setItem('folkoop-entry-mode-v1','account');""")
  calls=[]; errors=[]; linked=True
  async def respond(r):
   nonlocal linked
   url=r.request.url
   if url.endswith('/network-config.js'):
    return await r.fulfill(content_type='text/javascript',body="globalThis.FolkoopNetworkConfig={enabled:true,serverSession:true,telegramOAuthEnabled:true,telegramLinkEnabled:true,oauthRedirectUrl:'https://folkoop.pages.dev/auth-callback.html',url:'https://abcdefghijklmnopqrst.supabase.co',publishableKey:'sb_publishable_example_for_tests_only'}")
   if '/api/network/session' in url:result={'id':UID,'expiresAt':4102444800000}
   elif '/api/network/' in url:
    if r.request.headers.get('x-folkoop-account')!=UID:errors.append('owner')
    if url.endswith('/telegram'):
     op=r.request.post_data_json['op']; calls.append(op)
     if op=='unlink':linked=False
     elif op not in ('status','oidcStatus'):errors.append(op)
     result={'connected':True} if op=='oidcStatus' else {'linked':linked,'expiresAt':1893456000,'alerts':None}
    elif '/rest/v1/fk_profiles?' in url:result=[dict(id=UID,name='Anna',skills='',about='',listed=False)]
    elif url.endswith('/fk_my_benefits'):result={'history':[],'people':0,'saved':{},'received':0,'earned':None}
    else:result=[]
   elif url.startswith(BASE):return await r.continue_()
   else:return await r.abort()
   await r.fulfill(content_type='application/json',body=json.dumps(result))
  await ctx.route('**/*',respond)
  p=await ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(8000)
  await p.goto(BASE+'?intro=0#/settings')
  box=p.locator('[data-telegram-access]')
  await expect(box).to_contain_text('Вход через Telegram подключён')
  await expect(box).to_contain_text('Бот подключён до')
  await expect(box).to_contain_text('30')
  await box.get_by_role('button',name='Отключить бота',exact=True).click()
  await box.get_by_role('button',name='Отменить').click()
  assert 'unlink' not in calls
  await box.get_by_role('button',name='Отключить бота',exact=True).click()
  await box.get_by_role('button',name='Отключить бота и уведомления').click()
  await expect(box).to_contain_text('Бот не подключён')
  old=calls.count('oidcStatus')
  await p.reload()
  await expect(box).to_contain_text('Вход через Telegram подключён')
  await expect(box).to_contain_text('Бот не подключён')
  assert calls.count('oidcStatus')>old and calls.count('unlink')==1 and not errors,(calls,errors)
  assert await p.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  print(engine.name,width,'PASS status, cancel, bot-only unlink and recheck')
 finally:await browser.close()

async def main():
 async with async_playwright() as pw:
  for engine in (pw.chromium,pw.webkit):
   if os.getenv("BROWSER_ENGINE",engine.name)!=engine.name:continue
   for width in (390,1366):await scenario(engine,width)
asyncio.run(main())
