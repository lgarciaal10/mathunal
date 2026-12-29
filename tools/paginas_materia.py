#!/usr/bin/env python3
"""Genera una página estática por materia del Simulacro Pro y el sitemap.

Fuente de los temarios: el objeto SIM_TAX dentro de index.html (no se duplica).
Nombre y dominio: tools/marca.json (un solo lugar).

Uso:  python3 tools/paginas_materia.py          (desde la raíz del repo)
Salida: simulacro/<slug>/index.html  +  sitemap.xml
"""
import json, re, html, os, datetime, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = json.load(open(os.path.join(RAIZ, 'tools', 'marca.json'), encoding='utf8'))
MARCA, DOM = cfg['marca'], cfg['dominio'].rstrip('/')

src = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
m = re.search(r'var SIM_TAX = (\{.*?\n\});', src, re.S)
if not m: sys.exit('No encontré SIM_TAX en index.html')
TAX = json.loads(m.group(1))

# slug del sitio -> ruta pública amigable
RUTA = {
  'calcdif': 'calculo-diferencial', 'calcint': 'calculo-integral', 'alglin': 'algebra-lineal',
  'edo': 'ecuaciones-diferenciales', 'calcvec': 'calculo-vectorial', 'geovec': 'geometria-vectorial',
  'discretas': 'matematicas-discretas', 'matbas': 'matematicas-basicas',
  'fundamentos': 'fundamentos-de-matematicas', 'metnum': 'metodos-numericos', 'especiales': 'matematicas-especiales',
}
# preguntas con solución paso a paso en el banco Pro (conteo en Supabase, 18 dic 2026), redondeado hacia abajo
SOLUCIONES = {'calcdif': 80, 'calcint': 70, 'alglin': 70, 'edo': 70, 'calcvec': 70, 'geovec': 70,
              'discretas': 70, 'matbas': 100, 'fundamentos': 70, 'metnum': 70, 'especiales': 80}
PRECIO, DIAS = '12.000', 160
GA = 'G-KPYPGY35D3'
e = html.escape

def pagina(slug, t):
    mat, cod = t['materia'], t['codigo']
    ruta = RUTA[slug]
    url = f'{DOM}/simulacro/{ruta}/'
    cortes = t['cortes']
    nombres = [cortes[k]['nombre'] for k in sorted(cortes)]
    desc = (f'Simulacro de {mat} por cortes ({", ".join(n.lower() for n in nombres)}). '
            f'Diagnóstico gratis y más de {SOLUCIONES[slug]} preguntas con solución paso a paso.')
    utm = f'utm_source=pagina_materia&utm_medium=organic&utm_campaign={ruta}'
    diag = f'{DOM}/?{utm}#diagnostico?mat={cod}'
    pro  = f'{DOM}/?{utm}#simulacro'
    mats = f'{DOM}/?{utm}#materia?s={cod}'
    bloques = ''
    for k in sorted(cortes):
        c = cortes[k]
        temas = ''.join(f'<li>{e(x)}</li>' for x in c['temas'])
        bloques += (f'<section class="corte"><div class="corte-h"><span class="corte-n">Corte {e(k)}</span>'
                    f'<span class="corte-p">{e(str(c["pct"]))}%</span></div>'
                    f'<h3>{e(c["nombre"])}</h3><ul>{temas}</ul></section>')
    faq = [
      (f'¿Qué incluye el simulacro de {mat}?',
       f'Simulacros completos de los 3 cortes, con cronómetro como en el examen, más de {SOLUCIONES[slug]} preguntas con solución paso a paso y un análisis de qué temas te faltan.'),
      ('¿Cuánto cuesta y por cuánto tiempo?',
       f'${PRECIO} COP por materia, un solo pago y sin renovación automática. El acceso dura {DIAS} días desde que se confirma el pago.'),
      ('¿Puedo probar antes de pagar?',
       'Sí. El diagnóstico es gratis: 6 preguntas que te dicen qué tan preparado estás y qué repasar.'),
      (f'¿{MARCA} es parte de alguna universidad?',
       f'No. {MARCA} es un proyecto independiente. El temario sigue el programa de la asignatura en la UNAL Medellín (código {cod}), y sirve para cursos equivalentes de otras universidades.'),
    ]
    faq_html = ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in faq)
    ld = {"@context": "https://schema.org", "@type": "FAQPage",
          "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
    ld_json = json.dumps(ld, ensure_ascii=False).replace('</', '<\\/')
    otras = ''.join(f'<a href="../{RUTA[s]}/">{e(TAX[s]["materia"])}</a>' for s in RUTA if s != slug and s in TAX)
    return f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Simulacro de {e(mat)} por cortes · {e(MARCA)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="Simulacro de {e(mat)} por cortes · {e(MARCA)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_CO">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{DOM}/og-image.png?v=20260929">
<meta name="theme-color" content="#060B1E">
<link rel="icon" href="../../favicon.png">
<script async src="https://www.googletagmanager.com/gtag/js?id={GA}"></script>
<script>
  window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}
  gtag('js',new Date());gtag('config','{GA}',{{page_type:'materia',course_id:'{cod}'}});
  document.addEventListener('click',function(ev){{var a=ev.target.closest&&ev.target.closest('a[data-cta]');
    if(a) gtag('event','subject_page_cta',{{cta:a.getAttribute('data-cta'),course_id:'{cod}'}});}});
</script>
<script type="application/ld+json">{ld_json}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Literata:wght@700;900&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{{--bg:#060B1E;--card:#0E1D3C;--acc:#E8632A;--t1:#F0F4FF;--t2:#94ADDA;--t3:#6F86B3;--br:rgba(255,255,255,.1)}}
@media(prefers-color-scheme:light){{:root{{--bg:#F5F7FC;--card:#FFFFFF;--t1:#0A0F1C;--t2:#3A4A65;--t3:#5A6A85;--acc:#C04309;--br:rgba(10,15,28,.12)}}}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--bg);color:var(--t1);font-family:'Space Grotesk',system-ui,sans-serif;line-height:1.6}}
a{{color:var(--acc)}}
.wrap{{max-width:820px;margin:0 auto;padding:1.4rem 1.25rem 4rem}}
.top{{display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:2.2rem}}
.logo{{font-family:'Literata',Georgia,serif;font-weight:900;font-size:1.25rem;color:var(--t1);text-decoration:none}}
.logo b{{color:var(--acc);font-style:italic;margin-right:.3rem}}
.eyebrow{{color:var(--acc);font-weight:700;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase}}
h1{{font-family:'Literata',Georgia,serif;font-weight:900;font-size:clamp(2rem,6vw,3rem);line-height:1.1;margin:.4rem 0 .9rem;letter-spacing:-.02em}}
.lead{{color:var(--t2);font-size:1.08rem;max-width:40rem}}
.ctas{{display:flex;gap:.7rem;flex-wrap:wrap;margin:1.6rem 0 2.4rem}}
.btn{{display:inline-flex;align-items:center;gap:.4rem;padding:.85rem 1.4rem;border-radius:12px;font-weight:700;text-decoration:none}}
.btn-a{{background:var(--acc);color:#fff}}
.btn-o{{border:1px solid var(--br);color:var(--t1)}}
h2{{font-family:'Literata',Georgia,serif;font-size:1.5rem;margin:2.4rem 0 1rem}}
.cortes{{display:grid;gap:.9rem}}
.corte{{background:var(--card);border:1px solid var(--br);border-radius:14px;padding:1.1rem 1.2rem}}
.corte-h{{display:flex;justify-content:space-between;color:var(--t3);font-size:.82rem;font-weight:600}}
.corte-p{{color:var(--acc)}}
.corte h3{{margin:.25rem 0 .5rem;font-size:1.1rem}}
.corte ul{{margin:0;padding-left:1.1rem;color:var(--t2);columns:2;column-gap:1.5rem}}
@media(max-width:560px){{.corte ul{{columns:1}}}}
.pro{{background:var(--card);border:1px solid var(--acc);border-radius:16px;padding:1.3rem 1.4rem;margin-top:1rem}}
.pro b.precio{{font-size:1.6rem;font-family:'Literata',Georgia,serif}}
.pro ul{{color:var(--t2);padding-left:1.1rem}}
details{{border-bottom:1px solid var(--br);padding:.8rem 0}}
summary{{cursor:pointer;font-weight:600}}
details p{{color:var(--t2);margin:.5rem 0 0}}
.otras{{display:flex;flex-wrap:wrap;gap:.5rem}}
.otras a{{border:1px solid var(--br);border-radius:999px;padding:.35rem .8rem;text-decoration:none;color:var(--t2);font-size:.9rem}}
footer{{margin-top:3rem;color:var(--t3);font-size:.82rem;border-top:1px solid var(--br);padding-top:1.2rem}}
footer a{{color:inherit}}
</style>
</head>
<body>
<div class="wrap">
  <div class="top"><a class="logo" href="{DOM}/"><b>∫</b>{e(MARCA)}</a><a href="{mats}" data-cta="material">Material gratis</a></div>
  <div class="eyebrow">Simulacro por cortes · {e(mat)}</div>
  <h1>Llega preparado al parcial de {e(mat)}</h1>
  <p class="lead">Practica con simulacros de los 3 cortes, con cronómetro como en el examen y solución paso a paso de cada pregunta. Empieza con el diagnóstico gratis y mira qué te falta.</p>
  <div class="ctas">
    <a class="btn btn-a" href="{diag}" data-cta="diagnostico">Hacer el diagnóstico gratis →</a>
    <a class="btn btn-o" href="{pro}" data-cta="pro">Ver Simulacro Pro</a>
  </div>

  <h2>Qué entra en cada corte</h2>
  <div class="cortes">{bloques}</div>
  <p style="color:var(--t3);font-size:.85rem;margin-top:.7rem">Temario según el programa de la asignatura en la UNAL Medellín (código {e(cod)}). Si estudias en otra universidad, compáralo con tu programa: los temas suelen coincidir.</p>

  <h2>Simulacro Pro de {e(mat)}</h2>
  <div class="pro">
    <b class="precio">${PRECIO}</b> <span style="color:var(--t2)">por materia · un pago · {DIAS} días · sin renovación automática</span>
    <ul>
      <li>Simulacros completos de los 3 cortes, cuantas veces quieras.</li>
      <li>Más de {SOLUCIONES[slug]} preguntas con solución paso a paso.</li>
      <li>Análisis de qué temas te faltan y qué tipo de error cometes.</li>
    </ul>
    <a class="btn btn-a" href="{pro}" data-cta="pro_box">Desbloquear {e(mat)} →</a>
  </div>

  <h2>Preguntas frecuentes</h2>
  {faq_html}

  <h2>Otras materias</h2>
  <div class="otras">{otras}</div>

  <footer>{e(MARCA)} es un proyecto independiente, no afiliado a ninguna universidad. Los parciales y talleres que se comparten son de sus autores y no se venden. · <a href="{DOM}/#terminos">Términos</a> · <a href="{DOM}/#privacidad">Privacidad</a></footer>
</div>
</body>
</html>
'''

hoy = datetime.date.today().isoformat()
urls = [(f'{DOM}/', 'weekly', '1.0')]
for slug, ruta in RUTA.items():
    if slug not in TAX: print('falta en SIM_TAX:', slug); continue
    d = os.path.join(RAIZ, 'simulacro', ruta); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf8').write(pagina(slug, TAX[slug]))
    urls.append((f'{DOM}/simulacro/{ruta}/', 'monthly', '0.8'))
# índice /simulacro/ con las 11 materias (enlaces internos para buscadores)
tarjetas = ''.join(f'<a class="m" href="{RUTA[s]}/"><b>{e(TAX[s]["materia"])}</b><span>' +
                   e(' · '.join(TAX[s]['cortes'][k]['nombre'] for k in sorted(TAX[s]['cortes']))) + '</span></a>'
                   for s in RUTA if s in TAX)
hub = pagina('calcdif', TAX['calcdif'])  # reutiliza <head> y estilos
cab = hub[:hub.index('<body>')]
cab = re.sub(r'<title>.*?</title>', f'<title>Simulacros por materia · {e(MARCA)}</title>', cab)
cab = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{DOM}/simulacro/">', cab)
cab = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{DOM}/simulacro/">', cab)
cab = re.sub(r'(<meta (?:name|property)="(?:description|og:description)" content=")[^"]*"',
             r'\1Simulacros por cortes con solución paso a paso para 11 materias de matemáticas de ingeniería. Diagnóstico gratis."', cab)
cab = re.sub(r'(<meta property="og:title" content=")[^"]*"', rf'\1Simulacros por materia · {e(MARCA)}"', cab)
cab = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', cab, flags=re.S)
cab = cab.replace("page_type:'materia',course_id:'1000004'", "page_type:'materias'").replace(",course_id:'1000004'", "")
cab = cab.replace('</style>', '.grid{display:grid;gap:.8rem;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}'
                  '.m{display:block;background:var(--card);border:1px solid var(--br);border-radius:14px;padding:1rem 1.1rem;text-decoration:none;color:var(--t1)}'
                  '.m span{display:block;color:var(--t2);font-size:.86rem;margin-top:.3rem}</style>')
cab = cab.replace('href="../../favicon.png"', 'href="../favicon.png"')
open(os.path.join(RAIZ, 'simulacro', 'index.html'), 'w', encoding='utf8').write(
  cab + f'<body><div class="wrap"><div class="top"><a class="logo" href="{DOM}/"><b>∫</b>{e(MARCA)}</a></div>'
  f'<div class="eyebrow">Simulacros por cortes</div><h1>Elige tu materia</h1>'
  f'<p class="lead">Cada materia tiene diagnóstico gratis y simulacros completos de los 3 cortes con solución paso a paso.</p>'
  f'<div class="grid" style="margin-top:1.6rem">{tarjetas}</div>'
  f'<footer>{e(MARCA)} es un proyecto independiente, no afiliado a ninguna universidad. · <a href="{DOM}/#terminos">Términos</a> · <a href="{DOM}/#privacidad">Privacidad</a></footer>'
  f'</div></body></html>\n')
urls.insert(1, (f'{DOM}/simulacro/', 'monthly', '0.9'))

# conserva las URL que otras partes del sitio ya pusieron en el sitemap (p. ej. /biblioteca/)
_prev = os.path.join(RAIZ, 'sitemap.xml')
if os.path.exists(_prev):
    _ya = {u for u, _, _ in urls}
    for loc, freq in re.findall(r'<loc>([^<]+)</loc>(?:\s*<lastmod>[^<]*</lastmod>)?\s*(?:<changefreq>([^<]+)</changefreq>)?', open(_prev, encoding='utf8').read()):
        if loc not in _ya and not loc.startswith(f'{DOM}/simulacro/'):
            urls.append((loc, freq or 'monthly', '0.6')); _ya.add(loc)

sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
for u, f, p in urls:
    sm += f'  <url>\n    <loc>{u}</loc>\n    <lastmod>{hoy}</lastmod>\n    <changefreq>{f}</changefreq>\n    <priority>{p}</priority>\n  </url>\n'
sm += '</urlset>\n'
open(os.path.join(RAIZ, 'sitemap.xml'), 'w', encoding='utf8').write(sm)
print(f'sitemap con {len(urls)} URL')
