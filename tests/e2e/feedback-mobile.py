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
        page.evaluate("""() => {
          window.calls=[];
          window.draw=(uid,stage='verified',tag=null)=>{
            const h=document.querySelector('main');
            h.innerHTML='<article class="card personal-identity"></article><article class="card" data-photo-person="worker"></article><article class="coop-task-row" data-photo-task="task"></article>';
            const api={user:()=>({id:uid}),reviewResult:async(...a)=>calls.push(a),
              trustCard:async id=>({purchases:3,timely:4,returned:5,savings:id==='worker'?{}:{SEK:123456.78,EUR:45}}),
              resultSummary:async id=>({results:2,people:1,helpful:1})};
            FolkoopTaskWork.mountFeedback(h,api,uid,{projectTasks:[{id:'task',status:'done',work_stage:stage,assignee_id:'worker',reviewed_by:'judge',work_revision:3,feedback_tag:tag}]});
          };
          draw('judge','submitted');
        }""")
        row=page.locator('.coop-task-row')
        assert not row.locator('select').count()
        page.evaluate("draw('worker','verified','clear')")
        assert 'Понятный результат' in row.inner_text() and not row.locator('select').count()
        page.evaluate("draw('judge')")
        for tag in ('helpful','clarify',''):
            row.locator('summary').click()
            row.locator('select').select_option(tag)
            row.locator('button').click()
            row.locator('details:not([open])').wait_for()
        assert page.evaluate('calls')==[['task',3,None,'helpful'],['task',3,'helpful','clarify'],['task',3,'clarify',None]]
        for lang in 'ru en sv uk fi es ar fa bs ku so'.split():
            page.evaluate("""lang=>{document.documentElement.lang=lang;document.documentElement.dir=['ar','fa'].includes(lang)?'rtl':'ltr';draw('judge')}""",lang)
            for summary in page.locator('summary').all():
                summary.click()
            assert page.locator('.trust-grid strong').all_text_contents()[:3]==['2','3','4/5']
            assert 'SEK' in page.locator('.personal-identity').inner_text()
            assert '—' in page.locator('[data-photo-person]').inner_text()
            assert '× 1' in page.locator('.personal-identity').inner_text()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),lang
        print(engine.name,'PASS 11 locales, 320px, permissions, create/edit/withdraw, summary')
        browser.close()
