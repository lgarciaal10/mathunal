from pathlib import Path
import json,subprocess,html,re,sys
here=Path(__file__).resolve().parent
data=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./content.js')))"],cwd=here,text=True))
root=here.parent
base=(root/'fisica'/'index.html').read_text()
header=base.split('<main id="contenido"',1)[0]
footer=base[base.index('</main>'):]
replacements={
'Física para colegio y universidad | MathUNAL':'Álgebra lineal: teoría y práctica | MathUNAL',
'Física mecánica y electricidad: movimiento, fuerzas, energía y circuitos.':'Aprende vectores, matrices, sistemas, espacios, transformaciones y autovalores con 24 ejercicios originales y tres laboratorios visuales.',
'https://mathunal.com/biblioteca/fisica/':'https://mathunal.com/biblioteca/algebra-lineal/'
}
for a,b in replacements.items():header=header.replace(a,b)
# If PR #43 has since landed, replace its inherited social card instead of duplicating metadata.
header=re.sub(r'<meta\b[^>]*(?:property="og:image(?::[^"]*)?"|name="twitter:[^"]*")[^>]*>', '', header)
header=header.replace('</head>', '<meta property="og:image" content="https://mathunal.com/biblioteca/algebra-lineal/og.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="MathUNAL: Álgebra lineal"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://mathunal.com/biblioteca/algebra-lineal/og.png"></head>')
header=header.replace('</head>','<link rel="stylesheet" href="/biblioteca/algebra-lineal/linear.css?v=1"><script defer src="/biblioteca/algebra-lineal/content.js?v=1"></script><script defer src="/biblioteca/algebra-lineal/core.js?v=1"></script><script defer src="/biblioteca/algebra-lineal/app.js?v=1"></script><script defer src="/biblioteca/algebra-lineal/math.js?v=1"></script><script defer src="/biblioteca/algebra-lineal/labs.js?v=1"></script></head>')
header=re.sub(r'<link[^>]+href="/biblioteca/fidelidad-original\.css[^"]*"[^>]*>','',header)
header=header.replace('</head>','<link rel="stylesheet" href="/biblioteca/algebra-lineal/fidelidad.css?v=1"></head>')
dict_entries={}
def tr(es,en):dict_entries[es]=en;return html.escape(es)
def pair(x):return tr(x['es'],x['en'])
tr('Álgebra lineal: teoría y práctica | MathUNAL','Linear algebra: theory and practice | MathUNAL')
tr('Aprende vectores, matrices, sistemas, espacios, transformaciones y autovalores con 24 ejercicios originales y tres laboratorios visuales.','Learn vectors, matrices, systems, spaces, transformations and eigenvalues with 24 original exercises and three visual labs.')
tr('Álgebra lineal','Linear algebra');tr('6 lecciones · 24 ejercicios · 3 laboratorios','6 lessons · 24 exercises · 3 labs')
body='<main id="contenido" class="wrap"><p class="crumb"><a href="/biblioteca/">Biblioteca nacional</a> / '+tr('Álgebra lineal','Linear algebra')+'</p><div class="intro"><span class="eyebrow">'+tr('Aprender · acceso libre','Learn · free access')+'</span><h1>'+tr('Álgebra lineal','Linear algebra')+'</h1><p>'+tr('Descubre cómo los vectores y las matrices describen fuerzas, geometría y sistemas de ecuaciones. Manipula los modelos y practica con explicaciones.','Discover how vectors and matrices describe forces, geometry and systems of equations. Manipulate models and practice with explanations.')+'</p><div class="stats"><span><strong>6</strong> '+tr('lecciones','lessons')+'</span><span><strong>24</strong> '+tr('ejercicios originales','original exercises')+'</span><span><strong>3</strong> '+tr('laboratorios','labs')+'</span></div><div class="jump"><a href="#temas">'+tr('Lecciones','Lessons')+'</a><a href="#practica">'+tr('Practicar','Practice')+'</a><a href="#laboratorio">'+tr('Laboratorios','Labs')+'</a></div></div>'
body+='<section id="temas"><h2>'+tr('Entiende antes de resolver','Understand before solving')+'</h2><p>'+tr('Abre cada tema: incluye una idea clave, un ejemplo trabajado y una equivocación común.','Open each topic for a key idea, a worked example and a common mistake.')+'</p><div class="linear-topics">'
for i,t in enumerate(data['topics'],1):
 op=' open' if i==1 else ''
 body+=f'<details class="linear-topic"{op}><summary id="tema-{t["id"]}">{pair(t["title"])}</summary><div class="lesson-body"><p class="goal">{pair(t["goal"])}</p><p>{pair(t["concept"])}</p><h3>{tr("Ejemplo trabajado (MathUNAL)","Worked example (MathUNAL)")}</h3><ol>'
 body+=''.join('<li>'+pair(s)+'</li>' for s in t['steps'])+'</ol><p class="warning"><strong>'+tr('Ojo:','Watch out:')+'</strong> '+pair(t['pitfall'])+'</p>'
 body+='<div class="lesson-actions"><a class="button" data-practice-topic="'+t['id']+'" href="#practica">'+tr('Practicar este tema','Practice this topic')+'</a>'
 if t['lab']:body+='<a class="linear-alt" href="#lab-'+t['lab']+'">'+tr('Experimentar','Experiment')+'</a>'
 body+='</div></div></details>'
body+='</div></section>'
body+='<section id="practica"><h2>'+tr('Práctica guiada','Guided practice')+'</h2><p>'+tr('Elige un tema, confirma una respuesta y revisa por qué funciona cada opción. Tu avance se guarda en este navegador, sin cuenta.','Choose a topic, confirm an answer and review why each option works or not. Your progress is saved in this browser, without an account.')+'</p><div class="linear-card"><div class="linear-controls"><label for="practiceTopic">'+tr('Tema de práctica','Practice topic')+'<select id="practiceTopic"><option value="all">'+tr('Todos los temas','All topics')+'</option>'
body+=''.join(f'<option value="{t["id"]}">{pair(t["title"])}</option>' for t in data['topics'])+'<option value="errors">'+tr('Revisar errores y omitidas','Review errors and skipped items')+'</option></select></label></div><p id="practiceStats" class="linear-stats" aria-live="polite"></p><progress id="practiceProgress" class="linear-progress" value="0" max="24" aria-label="'+tr('Avance de práctica','Practice progress')+'"></progress><p id="practiceStatus" aria-live="polite"></p><div id="practiceQuestion"></div><div class="linear-actions"><button class="linear-alt" id="prevQ">'+tr('Anterior','Previous')+'</button><button class="linear-alt" id="nextQ">'+tr('Siguiente','Next')+'</button><button class="linear-alt" id="resetQ">'+tr('Reiniciar práctica','Reset practice')+'</button></div><p class="muted">'+tr('Practicar no equivale a una calificación oficial. Las soluciones son originales de MathUNAL.','Practice is not an official grade. Solutions are original MathUNAL content.')+'</p><noscript>'+tr('Activa JavaScript para resolver los ejercicios interactivos. Las lecciones siguen disponibles.','Enable JavaScript for the interactive exercises. The lessons remain available.')+'</noscript></div></section>'
body+='<section id="laboratorio"><h2>'+tr('Prueba las reglas en acción','See the rules in action')+'</h2><div class="linear-labs">'
def slider(id, label, en, lo, hi, value):
 return f'<label for="{id}">{tr(label,en)} <b id="{id}-value">{value}</b><input id="{id}" type="range" min="{lo}" max="{hi}" step="1" value="{value}"></label>'
def chart(id,label,en):
 return f'<svg id="{id}" role="img" aria-label="{tr(label,en)}" class="linear-chart" viewBox="0 0 320 320"></svg>'
def preset(name,es,en):
 return f'<button type="button" class="linear-alt preset" data-preset="{name}" aria-pressed="false">{tr(es,en)}</button>'
def lab(id,heading,whats,controls,plot,result):
 return f'<article class="linear-card linear-lab" id="lab-{id}"><h3>{tr(*heading)}</h3><p>{tr(*whats)}</p><div class="lab-layout"><div class="lab-control-panel">{controls}</div>{plot}<output class="lab-result" id="{result}" aria-live="polite"></output></div></article>'
body+=lab('vector',('1. Proyección de vectores','1. Vector projection'),('Mueve las componentes de u y v. La línea punteada representa el residuo perpendicular. Si v es cero, no existe proyección sobre su dirección.','Move the components of u and v. The dashed line represents the perpendicular residual. If v is zero, projection onto its direction is undefined.'),'<div class="sliders">'+''.join(slider(i,es,en,-4,4,v) for i,es,en,v in [('ux','u: horizontal','u: horizontal',4),('uy','u: vertical','u: vertical',2),('vx','v: horizontal','v: horizontal',1),('vy','v: vertical','v: vertical',1)])+'</div>',chart('vectorChart','Plano de vectores y proyección','Vector and projection plane'),'vectorResult')
body+=lab('transform',('2. Matriz que deforma el plano','2. Matrix that transforms the plane'),('Mueve las cuatro entradas de A=[a,b;c,d]. El cuadrado inicial tiene área 1; las columnas de A son sus nuevos lados. El vector w=(1,1) permite experimentar con autovectores.','Move the four entries of A=[a,b;c,d]. The initial square has area 1; the columns of A are its new sides. Vector w=(1,1) lets you experiment with eigenvectors.'),'<div class="presets">'+''.join(preset(*p) for p in [('identity','Identidad','Identity'),('shear','Cizalla','Shear'),('reflect','Reflexión','Reflection'),('singular','Colapsar','Collapse'),('eigen','Dirección propia','Eigen direction')])+'</div><div class="sliders">'+''.join(slider(i,i,i,-3,3,v) for i,v in [('a',1),('b',1),('c',0),('d',2)])+'</div>',chart('matrixChart','Cuadrado original y paralelogramo transformado','Original square and transformed parallelogram'),'matrixResult')
body+=lab('systems',('3. Dos rectas, tres resultados','3. Two lines, three outcomes'),('Escribe las rectas como y=mx+b. Observa intersección, paralelismo y coincidencia. El modelo usa rectas no verticales.','Write lines as y=mx+b. Observe intersection, parallelism and coincidence. This model uses nonvertical lines.'),'<div class="presets">'+''.join(preset(*p) for p in [('cross','Se cruzan','Intersect'),('parallel','Paralelas','Parallel'),('same','Coinciden','Coincide')])+'</div><div class="sliders">'+''.join(slider(i,es,en,-4,4,v) for i,es,en,v in [('m1','Pendiente 1','Slope 1',1),('b1','Corte 1','Intercept 1',1),('m2','Pendiente 2','Slope 2',-1),('b2','Corte 2','Intercept 2',3)])+'</div>',chart('systemsChart','Rectas y punto de intersección','Lines and intersection point'),'systemsResult')
body+='</div></section><section class="university-callout"><h2>'+tr('Sigue practicando','Keep practicing')+'</h2><p>'+tr('Organiza tu estudio con las rutas y el plan de práctica de MathUNAL.','Organize your study with MathUNAL learning paths and practice planner.')+'</p><a class="button" href="/rutas-aprendizaje/">'+tr('Explorar rutas de aprendizaje','Explore learning paths')+'</a></section>'
# This callout is intentionally separate from PR #44 and does not edit its counters.
callout='<section class="university-callout" id="nueva-algebra-lineal"><span class="eyebrow">'+tr('Nuevo · visualiza matrices','New · visualize matrices')+'</span><h2>'+tr('Álgebra lineal','Linear algebra')+'</h2><p>'+tr('Seis lecciones, 24 ejercicios y tres laboratorios con vectores, matrices y sistemas.','Six lessons, 24 exercises and three labs with vectors, matrices and systems.')+'</p><a class="button" href="/biblioteca/algebra-lineal/">'+tr('Estudiar Álgebra Lineal →','Study Linear Algebra →')+'</a><script src="/biblioteca/algebra-lineal/i18n.js?v=1"></script></section>'
# On the hub only, avoid overriding common translation keys: listener is installed before deferred locale.
js="""(function(){'use strict';const extra=__DICT__;
if(window.BibliotecaEnglish){for(const [k,v] of Object.entries(extra))if(!Object.hasOwn(window.BibliotecaEnglish,k))window.BibliotecaEnglish[k]=v;return;}
const nodes=[],w=document.createTreeWalker(document.getElementById('nueva-algebra-lineal'),NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){if(n.parentElement.closest('script,style'))continue;const raw=n.nodeValue,key=raw.trim();if(Object.hasOwn(extra,key))nodes.push([n,raw,key])}
document.addEventListener('biblioteca:language',ev=>{for(const [node,raw,key] of nodes)if(node.isConnected)node.nodeValue=ev.detail==='en'?raw.replace(key,extra[key]):raw});
})();"""
(here/'i18n.js').write_text(js.replace('__DICT__',json.dumps(dict_entries,ensure_ascii=False,indent=2)))
needle='<script src="/biblioteca/locale-v1.js" defer></script>'
assert header.count(needle)==1
header=header.replace(needle,'<script src="/biblioteca/algebra-lineal/i18n.js?v=1" defer></script>'+needle)
# Visual-only identity adapter; original lesson data and motor are unchanged.
body=body.replace('class="wrap"','class="wrap mu-original"',1)
body=body.replace('<div class="intro"><span class="eyebrow">','<div class="intro"><div class="sec-split"><div class="sec-split-l"><span class="eyebrow sec-label">',1).replace('</h1><p>','</h1></div><p class="sec-split-r">',1).replace('</p><div class="stats">','</p></div><div class="stats">',1)
body=re.sub(r'<div class="stats">((?:<span><strong>[^<]+</strong>[^<]+</span>)+)</div>',lambda m:'<div class="hero-stats">'+''.join('<div class="hs-item"><span class="hs-n">'+n+'</span><span class="hs-l">'+t.strip()+'</span></div>' for n,t in re.findall(r'<span><strong>([^<]+)</strong>([^<]+)</span>',m[1]))+'</div>',body)
body=body.replace('<a class="button"','<a class="button btn-a"')
(here/'index.html').write_text(header+body+footer)
if '--link-hub' in sys.argv:
 hub=root/'index.html';s=hub.read_text();s=re.sub(r'<section class="university-callout" id="nueva-algebra-lineal">.*?</section>','',s,flags=re.S)
 needle='<section><h2>Ayúdanos a crecer</h2>'
 assert s.count(needle)==1
 hub.write_text(s.replace(needle,callout+needle))
print('bilingual static entries',len(dict_entries))
