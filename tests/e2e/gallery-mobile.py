"""Run from repo root with Playwright. Component test only, no network."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    for engine in [pw.chromium, pw.webkit]:
        browser = engine.launch()
        page = browser.new_page(viewport={"width": 320, "height": 640})
        page.set_default_timeout(4000)
        page.on('dialog',lambda d:d.accept())
        page.set_content('<main id="networkPanel"></main>')
        for css in ['folkoop','folkoop-guide','neighborhood']:
            page.add_style_tag(path=f'apps/web/{css}.css')
        page.add_script_tag(path='apps/web/network-photos.js')
        page.evaluate("""() => {
          window.draw = ([kind,slot,uid]) => {
            const h = document.querySelector('main');
            const edits = h.querySelectorAll('.member-photo[data-photo-edit]');
            h.innerHTML = '<div class="coop-summary"></div><div class="coop-task-row" data-photo-task="task1"></div>';
            const data = {
              cooperations:[{id:'one',owner_id:'owner',kind,status:slot==='outcome'?'done':'open'}],
              projectTasks:slot==='task'?[{id:'task1',assignee_id:'worker',work_stage:'working'}]:[]
            };
            const key=kind+slot;
            window.store ||= {};
            const records=window.store[key] ||= {};
            const api = {user:()=>({id:uid}),photos:async()=>Object.values(records),
              gallery:async s=>[records[s]],
              savePhoto:async(s,id,r,j)=>{
                if(s!==slot || id!==(s==='task'?'task1':'one') || atob(j).length>46080)throw Error('wrong payload');
                if(s==='outcome') records.cover={slot:'cover',target:id,photo_count:1,jpeg:j,author_id:uid};
                records[s]={slot:s,target:id,author_id:uid,revision:1,jpeg:j,extras:[],photo_count:1};
                return 1;
              },
              editGallery:async(s,id,r,op,i,j)=>{
                const o=records[s], pics=[o.jpeg,...o.extras];
                if(o.revision!==r)throw Error('conflict');
                if(op==='add')pics.push(j);
                else if(op==='main')pics.unshift(...pics.splice(i,1));
                else if(op==='remove')pics.splice(i,1);
                else throw Error('operation');
                o.jpeg=pics.shift();o.extras=pics;o.photo_count=pics.length+1;return ++o.revision;
              }};
            FolkoopPhotos.mount(h,api,uid,data,'one','ru',edits);
          };
        }""")
        for kind, slot in [('purchase','cover'),('offer','cover'),('project','cover'),('project','task'),('project','outcome')]:
            args = [kind, slot, 'worker' if slot == 'task' else 'owner']
            box = page.locator(f'.member-photo[data-slot="{slot}"]')
            def draw(uid):
                page.evaluate('args=>draw(args)', [kind, slot, uid])
            def pick():
                box.locator('input').set_input_files('apps/web/folkoop-icon-512.png')
                box.locator('.photo-save').wait_for()
            draw(args[2])
            pick()
            draw(args[2])
            assert box.locator('.photo-save').is_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            box.locator('.photo-save').click()
            box.locator('.photo-open img').wait_for()
            draw(args[2])
            box.locator(".photo-open img").wait_for()
            for n in range(2,6):
                box.get_by_text('+ Добавить',exact=True).click()
                box.locator('input').set_input_files('apps/web/icon-180.png')
                box.locator('.photo-save').click()
                box.get_by_text(f'{n} / 5',exact=True).wait_for()
            assert not box.get_by_text('+ Добавить').count()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            box.locator('.photo-open').click()
            dialog=page.locator('dialog[open]')
            dialog.locator('.gallery-frame').evaluate("""e=>{
              for(const [type,x] of [['touchstart',210],['touchend',90]]){
                const ev=new Event(type);
                Object.defineProperty(ev,type==='touchstart'?'touches':'changedTouches',{value:[{clientX:x,clientY:100}]});
                e.dispatchEvent(ev);
              }
            }""")
            dialog.get_by_text('2 / 5',exact=True).wait_for()
            if slot=='outcome':
                dialog.get_by_text('До / После').click()
                assert dialog.locator('.pair img').count()==2
            assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth')
            dialog.get_by_text('На обложку').click()
            page.wait_for_function("document.querySelector('[data-slot="+slot+"] .photo-open img')?.naturalWidth===180")
            box.locator('.photo-open').click()
            dialog.get_by_text('Удалить').click()
            box.get_by_text('4 / 5',exact=True).wait_for()
            pick()
            draw('other')
            assert not page.locator('.photo-save').count()
            print(engine.name,kind,slot,'PASS')
        browser.close()
