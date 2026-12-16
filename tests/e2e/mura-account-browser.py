"""Synthetic account fixture. Nothing is sent to a live account."""
import json
from playwright.sync_api import sync_playwright,expect
base='http://127.0.0.1:4676/'
uid='11111111-1111-4111-8111-111111111111'
owner='22222222-2222-4222-8222-222222222222'
blocked='33333333-3333-4333-8333-333333333333'
def purchase(i,name,user=owner,status='open'):
 return dict(id='77777777-7777-4777-8777-77777777777'+str(i),owner_id=user,kind='purchase',title=name,description='Test',location_text='Göteborg',status=status,unit='kg',target_quantity=10,created_at='2026-01-01T00:00:00Z')
with sync_playwright() as pw:
 for engine in [pw.webkit,pw.chromium]:
  browser=engine.launch()
  c=browser.new_context(viewport={'width':390,'height':844},service_workers='block',locale='ru')
  c.add_init_script("localStorage.setItem('folkoop-language','ru');localStorage.setItem('folkoop-language-choice-v1','done');localStorage.setItem('folkoop-onboarding-v3','done');sessionStorage.setItem('folkoop-entry-mode-v1','account')")
  requests=[];errors=[]
  def route(r):
   url=r.request.url
   if url.endswith('/network-config.js'):
    r.fulfill(content_type='text/javascript',body="globalThis.FolkoopNetworkConfig={enabled:true,serverSession:true,url:'https://abcdefghijklmnopqrst.supabase.co',publishableKey:'sb_publishable_example_for_tests_only'}")
    return
   if '/api/network/' in url:
    requests.append(r.request.method)
    if '/session' in url:result={'id':uid,'expiresAt':4102444800000}
    elif '/fk_profiles?' in url:result=[dict(id=uid,name='Owner',listed=False)]
    elif '/fk_cooperations?' in url:result=[purchase(1,'Кофе в зернах'),purchase(2,'Кофе скрытый',blocked),purchase(3,'Кофе завершён',status='closed')]
    elif '/fk_blocks?' in url:result=[dict(target_id=blocked)]
    else:result=[]
    headers={}
    if isinstance(result,list):headers['content-range']=f'0-{len(result)-1}/{len(result)}' if result else '*/0'
    r.fulfill(content_type='application/json',headers=headers,body=json.dumps(result))
   elif url.startswith(base) and r.request.method=='GET':r.continue_()
   else:r.abort()
  c.route('**/*',route)
  p=c.new_page();p.set_default_timeout(4500)
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(base+'#/together')
  expect(p.locator('.near-open').first).to_be_visible()
  p.locator('#folkoopGuideActor').click()
  chat=p.locator('[data-mura-ask]')
  field=chat.locator('input')
  def ask():
   field.fill('Хочу купить кофе')
   field.press('Enter')
  count=len(requests)
  ask()
  hits=chat.locator('.mura-listings button')
  expect(hits).to_have_count(1)
  expect(hits).to_contain_text('Кофе в зернах')
  assert len(requests)==count
  c.set_offline(True)
  hits.first.click()
  expect(hits).to_have_count(0)
  expect(chat.locator('[role=status]')).to_contain_text('изменился')
  old=p.locator('.near-open').first.element_handle()
  c.set_offline(False)
  # Online refresh replaces the list when the fresh account snapshot is ready.
  p.wait_for_function('el=>!el.isConnected',arg=old)
  ask()
  hits.first.click()
  expect(p.locator('.coop-summary h2')).to_contain_text('Кофе в зернах')
  assert not errors,errors
  print('PASS synthetic account',engine.name)
  browser.close()
