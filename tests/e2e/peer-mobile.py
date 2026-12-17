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
              const host=document.querySelector('main');
              host.innerHTML='<article class="card coop-summary"></article><article class="card" data-review-provider="b"></article>';
              window.calls=[];
              const api={user:()=>({id:'c'}),peerSummary:async()=>({supplier:{n:4,yes:2,partial:1}}),
               peerOptions:async()=>['organizer','supplier','host','lender','borrower'].map(role=>({role,person:'b',verdict:null,label:'2026-10-10'})),
               reviewPeer:async(item,value)=>{calls.push([item.role,item.revision||null,value]);return value?'rev':null;}};
              FolkoopTaskWork.mountFeedback(host,api,'c',{cooperations:[{id:'p',kind:'purchase',owner_id:'a'}]},'p');
            }""",lang)
            page.locator('[data-review-provider] summary').click()
            page.locator('[data-review-provider] summary',has_text='2/4').wait_for()
            for row in page.locator('.peer-vote').all():
                for index in (0,1,2,3):
                    row.locator('summary').click()
                    assert page.evaluate('document.documentElement.scrollWidth<=320')
                    row.locator('button').nth(index).click()
                    assert not row.evaluate('e=>e.open')
            assert page.evaluate('calls.length===20 && calls[1][1]==="rev" && calls[3][2]===null')
        print(engine.name,'PASS')
        browser.close()
