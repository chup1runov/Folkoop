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
              window.sent=[];
              Object.defineProperty(navigator,'canShare',{configurable:true,value:d=>d.files?.[0]?.type==='image/png'});
              Object.defineProperty(navigator,'share',{configurable:true,value:async data=>sent.push(data)});
              Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>sent.push({text})}});
              const api={user:()=>({id:'me'}),myBenefits:async()=>({saved:{},earned:999999,people:1,received:1,
               history:[{title:'PRIVATE',kind:'help',dt:'2026-12-01'}],
               monthly:{'2026-12':{saved:{SEK:123456.78,EUR:10},people:4,newcomers:2,deals:6},
                        '2026-11':{saved:{},people:1,newcomers:0,deals:1}}})};
              FolkoopTaskWork.mountFeedback(h,api,'me',{profile:{id:'me'}});
            }""",lang)
            assert not page.locator('[data-photo-person] .my-benefits').count()
            page.locator('.my-benefits > summary').click()
            panel=page.locator('.month-report')
            panel.locator('summary').click()
            panel.locator('select').select_option('2026-12')
            if lang=='ru':
                assert 'Твой декабрь' in panel.locator('summary').inner_text()
            assert panel.locator('textarea').is_hidden()
            panel.locator('label').nth(2).click()
            poster=panel.locator('canvas')
            poster.wait_for()
            assert 'PRIVATE' not in poster.get_attribute('aria-label') and 'SEK' not in poster.get_attribute('aria-label')
            panel.locator('button').nth(2).click()
            assert page.evaluate("""async()=>{const {files}=sent.pop(),f=files[0],img=new Image();
              img.src=URL.createObjectURL(f);await img.decode();
              return files.length===1 && f.name==='FOLKOOP-2026-12.png' && img.width===1080 && img.height===1920}""")
            panel.locator('.poster-modes button').last.click()
            preview=panel.locator('textarea').input_value()
            assert len(preview.splitlines())==2 and 'PRIVATE' not in preview and 'SEK' not in preview
            panel.locator('button').nth(2).click()
            assert page.evaluate('sent')==[{'text':preview}]
            panel.locator('label').first.click()
            panel.locator('button').last.click()
            assert 'SEK' in page.evaluate('sent[1].text') and 'EUR' in page.evaluate('sent[1].text')
            assert page.evaluate('document.documentElement.scrollWidth<=320')
            panel.locator('label').nth(1).click()
            panel.locator('label').nth(3).click()
            page.evaluate("Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false})")
            panel.locator('.poster-modes button').first.click()
            with page.expect_download() as info:
                panel.locator('button').nth(3).click()
            assert info.value.suggested_filename=='FOLKOOP-2026-12.png'
            assert panel.locator('button').nth(2).is_hidden()
            assert page.evaluate('document.documentElement.scrollWidth<=320')
            panel.locator('select').select_option('2026-11')
            assert poster.is_hidden()
            assert panel.locator('textarea').is_hidden() and panel.locator('input').first.is_disabled()
            panel.locator('label').last.click()
            panel.locator('summary').click()
            panel.locator('summary').click()
            assert panel.locator('textarea').is_hidden()
        print(engine.name,'PASS')
        browser.close()
