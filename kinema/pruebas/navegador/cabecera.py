"""QA focalizada de cabecera, menú compartido y teclado. Sin llamadas externas.
Ejecutar desde checkout completo: CHROME=/ruta/chromium python pruebas/navegador/cabecera.py.
"""
from h import local_url, launch, contrast
from pathlib import Path
from playwright.sync_api import sync_playwright
import io
from PIL import Image
URL=local_url()
CAP=Path(__file__).resolve().parents[2]/'capturas'
checks=0
def ck(ok,msg):
    global checks
    assert ok,msg
    checks+=1
def capture(p,n):
    p.screenshot(path=str(CAP/(n+'.jpg')),type='jpeg',quality=80,animations='disabled')
with sync_playwright() as pw:
    b=launch(pw)
    print('Chromium',b.version)
    for w in (320,390,1181,1366):
        for t in ('dark','gray','black','light'):
            for l in ('es','en'):
                c=b.new_context(viewport={'width':w,'height':760},device_scale_factor=1,reduced_motion='reduce',has_touch=w<=390,is_mobile=w<=390)
                c.add_init_script(f"localStorage.setItem('mu-theme','{t}');localStorage.setItem('mu-lang','{l}')")
                p=c.new_page();err=[];external=[]
                p.on('pageerror',lambda e:err.append(str(e)))
                p.on('console',lambda e:err.append(e.text) if e.type=='error' else None)
                p.on('request',lambda r:external.append(r.url) if not r.url.startswith(URL.split('/kinema/')[0]+'/') and not r.url.startswith('data:') else None)
                p.goto(URL+'#cuatro-barras')
                p.wait_for_function("document.querySelectorAll('.mus-top').length===5&&document.querySelector('#ro .pill')")
                p.evaluate('document.fonts.ready')
                ck(p.locator('[data-mus="barra"] [data-mus-url]').count()==15, 'expected all 15 desktop destinations')
                ck(p.locator('[data-mus="barra"] [data-mus-url="/kinema/"][aria-current=page]').count()==1,'Kinema current')
                ck(p.evaluate("document.querySelector('.logo').getAttribute('href')==='/'"),'home')
                ck(p.evaluate("document.querySelector('.logo .logo-ico').textContent==='∫'"),'integral')
                ck(p.evaluate("getComputedStyle(document.querySelector('.logo-m')).fontFamily.startsWith('Literata') &&getComputedStyle(document.querySelector('.logo-m')).fontWeight==='900'"),'font')
                ck(p.evaluate("getComputedStyle(document.querySelector('.top')).borderBottomLeftRadius==='22px'"),'source radius')
                ck(p.evaluate("getComputedStyle(document.querySelector('.top')).backdropFilter") in ('blur(26px) saturate(1.5) brightness(1.07)','blur(24px) saturate(1.1) brightness(1.04)','blur(24px) saturate(1.15) brightness(1.04)'),'source glass')
                ck(p.evaluate("getComputedStyle(document.querySelector('.logo-ico')).animationName==='none'"),'reduced motion logo')
                ck(p.locator('#pp').get_attribute('aria-label')==('Play' if l=='en' else 'Reproducir'),'animation paused')
                ck(p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'no horizontal scroll')
                r=contrast(p);ck(r>=4.5,f'{w}/{t}/{l} header actual contrast {r:.2f}')
                if w<=390:
                    burger=p.locator('.mus-burger');ck(burger.is_visible(),'mobile burger')
                    burger.click();p.wait_for_selector('.mus-panel.open')
                    ck(p.locator('.mus-panel [data-mus-url]').count()==19,'19 mobile destinations incl More')
                    ck(p.locator('.mus-h').first.inner_text()==('Learn' if l=='en' else 'Aprender'),'menu language')
                    ck(p.locator('.mus-panel [data-mus-url="/kinema/"][aria-current=page]').count()==1,'active Kinema mobile')
                    ck(p.locator('.mus-panel .mus-x').evaluate("e=>document.activeElement===e"),'initial panel focus')
                    if w==320 and t=='dark' and l=='es': capture(p,'nav-mobile-menu-es')
                    p.keyboard.press('Shift+Tab')
                    ck(p.locator('.mus-panel a').last.evaluate("e=>document.activeElement===e"),'focus trap')
                    p.keyboard.press('Tab');ck(p.locator('.mus-panel .mus-x').evaluate("e=>document.activeElement===e"),'focus trap reverse')
                    p.keyboard.press('Escape')
                    ck(not p.locator('.mus-panel').evaluate("e=>e.classList.contains('open')"),'Esc closes')
                    ck(burger.evaluate("e=>document.activeElement===e"),'focus restore')
                else:
                    ck(p.locator('.mus-burger').is_hidden(),'desktop burger hidden')
                    ck(p.evaluate("""()=>{const l=document.querySelector('.logo').getBoundingClientRect(),n=document.querySelector('.mus-barra').getBoundingClientRect(),r=document.querySelector('.nav-right').getBoundingClientRect();return l.right<=n.left+1&&n.right<=r.left+1&&r.right<=innerWidth}"""),'no desktop overlap')
                    lab=p.locator('.mus-grupo').nth(1).locator('button')
                    ck(lab.inner_text().strip().startswith('Labs' if l=='en' else 'Laboratorios'),'localized Labs')
                    lab.focus();p.keyboard.press('ArrowDown')
                    ck(lab.get_attribute('aria-expanded')=='true','keyboard dropdown')
                    ck(p.locator('.mus-dd:visible a').first.evaluate("e=>e===document.activeElement"),'focus first')
                    p.keyboard.press('ArrowDown')
                    ck(p.locator('.mus-dd:visible a').last.evaluate("e=>e===document.activeElement"),'focus next')
                    if w==1366 and t=='dark' and l=='en':capture(p,'nav-desktop-menu-en')
                    p.keyboard.press('Escape');ck(lab.get_attribute('aria-expanded')=='false','Esc closes drop')
                    ck(lab.evaluate("e=>e===document.activeElement"),'focus restore')
                    more=p.locator('#more-menu summary')
                    more.click();ck(p.locator('#more-menu[open] [data-mus-url]').count()==4,'More destinations')
                    ck(more.inner_text().startswith('More' if l=='en' else 'Más'),'More localized')
                    p.keyboard.press('Escape');ck(not p.locator('#more-menu').evaluate("e=>e.open"),'Esc closes More')
                    ck(more.evaluate("e=>e===document.activeElement"),'focus More')
                ck(p.locator('#cnt').inner_text()=='1 / 20','navigation shortcuts preserve mechanism')
                ck(p.evaluate("location.hash==='#cuatro-barras'"),'hash preserved')
                p.locator('#lang').click()
                p.wait_for_function(f"document.querySelector('[data-mus=barra]').dataset.musLang==='{('es' if l=='en' else 'en')}'")
                ck(p.locator('#cnt').inner_text()=='1 / 20','language leaves mechanism')
                ck(p.locator('[data-mus="barra"] [data-mus-url="/kinema/"][aria-current=page]').count()==1,'current after translation')
                ck(not err and not external,f'errors {err}, external requests {external}')
                if l=='es' and w in (320,1366):
                    p.locator('#lang').click();p.wait_for_timeout(120)
                    p.evaluate("location.hash='galeria'");p.wait_for_function("!document.querySelector('#gal').hidden")
                    p.evaluate('scrollTo(0,0)');p.wait_for_timeout(300)
                    capture(p,f'nav-{w}-{t}-es')
                print('PASS',w,t,l,round(r,2))
                c.close()
    b.close()
print('TOTAL',checks,'checks')
