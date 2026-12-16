"""FK-WEB-013. Local examples only. No account, writes or external network."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

BASE=os.getenv('BASE_URL','http://127.0.0.1:4683/')
assert urlparse(BASE).hostname in ('127.0.0.1','localhost','::1')
OUT=Path(os.getenv('QA_OUTPUT','qa-output'))
OUT.mkdir(parents=True,exist_ok=True)

def swipe(loc,dx,dy=2):
    # Synthetic touch events also work in WebKit without a protocol-specific driver.
    loc.evaluate("""(el,[dx,dy])=>{
      const from={identifier:1,clientX:160,clientY:100};
      const to={identifier:1,clientX:160+dx,clientY:100+dy};
      for(const type of ['touchstart','touchend']){
        const ev=new Event(type,{bubbles:true});
        Object.assign(ev,{touches:type==='touchstart'?[from]:[],changedTouches:[to]});
        el.dispatchEvent(ev);
      }
    }""",[dx,dy])

def run(browser,lang,width,theme):
    ctx=browser.new_context(viewport={'width':width,'height':844 if width>320 else 568},
        locale=lang,service_workers='block',reduced_motion='reduce',has_touch=True)
    ctx.add_init_script(f"""Object.defineProperty(navigator,'webdriver',{{get:()=>false}});
        localStorage.setItem('folkoop-language','{lang}');
        localStorage.setItem('folkoop-language-choice-v1','done');
        localStorage.setItem('folkoop-theme-v1','{theme}');""")
    errors=[]
    def restrict(r):
        if r.request.url.startswith(BASE) and r.request.method=='GET':r.continue_()
        else:
            errors.append(r.request.method)
            r.abort()
    ctx.route('**/*',restrict)
    p=ctx.new_page()
    p.set_default_timeout(6000)
    p.on('pageerror',lambda e: errors.append(str(e)))
    l=p.locator
    def shot(name):
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        p.screenshot(path=str(OUT/f'{lang}-{width}-{name}.png'))
    def amount(selector):
        return ''.join(x for x in l(selector).inner_text() if x.isdigit())
    def choose(prefix,word):
        select=l('[data-near-area]')
        value=select.evaluate("""(s,[prefix,word])=>Array.from(s.options).find(
         o=>o.value.startsWith(prefix)&&o.textContent.includes(word))?.value""",[prefix,word])
        assert value,(prefix,word,select.inner_text())
        select.select_option(value)
    try:
        p.goto(BASE)
        l('[data-browse-near]').click()
        expect(l('#onboarding')).to_be_hidden()
        visible=l('[data-together-card]:visible')
        expect(visible).to_have_count(12)
        choose('near:','Olofstorp')
        assert visible.count()>0 and all('Olofstorp' in x for x in visible.all_inner_texts())
        choose('city:','Göteborg')
        assert visible.count()>0 and all('Mölndal' not in x for x in visible.all_inner_texts())
        l('[data-together-kind=purchase]').click()
        q=l('[data-near-query]')
        q.fill('Mölndal')
        expect(visible).to_have_count(0)
        l('[data-near-expand]').click()
        expect(visible).to_have_count(1)
        expect(q).to_have_value('Mölndal')
        expect(l('[data-together-kind=purchase]')).to_have_attribute('aria-pressed','true')
        choose('country:','SE')
        expect(visible).to_have_count(1)
        choose('city:','Mölndal')
        visible.locator('button').first.click()
        expect(l('.coop-summary')).to_contain_text('Mölndal')
        l('[data-coop=back]').click()
        expect(q).to_have_value('Mölndal')
        assert 'mölndal' in l('[data-near-area]').input_value()
        q.fill('no-such-item')
        l('[data-near-reset]').click()
        l('.near-open').first.click()
        expect(l('[data-volume-saving]')).to_be_visible()
        expect(l('#onboarding')).to_be_hidden()
        assert amount('.volume-mine span:last-child b')=='163250'
        assert amount('[data-volume-saving]')=='15750'
        if width==390:
            assert l('[data-practice-start]').bounding_box()['y']+44<l('.mobile-primary-nav').bounding_box()['y']
        shot('example')
        l('.lot-members > summary').click()
        expect(l('.coop-summary-description')).to_be_visible()
        l('.lot-members > summary').click()
        l('[data-practice-start]').click()
        expect(l('.volume-compact')).to_have_attribute('data-lesson','share')
        l('[data-share-step="1"]').press('Enter')
        expect(l('.volume-compact')).to_have_attribute('data-lesson','target')
        assert amount('[data-volume-saving]')=='23625'
        dx=90 if lang=='ar' else -90
        swipe(l('.volume-meter'),dx,110)
        expect(l('[data-volume-pick="0"]')).to_have_attribute('aria-pressed','true')
        swipe(l('.volume-meter'),dx)
        expect(l('[data-volume-pick="1"]')).to_have_attribute('aria-pressed','true')
        assert amount('[data-volume-saving]')=='390'
        expect(l('.volume-note b')).to_be_visible()
        expect(l('[data-practice-compare]')).to_be_visible()
        shot('practice')
        l('.volume-detail summary').click()
        expect(l('.volume-split')).to_be_visible()
        l('[data-volume-pick="0"]').click()
        expect(l('.volume-split')).to_be_visible()
        assert amount('[data-volume-saving]')=='23625'
        l('[data-practice-compare]').click()
        expect(l('[data-purchase-comparison] table')).to_be_visible()
        expect(l('#networkPanel form:visible')).to_have_count(0)
        p.goto(BASE+'#/me')
        l('.story-own-circle').click()
        story=l('.story-paper')
        expect(story).to_be_visible()
        before=story.text_content()
        swipe(story,dx)
        expect(story).not_to_have_text(before)
        swipe(story,-dx)
        expect(story).to_have_text(before)
        p.keyboard.press('Escape')
        if lang=='ru':
            l('#folkoopGuideActor').click()
            chat=l('[data-mura-ask]')
            field=chat.locator('input')
            field.fill('Что есть в Мёльндале?')
            field.press('Enter')
            expect(chat.locator('.mura-listings button')).to_have_count(1)
            expect(chat.locator('.mura-listings button')).to_contain_text('Mölndal')
            field.fill('Купить кофе в Гётеборге')
            field.press('Enter')
            expect(chat.locator('.mura-listings button').first).to_contain_text('Кофе')
            field.fill('Что есть в Токио?')
            field.press('Enter')
            expect(chat.locator('.mura-listings button')).to_have_count(0)
        assert not errors,errors
        print('PASS',lang,width,theme,flush=True)
    except Exception:
        p.screenshot(path=str(OUT/'simple-error.png'))
        raise
    finally:
        ctx.close()

with sync_playwright() as pw:
    browser=getattr(pw,os.getenv('BROWSER_ENGINE','chromium')).launch()
    for lang,width,theme in [('ru',390,'light'),('ru',320,'dark'),('ar',390,'dark'),('sv',1366,'light')]:
        run(browser,lang,width,theme)
    browser.close()
