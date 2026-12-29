"""Utilidades de las pruebas en navegador. Requiere: pip install playwright y Chrome instalado (o variable CHROME)."""
import pathlib,sys,json
from playwright.sync_api import sync_playwright
import os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import unquote, urlsplit, quote
import threading, atexit
T=pathlib.Path(__file__).resolve().parent
KINEMA=str(T.parent.parent/'index.html')
DEV={'s320':(320,568,2,True),'s360':(360,640,3,True),'ip390':(390,844,3,True),'an412':(412,915,2.6,True),'land':(844,390,3,True),'tab':(768,1024,2,True),'pc':(1366,800,1,False)}
_SERVERS = {}
def local_url(src=KINEMA):
    """Serve the real module and the repository favicon over HTTP, on loopback only."""
    source = pathlib.Path(src).resolve(strict=True)
    if not source.is_file():
        raise ValueError(f"Expected an HTML file: {source}")
    root = source.parent
    favicon = T.parents[2]/'favicon.png'
    shared = T.parents[2]/'secciones'
    if not favicon.is_file():
        raise FileNotFoundError(f"Repository favicon missing: {favicon}")
    if source not in _SERVERS:
        class Handler(SimpleHTTPRequestHandler):
            def translate_path(self, path):
                route = unquote(urlsplit(path).path)
                if route == '/favicon.png':
                    return str(favicon)
                if route in ('/secciones/secciones.css','/secciones/secciones.js'):
                    return str(shared / route.split('/')[-1])
                if route.startswith('/kinema/'):
                    target = (root / route[len('/kinema/'):]).resolve()
                    if target.is_relative_to(root):
                        return str(target)
                return str(root/'__not_found__')
            def log_message(self, *args): pass
        server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        def close():
            server.shutdown()
            server.server_close()
        atexit.register(close)
        _SERVERS[source] = f'http://127.0.0.1:{server.server_port}/kinema/{quote(source.name)}'
    return _SERVERS[source]
def contrast(page):
    """Conservative actual glass background contrast: hide only the logo text,
    sample background pixels at the letters, restore the text in all cases."""
    import io,re
    from PIL import Image
    logo=page.locator('.mainlink b')
    fg=logo.evaluate("e => getComputedStyle(e).color")
    style=logo.get_attribute('style')
    try:
        logo.evaluate("e=>e.style.setProperty('color','transparent','important')")
        # Disable logo animation independently in QA contexts.
        data=logo.screenshot(animations='disabled')
    finally:
        logo.evaluate("(e,s)=>s===null?e.removeAttribute('style'):e.setAttribute('style',s)",style)
    def lumin(rgb):
        values=[x/255 for x in rgb]
        linear=[x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4 for x in values]
        return sum(a*b for a,b in zip(linear,(0.2126,0.7152,0.0722)))
    lf=lumin(tuple(map(int,re.findall(r'\d+',fg)[:3])))
    bg=Image.open(io.BytesIO(data)).convert('RGB')
    def ratio(px):
        lb=lumin(px)
        return (max(lf,lb)+0.05)/(min(lf,lb)+0.05)
    return min(ratio(px) for px in bg.getdata())
def page(b,dev,theme,src,errs):
    w,h,d,t=DEV[dev]
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=d,has_touch=t,is_mobile=t)
    c.add_init_script(f"try{{localStorage.setItem('kinema-tema','{theme}')}}catch(e){{}}")
    p=c.new_page()
    p.on('pageerror',lambda e:errs.append(str(e)))
    p.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    p.goto(src if src.startswith('http://127.0.0.1:') else local_url(src)); p.evaluate('document.fonts.ready'); p.wait_for_timeout(700)
    return c,p
IDS=['cuatro-barras','biela-manivela','yugo-escoces','retorno-rapido','limadora','ginebra','leva','engranajes','cremallera','planetario','peaucellier','pantografo','recta-aproximada','cinco-barras','ackermann','tijera','jansen','freudenstein','burmester','editor']
def launch(p):
    exe=os.environ.get('CHROME')
    return p.chromium.launch(executable_path=exe,args=['--no-sandbox']) if exe else p.chromium.launch(channel='chrome',args=['--no-sandbox'])
