
# Locale fixtures exercise translated entry/story content; user language selection
# moved to Settings and is exercised by navigation-settings-browser.py.
async def set_fixture_language(page, code):
 await page.evaluate("""code=>{const gate=document.querySelector('#folkoopEntryGate'),opened=gate&&!gate.hidden,exited=opened&&!gate.querySelector('[data-entry=\"email\"]').hidden;const select=document.querySelector('#language');select.value=code;select.dispatchEvent(new Event('change',{bubbles:true}));if(opened)window.dispatchEvent(new CustomEvent('folkoop:open-entry',{detail:{source:exited?'guest-exit':'fixture'}}));}""", code)

"""FOLKOOP Mura visit + read-only guided-space browser contract.
No live accounts and no external API requests.
"""
import asyncio,json,os,shutil
from pathlib import Path
from playwright.async_api import async_playwright,expect

BASE=os.getenv('BASE_URL','http://127.0.0.1:4173/Folkoop/')
OUT=Path(os.getenv('QA_OUTPUT','qa-output'));OUT.mkdir(exist_ok=True)
BANNED_MURA=('пилот','демо','учебн','пример','регистрац','войти','электронная почта','e-mail','сервер','локальная рабочая','прототип','не зашифрован','не подключено','pilot','demo','learning example','register','sign in','server-backed','prototype','not encrypted','local workspace')

async def assert_mura_immersed(page,scope='body'):
 text=(await page.locator(scope).inner_text()).lower()
 # Allow the explicit illustration label only inside its own scope.
 label=page.locator(scope).locator('.near-mura:visible')
 if await label.count():
  await expect(label).to_have_text('Примеры Муры')
  text=text.replace('примеры муры','',1)
 for banned in BANNED_MURA:
  assert banned not in text,(banned,text[:800])
 assert await page.locator('#folkoopEntryGate:visible').count()==0
 assert await page.locator('#netLogin:visible').count()==0

async def main():
 passed=[]
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'),args=['--no-sandbox'])
  context=await browser.new_context(viewport={'width':390,'height':844},locale='ru-RU',service_workers='block')
  await context.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false});localStorage.clear();sessionStorage.clear();")
  external=[]
  writes=[]
  async def route(request):
   if request.request.method not in ('GET','HEAD'):
    writes.append(request.request.method+' '+request.request.url)
    await request.abort()
   elif request.request.url.startswith(BASE):
    await request.continue_()
   else:
    external.append(request.request.url)
    await request.abort()
  await context.route('**/*',route)
  page=await context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto(BASE)

  await expect(page.locator('#folkoopEntryGate')).to_be_visible()
  assert await page.locator('[data-entry-language]').count()==11
  await set_fixture_language(page, 'ru')
  await expect(page.locator('#entryGateTitle')).to_have_text('Вместе дешевле')
  await expect(page.locator('#entryGateBody')).to_contain_text('Гётеборг · Пример Муры')
  await expect(page.locator('.entry-gap')).to_have_text('Ещё 2 м³ до скидки')
  await expect(page.locator('.tile-purchase .tile-go')).to_have_text('Выбрать долю')
  await expect(page.locator('[data-entry="email"]')).to_be_hidden()
  await expect(page.locator('[data-entry="guest"]')).to_have_text('Экскурсия с Мурой')
  await page.screenshot(path=str(OUT/'folkoop-v037-entry-choice-mobile.png'),full_page=True)
  passed.append('First visit leads into Mura without surfacing registration')

  await page.click('[data-entry="guest"]')
  await expect(page.locator('#folkoopEntryGate')).to_be_hidden()
  await expect(page.locator('#onboarding')).to_be_visible()
  await expect(page.locator('#onboardingTitle')).to_have_text('Профиль')
  await expect(page.locator('#onboardingBody')).to_contain_text('С чего познакомимся?')
  await page.locator('.mura-dialog-detail summary').click()
  await expect(page.locator('.mura-dialog-detail')).to_contain_text('Здесь мои интересы, люди и незавершённые идеи')
  await page.locator('.mura-dialog-detail summary').click()
  await expect(page.locator('#onboardingProgress')).to_contain_text('1 / 5')
  passed.append('Visiting Mura launches an in-character walk through her own account')
  await page.click('[data-onboarding="skip"]')
  await expect(page.locator('#networkPanel')).to_be_visible()
  await page.evaluate("localStorage.setItem('folkoop-onboarding-v3','done');window.dispatchEvent(new CustomEvent('folkoop:open-entry'))")
  await expect(page.locator('#folkoopEntryGate')).to_be_visible()
  await page.click('[data-entry="guest"]')
  await expect(page.locator('#onboarding')).to_be_visible()
  await expect(page.locator('#onboardingTitle')).to_have_text('Профиль')
  await page.click('[data-onboarding="skip"]')
  await expect(page.locator('#networkPanel')).to_be_visible()
  passed.append('Explicit visit to Mura restarts her tour even when onboarding was completed before')
  await page.evaluate("location.hash='#/home'")
  await expect(page.locator('.mura-home')).to_be_visible()
  await expect(page.locator('.demo-profile-card')).to_contain_text('Мура')
  await expect(page.locator('#muraEntryTitle')).to_be_visible()
  await expect(page.locator('.mura-story-grid')).to_contain_text('Обмен растениями и семенами по соседству')
  await expect(page.locator('.mura-conversation-list')).to_contain_text('Omar')
  await expect(page.locator('.mura-drafts')).to_contain_text('Одолжить дрель на вечер')
  await page.locator('details.mura-outcomes > summary').click()
  await expect(page.locator('.mura-outcome-grid')).to_be_visible()
  assert await page.locator('.mura-outcome-grid .mura-story-card').count()==3
  await expect(page.locator('.mura-outcome-grid')).to_contain_text('Соседское ремонтное кафе')
  await expect(page.locator('.mura-outcome-grid')).to_contain_text('Одолжила складную лестницу')
  await expect(page.locator('.mura-outcome-grid')).to_contain_text('Сфотографировала ремонтное кафе')
  assert await page.locator('.guest-demo-banner').count()==0
  await expect(page.locator('#networkPanel')).to_contain_text('Купить сухие дрова вместе')
  visible_guest_text=(await page.locator('body').inner_text()).lower()
  assert 'demo' not in visible_guest_text and 'демо' not in visible_guest_text
  assert await page.evaluate("sessionStorage.getItem('folkoop-entry-mode-v1')==='guest'")
  assert await page.locator('.pilot:visible').count()==0
  await expect(page.locator('#locationLabel')).to_have_text('Göteborg')
  assert await page.locator('#netLogin').count()==0
  body_text=await page.locator('body').inner_text()
  assert 'ПЕРВАЯ РАБОЧАЯ ВЕРСИЯ' not in body_text
  assert 'Выполняется…' not in body_text
  await assert_mura_immersed(page)
  assert not [u for u in external if 'supabase.co' in u],external
  await page.screenshot(path=str(OUT/'folkoop-v035-guest-home-mobile.png'),full_page=True)
  passed.append('Mura Home is a lived-in account surface with no signup, pilot or technical chrome')
  await expect(page.locator('#mobilePrimaryNav [data-mobile-nav="home"]')).to_have_attribute('aria-label','Профиль')
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="me"]')).to_have_attribute('aria-current','page')
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="me"]')).to_contain_text('Профиль')
  await page.click('#mobileContextDock [data-mobile-subnav="me"]')
  await expect(page.locator('.demo-profile-card')).to_be_visible()
  await expect(page.locator('#mobilePrimaryNav [data-mobile-nav="home"]')).to_have_attribute('aria-current','page')
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="me"]')).to_have_attribute('aria-current','page')
  await page.click('#mobileContextDock [data-mobile-subnav="me"]')
  await expect(page.locator('.mura-home')).to_be_visible()
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="me"]')).to_have_attribute('aria-current','page')
  passed.append('Mura and Profile are one personal hub with working Profile/Settings secondary navigation')
  assert await page.locator('#mobilePrimaryNav a').count()==5
  await page.click('#mobileContextDock [data-mobile-subnav="settings"]')
  await expect(page.locator('#appearanceTheme')).to_be_visible()
  await expect(page.locator('#workspace [data-mobile-action="exitmura"]')).to_have_text('Выйти из аккаунта Муры')
  assert await page.locator('[data-mobile-action="signin"]').count()==0
  await page.click('#mobileContextDock [data-mobile-subnav="me"]')
  passed.append('Mura visit context has an explicit exit and no registration CTA inside the account')

  await page.click('#mobilePrimaryNav [data-mobile-nav="center"]')
  await page.click('#mobileContextDock [data-mobile-subnav="people"]')
  await expect(page.locator('#networkPanel')).to_contain_text('Anna')
  await expect(page.locator('#networkPanel')).to_contain_text('Omar')
  assert await page.locator('.guest-demo-banner').count()==0
  await expect(page.locator('#networkPanel')).to_contain_text('Johan')
  await expect(page.locator('#networkPanel')).to_contain_text('Sara')
  await expect(page.locator('#networkPanel')).to_contain_text('Fatima')
  assert await page.locator('.mura-person-page-card').count()==6
  await expect(page.locator('#networkPanel')).to_contain_text('С кем я покупаю, чиню и меняюсь.')
  await expect(page.locator('#networkPanel')).to_contain_text('Все герои и их портреты вымышлены.')
  await assert_mura_immersed(page,'#networkPanel')
  passed.append('Mura People shows relationships rather than a generic directory')

  # Physical-iPhone regression: route tabs must follow the actual route, not a stale virtual subsection.
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="people"]')).to_have_attribute('aria-current','page')
  await page.click('#mobileContextDock [data-mobile-subnav="communities"]')
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="communities"]')).to_have_attribute('aria-current','page')
  assert await page.locator('#mobileContextDock [data-mobile-subnav="people"][aria-current="page"]').count()==0
  await page.click('#mobilePrimaryNav [data-mobile-nav="together"]')
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="together"]')).to_have_attribute('aria-current','page')
  passed.append('Mobile route tabs keep Center people/communities separate from Together without stale selection')


  for route_name,expected in [('communities','Соседи Olofstorp'),('messages','Обмен растениями'),('together','Купить сухие дрова вместе')]:
   if route_name=='together':
    await page.click('#mobilePrimaryNav [data-mobile-nav="together"]')
   elif route_name in ('communities',):
    await page.click('#mobilePrimaryNav [data-mobile-nav="center"]')
    await page.click(f'#mobileContextDock [data-mobile-subnav="{route_name}"]')
   else:
    await page.click(f'#mobilePrimaryNav [data-mobile-nav="{route_name}"]')
   await expect(page.locator('#networkPanel')).to_contain_text(expected)
   assert await page.locator('.guest-demo-banner').count()==0
   await assert_mura_immersed(page,'#networkPanel')
   passed.append('Mura can browse Communities, Messages and Cooperation without product-meta chrome')

  await page.click('#mobilePrimaryNav [data-mobile-nav="together"]')
  firewood=page.locator('article.card').filter(has_text='Купить сухие дрова вместе')
  await firewood.locator('[data-coop="open"]').click()
  economy=page.locator('[data-coop-section="economic-flow"]')
  await expect(economy).to_be_visible()
  await economy.locator('summary').click()
  await expect(economy).to_contain_text('Закупка')
  await expect(economy).to_contain_text('Покупатель')
  await expect(economy).to_contain_text('Логистика')
  assert await economy.locator('form').count()==0
  assert await economy.locator('[data-economic]').count()==0
  passed.append('Mura firewood story exposes Economic Flow roles read-only')
  await page.click('[data-coop="back"]')

  await page.click('#mobilePrimaryNav [data-mobile-nav="center"]')
  await page.click('#mobileContextDock [data-mobile-subnav="communities"]')
  if await page.locator('[data-net="back"]').count():
   await page.locator('[data-net="back"]').first.click()
  await expect(page.locator('.mura-community-card')).to_have_count(4)
  await expect(page.locator('#networkPanel')).to_contain_text('Ремонт и повторное использование')
  await expect(page.locator('#networkPanel')).to_contain_text('Воскресная прогулка и уборка')
  passed.append('Mura Communities contains four lived-in places with current activity')

  await page.click('#mobilePrimaryNav [data-mobile-nav="messages"]')
  await expect(page.locator('.mura-chat-card')).to_have_count(5)
  assert await page.get_by_role('heading',name='Мои разговоры',exact=True).count()==0
  await expect(page.locator('#networkPanel')).to_contain_text('Johan')
  await expect(page.locator('#networkPanel')).to_contain_text('Воскресная прогулка и уборка')
  passed.append('Mura Messages contains five conversations tied to different parts of her life')

  await page.click('#mobilePrimaryNav [data-mobile-nav="messages"]')
  assert await page.locator('#netLogin').count()==0
  await expect(page.locator('#networkPanel')).to_contain_text('Omar')
  direct=page.locator('article.card').filter(has_text='Omar')
  await expect(direct).to_be_visible()
  await direct.locator('[data-net="openChat"]').click()
  await expect(page.locator('[data-net="backChats"]')).to_have_text('Мои разговоры')
  assert await page.locator('[data-net="backChats"]').get_by_text('Все сообщества',exact=True).count()==0
  await expect(page.locator('#networkPanel')).to_contain_text('Могу помочь забрать дрова')
  await assert_mura_immersed(page,'#networkPanel')
  assert 'без сквозного шифрования' not in (await page.locator('#networkPanel').inner_text()).lower()
  passed.append('Mura Messages opens an existing conversation with no login/server/security boilerplate')

  await page.click('#mobilePrimaryNav [data-mobile-nav="city"]')
  await expect(page.locator('#cityWorkspace')).to_be_visible()
  assert 'Укажи свой город' not in await page.locator('body').inner_text()
  await expect(page.locator('#mobilePrimaryNav [data-mobile-nav="center"]')).to_be_visible()
  frame=page.frame_locator('#cityFrame')
  city_text=(await frame.locator('body').inner_text()).lower()
  for banned in ('демо','пилот','прототип','demo','pilot','prototype','feedback'):
   assert banned not in city_text,(banned,city_text[:1000])
  await assert_mura_immersed(page)
  passed.append('Mura City opens Göteborg official-source tools with Center available as a separate primary space')

  # Mura may carry truthful public source context into her authored Center story, but remains read-only.
  # Emit the production same-origin handoff from the actual City iframe.
  # Unit tests separately prove source-backed cards render the same handoff control/payload.
  await frame.locator('body').evaluate("""() => {
   parent.postMessage({
    type:'folkoop:city-handoff',
    context:{
     kind:'planning',
     title:'Mura source-backed planning example',
     sourceId:'goteborg_open_plans',
     sourceName:'Untrusted iframe label',
     sourceUrl:'https://goteborg.se/wps/portal/start/byggande--lantmateri-och-planarbete/stadsutveckling-och-planering'
    }
   },location.origin);
  }""")
  await expect(page).to_have_url(BASE+'#/center')
  await expect(page.locator('[data-center-story="city-handoff"]')).to_be_visible()
  await expect(page.locator('[data-center-story="city-handoff"] a[href*="goteborg.se"]')).to_have_count(1)
  await expect(page.locator('[data-center-story="city-handoff"] .badge')).to_have_text('Город → FOLKOOP')
  assert await page.locator('#workspace a[href*="t.me"]').count()==0
  await assert_mura_immersed(page,'#workspace')
  assert not [u for u in external if 'supabase.co' in u],external
  passed.append('Mura City source can continue read-only into authored Center context with the official source preserved')

  await page.click('#mobilePrimaryNav [data-mobile-nav="center"]')
  await expect(page.locator('#workspace [data-center-story="local"]')).to_be_visible()
  await expect(page.locator('#workspace [data-center-story="local"]')).to_contain_text('ГБГ Форум')
  await expect(page.locator('#workspace')).to_contain_text('специально созданных персонажей')
  for center_route in ('people','communities','city','action'):
   await expect(page.locator(f'#workspace [data-center-route="{center_route}"]')).to_be_visible()
  assert await page.locator('#workspace a[href*="t.me"]').count()==0
  await expect(page.locator('#workspace')).to_contain_text('не утверждаем, что физический Центр FOLKOOP уже открыт')
  await assert_mura_immersed(page,'#workspace')
  passed.append('Mura Center opens authored Göteborg context without live forum sync, copied messages or venue claims')

  await page.click('#mobilePrimaryNav [data-mobile-nav="home"]')
  await page.click('#mobileContextDock [data-mobile-subnav="me"]')
  await expect(page.locator('.demo-profile-card')).to_contain_text('Мура')
  await expect(page.locator('.demo-profile-card')).to_contain_text('Göteborg')
  await expect(page.locator('.mura-drafts')).to_contain_text('Одолжить дрель на вечер')
  await expect(page.locator('.mura-drafts')).to_contain_text('Могу проверить резюме')
  assert await page.locator('#netLogin').count()==0
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="settings"]')).to_have_count(1)
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="about"]')).to_have_count(0)
  await page.click('#mobileContextDock [data-mobile-subnav="settings"]')
  await expect(page.locator('#workspace [data-mobile-action="language"]')).to_be_visible()
  await page.click('#mobileContextDock [data-mobile-subnav="me"]')
  await expect(page.locator('.mura-drafts')).to_contain_text('Попробовать ежемесячный обмен навыками')
  assert await page.locator('.mura-draft-card').count()==6
  await assert_mura_immersed(page,'#networkPanel')
  passed.append('Mura Profile is a personal life map with drafts, Göteborg and private drafts preserved and Settings available')


  await page.click('#mobilePrimaryNav [data-mobile-nav="together"]')
  await page.click('#mobileContextDock [data-mobile-subnav="projects-overview"]')
  await expect(page.locator('#networkPanel')).to_contain_text('Обмен растениями и семенами по соседству')
  await page.click('[data-coop="open"]')
  await expect(page.locator('#networkPanel')).to_contain_text('Подтвердить место для обмена')
  await expect(page.locator('.coop-summary-stats')).to_be_visible()
  tasks=page.locator('[data-coop-section="tasks"]')
  members=page.locator('[data-coop-section="members"]')
  activity=page.locator('[data-coop-section="activity"]')
  assert await tasks.get_attribute('open') is None
  assert await members.get_attribute('open') is None
  assert await activity.get_attribute('open') is None
  await tasks.locator('summary').click()
  await expect(tasks).to_contain_text('Подтвердить место для обмена')
  await members.locator('summary').click()
  await expect(members).to_contain_text('Anna')
  passed.append('Project starts with summary/next step and keeps tasks, participants and activity collapsible')
  assert await page.locator('#networkPanel form:visible').count()==0
  assert await page.locator('#workspace').is_hidden()
  assert await page.locator('[data-coop="delete"]:visible').count()==0
  assert await page.locator('[data-coop="deleteTask"]:visible').count()==0
  await page.screenshot(path=str(OUT/'folkoop-v035-guest-project-mobile.png'),full_page=True)
  await assert_mura_immersed(page,'#networkPanel')
  passed.append('Mura project view shows people, tasks, activity and chat without mutation or technical clutter')

  await page.click('#mobilePrimaryNav [data-mobile-nav="home"]')
  await expect(page.locator('.mura-home')).to_be_visible()
  assert await page.locator('[data-home="createCoop"]').count()==0
  assert await page.locator('[data-demo="register"]').count()==0
  assert await page.locator('#folkoopEntryGate').is_hidden()
  passed.append('Mura Home stays exploratory and does not surface registration or mutation CTAs')

  await page.locator('#skip').focus()
  await page.keyboard.press('Enter')
  assert await page.evaluate("document.activeElement?.id")=='networkPanel'
  passed.append('Skip link targets the visible Mura content surface')

  # Regression: Home conversation previews must open the selected conversation.
  home_chat=page.locator('.mura-conversation-list [data-net="openChat"]').first
  chat_id=await home_chat.get_attribute('data-id')
  await page.locator('details.compact-section').filter(has=page.locator('.mura-conversation-list')).locator('summary').first.click()
  await home_chat.click()
  await page.wait_for_url('**#/messages')
  await expect(page.locator('[data-net="backChats"]')).to_be_visible()
  assert await page.locator('[data-net="openChat"][data-id="'+chat_id+'"]').count()==0
  passed.append('Mura Home conversation preview opens the selected conversation')

  # Regression: changing a virtual subtab must leave an open entity detail.
  await page.click('#mobilePrimaryNav [data-mobile-nav="together"]')
  await page.click('#mobileContextDock [data-mobile-subnav="projects-overview"]')
  await page.locator('[data-coop="open"]').first.click()
  await expect(page.locator('[data-coop="back"]')).to_be_visible()
  await page.click('#mobileContextDock [data-mobile-subnav="projects-tasks"]')
  assert await page.locator('[data-coop="back"]').count()==0
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="projects-tasks"]')).to_have_attribute('aria-current','page')
  await page.click('#mobilePrimaryNav [data-mobile-nav="messages"]')
  await page.locator('[data-net="openChat"]').first.click()
  await expect(page.locator('[data-net="backChats"]')).to_be_visible()
  await page.click('#mobileContextDock [data-mobile-subnav="messages-contacts"]')
  assert await page.locator('[data-net="backChats"]').count()==0
  await expect(page.locator('#mobileContextDock [data-mobile-subnav="messages-contacts"]')).to_have_attribute('aria-current','page')
  passed.append('Project and message subtabs clear stale open entity details')

  await page.click('#mobilePrimaryNav [data-mobile-nav="home"]')
  await page.click('#mobileContextDock [data-mobile-subnav="me"]')
  await page.click('#mobileContextDock [data-mobile-subnav="settings"]')
  await expect(page.locator('#workspace [data-mobile-action="exitmura"]')).to_have_text('Выйти из аккаунта Муры')
  await page.click('#workspace [data-mobile-action="exitmura"]')
  await expect(page.locator('#folkoopEntryGate')).to_be_visible()
  await expect(page.locator('[data-entry="email"]')).to_be_visible()
  await expect(page.locator('[data-entry="email"]')).to_have_text('Войти / зарегистрироваться')
  await expect(page.locator('#entryGateTitle')).to_have_text('Хочешь такой FOLKOOP для себя?')
  passed.append('Registration appears only after the visitor explicitly leaves Mura')

  await page.click('[data-entry="email"]')
  await expect(page.locator('#folkoopEntryGate')).to_be_hidden()
  await expect(page.locator('#netLogin')).to_be_visible()
  await expect(page.locator('.pilot-login-shell h2')).to_have_text('Вход или регистрация')
  await expect(page.locator('.pilot-login-intro')).to_have_count(0)
  await expect(page.locator('#pilotInviteHint')).to_have_text('Код нужен только в первый раз')
  await expect(page.locator('#netLogin [name=policyAccepted]')).not_to_be_checked()
  assert await page.locator('.pilot-login-shell').get_by_text('Вход в пилот',exact=True).count()==0
  await expect(page.locator('.folkoop-guide-actor')).to_be_hidden()
  assert await page.locator('.mobile-demo-chip').count()==0
  assert await page.locator('#mobilePrimaryNav .net-count').count()==0
  assert await page.evaluate("sessionStorage.getItem('folkoop-entry-mode-v1')==='account'")
  await page.evaluate("location.hash='#/center'")
  await page.wait_for_timeout(120)
  assert await page.locator('[data-center-story="city-handoff"]').count()==0
  passed.append('Leaving Mura creates a clear account boundary without pilot copy, Mura chip, demo badges or City handoff state')


  # Regression: a returning browser may already have completed onboarding, but an explicit
  # invitation to visit Mura must still launch the full tour.
  await context.close()
  context=await browser.new_context(viewport={'width':390,'height':844},locale='ru-RU',service_workers='block')
  await context.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false});localStorage.setItem('folkoop-language','ru');localStorage.setItem('folkoop-language-choice-v1','done');localStorage.setItem('folkoop-onboarding-v3','done');sessionStorage.clear();")
  await context.route('**/*',route)
  page=await context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto(BASE)
  await expect(page.locator('#folkoopEntryGate')).to_be_visible()
  await page.click('[data-entry="guest"]')
  await expect(page.locator('#onboarding')).to_be_visible()
  await expect(page.locator('#onboardingProgress')).to_contain_text('1 / 5')
  passed.append('Explicit visit to Mura restarts the tour even when onboarding was completed before')

  # Regression: an explicit visit to Mura must start the tour even when this
  # browser has completed onboarding before.
  await page.evaluate("localStorage.setItem('folkoop-onboarding-v3','done');sessionStorage.removeItem('folkoop-entry-mode-v1')")
  await page.reload()
  await expect(page.locator('#folkoopEntryGate')).to_be_visible()
  await page.click('[data-entry="guest"]')
  await expect(page.locator('#onboarding')).to_be_visible()
  await expect(page.locator('#onboardingProgress')).to_contain_text('1 / 5')
  passed.append('Explicitly visiting Mura always starts her tour even after onboarding was completed earlier')
  await page.click('[data-onboarding="skip"]')

  # Regression: accepting the implicit browser language by entering Mura must survive reload.
  await context.close()
  context=await browser.new_context(viewport={'width':390,'height':844},locale='ru-RU',service_workers='block')
  await context.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})")
  await context.route('**/*',route)
  page=await context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto(BASE)
  await expect(page.locator('#folkoopEntryGate')).to_be_visible()
  await page.click('[data-entry="guest"]')
  await expect(page.locator('#onboarding')).to_be_visible()
  await page.click('[data-onboarding="skip"]')
  await expect(page.locator('.demo-profile-card')).to_be_visible()
  await page.reload()
  await expect(page.locator('#folkoopEntryGate')).to_be_hidden()
  await page.wait_for_url('**#/me')
  await expect(page.locator('#networkPanel')).to_be_visible()
  await expect(page.locator('#networkPanel')).to_contain_text('Мура')
  assert await page.evaluate("sessionStorage.getItem('folkoop-entry-mode-v1')==='guest'")
  passed.append('Implicit browser language is accepted when entering Mura and reload does not reopen first contact')

  # Regression: Mura keeps her in-memory Göteborg context when browser Storage is unavailable.
  await context.close()
  context=await browser.new_context(viewport={'width':390,'height':844},locale='ru-RU',service_workers='block')
  await context.add_init_script("""Object.defineProperty(navigator,'webdriver',{get:()=>false});
    for(const proto of [Storage.prototype]){
      proto.getItem=function(){throw new DOMException('blocked','SecurityError')};
      proto.setItem=function(){throw new DOMException('blocked','SecurityError')};
      proto.removeItem=function(){throw new DOMException('blocked','SecurityError')};
    }""")
  await context.route('**/*',route)
  page=await context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto(BASE)
  await expect(page.locator('#folkoopEntryGate')).to_be_visible()
  await page.click('[data-entry="guest"]')
  await expect(page.locator('#onboarding')).to_be_visible()
  await page.click('[data-onboarding="skip"]')
  await page.click('#mobilePrimaryNav [data-mobile-nav="city"]')
  await expect(page.locator('#cityWorkspace')).to_be_visible()
  assert 'Укажи свой город' not in await page.locator('body').inner_text()
  passed.append('Mura retains Göteborg in memory when Storage access is blocked')

  assert not errors,errors
  assert not writes,writes
  await context.close();await browser.close()

 OUT.joinpath('guest-demo-results.json').write_text(json.dumps({
  'passed':passed,
  'limits':['Mura and her circle are fictional local story data, never evidence of real participants or activity','A visitor cannot mutate network state','Chromium emulation is not physical iPhone Safari acceptance']
 },ensure_ascii=False,indent=2))
 print('\n'.join('PASS '+x for x in passed))

asyncio.run(main())
