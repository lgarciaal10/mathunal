#!/usr/bin/env python3
"""
Pruebas automáticas de la malla (/malla/) y del horario (/horario/).

Uso
    pip install playwright icalendar python-dateutil && playwright install chromium
    python tests/malla-horario/correr_pruebas.py
    python tests/malla-horario/correr_pruebas.py --axe ruta/axe.min.js            # con auditoría de accesibilidad
    python tests/malla-horario/correr_pruebas.py --omitir celular,accesibilidad   # versión rápida

Si el navegador no es el de Playwright, pasa su ruta en la variable CHROMIUM.
Levanta un servidor local con el repositorio, abre las páginas en un navegador real y revisa lo importante.
Termina con código 1 si algo falla.
"""
import argparse, functools, http.server, json, os, re, struct, sys, threading, zlib, glob
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--sitio', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
ap.add_argument('--axe', default='')
ap.add_argument('--omitir', default='', help='partes a saltar, separadas por coma: celular, accesibilidad, malla')
args = ap.parse_args()
OMITIR = {x.strip() for x in args.omitir.split(',') if x.strip()}
SITE = os.path.abspath(args.sitio)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}/'

R = []
def ok(nombre, cond, detalle=''):
    R.append((bool(cond), nombre, '' if cond else str(detalle)[:240]))

def png_bytes(w, h):
    raw = b''.join(b'\x00' + bytes(((y * 255) // h, 120, 200)) * w for y in range(h))
    def chunk(t, d): c = struct.pack('>I', len(d)) + t + d; return c + struct.pack('>I', zlib.crc32(t + d))
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 6)) + chunk(b'IEND', b'')

def jpeg_dims(b):
    i = 2
    while i < len(b):
        if b[i] != 0xFF: i += 1; continue
        m = b[i + 1]
        if m in (0xC0, 0xC1, 0xC2): return struct.unpack('>HH', b[i + 5:i + 9])[::-1]
        i += 2 + struct.unpack('>H', b[i + 2:i + 4])[0]
    return None

DN = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
def fmt(e): return (DN[e['day']], '%02d:%02d-%02d:%02d' % (e['s'] // 60, e['s'] % 60, e['e'] // 60, e['e'] % 60))

CONF = dict(HOME_URL='/', MALLA_URL='/malla/', HORARIO_URL='/horario/', TERMINOS_URL='',
            PRIVACIDAD_URL='/#privacidad', PENSUM_URL='/malla/catalogo/ing-mecanica-medellin.json', CONTACTO_URL='', AI_URL='', REPORT_URL='', MALLA_REPORT_URL='')
def con_config(ctx, **over):
    cfg = dict(CONF, **over)
    ctx.route('**/config.js', lambda r: r.fulfill(content_type='text/javascript', body='window.APP_CONFIG=' + json.dumps(cfg) + ';'))

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None)
    errs = []
    def ctx_nuevo(w=1280, h=900, scheme='light', **cfg):
        c = br.new_context(service_workers='block', viewport={'width': w, 'height': h}, color_scheme=scheme, timezone_id='America/Bogota', locale='es-CO',
                           accept_downloads=True, permissions=['clipboard-read', 'clipboard-write'])
        con_config(c, **cfg)
        return c
    def abrir(ctx, url, espera=700):
        q = ctx.new_page(); q.on('pageerror', lambda e: errs.append(url + ' ' + str(e)))
        q.goto(BASE + url); q.wait_for_timeout(espera); return q
    def descargar(q, sel):
        with q.expect_download() as d: q.click(sel)
        return open(d.value.path(), 'rb').read()

    # ===================== 1. LECTOR DE HORARIOS =====================
    c = ctx_nuevo(); q = abrir(c, 'horario/')
    parse = lambda t: q.evaluate('t=>parse(t)', t)
    casos = [
        ('lista con día y hora por línea', "CÁLCULO (1000004-M) Grupo 3\nLunes 06:00 - 08:00 Aula M8-201\nMiércoles 06:00 - 08:00 Aula M8-201", [('Lun', '06:00-08:00'), ('Mié', '06:00-08:00')], {'loc': 'Aula M8-201'}),
        ('día primero y materia en la misma línea', "Lunes: 06:00 a 08:00 | Cálculo | M8-201", [('Lun', '06:00-08:00')], {'name': 'Cálculo', 'loc': 'M8-201'}),
        ('abreviaturas y paréntesis', "LUN 6-8 Cálculo II (Aula 12-101)\nMIÉ 6-8 Cálculo II (Aula 12-101)", [('Lun', '06:00-08:00'), ('Mié', '06:00-08:00')], {'name': 'Cálculo II'}),
        ('turno largo de trabajo y rango de días', "Turno\nLunes a viernes 8:00 am - 5:00 pm", [(d, '08:00-17:00') for d in ('Lun', 'Mar', 'Mié', 'Jue', 'Vie')], {}),
        ('Lun-Vie', "Almuerzo\nLun-Vie 12:00 - 13:00", [(d, '12:00-13:00') for d in ('Lun', 'Mar', 'Mié', 'Jue', 'Vie')], {}),
        ('lista de días con y', "Gimnasio\nLunes, Miércoles y Viernes 6:00 pm - 7:00 pm", [('Lun', '18:00-19:00'), ('Mié', '18:00-19:00'), ('Vie', '18:00-19:00')], {'name': 'Gimnasio'}),
        ('inglés', "Calculus\nMonday and Wednesday 9:00 AM to 10:30 AM Room 204", [('Lun', '09:00-10:30'), ('Mié', '09:00-10:30')], {'loc': 'Room 204'}),
        ('portugués', "Química\nSexta 14h às 16h", [('Vie', '14:00-16:00')], {}),
        ('francés', "Histoire\nmardi et jeudi 14:00-15:30", [('Mar', '14:00-15:30'), ('Jue', '14:00-15:30')], {}),
        ('L-V', "Jornada\nL-V 7:00 - 13:00 Colegio", [(d, '07:00-13:00') for d in ('Lun', 'Mar', 'Mié', 'Jue', 'Vie')], {'loc': 'Colegio'}),
        ('letras LMV (M después de L es miércoles)', "Cálculo\nLMV 6-8 Aula 3", [('Lun', '06:00-08:00'), ('Mié', '06:00-08:00'), ('Vie', '06:00-08:00')], {'loc': 'Aula 3'}),
        ('letras MJ (martes y jueves)', "Álgebra\nM-J 10:00 - 12:00", [('Mar', '10:00-12:00'), ('Jue', '10:00-12:00')], {}),
        ('letras con X', "Taller\nLMXJV 8-9", [(d, '08:00-09:00') for d in ('Lun', 'Mar', 'Mié', 'Jue', 'Vie')], {}),
        ('horas de 4 dígitos', "Química\nMartes 0600-0800\nBiología\nJueves 1400-1600", [('Mar', '06:00-08:00'), ('Jue', '14:00-16:00')], {}),
        ('no confunde el período con una hora', "Horario 2026-2027\nCálculo\nLunes 8:00-10:00", [('Lun', '08:00-10:00')], {'name': 'Cálculo'}),
        ('hora sin am/pm que parece madrugada se toma como tarde', "Taller\nViernes 2-4", [('Vie', '14:00-16:00')], {}),
    ]
    for nombre, texto, esperado, extra in casos:
        r = parse(texto)['res']; got = sorted(fmt(e) for e in r)
        bien = got == sorted(esperado)
        if bien and 'loc' in extra: bien = any(e['loc'] == extra['loc'] for e in r)
        if bien and 'name' in extra: bien = all(e['name'] == extra['name'] for e in r)
        ok('lector: ' + nombre, bien, got)
    for btn, n, nombre in (('#ex1', 6, 'ejemplo universidad'), ('#ex2', 6, 'ejemplo en tabla'), ('#ex3', 14, 'ejemplo trabajo')):
        q.click(btn); q.wait_for_timeout(400); ok(f'lector: {nombre} ({n} eventos)', len(q.evaluate('ev')) == n, len(q.evaluate('ev')))
    ok('lector: una línea sin sentido no genera eventos', len(parse('hola mundo\nesto no es un horario')['res']) == 0)
    ok('lector: texto vacío no rompe', len(parse('')['res']) == 0)

    # ===== 1b. BANCO DE FORMATOS (cientos de horarios generados, con y sin errores de pegado) =====
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    try:
        import banco_de_formatos as bf
        qb = abrir(ctx_nuevo(), 'horario/')
        for ruido in ('', 'windows', 'espacios', 'sangria', 'basura', 'duplicado', 'minusculas'):
            r = bf.evaluar(qb, 5, 12, ruido)
            ok(f'banco de formatos ({ruido or "sin ruido"}): recupera al menos 99% y no inventa franjas',
               r['recuperado'] >= 99 and r['sobran'] == 0, f"{r['recuperado']:.1f}% sobran {r['sobran']} {r['fallos'][:1]}")
    except ImportError:
        R.append((True, 'banco de formatos: OMITIDO (falta banco_de_formatos.py)', ''))

    # ===================== 2. ARCHIVO .ics =====================
    q.click('#ex1'); q.fill('#ini', '2026-08-03'); q.fill('#fin', '2026-11-28'); q.wait_for_timeout(300)
    raw = descargar(q, '#dl').decode('utf8')
    L = raw.split('\r\n')
    ok('ics: usa CRLF y cierra bien', '\r\n' in raw and L[0] == 'BEGIN:VCALENDAR' and L[-2] == 'END:VCALENDAR')
    ok('ics: 6 eventos con zona America/Bogota, con definición de zona y sin horario de verano', raw.count('BEGIN:VEVENT') == 6 and 'TZID=America/Bogota' in raw and 'BEGIN:VTIMEZONE' in raw and 'BEGIN:DAYLIGHT' not in raw)
    ok('ics: ninguna línea pasa de 75 bytes', all(len(l.encode()) <= 75 for l in L), [l for l in L if len(l.encode()) > 75][:1])
    unf = raw.replace('\r\n ', '')
    ok('ics: festivos de Colombia excluidos (7 ago y lunes festivos)', '20260807T' in unf and 'EXDATE' in unf)
    ok('ics: cierre del período a las 23:59 hora Bogotá (UNTIL 04:59:59Z del día siguiente)', 'UNTIL=20261129T045959Z' in unf)
    ok('ics: identificadores únicos', len(set(re.findall(r'UID:(\S+)', unf))) == 6)
    ok('ics: lleva el nombre del producto', 'PRODID:-//Trazo//' in unf)
    ok('ics: recordatorio de 30 min', unf.count('TRIGGER:-PT30M') == 6)
    q.select_option('#tz', 'Europe/Madrid'); q.select_option('#hol', 'none')
    t2 = descargar(q, '#dl').decode('utf8').replace('\r\n ', '')
    ok('ics: zona con horario de verano lleva su definición completa con los cambios de hora', 'TZID=Europe/Madrid' in t2 and 'BEGIN:VTIMEZONE' in t2 and 'BEGIN:DAYLIGHT' in t2 and 'RDATE' in t2)
    ok('ics: UNTIL correcto en CET (22:59:59Z)', 'UNTIL=20261128T225959Z' in t2)
    q.select_option('#tz', 'America/Bogota'); q.select_option('#hol', 'co')
    q.fill('#off1', '2026-10-05'); q.fill('#off2', '2026-10-09'); q.click('#offAdd')
    t3 = descargar(q, '#dl').decode('utf8').replace('\r\n ', '')
    ok('ics: receso propio del 5 al 9 de octubre excluido', 'EXDATE;TZID=America/Bogota:20261005T' in t3 or '20261005T' in t3)
    q.fill('#txt', "Tutoría\nMartes 10:00 - 11:00\nParcial\nJueves 08:00 - 10:00"); q.wait_for_timeout(500)
    q.fill('#ini', '2027-02-01'); q.fill('#fin', '2027-05-28'); q.click('#edWrap summary')
    q.locator('select[data-k=rep]').nth(0).select_option('b'); q.locator('select[data-k=rep]').nth(1).select_option('o')
    t4 = descargar(q, '#dl').decode('utf8').replace('\r\n ', '')
    ok('ics: cada 2 semanas y evento único', t4.count('RRULE') == 1 and 'INTERVAL=2' in t4 and 'DTSTART;TZID=America/Bogota:20270204T080000' in t4)
    ok('ics: fecha de fin anterior al inicio bloquea la descarga', (q.fill('#fin', '2027-01-01'), q.wait_for_timeout(200), q.is_disabled('#dl'))[2])

    # ===================== 3. PANTALLA DEL HORARIO =====================
    c = ctx_nuevo(); q = abrir(c, 'horario/')
    q.click('#ex3'); q.wait_for_timeout(1200)
    ok('ui: vista semanal dibuja los eventos', q.locator('.ev').count() == 14)
    ok('ui: avisa de eventos que se superponen', 'superponen' in q.inner_text('#warns'))
    q.click('#ta'); ok('ui: pestaña "Por día"', q.is_visible('#ag') and q.is_hidden('#wk')); q.click('#tw')
    q.click('.ev >> nth=0'); q.wait_for_timeout(600); ok('ui: tocar un evento abre la edición', q.evaluate("document.querySelector('#edWrap').open"))
    n0 = len(q.evaluate('ev')); q.locator('[data-del]').first.click(); q.wait_for_timeout(300)
    ok('ui: borrar un evento', len(q.evaluate('ev')) == n0 - 1)
    q.click('#tundo'); q.wait_for_timeout(300); ok('ui: deshacer lo devuelve', len(q.evaluate('ev')) == n0)
    q.fill('#ini', '2027-02-01'); q.fill('#fin', '2027-05-28')
    png = descargar(q, '#png'); ok('ui: guardar como imagen entrega un PNG válido', png[:8] == b'\x89PNG\r\n\x1a\n' and len(png) > 3000, len(png))
    q.click('.theme button[data-t=dark]'); q.reload(); q.wait_for_timeout(500)
    ok('ui: el tema oscuro se recuerda', q.evaluate("document.documentElement.dataset.theme") == 'dark')
    q.click('.theme button[data-t=light]')
    q.fill('#txt', "Almuerzo\nLun-Vie 12:00 - 13:00"); q.wait_for_timeout(400)
    q.fill('#cfgName', 'Mi U 2027-1'); q.fill('#ini', '2027-02-01'); q.fill('#fin', '2027-05-28'); q.click('#shareLink'); q.wait_for_timeout(300)
    link = q.evaluate('navigator.clipboard.readText()'); q2 = abrir(c, link.replace(BASE, ''))
    ok('ui: el link compartido carga las fechas', q2.input_value('#ini') == '2027-02-01' and 'Mi U' in q2.inner_text('#presetNote'))
    q3 = abrir(c, 'horario/?ini=basura&fin=2027-13-99&sin=hola,2027-03-01_x&nombre=%3Cimg%20src=x%20onerror=alert(1)%3E')
    ok('ui: un link malicioso o roto no rompe ni inyecta código', q3.locator('#presetNote img').count() == 0 and q3.locator('.chip2').count() == 0)
    q.click('#rep'); t = q.input_value('#repTxt'); ok('reporte: el diálogo abre con el texto', 'Almuerzo' in t)
    ok('reporte: sin aceptar no se puede copiar ni enviar', q.is_disabled('#repCopy'))
    q4 = abrir(c, 'horario/'); q4.fill('#txt', "Estudiante: Juan Pérez\nDocumento: 1020304050\nCorreo: juan@mail.com\nCÁLCULO (1000004-M)\nLunes 06:00 - 08:00 Aula M8-201\nProfesor: Ana Gómez\nCel 300 123 4567\nInicio 2027-02-01"); q4.wait_for_timeout(400)
    q4.click('#rep'); lim = q4.input_value('#repTxt')
    ok('reporte: quita nombre, documento, correo, profesor y teléfono', not re.search('Juan|Pérez|1020304050|juan@|Ana|Gómez|300 123', lim), lim)
    ok('reporte: conserva código, horas, salón y fecha', all(s in lim for s in ('1000004-M', '06:00 - 08:00', 'M8-201', '2027-02-01')))

    # ===================== 4. CAPTURA: RECORTE, OCR Y LECTURA CON IA =====================
    sent = []
    def worker_ia(route):
        sent.append(route.request.post_data)
        route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'},
                      body=json.dumps({'clases': [{'materia': 'Calculo Diferenclal', 'dia': 'lunes', 'inicio': '06:00', 'fin': '08:00', 'lugar': 'M8-201'},
                                                  {'materia': 'Gimnasio', 'dia': 'Miércoles', 'inicio': '18:00', 'fin': '19:00', 'lugar': ''},
                                                  {'materia': 'Basura', 'dia': 'nunca', 'inicio': 'x', 'fin': 'y', 'lugar': ''}]}))
    c = ctx_nuevo(AI_URL='http://127.0.0.1:1/ia', REPORT_URL='')
    c.route('**/127.0.0.1:1/ia', worker_ia)
    q = abrir(c, 'horario/')
    ok('captura: sin consentimiento la opción de IA está apagada', (q.set_input_files('#upf', {'name': 'h.png', 'mimeType': 'image/png', 'buffer': png_bytes(1800, 1200)}), q.wait_for_timeout(600), q.is_visible('#aibox') and q.is_disabled('#doAi'))[2])
    box = q.locator('#cv').bounding_box()
    q.mouse.move(box['x'] + 40, box['y'] + 30); q.mouse.down(); q.mouse.move(box['x'] + 300, box['y'] + 200, steps=8); q.mouse.up()
    sel = q.evaluate('sel'); sc = q.evaluate('sc')
    ok('captura: el recorte con el mouse selecciona la zona', sel and sel['w'] > 200 and sel['h'] > 120, sel)
    q.check('#aiok'); ok('captura: al aceptar se activa "Leer con IA"', q.is_enabled('#doAi'))
    q.click('#doAi'); q.wait_for_timeout(1200)
    body = json.loads(sent[0]) if sent else {}
    import base64
    img = base64.b64decode(body.get('image', '') or 'AA==') if body else b''
    dims = jpeg_dims(img) if img[:2] == b'\xff\xd8' else None
    esp = (round(sel['w'] / sc), round(sel['h'] / sc)) if sel else None
    ok('captura: a la IA llega solo la zona recortada, en JPEG', body.get('mime') == 'image/jpeg' and dims and abs(dims[0] - esp[0]) <= 3 and abs(dims[1] - esp[1]) <= 3, (dims, esp))
    names = q.evaluate('ev.map(e=>e.name)')
    ok('captura: las clases de la IA llegan a la vista previa (y se descartan las basura)', len(names) == 2 and 'Gimnasio' in names, names)
    ok('captura: aviso de que revise antes de descargar', 'La IA encontró 2 eventos' in q.inner_text('#found'), q.inner_text('#found'))
    # sin recorte: no pasa de 1600 px
    sent.clear(); q.set_input_files('#upf', {'name': 'g.png', 'mimeType': 'image/png', 'buffer': png_bytes(3000, 2000)}); q.wait_for_timeout(600)
    q.check('#aiok'); q.click('#doAi'); q.wait_for_timeout(1200)
    d2 = jpeg_dims(base64.b64decode(json.loads(sent[0])['image'])) if sent else None
    ok('captura: una imagen enorme se reduce a 1600 px', d2 and max(d2) <= 1600, d2)
    # cupo agotado
    c2 = ctx_nuevo(AI_URL='http://127.0.0.1:1/ia'); c2.route('**/127.0.0.1:1/ia', lambda r: r.fulfill(status=429, body='{}', headers={'access-control-allow-origin': '*'}))
    q = abrir(c2, 'horario/'); q.set_input_files('#upf', {'name': 'h.png', 'mimeType': 'image/png', 'buffer': png_bytes(800, 600)}); q.wait_for_timeout(500)
    q.check('#aiok'); q.click('#doAi'); q.wait_for_timeout(800)
    ok('captura: cupo agotado da un mensaje claro y ofrece otra salida', 'cupo' in q.inner_text('#ocrst'), q.inner_text('#ocrst'))
    # OCR local (Tesseract simulado)
    c3 = ctx_nuevo()
    c3.route('**/tesseract.min.js', lambda r: r.fulfill(content_type='text/javascript', body="window.Tesseract={createWorker:async(l,n,o)=>{window.__lang=l;o&&o.logger&&o.logger({status:'recognizing text',progress:.5});return{recognize:async()=>({data:{text:'Almuerzo\\nLun-Vie 12:00 - 13:00'}}),terminate:async()=>{}}}};"))
    q = abrir(c3, 'horario/'); q.set_input_files('#upf', {'name': 'h.png', 'mimeType': 'image/png', 'buffer': png_bytes(900, 600)}); q.wait_for_timeout(500)
    ok('captura: el idioma del lector sigue al navegador (español)', q.input_value('#ocrLang') == 'spa')
    q.click('#doOcr'); q.wait_for_timeout(1000)
    ok('captura: el OCR llena el texto y arma 5 eventos', 'Almuerzo' in q.input_value('#txt') and len(q.evaluate('ev')) == 5 and not q.evaluate("document.querySelector('#dlg').open"))
    c4 = ctx_nuevo(); c4.route('**/tesseract.min.js', lambda r: r.abort())
    q = abrir(c4, 'horario/'); q.set_input_files('#upf', {'name': 'h.png', 'mimeType': 'image/png', 'buffer': png_bytes(900, 600)}); q.wait_for_timeout(500)
    q.click('#doOcr'); q.wait_for_timeout(1500)
    ok('captura: si no se puede descargar el lector, lo dice y no se queda pegado', 'No pude descargar' in q.inner_text('#ocrst') and q.is_enabled('#doOcr'), q.inner_text('#ocrst'))

    # ===================== 5. PÉNSUM Y MALLA =====================
    c = ctx_nuevo(); q = abrir(c, 'horario/')
    SCHED = "CALCULO INTEGRAL (1000005-M) Grupo 2\nLunes 06:00 - 08:00 Aula M8-201\nFISICA MECANICA (1000019-M)\nMartes 10:00 - 12:00 Salón 21-304\nFísica de Electricidad y Magnetismo\nJueves 08:00 - 10:00 Salón 19-102\nCalculo Diferenclal\nViernes 08:00 - 10:00"
    if True:
        q.fill('#txt', SCHED); q.wait_for_timeout(700)
        names = q.evaluate('ev.map(e=>e.name)'); pen = q.inner_text('#pen').replace('\n', ' ')
        ok('pénsum: corrige nombres mal leídos', 'Cálculo Diferencial' in names and 'Cálculo Integral' in names, names)
        ok('pénsum: suma créditos de la semana', '4 materias' in pen and '16 créditos' in pen, pen)
    c.add_init_script("""localStorage.setItem('malla:pensum',JSON.stringify({carrera:{slug:'otra',universidad_corta:'Otra U',nombre:'Ingeniería de Sistemas',estado:'comunitario'},materias:[{id:'S100',nombre:'Estructuras de Datos',creditos:4,prerrequisitos:[]},{id:'S200',nombre:'Bases de Datos',creditos:3,prerrequisitos:['S100']},{id:'S300',nombre:'Sistemas Operativos',creditos:3,prerrequisitos:[{o:['S100','S200']}]}]}));localStorage.setItem('malla:progreso',JSON.stringify({v:1,plan:'otra',vistas:[],cursando:['S300']}))""")
    q = abrir(c, 'horario/'); q.fill('#txt', "Estructura de datos\nLunes 8:00 - 10:00\nBases de Datos\nMartes 8:00 - 10:00\nGimnasio\nMiércoles 6:00 - 7:00"); q.wait_for_timeout(700)
    w = q.inner_text('#warns'); pen = q.inner_text('#pen').replace('\n', ' ')
    ok('pénsum: sirve para cualquier carrera que publique la malla', 'Estructuras de Datos' in q.evaluate('ev.map(e=>e.name)') and 'Otra U' in pen and '7 créditos' in pen, pen)
    ok('pénsum: avisa prerrequisito faltante y que el pénsum es comunitario', '«Bases de Datos» pide «Estructuras de Datos»' in w and 'comunitario' in w, w[:200])
    ok('pénsum: avisa que la malla dice que cursa algo que no está en el horario', 'cursas «Sistemas Operativos»' in w, w[:300])
    ok('pénsum: "Gimnasio" no se confunde con una materia', 'Gimnasio' in q.evaluate('ev.map(e=>e.name)'))
    c.clear_cookies()
    cm = ctx_nuevo()
    cm.add_init_script("localStorage.setItem('malla:progreso',JSON.stringify({v:1,plan:'otro-plan',vistas:['S100'],cursando:['S100']}))")
    q = abrir(cm, 'horario/'); ok('pénsum: el avance de otro plan se ignora', 'cursas' not in q.inner_text('#warns'))
    q = abrir(ctx_nuevo(PENSUM_URL=''), 'horario/'); q.fill('#txt', SCHED); q.wait_for_timeout(500)
    ok('pénsum: con PENSUM_URL vacío no asume ninguna carrera', q.evaluate('PEN') is None and q.is_hidden('#pen'))
    # Nombres parecidos no son la misma materia. Cambiarlos en silencio le dejaría a alguien una clase equivocada en el calendario.
    cp = ctx_nuevo()
    cp.add_init_script("localStorage.setItem('malla:pensum',JSON.stringify({carrera:{slug:'p',nombre:'P'},materias:['Mecánica de Fluidos','Álgebra Lineal','Estadística I','Procesos de Manufactura I','Procesos de Manufactura II','Física de Electricidad y Magnetismo'].map((n,i)=>({id:i?'M'+i:'3007753-M',nombre:n,creditos:3,prerrequisitos:[]}))}))")
    q = abrir(cp, 'horario/'); mm = lambda n, c='': q.evaluate('([n,c])=>{const m=matchMat(n,c);return m&&m.nombre}', [n, c])
    for n in ('Mecánica de Sólidos', 'Álgebra Lineal II', 'Estadística II', 'Procesos de Manufactura III', 'Procesos de Manufactura'):
        ok(f'pénsum: no cambia «{n}» por una parecida', mm(n) is None, mm(n))
    for n, e in (('PROCESOS DE MANUFACTURA I', 'Procesos de Manufactura I'), ('Procesos de Manufactura 2', 'Procesos de Manufactura II'), ('Fisica de Electrlcidad y Magnetlsmo', 'Física de Electricidad y Magnetismo')):
        ok(f'pénsum: reconoce «{n}»', mm(n) == e, mm(n))
    ok('pénsum: reconoce el código aunque venga sin la letra final', mm('MEC. DE FLUIDOS', '3007753') == 'Mecánica de Fluidos')

    # ----- Conexión real con la malla: se elige la carrera en su catálogo, como lo haría una persona -----
    if 'malla' in OMITIR:
        R.append((True, 'malla: OMITIDA por --omitir', ''))
    elif os.path.exists(os.path.join(SITE, 'malla', 'index.html')):
        LSJ = lambda m, k: m.evaluate('k=>JSON.parse(localStorage.getItem(k)||"null")', k)
        catalogo = json.load(open(os.path.join(SITE, 'malla', 'catalogo', 'index.json'), encoding='utf8'))
        for ancho in (1280, 375):
            for item in catalogo:
                plan = json.load(open(os.path.join(SITE, 'malla', 'catalogo', item['archivo']), encoding='utf8'))
                nom = {x['id']: x['nombre'] for x in plan['materias']}; cred = {x['id']: x['creditos'] for x in plan['materias']}
                T = f"malla ({item['slug']}, {ancho}px): "
                cx = ctx_nuevo(w=ancho, h=800); m = abrir(cx, 'malla/', 200)
                m.wait_for_selector('#cat[open]')
                ok(T + 'antes de elegir carrera no comparte nada', not LSJ(m, 'malla:pensum') and not LSJ(m, 'malla:progreso'))
                m.locator('#catb .citem', has_text=item['u'] + (' · ' + item['sede'])).filter(has_text=item['n']).first.click()
                m.wait_for_selector('#tour:not([hidden])'); m.click('#ts')
                vista = next(x for x in plan['materias'] if not x['prerrequisitos'] and not x.get('correquisitos') and not x.get('avance'))['id']
                m.click(f'.card[data-id="{vista}"]')
                m.click('#mo'); cur = m.locator('.card.disp').first.get_attribute('data-id'); m.click(f'.card[data-id="{cur}"]')
                pz, pr = LSJ(m, 'malla:pensum'), LSJ(m, 'malla:progreso')
                ok(T + 'publica el pénsum completo y el avance del mismo plan', pz['materias'] == plan['materias'] and pr == {'v': 1, 'plan': item['slug'], 'vistas': [vista], 'cursando': [cur]}, pr)
                ok(T + 'el botón del horario está a la vista, sin abrir «Más»', m.is_visible('#hor'))
                ok(T + 'enlaces a inicio y privacidad', m.locator('#lgl a').count() == 2 and m.is_visible('#lgl'))
                ok(T + 'sin desbordar', m.evaluate('document.documentElement.scrollWidth') <= ancho, m.evaluate('document.documentElement.scrollWidth'))
                m.click('.more summary'); caja = m.locator('.morebox').bounding_box(); m.click('.more summary')
                ok(T + 'el menú «Más» cabe en la pantalla', caja['x'] >= 0 and caja['x'] + caja['width'] <= ancho, caja)
                m.click('#hor'); m.wait_for_selector('#fromMalla:not([hidden])'); m.wait_for_timeout(400)
                ok(T + 'el horario sabe qué cursa', nom[cur] in m.inner_text('#fromMalla'), m.inner_text('#fromMalla'))
                # todas las materias del plan, en mayúsculas y sin tildes, una por hora
                import unicodedata
                sin = lambda t: ''.join(ch for ch in unicodedata.normalize('NFD', t) if unicodedata.category(ch) != 'Mn').upper()
                mats = plan['materias']; dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
                m.fill('#txt', '\n'.join(f"{sin(x['nombre'])}\n{dias[i % 6]} {6 + i // 6:02d}:00 - {7 + i // 6:02d}:00" for i, x in enumerate(mats))); m.wait_for_timeout(700)
                got = m.evaluate('ev.map(e=>e.mid)'); falt = [nom[x['id']] for x in mats if x['id'] not in got]
                ok(T + f'el horario reconoce las {len(mats)} materias por su nombre', not falt and len(got) == len(mats), falt or got)
                ok(T + 'suma bien los créditos', f"{sum(cred.values())} créditos" in m.inner_text('#pen'), m.inner_text('#pen'))
                # una materia con un prerrequisito sin ver
                blo = next(x for x in mats if any(isinstance(g, str) and g not in (vista, cur) for g in x['prerrequisitos']))
                req = next(g for g in blo['prerrequisitos'] if isinstance(g, str) and g not in (vista, cur))
                m.fill('#txt', f"{blo['nombre']}\nLunes 08:00 - 10:00\n{nom[cur]}\nMartes 08:00 - 10:00"); m.wait_for_timeout(600)
                w = m.inner_text('#warns')
                ok(T + 'avisa el prerrequisito que falta y que el plan es borrador', f"«{blo['nombre']}» pide «{nom[req]}»" in w and 'borrador' in w, w)
                # la persona corrige algo a mano, marca el prerrequisito en otra pestaña y el aviso se va sin perder lo editado
                if ancho == 1280:
                    m.click('#edWrap summary') if not m.evaluate("document.querySelector('#edWrap').open") else None
                    m.locator('input[data-k=loc]').first.fill('Salón propio')
                    m2 = abrir(cx, 'malla/', 1200); m2.click(f'.card[data-id="{req}"]'); m.wait_for_timeout(500)
                    w = m.inner_text('#warns')
                    ok(T + 'marcar en otra pestaña actualiza el aviso y respeta lo editado', f"pide «{nom[req]}»" not in w and m.evaluate('ev[0].loc') == 'Salón propio', w)
                cx.close()
        # tema compartido en los dos sentidos, también cuando la malla ya tenía uno guardado
        cx = ctx_nuevo(); m = abrir(cx, 'malla/', 900); m.click('#catx'); h = abrir(cx, 'horario/')
        h.click('.theme button[data-t=dark]'); m = abrir(cx, 'malla/', 900)
        ok('malla: respeta el tema elegido en el horario', m.evaluate('document.documentElement.dataset.theme') == 'dark' and m.evaluate("localStorage.getItem('mu-theme')") == 'dark')
        # la ficha dice qué pide y qué abre, y no tapa la materia que se tocó
        for w, h in ((1366, 768), (375, 740)):
            cx = ctx_nuevo(w=w, h=h); m = abrir(cx, 'malla/', 900); m.locator('#catb .citem', has_text='Mecánica').first.click(); m.wait_for_selector('#tour:not([hidden])'); m.click('#ts')
            m.locator('.card', has_text='Cálculo Diferencial').click(); m.wait_for_timeout(500)
            t = m.inner_text('#dock')
            ok(f'malla: ficha con lo que abre ({w})', 'Cálculo Diferencial' in t and 'Abre' in t and 'Cálculo Integral' in t, t)
            tapa = "(()=>{const a=document.querySelector('#dock').getBoundingClientRect(),b=document.querySelector('.card.sel,.card:focus').getBoundingClientRect();return a.top<b.bottom-2&&b.top<a.bottom-2})()"
            ok(f'malla: la ficha no tapa la materia tocada ({w})', not m.evaluate(tapa))
            m.click('#dockx'); ok(f'malla: la ficha se cierra ({w})', m.locator('#dock').is_hidden())
            cx.close()
        # ----- planes de varias universidades -----
        def malla_en(slug, **k):
            cx = ctx_nuevo(**k); cx.add_init_script(f"if(!localStorage.getItem('pensum:last')){{localStorage.setItem('pensum:last','{slug}');localStorage.setItem('pensum:tour','1')}}")
            return abrir(cx, 'malla/', 1100)
        est = lambda m, i: next(k for k in ('vista', 'cur', 'disp', 'bloq') if k in m.get_attribute(f'.card[data-id="{i}"]', 'class').split())
        vio = lambda m, l: (m.evaluate('l=>{snap();l.forEach(i=>vistas.add(i));update()}', l), m.wait_for_timeout(100))
        m = malla_en('ing-mecanica-univalle-cali')
        ok('correquisitos: en Univalle todo el primer semestre se puede matricular', all(est(m, x) == 'disp' for x in ('111023C', '780031C', '780001C', '780033C', '780025C', '780042C')))
        ok('correquisitos: Álgebra Lineal sigue bloqueada si su correquisito también lo está', est(m, '111038C') == 'bloq')
        vio(m, ['111023C']); ok('correquisitos: se habilitan juntas', est(m, '111038C') == est(m, '111021C') == 'disp')
        m.evaluate("setF('111038C')"); ok('correquisitos: la ficha dice con cuál va', 'junto con Cálculo Monovariable' in m.inner_text('#dock'), m.inner_text('#dock'))
        m = malla_en('ing-mecanica-uis-bucaramanga')
        ok('créditos mínimos: Dirección Empresarial I pide 80', est(m, '22964') == 'bloq' and '80 créditos aprobados' in m.evaluate("falta(byId['22964']).join()"))
        vio(m, m.evaluate("M.filter(x=>x.semestre_sugerido<=4&&x.id!=='23425').map(x=>x.id)")); n80 = m.evaluate('cr(vistas)')
        ok('créditos mínimos: justo con 80 se habilita', n80 == 80 and est(m, '22964') == 'disp', n80)
        vio(m, ['22964']); m.evaluate("vistas.delete('22109');vistas.delete('22964');update()"); ok('créditos mínimos: con 77 no', est(m, '22964') == 'bloq' and m.evaluate('cr(vistas)') == 77)
        m.evaluate("planE=[['22964'],['22109']];savePE();renderPE()"); ok('créditos mínimos: el plan editable avisa si se pone muy temprano', 'pide 80 créditos aprobados' in m.inner_text('#pe'))
        ok('materia de 0 créditos: se ve y no suma', '0 cr' in m.inner_text('.card[data-id="24948"]'))
        ok('opciones: UIS lista sus 13 electivas técnicas', m.locator('#bolsas .ops li').count() == 13)
        m.locator('.ops summary').click(); t = m.inner_text('.ops li:has-text("Dirección Empresarial II")'); ok('opciones: dicen qué falta', 'Te falta Dirección Empresarial I' in t, t)
        vio(m, ['22964']); ok('opciones: siguen abiertas y se actualizan al marcar', m.is_visible('.ops li') and 'Ya viste lo que pide' in m.inner_text('.ops li:has-text("Dirección Empresarial II")'))
        m = malla_en('ing-mecanica-utp-pereira'); ok('opciones: UTP lista 54 electivas', m.locator('#bolsas .ops li').count() == 54, m.locator('#bolsas .ops li').count())
        for it in catalogo:
            m = malla_en(it['slug']); r = m.evaluate('(()=>{const R=simular();return{err:R.err||"",n:R.n,ids:R.plan.flatMap(p=>p.m.map(x=>x.id)).length,M:M.length,sem:D.sem}})()')
            ok(f"simulación: {it['slug']} termina con todas las materias en {r['n']} semestres", not r['err'] and r['ids'] == r['M'] and r['n'] <= r['sem'] + 3, r)
            m.evaluate('sugerir()'); ok(f"plan editable: la sugerencia de {it['slug']} no trae avisos", m.locator('.pch.bad').count() == 0, m.locator('.pch.bad').all_inner_texts()[:2])
        # el tema es el del inicio del sitio: cuatro opciones, y abrir la página nunca lo cambia
        for t in ('light', 'gray', 'dark', 'black'):
            for f in ('malla/', 'horario/'):
                cx = ctx_nuevo(); cx.add_init_script(f"if(!localStorage.getItem('mu-theme'))localStorage.setItem('mu-theme','{t}');if(!localStorage.getItem('pensum:ui'))localStorage.setItem('pensum:ui','{{\"l\":null,\"s\":\"oscuro\"}}')")
                m = abrir(cx, f, 900); ok(f'tema {t}: {f} lo respeta y no lo sobrescribe', m.evaluate("document.documentElement.dataset.theme+localStorage.getItem('mu-theme')") == t + t)
                cx.close()
        m = abrir(ctx_nuevo(), 'malla/', 900); ok('tema: sin elegir ninguno queda oscuro y no se guarda nada', m.evaluate("document.documentElement.dataset.theme+localStorage.getItem('mu-theme')") == 'darknull')
        # el reporte de la malla no se manda al servidor de reportes del horario
        cx = ctx_nuevo(REPORT_URL='http://127.0.0.1:1/report'); m = abrir(cx, 'malla/', 900)
        ok('malla: no usa la dirección de reportes del horario', m.evaluate('REPORT_URL') == '')
    else:
        R.append((True, 'malla: OMITIDA (no hay malla.html en el sitio)', ''))

    # ===== 5b. VALIDACIÓN INDEPENDIENTE DEL .ics (opcional, necesita icalendar y python-dateutil) =====
    try:
        import icalendar, dateutil, subprocess
        vp = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'validar_ics.py')
        sal = subprocess.run([sys.executable, vp], capture_output=True, text=True, timeout=240).stdout
        m = re.search(r'distinta a la oficial: (\d+)', sal)
        ok('ics validado con icalendar y dateutil en 12 zonas horarias (incluido horario de verano)', m and m.group(1) == '0', sal[-200:])
    except ImportError:
        R.append((True, 'validación independiente del .ics: OMITIDA (pip install icalendar python-dateutil)', ''))

    # ===================== 6. TEXTOS, ÍCONOS Y CONTACTO =====================
    c = ctx_nuevo()
    for f, nom_ in (('horario/', 'Trazo'), ('malla/', 'Rumbo')):
        q = abrir(c, f); vis = q.inner_text('body')
        ok(f'{f}: ningún emoji visible', not re.findall('[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF]', vis))
        ok(f'{f}: todos los íconos existen', not q.evaluate("[...document.querySelectorAll('svg use')].map(u=>u.getAttribute('href').slice(1)).filter(i=>!document.getElementById(i))"))
        ok(f'{f}: título con nombre', nom_ in q.title())
    # contacto configurable
    cc = ctx_nuevo(CONTACTO_URL='mailto:hola@ejemplo.com'); q = abrir(cc, 'horario/'); ok('contacto: aparece cuando está configurado', q.is_visible('.lgContact'))
    ok('términos: escondidos mientras no haya enlace, privacidad a la vista', q.is_hidden('.lgTer') and q.get_attribute('.lgPriv a', 'href') == '/#privacidad')
    q = abrir(c, 'horario/'); ok('contacto: se esconde si no está configurado', q.is_hidden('.lgContact'))
    cr = ctx_nuevo(AI_URL='', REPORT_URL='http://127.0.0.1:1/report')
    q = abrir(cr, 'horario/'); q.fill('#txt', 'Almuerzo\nLun-Vie 12:00 - 13:00'); q.wait_for_timeout(300); q.click('#rep')
    ok('config: con REPORT_URL aparece el botón Enviar', q.is_visible('#repSend'))

    # ===================== 7. CELULAR =====================
    for w in (() if 'celular' in OMITIR else (320, 360, 390, 430)):
        cm = ctx_nuevo(w=w, h=800)
        for f in ('horario/', 'malla/'):
            q = abrir(cm, f, 500)
            if f == 'horario/': q.click('#ex1'); q.wait_for_timeout(500); q.click('#edWrap summary'); q.fill('#ini', '2027-02-01'); q.wait_for_timeout(300)
            ok(f'celular {w}px: {f} sin desbordar', q.evaluate('document.documentElement.scrollWidth') <= w, q.evaluate('document.documentElement.scrollWidth'))

    # ===================== 8. NAVEGADOR ANTIGUO =====================
    cv = br.new_context(); cv.add_init_script("const R=window.RegExp;window.RegExp=function(p,f){if(String(p).includes('(?<!'))throw new SyntaxError('x');return new R(p,f)}")
    q = cv.new_page(); q.goto(BASE + 'horario/'); q.wait_for_timeout(500)
    ok('navegador sin lookbehind (Safari < 16.4): muestra aviso claro', 'muy antiguo' in q.inner_text('body'))

    # ===================== 9. ACCESIBILIDAD (opcional) =====================
    axe = args.axe or next(iter(glob.glob('**/axe.min.js', recursive=True) + glob.glob('/tmp/axe/node_modules/axe-core/axe.min.js')), '')
    if 'accesibilidad' in OMITIR:
        R.append((True, 'accesibilidad: OMITIDA por --omitir', ''))
    elif axe and os.path.exists(axe):
        AX = open(axe, encoding='utf8').read()
        for esquema, fondo in (('light', 'rgb(244, 246, 251)'), ('gray', 'rgb(41, 41, 48)'), ('dark', 'rgb(6, 11, 30)'), ('black', 'rgb(0, 0, 0)')):
            cx = ctx_nuevo()
            cx.add_init_script("localStorage.setItem('mu-theme','%s')" % esquema)
            for f in ('horario/',) + (() if 'malla' in OMITIR else ('malla/',)):
                q = abrir(cx, f, 800)
                if f == 'malla/':
                    q.locator('#catb .citem').first.click(); q.wait_for_selector('#tour:not([hidden])'); q.click('#ts')
                    q.locator('.card.disp').first.click(); q.wait_for_timeout(700)
                ok(f'tema {esquema} aplicado: {f}', q.evaluate("getComputedStyle(document.body).backgroundColor") == fondo and q.evaluate("localStorage.getItem('mu-theme')") == esquema and q.get_attribute(f'.theme button[data-t={esquema}]', 'aria-pressed') == 'true')
                if f == 'horario/': q.click('#ex3'); q.fill('#ini', '2027-02-01'); q.fill('#fin', '2027-05-28'); q.wait_for_timeout(1200)
                q.evaluate(AX)
                v = q.evaluate("axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','best-practice']}}).then(r=>r.violations.map(v=>v.id+' x'+v.nodes.length))")
                ok(f'accesibilidad ({esquema}): {f}', not v, v)
    else:
        R.append((True, 'accesibilidad: OMITIDA (pasa --axe ruta/axe.min.js, que se instala con: npm i axe-core)', ''))

    # ===================== 10. OTROS MOTORES (si están instalados) =====================
    for motor in ('webkit', 'firefox'):
        try: b2 = getattr(p, motor).launch()
        except Exception: R.append((True, f'{motor}: OMITIDO (instálalo con: playwright install {motor})', '')); continue
        cx = b2.new_context(viewport={'width': 1280, 'height': 900}, timezone_id='America/Bogota', locale='es-CO', accept_downloads=True)
        con_config(cx); q = cx.new_page(); q.on('pageerror', lambda e, m=motor: errs.append(m + ' ' + str(e))); q.goto(BASE + 'horario/'); q.wait_for_timeout(800)
        q.click('#ex1'); q.fill('#ini', '2027-02-01'); q.fill('#fin', '2027-05-28'); q.wait_for_timeout(400)
        ok(f'{motor}: lee el ejemplo y genera el .ics', len(q.evaluate('ev')) == 6 and b'BEGIN:VEVENT' in descargar(q, '#dl'))
        b2.close()

    ok('SIN ERRORES DE JAVASCRIPT en ninguna página', not errs, errs[:3])
    br.close()

fallos = [r for r in R if not r[0]]
for bien, nombre, det in R: print(('OK     ' if bien else 'FALLA  ') + nombre + ('  |  ' + det if det else ''))
print(f"\n{len(R) - len(fallos)} de {len(R)} comprobaciones correctas" + ('' if not fallos else f", {len(fallos)} con fallas"))
sys.exit(1 if fallos else 0)
