"""HTTP/UI contract checks with synthetic Supabase responses. Not a live Auth test.
Database authorization is independently checked by network-rls.sql on PostgreSQL.
"""
import asyncio,json,os,shutil
from pathlib import Path
from playwright.async_api import async_playwright,expect
BASE=os.getenv('BASE_URL','http://127.0.0.1:4173/FOLKOOP/')
API='https://abcdefghijklmnopqrst.supabase.co'
UID='11111111-1111-4111-8111-111111111111'
CID='22222222-2222-4222-8222-222222222222'
PID='33333333-3333-4333-8333-333333333333'
OTHER='44444444-4444-4444-8444-444444444444'
CHAT='55555555-5555-4555-8555-555555555555'
MSG='66666666-6666-4666-8666-666666666666'
BUY='77777777-7777-4777-8777-777777777777'
PROJECT='88888888-8888-4888-8888-888888888888'
UPDATE='99999999-9999-4999-8999-999999999999'
TASK='aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa'
OFFER='bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb'
FLOW='cccccccc-1111-4111-8111-cccccccccccc'
OUT=Path(os.getenv('QA_OUTPUT','qa-output'));OUT.mkdir(exist_ok=True)
async def wait_request(state,suffix,before,timeout=5):
 loop=asyncio.get_running_loop();deadline=loop.time()+timeout
 while loop.time()<deadline:
  matches=[(url,payload) for url,payload in state['requests'] if url.endswith(suffix)]
  if len(matches)>before:return matches[-1]
  await asyncio.sleep(0.05)
 raise AssertionError(f'No {suffix} request after action; recent requests={state["requests"][-12:]}')
async def wait_request_contains(state,fragment,before,timeout=5):
 loop=asyncio.get_running_loop();deadline=loop.time()+timeout
 while loop.time()<deadline:
  matches=[(url,payload) for url,payload in state['requests'] if fragment in url]
  if len(matches)>before:return matches[-1]
  await asyncio.sleep(0.05)
 raise AssertionError(f'No request containing {fragment} after action; recent requests={state["requests"][-12:]}')
async def main():
 passed=[]
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'),args=['--no-sandbox'])
  context=await browser.new_context(service_workers='block',locale='ru-RU',viewport={'width':390,'height':844})
  async def disabled_config(route):
   if route.request.url.endswith('/network-config.js'):
    await route.fulfill(body='globalThis.FolkoopNetworkConfig={enabled:false,url:\'\',publishableKey:\'\'};',content_type='application/javascript');return
   await route.continue_()
  await context.route('**/*',disabled_config)
  page=await context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto(BASE+'#/me')
  await expect(page.locator('#networkPanel')).to_contain_text('Сервер ещё не подключён')
  assert await page.locator('#netLogin').count()==0
  passed.append('Disabled backend does not fake sign-in or interrupt local My page')
  await context.close()
  state={'profile':[],'groups':[],'members':[],'posts':[],'requests':[],'fail_post':False,'chats':[],'chat_members':[],'chat_invites':[],'chat_messages':[],'cooperations':[],'coop_members':[],'coop_updates':[],'tasks':[],'commitments':[],'purchase_offers':[],'purchase_choice':[],'economic_flows':[],'economic_roles':[],'other_profile':{'id':OTHER,'name':'Synthetic Bob','skills':'Design','about':'Pilot tester','listed':True}}
  context=await browser.new_context(service_workers='block',locale='ru-RU',viewport={'width':390,'height':844})
  reading=asyncio.Event();resume=asyncio.Event()
  async def routing(route):
   url=route.request.url
   if url.endswith('/network-config.js'):
    await route.fulfill(body='globalThis.FolkoopNetworkConfig='+json.dumps({'enabled':True,'url':API,'publishableKey':'sb_publishable_example_for_tests_only'})+';',content_type='application/javascript');return
   if url.startswith(API):
    payload=route.request.post_data_json if route.request.post_data else {}
    state['requests'].append((url,payload));result=[]
    if url.endswith('/verify'):result={'access_token':'synthetic-only','expires_in':3600}
    elif url.endswith('/user'):result={'id':UID}
    elif url.endswith('/fk_claim_pilot_invite'):result=True
    elif url.endswith('/fk_save_profile_checked'):
     assert 'p_expected' in payload
     state['profile']=[{'id':UID,'name':payload['p_name'],'skills':payload['p_skills'],'about':payload['p_about'],'listed':payload['p_listed']}];result=True
    elif url.endswith('/fk_create_community'):
     state['groups']=[{'id':CID,'owner_id':UID,'name':payload['p_name'],'description':payload['p_description']}]
     state['members']=[{'user_id':UID,'community_id':CID,'banned':False}];result=CID
    elif url.endswith('/fk_start_direct'):
     state['chats']=[{'id':CHAT,'kind':'direct','owner_id':None,'title':'','created_at':'2026-09-25T10:00:00Z'}]
     state['chat_members']=[{'conversation_id':CHAT,'user_id':UID,'role':'member','joined_at':'2026-09-25T10:00:00Z','last_read_at':None},{'conversation_id':CHAT,'user_id':OTHER,'role':'member','joined_at':'2026-09-25T10:00:00Z','last_read_at':None}]
     result=CHAT
    elif url.endswith('/fk_send_message_once'):
     state['chat_messages'].append({'id':MSG,'conversation_id':payload['p_conversation'],'author_id':UID,'body':payload['p_body'],'created_at':'2026-09-25T10:01:00Z'});result=MSG
    elif url.endswith('/fk_mark_chat_read'):
     for m in state['chat_members']:
      if m['conversation_id']==payload['p_conversation'] and m['user_id']==UID:m['last_read_at']='2026-09-25T10:01:30Z'
     result=None
    elif url.endswith('/fk_create_cooperation'):
     coop_id=PROJECT if payload['p_kind']=='project' else BUY
     state['cooperations']=[x for x in state['cooperations'] if x['id']!=coop_id]
     state['cooperations'].append({'id':coop_id,'owner_id':UID,'kind':payload['p_kind'],'title':payload['p_title'],'description':payload['p_description'],'location_text':payload['p_location'],'status':'open','target_quantity':payload['p_target_quantity'],'unit':payload['p_unit'],'created_at':'2026-09-25T12:00:00Z','updated_at':'2026-09-25T12:00:00Z'})
     state['coop_members']=[m for m in state['coop_members'] if m['cooperation_id']!=coop_id]+[{'cooperation_id':coop_id,'user_id':UID,'role':'owner','joined_at':'2026-09-25T12:00:00Z'}]
     result=coop_id
    elif url.endswith('/fk_set_purchase_commitment'):
     state['commitments']=[x for x in state['commitments'] if not (x['cooperation_id']==payload['p_cooperation'] and x['user_id']==UID)]
     if float(payload['p_quantity'])>0:state['commitments'].append({'cooperation_id':payload['p_cooperation'],'user_id':UID,'quantity':payload['p_quantity'],'note':payload['p_note'],'updated_at':'2026-09-25T12:01:00Z'})
     result=None
    elif url.endswith('/fk_add_cooperation_update'):
     state['coop_updates'].append({'id':UPDATE,'cooperation_id':payload['p_cooperation'],'author_id':UID,'body':payload['p_body'],'created_at':'2026-09-25T12:02:00Z'});result=UPDATE
    elif url.endswith('/fk_create_project_task'):
     state['tasks'].append({'id':TASK,'cooperation_id':payload['p_cooperation'],'creator_id':UID,'assignee_id':payload['p_assignee'],'title':payload['p_title'],'details':payload['p_details'],'status':'todo','created_at':'2026-09-25T12:03:00Z','updated_at':'2026-09-25T12:03:00Z'});result=TASK
    elif url.endswith('/fk_create_economic_flow'):
     state['economic_flows'].append({'id':FLOW,'cooperation_id':payload['p_cooperation'],'kind':payload['p_kind'],'stage':'planning','summary':payload['p_summary'],'created_by':UID,'created_at':'2026-10-04T20:00:00Z','updated_at':'2026-10-04T20:00:00Z'})
     state['economic_roles'].append({'flow_id':FLOW,'user_id':UID,'role':'coordinator','created_at':'2026-10-04T20:00:00Z'});result=FLOW
    elif url.endswith('/fk_update_economic_flow'):
     for flow in state['economic_flows']:
      if flow['id']==payload['p_flow']:
       flow['stage']=payload['p_stage'];flow['summary']=payload['p_summary'];flow['updated_at']='2026-10-04T20:01:00Z'
     result=None
    elif url.endswith('/fk_delete_economic_flow'):
     state['economic_flows']=[x for x in state['economic_flows'] if x['id']!=payload['p_flow']]
     state['economic_roles']=[x for x in state['economic_roles'] if x['flow_id']!=payload['p_flow']]
     result=None
    elif url.endswith('/fk_add_economic_flow_role'):
     row={'flow_id':payload['p_flow'],'user_id':payload['p_user'],'role':payload['p_role'],'created_at':'2026-10-04T20:02:00Z'}
     if not any(x['flow_id']==row['flow_id'] and x['user_id']==row['user_id'] and x['role']==row['role'] for x in state['economic_roles']):state['economic_roles'].append(row)
     result=None
    elif url.endswith('/fk_remove_economic_flow_role'):
     state['economic_roles']=[x for x in state['economic_roles'] if not (x['flow_id']==payload['p_flow'] and x['user_id']==payload['p_user'] and x['role']==payload['p_role'])]
     result=None
    elif url.endswith('/fk_set_project_task_status'):
     for task in state['tasks']:
      if task['id']==payload['p_task']:task['status']=payload['p_status']
     result=None
    elif url.endswith('/fk_assign_project_task'):
     for task in state['tasks']:
      if task['id']==payload['p_task']:task['assignee_id']=payload['p_assignee']
     result=None
    elif url.endswith('/fk_update_cooperation'):
     for x in state['cooperations']:
      if x['id']==payload['p_cooperation']:
       x.update({'title':payload['p_title'],'description':payload['p_description'],'location_text':payload['p_location'],'status':payload['p_status'],'target_quantity':payload['p_target_quantity'],'unit':payload['p_unit']})
     result=None
    elif url.endswith('/fk_publish'):
     if state['fail_post']:
      await route.fulfill(status=500,json={'private_error':'must not echo'});return
     state['posts']=[{'id':PID,'author_id':UID,'community_id':CID,'body':payload['p_body']}];result=PID
    elif '/fk_profiles?' in url:
     if 'id=eq.'+UID in url:
      reading.set()
      await asyncio.wait_for(resume.wait(),12)
      result=state['profile']
     elif 'listed=eq.true' in url:result=[p for p in state['profile'] if p['listed']]+[state['other_profile']]
     else:result=state['profile']+[state['other_profile']]
    elif '/fk_communities?' in url:result=state['groups']
    elif '/fk_memberships?' in url:result=state['members']
    elif '/fk_posts?' in url:result=state['posts']
    elif '/fk_conversations?' in url:result=state['chats']
    elif '/fk_conversation_members?' in url:result=state['chat_members']
    elif '/fk_cooperation_chats?' in url:result=state.get('coop_chats',[])
    elif '/fk_conversation_invites?' in url:result=state['chat_invites']
    elif '/fk_messages?' in url:result=state['chat_messages']
    elif '/fk_cooperations?' in url:result=state['cooperations']
    elif '/fk_cooperation_members?' in url:result=state['coop_members']
    elif '/fk_cooperation_updates?' in url:
     target=url.split('cooperation_id=eq.')[1].split('&')[0] if 'cooperation_id=eq.' in url else None
     result=[x for x in state['coop_updates'] if target is None or x['cooperation_id']==target]
    elif '/fk_project_tasks?' in url:
     target=url.split('cooperation_id=eq.')[1].split('&')[0] if 'cooperation_id=eq.' in url else None
     result=[x for x in state['tasks'] if target is None or x['cooperation_id']==target]
    elif '/fk_purchase_commitments?' in url:
     target=url.split('cooperation_id=eq.')[1].split('&')[0] if 'cooperation_id=eq.' in url else None
     result=[x for x in state['commitments'] if target is None or x['cooperation_id']==target]
    elif '/fk_purchase_offers?' in url:result=state['purchase_offers']
    elif '/fk_purchase_offer_choice?' in url:result=state['purchase_choice']
    elif '/fk_economic_flows?' in url:
     target=url.split('cooperation_id=eq.')[1].split('&')[0] if 'cooperation_id=eq.' in url else None
     result=[x for x in state['economic_flows'] if target is None or x['cooperation_id']==target]
    elif '/fk_economic_flow_roles?' in url:
     result=state['economic_roles']
    # Match PostgREST for complete synthetic lists. Missing totals must keep real writes disabled.
    headers={'access-control-expose-headers':'content-range'}
    if isinstance(result,list) and route.request.method=='GET':
     headers['content-range']=f'0-{len(result)-1}/{len(result)}' if result else '*/0'
    await route.fulfill(body=json.dumps(result),content_type='application/json',headers=headers);return
   await route.continue_()
  await context.route('**/*',routing)
  page=await context.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto(BASE+'#/me')
  await page.screenshot(path=str(OUT/'pilot-login-step1-mobile.png'),full_page=True)
  assert await page.locator('#workspace').is_hidden()
  await expect(page.locator('[data-net=localGuest]')).to_be_visible()
  assert await page.locator('.folkoop-guide-actor:not(.is-tour)').is_hidden()
  assert await page.locator('#netLogin [name=code]').count()==0
  assert await page.locator('#netLogin [name=inviteCode]').count()==0
  assert await page.locator('#netLogin [name=policyAccepted]').count()==0
  assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  passed.append('First login step stays compact: email only; local profile is separate and the guide does not cover Auth')
  await page.fill('#netLogin [name=email]','synthetic@example.test')
  await page.click('#netLogin [value=code]')
  await expect(page.locator('#netLogin')).to_contain_text('Открой ссылку в письме')
  await page.screenshot(path=str(OUT/'pilot-login-step2-mobile.png'),full_page=True)
  await expect(page.locator('#netLogin [name=code]')).to_be_visible()
  await expect(page.locator('#netLogin [name=inviteCode]')).to_be_visible()
  await expect(page.locator('#netLogin [name=policyAccepted]')).to_be_visible()
  assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  passed.append('Second login step reveals only OTP, first-entry invite and policy acceptance')
  assert state['requests'][0][1]['create_user'] is True
  await page.fill('#netLogin [name=code]','123456')
  await page.fill('#netLogin [name=inviteCode]','FOLK-TEST-INVITE-01')
  verify_before=sum(1 for url,_ in state['requests'] if url.endswith('/verify'))
  await page.click('#netLogin [value=verify]')
  await expect(page.locator('#netStatus')).to_contain_text('прими текущие условия')
  assert sum(1 for url,_ in state['requests'] if url.endswith('/verify'))==verify_before
  await expect(page.locator('#netLogin [name=code]')).to_have_value('123456')
  passed.append('Normal UI blocks admission before policy acceptance and preserves the OTP only in tab memory')
  await page.check('#netLogin [name=policyAccepted]')
  await page.click('#netLogin [value=verify]')
  await expect(page.locator('.personal-identity')).to_be_visible()
  await asyncio.wait_for(reading.wait(),8)
  try:
   await expect(page.locator('.profile-editor')).to_be_hidden()
  finally:resume.set()
  expected_policy={
   'p_code':'FOLK-TEST-INVITE-01',
   'p_terms_version':'2026-09-29-v1',
   'p_accept_terms':True,
   'p_privacy_version':'2026-09-29-v1',
   'p_ack_privacy':True
  }
  assert any(url.endswith('/fk_claim_pilot_invite') and payload==expected_policy for url,payload in state['requests'])
  passed.append('OTP verification plus invite admission records versioned policy acceptance')
  xss_short='<img src=x onerror=window.__folkoopXssProbe=7>'
  xss='<img src=x onerror="window.__folkoopXssProbe=7"><script>window.__folkoopXssProbe=8<\\/script>'
  await page.evaluate("window.__folkoopXssProbe=0")
  editor=page.locator('.profile-editor')
  await expect(editor).to_be_visible()
  if await editor.get_attribute('open') is None:await editor.locator('summary').click()
  submit=editor.locator('#netProfile > button')
  await expect(submit).to_be_enabled()
  await page.fill('#netProfile [name=name]',xss_short+' Alice')
  await page.fill('#netProfile [name=skills]',xss_short+' Design')
  await page.fill('#netProfile [name=about]',xss+' About')
  async with page.expect_response(lambda r:r.url.endswith('/fk_save_profile_checked') and r.request.method=='POST') as sent:
   await submit.click()
  response=await sent.value
  assert response.ok and response.request.post_data_json['p_expected'] is None
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере')
  assert sum(url.endswith('/fk_save_profile_checked') for url,_ in state['requests'])==1
  assert state['profile'][0]['listed'] is False
  assert xss_short in state['profile'][0]['name']
  assert await page.locator('#networkPanel img[src="x"]').count()==0
  assert await page.locator('#networkPanel script').count()==0
  assert await page.evaluate("window.__folkoopXssProbe") == 0
  assert await page.evaluate("!Object.values(localStorage).some(x=>x.includes('synthetic-only'))")
  passed.append('Profile server text is escaped and cannot execute hostile markup')
  await page.evaluate("location.hash='#/communities'")
  await page.fill('#netGroup [name=name]',xss_short+' Test workshop')
  await page.fill('#netGroup [name=description]',xss+' A synthetic test, not a real community')
  await page.click('#netGroup button')
  await expect(page.locator('#netPost')).to_be_visible()
  assert await page.locator('#networkPanel img[src="x"]').count()==0
  assert await page.locator('#networkPanel script').count()==0
  assert await page.evaluate("window.__folkoopXssProbe") == 0
  await page.fill('#netPost [name=body]',xss+' Test post')
  await page.click('#netPost button')
  await expect(page.locator('#networkPanel')).to_contain_text('Test post')
  assert await page.locator('#networkPanel img').count()==0
  passed.append('Group creation and publication use API replies; external text is escaped')
  state['fail_post']=True
  await page.fill('#netPost [name=body]','Retain this unsent text')
  await page.click('#netPost button')
  await expect(page.locator('#netStatus')).to_contain_text('не подтверждено')
  await expect(page.locator('#netPost [name=body]')).to_have_value('Retain this unsent text')
  await expect(page.locator('#mobilePrimaryNav [data-mobile-nav="home"]')).to_have_attribute('aria-label','Профиль')
  await page.click('#mobilePrimaryNav [data-mobile-nav="home"]')
  await page.click('#mobileContextDock [data-mobile-subnav="me"]')
  await expect(page.locator('#mobilePrimaryNav [data-mobile-nav="home"]')).to_have_attribute('aria-current','page')
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="me"]')).to_have_attribute('aria-current','page')
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="settings"]')).to_be_visible()
  await page.click('#mobileContextDock [data-mobile-subnav="settings"]')
  await expect(page.locator('#workspace a[href="#/about"]')).to_be_visible()
  await page.click('#workspace [data-mobile-action="language"]')
  await expect(page.locator('#folkoopGuideLanguageGate')).to_be_visible()
  await page.click('[data-folkoop-guide-lang="en"]')
  await expect(page.locator('#folkoopGuideLanguageGate')).to_be_hidden()
  await expect(page.locator('#onboarding')).to_be_hidden()
  await page.click('#mobilePrimaryNav [data-mobile-nav="center"]')
  await page.click('#mobileContextDock [data-mobile-subnav="communities"]')
  await expect(page.locator('#netPost [name=body]')).to_have_value('Retain this unsent text')
  passed.append('Mobile language changes do not start onboarding and preserve unsent text')
  for width in [320,390,1280]:
   await page.set_viewport_size({'width':width,'height':844})
   assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  passed.append('Network controls reflow at 320,390,1280px')
  await page.set_viewport_size({'width':390,'height':844})
  await page.locator('#language').evaluate("(el)=>{el.value='ru';el.dispatchEvent(new Event('change',{bubbles:true}))}")
  await page.evaluate("location.hash='#/together'")
  await expect(page.locator('#networkPanel')).to_contain_text('Все возможности')
  await page.locator('#mobileCreateButton:visible, #globalStartButton:visible').click()
  await page.click('[data-shell-create="purchase"]')
  await expect(page.locator('#netCoopCreate')).to_be_visible()
  await expect(page.locator('#netCoopCreate [name=kind]')).to_have_value('purchase')
  await page.fill('#netCoopCreate [name=title]','Совместные дрова')
  await page.fill('#netCoopCreate [name=description]','Собираем общий заказ')
  await page.fill('#netCoopCreate [name=location]','Göteborg')
  await page.fill('#netCoopCreate [name=targetQuantity]','10')
  await page.fill('#netCoopCreate [name=unit]','m3')
  assert await page.locator('#netCoopCreate [name=kind]').input_value()=='purchase'
  assert await page.locator('#netCoopCreate [name=targetQuantity]').input_value()=='10'
  assert await page.locator('#netCoopCreate [name=unit]').input_value()=='m3'
  purchase_validity=await page.locator('#netCoopCreate').evaluate("""(f)=>({
   valid:f.checkValidity(),
   fields:[...f.elements].filter(x=>x.name).map(x=>({name:x.name,value:x.value,required:x.required,valid:x.validity.valid,message:x.validationMessage}))
  })""")
  assert purchase_validity['valid'],purchase_validity
  purchase_creates=sum(1 for url,_ in state['requests'] if url.endswith('/fk_create_cooperation'))
  await page.locator('#netCoopCreate').evaluate('(f)=>f.requestSubmit()')
  _,purchase_payload=await wait_request(state,'/fk_create_cooperation',purchase_creates)
  assert purchase_payload['p_kind']=='purchase',purchase_payload
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
  purchase_progress=page.locator('[data-coop-section="purchase-progress"]')
  await expect(purchase_progress).to_be_visible()
  await purchase_progress.locator('summary').click()
  await expect(page.locator('#netCommitment')).to_be_visible()
  await page.fill('#netCommitment [name=quantity]','2')
  await page.fill('#netCommitment [name=note]','Нужна доставка')
  await page.click('#netCommitment button.button')
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
  await expect(page.locator('.coop-summary-stats')).to_contain_text('2 / 10')
  await expect(page.locator('.coop-summary-stats')).to_contain_text('m3')
  updates=page.locator('[data-coop-section="updates"]')
  await expect(updates).to_be_visible()
  await updates.locator('summary').click()
  await expect(page.locator('#netCoopUpdate')).to_be_visible()
  await page.fill('#netCoopUpdate [name=body]','Готов забрать в субботу')
  await page.click('#netCoopUpdate button')
  await expect(page.locator('#networkPanel')).to_contain_text('Готов забрать в субботу')
  assert await page.locator('#workspace').is_visible()
  passed.append('Together creates a shared purchase, quantity commitment and member update while local drafts remain separate')
  back_reads=sum(1 for url,_ in state['requests'] if '/fk_cooperations?' in url)
  await page.click('[data-coop=back]')
  await wait_request_contains(state,'/fk_cooperations?',back_reads)
  await expect(page.locator('[data-smart-feed=on]')).to_have_attribute('aria-pressed','true')
  await wait_request_contains(state,'/rpc/fk_purchase_opportunities',0)
  await page.locator('.near-find [data-smart-feed]').click()
  await page.locator('[data-smart-feed=home]').click()
  await expect(page.locator('.feed-reason').first).to_contain_text('По интересам')
  await page.locator('.near-find [data-smart-feed]').click()
  await page.locator('#mobileCreateButton:visible, #globalStartButton:visible').click()
  await expect(page.locator('[data-shell-create="purchase"]')).to_be_visible(timeout=15000)
  project_reads=sum(1 for url,_ in state['requests'] if '/fk_cooperations?' in url)
  await page.click('[data-shell-create="project"]')
  await wait_request_contains(state,'/fk_cooperations?',project_reads)
  await expect(page.locator('#netCoopCreate [name=kind]')).to_have_value('project')
  await expect(page.locator('#netCoopCreate button.button')).to_be_enabled(timeout=15000)
  await page.fill('#netCoopCreate [name=title]','Общая мастерская')
  await page.fill('#netCoopCreate [name=description]','Ищем помещение и команду')
  assert await page.locator('#netCoopCreate [name=kind]').input_value()=='project'
  project_validity=await page.locator('#netCoopCreate').evaluate("""(f)=>({
   valid:f.checkValidity(),
   fields:[...f.elements].filter(x=>x.name).map(x=>({name:x.name,value:x.value,required:x.required,valid:x.validity.valid,message:x.validationMessage}))
  })""")
  assert project_validity['valid'],project_validity
  project_creates=sum(1 for url,_ in state['requests'] if url.endswith('/fk_create_cooperation'))
  await page.click('#netCoopCreate button.button')
  _,project_payload=await wait_request(state,'/fk_create_cooperation',project_creates)
  assert project_payload['p_kind']=='project',project_payload
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
  tasks=page.locator('[data-coop-section="tasks"]')
  await expect(tasks).to_be_visible()
  await tasks.locator('summary').click()
  await expect(page.locator('#netTaskCreate')).to_be_visible()
  await page.fill('#netTaskCreate [name=title]','Найти помещение')
  await page.fill('#netTaskCreate [name=details]','Сравнить три варианта')
  await page.click('#netTaskCreate button')
  await expect(page.locator('#networkPanel')).to_contain_text('Найти помещение')
  assert any(url.endswith('/fk_create_cooperation') and payload.get('p_kind')=='purchase' for url,payload in state['requests'])
  assert any(url.endswith('/fk_set_purchase_commitment') for url,_ in state['requests'])
  assert any(url.endswith('/fk_create_project_task') for url,_ in state['requests'])
  passed.append('Projects create a shared project and server-backed task')

  economy=page.locator('[data-coop-section="economic-flow"]')
  await expect(economy).to_be_visible()
  await economy.locator('summary').click()
  await expect(page.locator('#netEconomicFlowCreate')).to_be_visible()
  await page.select_option('#netEconomicFlowCreate [name=kind]','production')
  await page.fill('#netEconomicFlowCreate [name=summary]','Собрать небольшую тестовую партию без платежей')
  flow_creates=sum(1 for url,_ in state['requests'] if url.endswith('/fk_create_economic_flow'))
  await page.click('#netEconomicFlowCreate button.button')
  _,flow_payload=await wait_request(state,'/fk_create_economic_flow',flow_creates)
  assert flow_payload=={'p_cooperation':PROJECT,'p_kind':'production','p_summary':'Собрать небольшую тестовую партию без платежей'},flow_payload
  await expect(page.locator('[data-economic-flow="'+FLOW+'"]')).to_be_visible()
  await expect(page.locator('[data-economic-flow="'+FLOW+'"]')).to_contain_text('Планирование')
  await expect(page.locator('[data-economic-flow="'+FLOW+'"]')).to_contain_text('Координатор')
  assert await page.locator('[data-economic-flow="'+FLOW+'"] [name=amount]').count()==0
  assert await page.locator('[data-economic-flow="'+FLOW+'"] [name=payment]').count()==0

  edit=page.locator('.netEconomicFlowEdit[data-flow="'+FLOW+'"]')
  await page.select_option('.netEconomicFlowEdit[data-flow="'+FLOW+'"] [name=stage]','active')
  await page.fill('.netEconomicFlowEdit[data-flow="'+FLOW+'"] [name=summary]','Координация тестовой партии активна')
  flow_updates=sum(1 for url,_ in state['requests'] if url.endswith('/fk_update_economic_flow'))
  await edit.get_by_role('button',name='Сохранить поток',exact=True).click()
  _,update_payload=await wait_request(state,'/fk_update_economic_flow',flow_updates)
  assert update_payload['p_stage']=='active' and update_payload['p_flow']==FLOW,update_payload
  await expect(page.locator('[data-economic-flow="'+FLOW+'"] .badge.muted-badge')).to_have_text('В работе')

  role_form=page.locator('.netEconomicRoleAdd[data-flow="'+FLOW+'"]')
  await page.select_option('.netEconomicRoleAdd[data-flow="'+FLOW+'"] [name=user]',UID)
  await page.select_option('.netEconomicRoleAdd[data-flow="'+FLOW+'"] [name=role]','producer')
  assert await role_form.evaluate('(f)=>f.checkValidity()')
  assert await role_form.locator('[name=user]').input_value()==UID
  assert await role_form.locator('[name=role]').input_value()=='producer'
  role_adds=sum(1 for url,_ in state['requests'] if url.endswith('/fk_add_economic_flow_role'))
  await role_form.evaluate('(f)=>f.requestSubmit()')
  _,role_payload=await wait_request(state,'/fk_add_economic_flow_role',role_adds)
  assert role_payload=={'p_flow':FLOW,'p_user':UID,'p_role':'producer'},role_payload
  await expect(page.locator('[data-economic-flow="'+FLOW+'"]')).to_contain_text('Производитель')

  producer_remove=page.locator('[data-economic="removeRole"][data-flow="'+FLOW+'"][data-role="producer"]')
  await expect(producer_remove).to_be_visible()
  page.once('dialog',lambda dialog: asyncio.create_task(dialog.accept()))
  role_removes=sum(1 for url,_ in state['requests'] if url.endswith('/fk_remove_economic_flow_role'))
  await producer_remove.click()
  _,remove_payload=await wait_request(state,'/fk_remove_economic_flow_role',role_removes)
  assert remove_payload=={'p_flow':FLOW,'p_user':UID,'p_role':'producer'},remove_payload

  await page.select_option('.netEconomicFlowEdit[data-flow="'+FLOW+'"] [name=stage]','closed')
  await page.fill('.netEconomicFlowEdit[data-flow="'+FLOW+'"] [name=summary]','Координация завершена; результат отдельно не подтверждён')
  close_updates=sum(1 for url,_ in state['requests'] if url.endswith('/fk_update_economic_flow'))
  await page.locator('.netEconomicFlowEdit[data-flow="'+FLOW+'"]').get_by_role('button',name='Сохранить поток',exact=True).click()
  _,close_payload=await wait_request(state,'/fk_update_economic_flow',close_updates)
  assert close_payload['p_stage']=='closed' and close_payload['p_flow']==FLOW,close_payload
  await expect(page.locator('[data-economic-flow="'+FLOW+'"] .badge.muted-badge')).to_have_text('Закрыт')
  await expect(economy).to_contain_text('не означает оплату')
  await expect(page.locator('.netEconomicFlowEdit[data-flow="'+FLOW+'"]')).to_have_count(0)
  passed.append('Economic Flow UI uses reviewed RPCs for create/lifecycle/roles and keeps closed distinct from Outcome/payment truth')

  await page.click('#mobilePrimaryNav [data-mobile-nav="messages"]')
  await expect(page.locator('#networkPanel')).to_contain_text('Сообщения')
  await expect(page.locator('#networkMessageSearch')).to_have_count(0)
  await expect(page.locator('#globalSearchButton')).to_be_visible()
  # API fixtures survive legitimate account background refreshes. DOM-only cards
  # could disappear mid-assertion and were not real renderer coverage.
  group='dddddddd-1111-4111-8111-dddddddddddd'
  work='eeeeeeee-1111-4111-8111-eeeeeeeeeeee'
  invited='ffffffff-1111-4111-8111-ffffffffffff'
  state['chats']=[{'id':CHAT,'kind':'direct','title':''},{'id':group,'kind':'group','title':'Synthetic Group Fern'},{'id':work,'kind':'group','title':'Synthetic Work Cedar'},{'id':invited,'kind':'group','title':'Synthetic Invitation'}]
  state['chat_members']=[{'conversation_id':c,'user_id':u,'role':'member'} for c in [CHAT,group,work] for u in [UID,'12121212-1212-4212-8212-121212121212']]
  state['chat_invites']=[{'conversation_id':invited,'user_id':UID}]
  state['coop_chats']=[{'cooperation_id':PROJECT,'conversation_id':work}]
  await page.evaluate("location.hash='#/me'")
  await expect(page.locator('.personal-identity')).to_be_visible()
  await page.evaluate("location.hash='#/messages'")
  await expect(page.locator('[data-message-card]')).to_have_count(3)
  await expect(page.locator('[data-message-kind="work"]')).to_have_attribute('aria-pressed','false')
  await page.click('[data-message-kind="work"]')
  await expect(page.locator('[data-message-kind="work"]')).to_have_attribute('aria-pressed','true')
  await expect(page.locator('[data-message-card][data-message-type="work"]')).to_be_visible()
  await expect(page.locator('[data-message-card][data-message-type="direct"]')).to_be_hidden()
  await expect(page.locator('[data-message-card][data-message-type="group"]')).to_be_hidden()
  await page.click('[data-message-kind="work"]')
  await expect(page.locator('[data-message-kind="work"]')).to_have_attribute('aria-pressed','false')
  await expect(page.locator('[data-message-card][data-message-type="group"]')).to_be_visible()
  await expect(page.locator('[data-message-card][data-message-type="direct"]')).to_be_visible()
  await page.click('[data-message-kind="group"]')
  await expect(page.locator('[data-message-card][data-message-type="group"]')).to_be_visible()
  await expect(page.locator('[data-message-card][data-message-type="work"]')).to_be_hidden()
  await page.click('[data-message-kind="group"]')
  await expect(page.locator('[data-message-card][data-message-type="direct"]')).to_be_visible()
  await expect(page.locator('[data-message-card][data-message-type="work"]')).to_be_visible()
  await page.click('.messages-hub [data-subsection="messages-invites"]')
  await expect(page.locator('#messagesInvitationHeading')).to_be_visible()
  await expect(page.locator('#messagesInvitationHeading')).to_be_focused()
  await page.click('#mobileContextDock [data-mobile-subnav="messages-chats"]')
  await page.click('.messages-hub [data-subsection="messages-direct"]')
  await expect(page.locator('#netDirect')).to_be_visible()
  await expect(page.locator('#netDirect [name=other]')).to_be_focused()
  await page.click('#mobileContextDock [data-subsection="messages-contacts"]')
  requests_before_contact=len(state['requests'])
  await page.click(f'[data-contact-id="{OTHER}"]')
  await expect(page.locator('#netDirect [name=other]')).to_have_value(OTHER)
  assert not any(url.endswith('/fk_start_direct') for url,_ in state['requests'][requests_before_contact:])
  await page.click('#netDirect button')
  await expect(page.locator('#netMessage')).to_be_visible()
  await expect(page.locator('#networkPanel')).to_contain_text('Synthetic Bob')
  await page.fill('#netMessage [name=body]',xss+' hello')
  await page.click('#netMessage button')
  await expect(page.locator('#networkPanel')).to_contain_text('hello')
  assert await page.locator('#networkPanel img[src="x"]').count()==0
  assert await page.locator('#networkPanel script').count()==0
  assert await page.evaluate("window.__folkoopXssProbe") == 0
  assert any(url.endswith('/fk_start_direct') for url,_ in state['requests'])
  assert any(url.endswith('/fk_send_message_once') for url,_ in state['requests'])
  passed.append('Direct messaging uses server RPCs and escapes message HTML')
  await page.click('#mobilePrimaryNav [data-mobile-nav="home"]')
  await page.click('#mobileContextDock [data-mobile-subnav="settings"]')
  await page.click('[data-net=logout]')
  await expect(page.locator('#netLogin')).to_be_visible()
  assert await page.locator('#networkPanel').get_by_text('Test workshop',exact=True).count()==0
  passed.append('Logout removes network content')
  assert errors==[],errors
  await context.close();await browser.close()
 OUT.joinpath('network-ui-results.json').write_text(json.dumps({'passed':passed,'limits':['Synthetic API, not hosted Supabase end-to-end','Chromium only; PostgreSQL RLS tested separately']},ensure_ascii=False,indent=2))
 print('\n'.join('PASS '+p for p in passed))
asyncio.run(main())
