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
              window.draw=(people,SEK,tasks)=>{
                const h=document.querySelector('main');
                h.innerHTML='<article class="card personal-identity"></article><article data-photo-person="other"></article>';
                const history=tasks?['buy','buy','organized','organized','lend','work'].map(kind=>({kind})).concat(
                  Array.from({length:7},(_,i)=>({kind:'help',task:String(i%tasks)}))):[];
                const api={user:()=>({id:'me'}),myBenefits:async()=>({saved:{EUR:2000,SEK},earned:99999999,people,received:0,history})};
                FolkoopTaskWork.mountFeedback(h,api,'me',{profile:{id:'me'}});
              };
              draw(9,999.99,4);
            }""",lang)
            main=page.locator('.my-benefits > summary')
            main.click()
            medals=page.locator('.my-medals')
            medals.locator('summary').click()
            assert not page.locator('[data-photo-person] .my-medals').count()
            assert medals.locator('.collected').count()==3
            assert medals.locator('button b').all_text_contents()[3:]==['4/5','9/10','99%']
            for button in medals.locator('button').all():
                button.click()
                assert button.get_attribute('aria-pressed')=='true'
                assert page.evaluate('document.documentElement.scrollWidth<=320')
            assert 'SEK' in medals.locator('[role=status]').inner_text()
            for args,n in [('10,1000,5',6),('0,0,0',0)]:
                page.evaluate('draw('+args+')')
                main.click()
                medals.locator('summary').click()
                assert medals.locator('.collected').count()==n
                assert medals.locator('button').count()==6
        print(engine.name,'PASS')
        browser.close()
