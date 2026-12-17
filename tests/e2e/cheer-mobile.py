"""Local synthetic milestones and intercepted file sharing only."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    for engine in (pw.chromium, pw.webkit):
        browser = engine.launch()
        page = browser.new_page(viewport={'width':320,'height':640})
        page.set_default_timeout(4000)
        def local(route):
            if route.request.url.endswith('wink.webp'):
                route.fulfill(path=Path('apps/web/folkoop-guide-wink.webp'))
            else:
                route.fulfill(content_type='text/html',body='<html lang="ru"><meta charset="utf-8"><main id="networkPanel"></main></html>')
        page.route('https://example.test/**',local)
        page.goto('https://example.test/')
        for css in ['folkoop','folkoop-guide','neighborhood']:
            page.add_style_tag(path='apps/web/'+css+'.css')
        page.add_script_tag(path='apps/web/network-task-work.js')
        page.evaluate("""()=>{
          window.sent=[];
          Object.defineProperty(navigator,'share',{configurable:true,value:async d=>sent.push(d)});
          Object.defineProperty(navigator,'canShare',{configurable:true,value:d=>d.files.length===1});
          window.draw=async(uid,counts)=>{
            const h=document.querySelector('main');
            h.innerHTML='<article class="card personal-identity"></article>';
            const api={user:()=>({id:uid}),myMedals:async()=>({counts}),myBenefits:async()=>({history:[],saved:{},earned:null,people:0,received:0})};
            FolkoopTaskWork.mountFeedback(h,api,uid,{profile:{id:uid}});
            await new Promise(resolve=>setTimeout(resolve,30));
          };
        }""")
        note=page.locator('.medal-cheer')
        for lang in 'ru en sv uk fi es ar fa bs ku so'.split():
            page.evaluate("""lang=>{
              document.documentElement.lang=lang;
              document.documentElement.dir=['ar','fa'].includes(lang)?'rtl':'ltr';
              window.uid='private-'+lang;
            }""",lang)
            page.evaluate('draw(uid,[1,0,0,0,0,0])')
            assert not note.count()
            page.evaluate('draw(uid,[3,1,0,0,0,0])')
            assert note.count()==1
            assert note.locator('svg').get_attribute('data-level')=='2'
            assert page.evaluate('document.documentElement.scrollWidth<=320')
            note.locator('button').last.click()
            assert note.locator('svg').get_attribute('data-level')=='1'
            note.locator('summary').click()
            note.locator('.medal-share button').first.click()
            assert page.evaluate("""async()=>{
              const payload=sent.pop(),file=payload.files[0],image=new Image();
              const url=URL.createObjectURL(file);
              image.src=url;await image.decode();URL.revokeObjectURL(url);
              return Object.keys(payload).length===1 && file.name==='FOLKOOP-badge-2-1.png' && image.width===1080 && image.height===1920;
            }""")
            note.locator('button').first.click()
            assert not note.count()
            for counts in ('3,1','1,0','3,1'):
                page.evaluate('draw(uid,['+counts+',0,0,0,0])')
                assert not note.count()
        page.emulate_media(reduced_motion='reduce')
        page.evaluate('draw(uid,[10,1,0,0,0,0])')
        assert note.locator('svg').evaluate('e=>getComputedStyle(e).animationName')=='none'
        assert not page.evaluate('sent.length')
        note.locator('button').first.click()
        page.locator('.my-benefits > summary').click()
        page.locator('.my-medals > summary').click()
        page.locator('.medal-tiles button').first.click()
        page.evaluate("Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false})")
        page.locator('.my-medals .medal-share summary').click()
        with page.expect_download() as info:
            page.locator('.my-medals .medal-share button').last.click()
        assert info.value.suggested_filename=='FOLKOOP-badge-1-3.png'
        assert page.locator('.my-medals .medal-share button').first.is_hidden()
        page.evaluate("""()=>{
          window.syncDraw=(first)=>{
            const h=document.querySelector('main');
            document.documentElement.lang='ru';document.documentElement.dir='ltr';
            h.innerHTML='<article class="card personal-identity"></article>';
            const api={user:()=>({id:'mine'}),myMedals:async()=>null,myBenefits:async()=>({history:[],saved:{},earned:null,people:0,received:0}),
              syncCheers:async legacy=>{
                window.imported=legacy;
                return {counts:[3,0,0,0,0,0],fresh:first?[0]:[],cheers:[{id:0,level:2,at:'2026-12-17T10:00:00Z'}]};
              }};
            FolkoopTaskWork.mountFeedback(h,api,'mine',{profile:{id:'mine'}});
          };
          localStorage.setItem('folkoop-medals-seen-v1:mine','[1,0,0,0,0,0]');
          syncDraw(true);
        }""")
        note.wait_for()
        assert page.evaluate('imported')==[1,0,0,0,0,0]
        page.evaluate("localStorage.clear();syncDraw(false)")
        page.locator('.my-benefits > summary').click()
        page.locator('.my-medals > summary').click()
        page.locator('.cheer-log summary').click()
        assert 'Серебро' in page.locator('.cheer-log').inner_text()
        assert not note.count() and page.evaluate('imported===null && document.documentElement.scrollWidth<=320')
        print(engine.name,'PASS')
        browser.close()
