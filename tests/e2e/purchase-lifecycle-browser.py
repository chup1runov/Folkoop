"""Synthetic browser contract for v0.20 purchases and QA_ROUNDS=1 reconfirmation.
No live order, provider, payment or delivery is created.
"""
import asyncio,json,os,shutil
from datetime import datetime,timedelta
from pathlib import Path
from playwright.async_api import async_playwright,expect

BASE=os.getenv('BASE_URL','http://127.0.0.1:4173/FOLKOOP/')
API='https://abcdefghijklmnopqrst.supabase.co'
UID='11111111-1111-4111-8111-111111111111'
OTHER='44444444-4444-4444-8444-444444444444'
BUY='77777777-7777-4777-8777-777777777777'
OFFER='bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb'
MEMBER='22222222-2222-4222-8222-222222222222'
R1='aaaa1111-1111-4111-8111-111111111111'
R2='aaaa2222-2222-4222-8222-222222222222'
ROUNDS=os.getenv('QA_ROUNDS')=='1'
ENGINE=os.getenv('BROWSER_ENGINE','chromium').lower()
OUT=Path(os.getenv('QA_OUTPUT','qa-output'));OUT.mkdir(exist_ok=True)

async def open_section(page,key):
 section=page.locator(f'[data-coop-section="{key}"]')
 await expect(section).to_be_visible()
 if await section.get_attribute('open') is None:
  await section.locator(':scope > summary').click()
 await expect(section).to_have_attribute('open','')
 return section

async def main():
 passed=[]
 if ENGINE not in ('chromium','webkit'):raise ValueError('Expected chromium or webkit')
 async with async_playwright() as pw:
  browser=await pw.webkit.launch() if ENGINE=='webkit' else await pw.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'),args=['--no-sandbox'])
  context=await browser.new_context(service_workers='block',locale='ru-RU',viewport={'width':390,'height':844})
  state={
   'profile':[], 'cooperations':[], 'members':[], 'commitments':[],
   'offers':[], 'choice':[], 'process':[], 'confirmations':[], 'rounds':[], 'requests':[]
  }
  supplier={'id':OTHER,'name':'Synthetic Supplier','skills':'Delivery','about':'Test only','listed':True}
  def calls(rpc):
   return [body for url,body in state['requests'] if url.endswith('/'+rpc)]

  def archive(reason):
   process=state['process'][0]
   offer=state['offers'][0]
   state['rounds'].insert(0,{
    **{k:offer[k] for k in ('unit_price','currency','delivery_fee','delivery_mode','min_quantity','available_quantity','valid_until','lead_time_days')},
    'cooperation_id':BUY,'round_number':process['round_number'],'unit':'m3','reason':reason,
    'started_at':process['round_started_at'],'confirmation_deadline':process['confirmation_deadline'],
    'closed_at':'2026-09-25T12:04:30Z' if reason=='reopened' else '2026-09-25T12:05:00Z',
    'round_size':process['round_size'],'confirmed_count':1,'pending_count':process['round_size']-1,
    'declined_count':0,'confirmed_quantity':4,'pledged_quantity':sum(x['quantity'] for x in state['confirmations'])
   })

  async def routing(route):
   url=route.request.url
   if url.endswith('/network-config.js'):
    await route.fulfill(body='globalThis.FolkoopNetworkConfig='+json.dumps({'enabled':True,'url':API,'publishableKey':'sb_publishable_example_for_tests_only'})+';',content_type='application/javascript');return
   if not url.startswith(API):
    await route.continue_();return
   payload=route.request.post_data_json if route.request.post_data else {}
   state['requests'].append((url,payload));result=[]

   if url.endswith('/verify'):result={'access_token':'synthetic-lifecycle','expires_in':3600}
   elif url.endswith('/user'):result={'id':UID}
   elif url.endswith('/fk_claim_first_pilot'):result=True
   elif url.endswith('/fk_save_profile_checked'):
    assert 'p_expected' in payload
    state['profile']=[{'id':UID,'name':payload['p_name'],'skills':payload['p_skills'],'about':payload['p_about'],'listed':payload['p_listed']}];result=True
   elif url.endswith('/fk_create_cooperation'):
    state['cooperations']=[{'id':BUY,'owner_id':UID,'kind':'purchase','title':payload['p_title'],'description':payload['p_description'],'location_text':payload['p_location'],'status':'open','target_quantity':payload['p_target_quantity'],'unit':payload['p_unit'],'created_at':'2026-09-25T12:00:00Z','updated_at':'2026-09-25T12:00:00Z'}]
    state['members']=[{'cooperation_id':BUY,'user_id':UID,'role':'owner','joined_at':'2026-09-25T12:00:00Z'}]
    state['process']=[{'cooperation_id':BUY,'stage':'collecting','confirmation_deadline':None,'external_order_reference':'','ordered_at':None,'expected_delivery_at':None,'delivery_note':'','delivered_at':None,'pickup_place':'','pickup_start':None,'pickup_end':None,'result_note':'','finished_at':None,'updated_at':'2026-09-25T12:00:00Z'}]
    if ROUNDS:state['process'][0].update(round_number=0,proposal_token=BUY,round_size=0,round_subset=False,round_token=None,round_started_at=None)
    state['offers']=[{'id':OFFER,'cooperation_id':BUY,'provider_id':OTHER,'unit_price':5.25,'currency':'SEK','min_quantity':2,'available_quantity':20,'delivery_mode':'delivery','delivery_fee':100,'lead_time_days':2,'valid_until':'2030-12-31','note':'Synthetic supplier offer','created_at':'2026-09-25T12:00:30Z','updated_at':'2026-09-25T12:00:30Z'}]
    result=BUY
   elif url.endswith('/fk_set_purchase_commitment'):
    state['commitments']=[{'cooperation_id':BUY,'user_id':UID,'quantity':payload['p_quantity'],'note':payload['p_note'],'updated_at':'2026-09-25T12:01:00Z'}] if float(payload['p_quantity'])>0 else [];result=None
    if ROUNDS:
     state['members'].append({'cooperation_id':BUY,'user_id':MEMBER,'role':'member','joined_at':'2026-09-25T12:01:00Z'})
     state['commitments'].append({'cooperation_id':BUY,'user_id':MEMBER,'quantity':6,'note':'','updated_at':'2026-09-25T12:01:10Z'})
   elif url.endswith('/fk_choose_purchase_offer'):
    state['choice']=[] if payload['p_offer'] is None else [{'cooperation_id':BUY,'offer_id':payload['p_offer'],'selected_by':UID,'selected_at':'2026-09-25T12:02:00Z'}]
    state['process'][0]['stage']='collecting' if payload['p_offer'] is None else 'offer_selected';result=None
   elif url.endswith('/fk_begin_purchase_round' if ROUNDS else '/fk_start_purchase_confirmation'):
    if ROUNDS:
     assert payload['p_proposal']==OFFER and payload['p_offer']==OFFER
    state['process'][0]['stage']='confirming';state['process'][0]['confirmation_deadline']=payload['p_deadline']
    state['cooperations'][0]['status']='active'
    state['confirmations']=[{'cooperation_id':BUY,'user_id':UID,'quantity':state['commitments'][0]['quantity'],'decision':'pending','note':'','decided_at':None,'collected_at':None,'collected_note':'','updated_at':'2026-09-25T12:03:00Z'}];result=None
    if ROUNDS:
     # Simulate the deadline passing with one valid approval and one unanswered request.
     state['process'][0].update(round_number=1,round_size=2,round_subset=False,round_token=R1,
      round_started_at='2026-09-25T12:03:00Z',confirmation_deadline='2026-09-25T12:04:15Z')
     own=state['confirmations'][0]
     own.update(round_token=R1)
     state['confirmations'].append(dict(own,user_id=MEMBER,quantity=6))
     own.update(decision='confirmed',note='FIRST_ROUND_NOTE',decided_at='2026-09-25T12:04:00Z')
   elif ROUNDS and url.endswith('/fk_reopen_purchase_round'):
    archive('reopened')
    state['process'][0].update(round_number=2,round_size=1,round_subset=True,round_token=R2,
     round_started_at='2026-09-25T12:04:30Z',confirmation_deadline=payload['p_deadline'])
    state['confirmations']=[dict(state['confirmations'][0],round_token=R2,decision='pending',note='',decided_at=None)]
    result=None
   elif url.endswith('/fk_reply_purchase_round' if ROUNDS else '/fk_confirm_purchase_participation'):
    if ROUNDS and len(calls('fk_reply_purchase_round'))==1:
     await route.fulfill(status=400,json={'code':'P0001','message':'VERSION_CONFLICT'});return
    conf=state['confirmations'][0];conf['decision']='confirmed' if payload['p_confirm'] else 'declined';conf['note']=payload['p_note'];conf['decided_at']='2026-09-25T12:04:00Z';result=None
    if ROUNDS:conf['decided_at']='2026-09-25T12:04:45Z'
   elif url.endswith('/fk_order_purchase_round' if ROUNDS else '/fk_mark_purchase_ordered'):
    if ROUNDS:archive('ordered')
    p=state['process'][0];p.update({'stage':'ordered','external_order_reference':payload['p_reference'],'ordered_at':'2026-09-25T12:05:00Z','expected_delivery_at':payload['p_expected_delivery'],'delivery_note':payload['p_note'],'pickup_place':payload['p_pickup_place'],'pickup_start':payload['p_pickup_start'],'pickup_end':payload['p_pickup_end']});result=None
   elif url.endswith('/fk_set_purchase_delivery_plan'):
    p=state['process'][0];p.update({'expected_delivery_at':payload['p_expected_delivery'],'delivery_note':payload['p_note'],'pickup_place':payload['p_pickup_place'],'pickup_start':payload['p_pickup_start'],'pickup_end':payload['p_pickup_end']});result=None
   elif url.endswith('/fk_mark_purchase_delivered'):
    p=state['process'][0];p['stage']='delivered';p['delivered_at']='2026-09-25T12:06:00Z';p['delivery_note']=payload['p_note'] or p['delivery_note'];result=None
   elif url.endswith('/fk_mark_purchase_collected'):
    conf=state['confirmations'][0];conf['collected_at']='2026-09-25T12:07:00Z' if payload['p_collected'] else None;conf['collected_note']=payload['p_note'];state['process'][0]['stage']='distributing' if payload['p_collected'] else state['process'][0]['stage'];result=None
   elif url.endswith('/fk_finish_purchase'):
    state['process'][0]['stage']='done';state['process'][0]['result_note']=payload['p_result_note'];state['process'][0]['finished_at']='2026-09-25T12:08:00Z';state['cooperations'][0]['status']='done';result=None
   elif '/fk_profiles?' in url:
    if 'id=eq.'+UID in url:result=state['profile']
    elif 'listed=eq.true' in url:result=state['profile']+[supplier]
    else:result=state['profile']+[supplier]
   elif '/fk_cooperations?' in url:result=state['cooperations']
   elif '/fk_cooperation_members?' in url:result=state['members']
   elif '/fk_purchase_commitments?' in url:result=state['commitments']
   elif '/fk_purchase_offers?' in url:
    result=state['offers']
    if state.pop('changeDuringRead',False):
     result=[dict(state['offers'][0],unit_price=999)]
     state['process'][0]['proposal_token']=OFFER
   elif '/fk_purchase_offer_choice?' in url:result=state['choice']
   elif '/fk_purchase_process?' in url:result=state['process']
   elif '/fk_purchase_confirmations?' in url:result=state['confirmations']
   elif '/fk_purchase_rounds?' in url:result=state['rounds']
   elif any(x in url for x in ['/fk_communities?','/fk_memberships?','/fk_blocks?','/fk_conversations?','/fk_conversation_members?','/fk_conversation_invites?','/fk_cooperation_updates?','/fk_project_tasks?']):
    result=[]
   # PostgREST answers Prefer: count=exact. A missing total is partial data and
   # must never enable a new order. Return the actual size of each fixture.
   headers={'access-control-expose-headers':'content-range'}
   if isinstance(result,list) and route.request.method=='GET':
    headers['content-range']=f'0-{len(result)-1}/{len(result)}' if result else '*/0'
   await route.fulfill(body=json.dumps(result),content_type='application/json',headers=headers)

  await context.route('**/*',routing)
  page=await context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto(BASE+'#/me')
  await page.fill('#netLogin [name=email]','synthetic@example.test')
  await page.click('#netLogin [value=code]')
  await page.fill('#netLogin [name=code]','123456')
  await page.check('#netLogin [name=policyAccepted]')
  await page.click('#netLogin [value=verify]')
  await page.locator('.profile-editor').wait_for()
  if await page.locator('.profile-editor').get_attribute('open') is None: await page.locator('.profile-editor > summary').click()
  await page.fill('#netProfile [name=name]','Synthetic Organizer')
  await page.locator('.profile-editor').wait_for()
  if await page.locator('.profile-editor').get_attribute('open') is None: await page.locator('.profile-editor > summary').click()
  await page.check('#netProfile [name=listed]')
  await page.locator('.profile-editor').wait_for()
  if await page.locator('.profile-editor').get_attribute('open') is None: await page.locator('.profile-editor > summary').click()
  await page.click('#netProfile button')

  await page.evaluate("location.hash='#/together'")
  await page.locator('#mobileCreateButton:visible, #globalStartButton:visible').click()
  await page.click('[data-shell-create="purchase"]')
  await expect(page.locator('#netCoopCreate')).to_be_visible()
  await page.select_option('#netCoopCreate [name=kind]','purchase')
  await page.fill('#netCoopCreate [name=title]','Совместные дрова')
  await page.fill('#netCoopCreate [name=targetQuantity]','10')
  await page.fill('#netCoopCreate [name=unit]','m3')
  await page.click('#netCoopCreate button')
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
  await open_section(page,'purchase-progress')
  await page.fill('#netCommitment [name=quantity]','4')
  await page.click('#netCommitment button.button')
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
  await open_section(page,'offers')
  await page.click('[data-coop=selectOffer]')
  await expect(page.locator('#networkPanel')).to_contain_text('Выбрано',timeout=15000)
  await open_section(page,'purchase-progress')
  await expect(page.locator('#netPurchaseStart')).to_be_visible()
  passed.append('Selected supplier offer exposes final-confirmation step')

  if ROUNDS:
   # Simulate another tab reselecting a supplier between the two process reads.
   state['changeDuringRead']=True
   await page.click('[data-net=refresh]')
   await expect(page.locator('#netStatus')).to_contain_text('Обнови раздел',timeout=15000)
   await open_section(page,'purchase-progress')
   await expect(page.locator('#netPurchaseStart')).to_be_visible()
   await expect(page.locator('[data-coop-section=offers]')).not_to_contain_text('999')
   assert not calls('fk_begin_purchase_round') and not calls('fk_start_purchase_confirmation')
   passed.append('Mixed read discarded without starting or retaining a stale supplier price')

  deadline=(datetime.now()+timedelta(days=1)).strftime('%Y-%m-%dT12:00') if ROUNDS else '2030-01-01T12:00'
  await page.fill('#netPurchaseStart [name=deadline]',deadline)
  await page.click('#netPurchaseStart button')
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
  await open_section(page,'purchase-progress')
  if ROUNDS:
   await expect(page.locator('[data-current-round="1"]')).to_contain_text('Срок ответа истёк')
   await expect(page.locator('#netPurchaseConfirm, #netPurchaseOrdered')).to_have_count(0)
   await expect(page.locator('#netPurchaseReopen')).to_contain_text('Участников 1 / 2')
   await expect(page.locator('#netPurchaseReopen')).to_contain_text('4 m3 / 10 m3')
   await expect(page.locator('[data-proposal-cost=delivery]')).to_contain_text('121 SEK')
   await expect(page.locator('[data-proposal-cost=delivery]')).to_contain_text('30,25 SEK / m3')
   due=(datetime.now()+timedelta(days=2)).strftime('%Y-%m-%dT12:00')
   await page.fill('#netPurchaseReopen input[name=deadline]',due)
   expected_due=await page.evaluate('value=>new Date(value).toISOString()',due)
   await page.click('#netPurchaseReopen button')
   await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
   await open_section(page,'purchase-progress')
   assert calls('fk_reopen_purchase_round')==[{'p_cooperation':BUY,'p_round':R1,'p_deadline':expected_due}]
   await expect(page.locator('[data-current-round="2"]')).to_be_visible()
   await expect(page.locator('[data-purchase-rounds]')).to_contain_text('Прошлые ответы не переносятся')
   await page.click('[data-round-history] summary')
   previous=page.locator('[data-closed-round="1"]')
   await expect(previous).to_be_visible()
   await expect(previous).to_contain_text('Подтвердили 1 (4 m3)')
   await expect(previous).to_contain_text('Без ответа 1')
   await expect(page.locator('#networkPanel')).not_to_contain_text('FIRST_ROUND_NOTE')
   await expect(page.locator('#netPurchaseConfirm [name=note]')).to_have_value('')
   await expect(page.locator('#netPurchaseReopen, #netPurchaseOrdered')).to_have_count(0)
   assert not calls('fk_reply_purchase_round') and not calls('fk_order_purchase_round')
   passed.append('Expired round shows previous totals and invites only the confirmed buyer to answer again')

   await page.fill('#netPurchaseConfirm [name=note]','Устаревший ответ')
   await page.click('#netPurchaseConfirm [value=yes]')
   await expect(page.locator('#netStatus')).to_contain_text('Обнови раздел',timeout=15000)
   await open_section(page,'purchase-progress')
   await expect(page.locator('#netPurchaseConfirm [name=note]')).to_have_value('')
   await expect(page.locator('#netPurchaseOrdered')).to_have_count(0)
   assert calls('fk_reply_purchase_round')==[{'p_cooperation':BUY,'p_round':R2,'p_confirm':True,'p_note':'Устаревший ответ'}]
   assert state['confirmations'][0]['decision']=='pending'
   passed.append('A version conflict clears the stale draft without retrying approval')
  await expect(page.locator('#netPurchaseConfirm')).to_be_visible()
  await expect(page.locator('form#netCommitment')).to_have_count(0)
  await expect(page.locator('[data-frozen-commitment]')).to_contain_text('4 m3')
  await expect(page.locator('[data-compare-solo]')).to_have_attribute('data-cents','12100')
  await page.locator('[data-price-estimate] summary').click()
  await page.locator('[data-compare-solo]').fill('150')
  await expect(page.locator('[data-price-difference]')).to_contain_text('29')
  # Shorten only the displayed estimate's lifetime, without a new input event or account write.
  await page.locator('[data-price-estimate]').evaluate("""card=>{
   card.dataset.until=String(Date.now()+60)
   globalThis.FolkoopPurchaseJourney.watchEstimate()
  }""")
  await expect(page.locator('[data-price-estimate] .price-head')).to_be_hidden()
  await expect(page.locator('[data-price-difference]')).to_be_hidden()
  await expect(page.locator('[data-price-expired]')).not_to_be_empty()
  await expect(page.locator('[data-compare-solo]')).to_have_value('150')
  await page.locator('[data-price-estimate] summary').click()
  await expect(page.locator('#networkPanel')).to_contain_text('Финальное подтверждение')
  passed.append('Starting confirmation snapshots participant quantity and changes stage')

  await page.fill('#netPurchaseConfirm [name=note]','Подтверждаю четыре')
  await page.click('#netPurchaseConfirm [value=yes]')
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
  await open_section(page,'purchase-progress')
  await expect(page.locator('#netPurchaseOrdered')).to_be_visible()
  await page.fill('#netPurchaseOrdered [name=reference]','EXT-TEST')
  await page.fill('#netPurchaseOrdered [name=pickupPlace]','Test Center')
  await page.click('#netPurchaseOrdered button')
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
  await open_section(page,'purchase-progress')
  await expect(page.locator('#networkPanel')).to_contain_text('заказ оформлен вне FOLKOOP')
  await expect(page.locator('#networkPanel')).to_contain_text('EXT-TEST')
  if ROUNDS:
   replies=calls('fk_reply_purchase_round')
   assert len(replies)==2 and replies[1]=={'p_cooperation':BUY,'p_round':R2,'p_confirm':True,'p_note':'Подтверждаю четыре'}
   orders=calls('fk_order_purchase_round')
   assert len(orders)==1 and orders[0]['p_cooperation']==BUY and orders[0]['p_round']==R2 and orders[0]['p_reference']=='EXT-TEST'
   assert not calls('fk_confirm_purchase_participation') and not calls('fk_mark_purchase_ordered')
   await expect(page.locator('[data-closed-round]')).to_have_count(2)
   passed.append('The fresh reply and external order report both reference round 2')
  passed.append('Organizer mark is explicitly external/self-reported, not a fake order submission')

  await page.fill('#netPurchaseDelivered [name=note]','Synthetic arrival')
  await page.click('#netPurchaseDelivered button')
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
  await open_section(page,'purchase-progress')
  await expect(page.locator('#netPurchaseCollected')).to_be_visible()
  await page.fill('#netPurchaseCollected [name=note]','Synthetic pickup')
  await page.click('#netPurchaseCollected [value=yes]')
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
  await open_section(page,'purchase-progress')
  await expect(page.locator('#networkPanel')).to_contain_text('Выдача участникам')
  passed.append('Delivery and participant collection are separate self-reported states')

  await page.fill('#netPurchaseFinish [name=note]','Synthetic lifecycle completed without payment.')
  await page.click('#netPurchaseFinish button')
  await expect(page.locator('#netStatus')).to_contain_text('Сохранено на сервере',timeout=15000)
  await expect(page.locator('#networkPanel')).to_contain_text('Завершено')
  assert state['cooperations'][0]['status']=='done'
  assert not any('/payment' in url or '/checkout' in url for url,_ in state['requests'])
  passed.append('Purchase closes with result note and no payment or checkout request')

  assert errors==[],errors
  await context.close();await browser.close()

 report=f'purchase-rounds-{ENGINE}-ui-results.json' if ROUNDS else 'purchase-lifecycle-ui-results.json'
 OUT.joinpath(report).write_text(json.dumps({'passed':passed,'limits':['Synthetic API, not a real order or delivery','No money transfer, supplier acceptance or legal contract tested']},ensure_ascii=False,indent=2))
 print('\n'.join('PASS '+p for p in passed))

asyncio.run(main())
