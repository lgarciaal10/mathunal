"""Chromium integration test; serves module locally at /kinema/. No account or production.
CHROME=/path/to/chrome python3 pruebas/navegador/integracion.py
"""
from h import launch,IDS
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import threading,os
ROOT=Path(__file__).resolve().parents[2]
CAP=ROOT/'capturas'
CAP.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        from urllib.parse import urlsplit
        p=urlsplit(path).path
        if p.startswith('/kinema/'): return str(ROOT/p[len('/kinema/'):])
        return str(ROOT/'__not_found__')
    def do_GET(self):
        if self.path=='/favicon.png':
            self.send_response(204);self.end_headers();return
        super().do_GET()
    def log_message(self,*args): pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{srv.server_port}/kinema/'
passed=0
def ck(cond,msg):
    global passed
    assert cond,msg
    passed+=1
def size(page,where):
    r=page.evaluate('''()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth})''')
    ck(max(r['scroll'],r['body'])<=r['w']+1,f'{where}: {r}')
def screenshot(p,name):
    p.screenshot(path=str(CAP/(name+'.jpg')),type='jpeg',quality=75,animations='disabled')
with sync_playwright() as pw:
    browser=launch(pw)
    for theme,bg in [('dark','rgb(6, 11, 30)'),('gray','rgb(41, 41, 48)'),('black','rgb(0, 0, 0)'),('light','rgb(244, 246, 251)')]:
        for lang in ('es','en'):
            errors=[]; external=[]
            c=browser.new_context(viewport={'width':320,'height':568},device_scale_factor=1,is_mobile=True,has_touch=True,reduced_motion='reduce')
            c.add_init_script(f"localStorage.setItem('mu-theme','{theme}');localStorage.setItem('mu-lang','{lang}')")
            p=c.new_page()
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
            p.on('request',lambda e:external.append(e.url) if not e.url.startswith(URL.rsplit('/kinema/',1)[0]) and not e.url.startswith('data:') else None)
            p.goto(URL);p.wait_for_function("document.querySelectorAll('.card').length===20");p.evaluate('document.fonts.ready')
            ck(p.locator('.card').count()==20,'20 gallery cards');ck(p.evaluate('document.documentElement.clientWidth===320'), 'viewport 320')
            ck(p.evaluate('getComputedStyle(document.body).backgroundColor')==bg,theme)
            ck(p.locator('html').get_attribute('lang')==('en' if lang=='en' else 'es-CO'),lang)
            ck(p.locator('h1').inner_text()==('See how each mechanism moves' if lang=='en' else 'Mira cómo se mueve cada mecanismo'),lang+' gallery')
            size(p,theme+lang+' gallery')
            p.locator('.chip').nth(1).click();ck(p.locator('.card:visible').count()<20,'filter')
            p.locator('.chip').first.click();ck(p.locator('.card:visible').count()==20,'reset filter')
            for index,mid in enumerate(IDS):
                p.evaluate('(id)=>{location.hash=id}',mid)
                p.wait_for_function(f"document.querySelector('#cnt').textContent==='{index+1} / 20' && document.querySelector('#ro .pill')")
                ck(p.locator('#big').evaluate('c=>c.width>0 && c.height>0 && c.toDataURL().length>500'),mid+' rendered')
                size(p,theme+' '+lang+' '+mid)
                ck(p.locator('#deq svg[role=img]').count()==1,mid+' equation')
                ck(len(p.locator('#dtxt').inner_text())>20,mid+' explanation')
                ck(p.locator('#ro').evaluate('e=>e.scrollWidth<=e.clientWidth+1'),mid+' reading overflow')
            ck(p.locator('#sld [data-t]').count()==7,'workshop tools')
            if theme=='black' and lang=='en': screenshot(p,'320-black-workshop-en')
            p.evaluate("location.hash='cuatro-barras'");p.wait_for_function("document.querySelector('#cnt').textContent==='1 / 20' && document.querySelector('#ro .pill')")
            p.locator('#labb .btn').nth(1).click();ck(p.locator('#p_c').input_value()=='55','experiment values')
            p.locator('#pch button').nth(2).click();p.locator('#spd button').last.click()
            before=p.locator('#p_c').input_value()
            p.locator('#lang').click()
            ck(p.locator('#p_c').input_value()==before,'language keeps slider')
            ck(p.locator('#labb button[aria-pressed=true]').count()==1,'keeps experiment')
            ck(p.locator('#pch button[aria-pressed=true]').nth(0).inner_text()=='ω₄/ω₂','keeps plot')
            ck(p.locator('#spd button[aria-pressed=true]').inner_text()=='2×','keeps speed')
            ck(p.locator('#dnm').inner_text()==('Cuatro barras' if lang=='en' else 'Four-bar linkage'),'translated detail')
            ck(p.locator('#pp').get_attribute('aria-label')==('Reproducir' if lang=='en' else 'Play'),'reduced motion paused')
            p.locator('#lang').click()
            p.evaluate('scrollTo(0,0)')
            if lang=='es': screenshot(p,'320-'+theme+'-fourbar-es')
            p.set_viewport_size({'width':390,'height':844})
            size(p,theme+lang+' 390')
            if theme=='light' and lang=='en': screenshot(p,'390-light-fourbar-en')
            p.set_viewport_size({'width':1366,'height':800})
            p.evaluate('scrollTo(0,0)')
            size(p,theme+lang+' desktop')
            if theme=='dark' and lang=='en': screenshot(p,'1366-touch-dark-fourbar-en')
            ck(not errors,f'console {theme}/{lang}: {errors}')
            ck(not external,f'external requests: {external}')
            print('PASS',theme,lang,'20 mechanisms at 320px, 390 and desktop detail, language state')
            c.close()
    # A separate desktop context (no mobile UA / no touch) verifies the four desktop themes.
    for theme in ('dark','gray','black','light'):
        for lang in ('es','en'):
            errs=[]
            c=browser.new_context(viewport={'width':1366,'height':800},device_scale_factor=1,reduced_motion='reduce')
            c.add_init_script(f"localStorage.setItem('mu-theme','{theme}');localStorage.setItem('mu-lang','{lang}')")
            p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.on('console',lambda e:errs.append(e.text) if e.type=='error' else None)
            p.goto(URL+'#cuatro-barras');p.wait_for_function("document.querySelector('#ro .pill')");p.evaluate('document.fonts.ready')
            ck(p.evaluate("innerWidth===1366 && !matchMedia('(pointer:coarse)').matches"),'actual desktop mode')
            size(p,theme+lang+' desktop')
            if lang=='en': screenshot(p,'1366-'+theme+'-fourbar-en')
            for index,mid in enumerate(IDS):
                p.evaluate('(id)=>{location.hash=id}',mid)
                p.wait_for_function(f"document.querySelector('#cnt').textContent==='{index+1} / 20' && document.querySelector('#ro .pill')")
                size(p,theme+lang+' desktop '+mid)
                ck(p.locator('#big').evaluate('c=>c.width>0 && c.height>0'),mid+' desktop canvas')
            ck(not errs,f'desktop console: {errs}')
            c.close()
    c=browser.new_context(viewport={'width':1366,'height':800},device_scale_factor=1)
    p=c.new_page();p.goto(URL);p.wait_for_function("document.querySelectorAll('.card').length===20");p.evaluate('document.fonts.ready');p.wait_for_timeout(350)
    screenshot(p,'1366-dark-gallery-es')
    for t in ('gray','black','light','dark'):
        p.locator('#thm').click();ck(p.locator('html').get_attribute('data-theme')==t,'theme cycle');ck(p.evaluate('localStorage.getItem("mu-theme")')==t,'theme storage')
    browser.close()
srv.shutdown()
print('TOTAL',passed,'checks')
