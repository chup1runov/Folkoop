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
              window.calls=[];let earned=null;
              const api={user:()=>({id:'me'}),noteReceipt:async(...a)=>{calls.push(a);earned=a[1]},
               myBenefits:async()=>({saved:{EUR:10,SEK:1278.99},earned,people:1,received:3,
                history:['help','buy','work','borrow','lend','organized'].map(kind=>({kind,title:'Test',dt:'2026-12-17',...(kind==='help'?{task:'t',ore:earned}:{})}))})};
              FolkoopTaskWork.mountFeedback(h,api,'me',{profile:{id:'me'}});
            }""",lang)
            assert not page.locator('[data-photo-person] .my-benefits').count()
            panel=page.locator('.my-benefits')
            panel.locator('summary').first.click()
            panel.locator('.benefit-line').nth(2).wait_for()
            assert panel.locator('.benefit-line').count()==3
            panel.locator('button').last.click()
            assert panel.locator('.benefit-line').count()==6
            panel.locator('.benefit-line details summary').click()
            assert page.evaluate('document.documentElement.scrollWidth<=320')
            panel.locator('input').fill('12,345')
            panel.locator('.benefit-line button').first.click()
            assert not page.evaluate('calls.length')
            panel.locator('input').fill('12,35')
            panel.locator('.benefit-line button').first.click()
            assert 'SEK' in panel.locator('strong').nth(1).inner_text()
            panel.locator('.benefit-line details summary').click()
            panel.locator('button').last.click()
            assert page.evaluate('calls')==[['t',1235,None],['t',None,1235]]
        print(engine.name,'PASS')
        browser.close()
