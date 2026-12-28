"""
Valida el archivo .ics con herramientas independientes, sin usar nada del código de la página.

Para cada zona horaria genera el archivo desde la página, lo lee con la librería icalendar, expande las repeticiones
con dateutil y compara la hora de cada ocurrencia contra la base oficial de zonas horarias del sistema (zoneinfo),
leyendo la definición de zona que trae el propio archivo.

Preparación   pip install icalendar python-dateutil playwright
Uso           python validar_ics.py
"""
import os, re, datetime as dt, sys
from zoneinfo import ZoneInfo
from dateutil.rrule import rrulestr
from icalendar import Calendar
from playwright.sync_api import sync_playwright
import http.server, threading, functools

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))))
threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{srv.server_address[1]}/'
ZONAS=['America/Bogota','Europe/Madrid','America/New_York','America/Santiago','Australia/Sydney','Asia/Kolkata','Europe/London','America/Mexico_City','Pacific/Auckland','America/Sao_Paulo','Australia/Lord_Howe','Africa/Cairo','America/Argentina/Buenos_Aires','Asia/Tokyo']
TXT="Almuerzo\nLun-Vie 12:00 - 13:00\nTutoría\nSábado 08:30 - 10:00"
INI,FIN=dt.date(2027,1,4),dt.date(2027,12,18)

def observancias(ics_unfolded):
    m=re.search(r'BEGIN:VTIMEZONE.*?END:VTIMEZONE',ics_unfolded,re.S)
    obs=[]
    for blk in re.finditer(r'BEGIN:(STANDARD|DAYLIGHT)\r?\n(.*?)END:\1',m.group(0),re.S):
        b=blk.group(2)
        ds=re.search(r'DTSTART:(\d{8}T\d{6})',b).group(1);to=re.search(r'TZOFFSETTO:([+-]\d{4})',b).group(1)
        off=(1 if to[0]=='+' else -1)*(int(to[1:3])*60+int(to[3:5]))
        obs.append((dt.datetime.strptime(ds,'%Y%m%dT%H%M%S'),off))
    return sorted(obs)

def utc_segun_vtimezone(local,obs):
    off=None
    for onset,o in obs:
        if local>=onset: off=o
    return (local-dt.timedelta(minutes=off)).replace(tzinfo=dt.timezone.utc)

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None);ctx=b.new_context(accept_downloads=True,locale='es-CO',timezone_id='America/Bogota')
    ctx.route('**/config.js',lambda r:r.fulfill(content_type='text/javascript',body='window.APP_CONFIG={};'))
    pg=ctx.new_page();pg.goto(BASE+'horario/');pg.wait_for_timeout(700)
    pg.fill('#txt',TXT);pg.fill('#ini',INI.isoformat());pg.fill('#fin',FIN.isoformat());pg.select_option('#hol','none');pg.wait_for_timeout(400)
    opciones=set(pg.evaluate("[...document.querySelectorAll('#tz option')].map(o=>o.value)"))
    print(f"{'zona':32} {'VTIMEZONE':>9} {'ocurrencias':>11} {'distintas a la base oficial':>28}")
    total_mal=0
    for z in ZONAS:
        if z not in opciones: print(f'{z:32} (no está en la lista del navegador)');continue
        pg.select_option('#tz',z);pg.wait_for_timeout(100)
        with pg.expect_download() as d: pg.click('#dl')
        raw=open(d.value.path(),'rb').read().decode('utf8')
        unf=raw.replace('\r\n ','')
        Calendar.from_ical(raw)                                  # 1) lo lee un analizador independiente
        obs=observancias(unf)
        zi=ZoneInfo(z);malas=0;ocurr=0
        for ev in re.finditer(r'BEGIN:VEVENT.*?END:VEVENT',unf,re.S):
            e=ev.group(0)
            ds=dt.datetime.strptime(re.search(r'DTSTART;TZID=[^:]+:(\d{8}T\d{6})',e).group(1),'%Y%m%dT%H%M%S')
            rr=re.search(r'RRULE:(\S+)',e).group(1)
            regla=rrulestr(rr,dtstart=ds.replace(tzinfo=zi))
            for occ in regla:                                    # 2) repeticiones expandidas por dateutil
                ocurr+=1
                esperado=occ.astimezone(dt.timezone.utc)         # 3) hora real según la base oficial de zonas
                obtenido=utc_segun_vtimezone(occ.replace(tzinfo=None),obs)  # 4) hora según el VTIMEZONE del archivo
                if esperado!=obtenido: malas+=1
        total_mal+=malas
        print(f'{z:32} {len(obs):>5} obs. {ocurr:>11} {malas:>28}')
    print('\nTOTAL de ocurrencias con hora distinta a la oficial:',total_mal)
    b.close()
