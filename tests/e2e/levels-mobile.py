"""Playwright component checks. No external accounts or mail."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    for engine in (pw.chromium, pw.webkit):
        browser = engine.launch()
        page = browser.new_page(viewport={'width':320,'height':640})
        page.set_default_timeout(3000)
        page.set_content('<html lang="ru"><main id="networkPanel"></main></html>')
        for css in ['folkoop','folkoop-guide','neighborhood']:
            page.add_style_tag(path='apps/web/'+css+'.css')
        page.add_script_tag(path='apps/web/network-task-work.js')
        for lang in 'ru en sv uk fi es ar fa bs ku so'.split():
            page.evaluate("""lang=>{
              document.documentElement.lang=lang;
              document.documentElement.dir=['ar','fa'].includes(lang)?'rtl':'ltr';
              const h=document.querySelector('main');
              h.innerHTML='<article class="card personal-identity"></article><article data-photo-person="other"></article>';
              window.calls=[];
              const api={user:()=>({id:'me'}),myBenefits:async()=>({saved:{},earned:null,people:1,received:0,history:[]}),
                myMedals:async()=>({counts:[1,3,10,50,9,100000],published:true,revision:7,favorites:[1]}),
                saveMedals:async(...a)=>calls.push(a)};
              FolkoopTaskWork.mountFeedback(h,api,'me',{profile:{id:'me'}});
            }""",lang)
            page.locator('.my-benefits > summary').click()
            m=page.locator('.my-medals')
            m.locator('summary').click()
            assert m.locator('.medal-tiles svg').evaluate_all('xs=>xs.map(x=>x.dataset.level)')==['1','2','3','4',None,'1']
            boxes=m.locator('input')
            assert boxes.count()==5 and boxes.nth(1).is_checked()
            boxes.nth(0).check()
            boxes.nth(2).check()
            assert boxes.nth(3).is_disabled()
            assert page.evaluate('document.documentElement.scrollWidth<=320')
            m.locator('button').last.click()
            assert page.evaluate('calls')==[[[1,0,2],[1],7]]
            for i in range(3):
                boxes.nth(i).uncheck()
            m.locator('button').last.click()
            assert page.evaluate('calls[1]')==[[],[1,0,2],7]
            page.evaluate("""()=>{
              const el=document.querySelector('main');
              el.innerHTML='<header class="public-identity"></header>';
              FolkoopTaskWork.publicMedals(el.firstChild,[{id:1,level:2},{id:0,level:1},{id:2,level:3},{id:3,level:4}]);
            }""")
            assert page.locator('.profile-medals svg').count()==3
            assert page.evaluate('document.documentElement.scrollWidth<=320')
        print(engine.name,'PASS')
        browser.close()
