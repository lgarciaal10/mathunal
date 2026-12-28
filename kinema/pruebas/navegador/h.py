"""Utilidades de las pruebas en navegador. Requiere: pip install playwright y Chrome instalado (o variable CHROME)."""
import pathlib,sys,json
from playwright.sync_api import sync_playwright
import os
T=pathlib.Path(__file__).resolve().parent
KINEMA=str(T.parent.parent/'index.html')
DEV={'s320':(320,568,2,True),'s360':(360,640,3,True),'ip390':(390,844,3,True),'an412':(412,915,2.6,True),'land':(844,390,3,True),'tab':(768,1024,2,True),'pc':(1366,800,1,False)}
def page(b,dev,theme,src,errs):
    w,h,d,t=DEV[dev]
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=d,has_touch=t,is_mobile=t)
    c.add_init_script(f"try{{localStorage.setItem('kinema-tema','{theme}')}}catch(e){{}}")
    p=c.new_page()
    p.on('pageerror',lambda e:errs.append(str(e)))
    p.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'fonts.g' not in m.text and 'ERR_FAILED' not in m.text else None)
    p.goto('file://'+src); p.evaluate('document.fonts.ready'); p.wait_for_timeout(700)
    return c,p
IDS=['cuatro-barras','biela-manivela','yugo-escoces','retorno-rapido','limadora','ginebra','leva','engranajes','cremallera','planetario','peaucellier','pantografo','recta-aproximada','cinco-barras','ackermann','tijera','jansen','freudenstein','burmester','editor']
def launch(p):
    exe=os.environ.get('CHROME')
    return p.chromium.launch(executable_path=exe,args=['--no-sandbox']) if exe else p.chromium.launch(channel='chrome',args=['--no-sandbox'])
