from pathlib import Path
import json,subprocess,html,re
here=Path(__file__).resolve().parent
data=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./content.js')))"],cwd=here,text=True))
root=here.parent
base=(root/'fisica'/'index.html').read_text()
header=base.split('<main id="contenido"',1)[0]
footer=base[base.index('</main>'):]
replacements={
'Física para colegio y universidad | MathUNAL':'Matemáticas discretas: teoría y práctica | MathUNAL',
'Física mecánica y electricidad: movimiento, fuerzas, energía y circuitos.':'Aprende lógica, conjuntos, conteo, relaciones, recurrencias y grafos con 30 ejercicios originales y tres laboratorios interactivos.',
'https://mathunal.com/biblioteca/fisica/':'https://mathunal.com/biblioteca/discretas/'
}
for a,b in replacements.items():header=header.replace(a,b)
header=re.sub(r'<meta\b[^>]*(?:property="og:image(?::[^"]*)?"|name="twitter:[^"]*")[^>]*>', '', header)
header=header.replace('</head>', '<meta property="og:image" content="https://mathunal.com/biblioteca/discretas/og.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="MathUNAL: Matemáticas discretas"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://mathunal.com/biblioteca/discretas/og.png"></head>')
header=header.replace('</head>','<link rel="stylesheet" href="/biblioteca/discretas/discrete.css?v=1"><script defer src="/biblioteca/discretas/content.js?v=1"></script><script defer src="/biblioteca/discretas/core.js?v=1"></script><script defer src="/biblioteca/discretas/app.js?v=1"></script></head>')
header=re.sub(r'<link[^>]+href="/biblioteca/fidelidad-original\.css[^"]*"[^>]*>','',header)
header=header.replace('</head>','<link rel="stylesheet" href="/biblioteca/discretas/fidelidad.css?v=1"></head>')
dict_entries={'30':'30','78':'78'}
def tr(es,en):dict_entries[es]=en;return html.escape(es)
def pair(x):return tr(x['es'],x['en'])
tr('Matemáticas discretas: teoría y práctica | MathUNAL','Discrete mathematics: theory and practice | MathUNAL')
tr('Aprende lógica, conjuntos, conteo, relaciones, recurrencias y grafos con 30 ejercicios originales y tres laboratorios interactivos.','Learn logic, sets, counting, relations, recurrences and graphs with 30 original exercises and three interactive labs.')
tr('Matemáticas discretas','Discrete mathematics');tr('6 lecciones · 30 ejercicios · 3 laboratorios','6 lessons · 30 exercises · 3 labs')
body='<main id="contenido" class="wrap"><p class="crumb"><a href="/biblioteca/">Biblioteca nacional</a> / '+tr('Matemáticas discretas','Discrete mathematics')+'</p><div class="intro"><span class="eyebrow">'+tr('Aprender · acceso libre','Learn · free access')+'</span><h1>'+tr('Matemáticas discretas','Discrete mathematics')+'</h1><p>'+tr('Entiende las reglas que explican los conjuntos, las decisiones y las redes. Practica sin cronómetro y comprueba tus respuestas paso a paso.','Understand the rules behind sets, decisions and networks. Practice without a timer and check your answers step by step.')+'</p><div class="stats"><span><strong>6</strong> '+tr('lecciones','lessons')+'</span><span><strong>30</strong> '+tr('ejercicios originales','original exercises')+'</span><span><strong>3</strong> '+tr('laboratorios','labs')+'</span></div><div class="jump"><a href="#temas">'+tr('Lecciones','Lessons')+'</a><a href="#practica">'+tr('Practicar','Practice')+'</a><a href="#laboratorio">'+tr('Laboratorios','Labs')+'</a></div></div>'
body+='<section id="temas"><h2>'+tr('Entiende antes de resolver','Understand before solving')+'</h2><p>'+tr('Abre cada tema: incluye una idea clave, un ejemplo trabajado y una equivocación común.','Open each topic for a key idea, a worked example and a common mistake.')+'</p><div class="discrete-topics">'
for i,t in enumerate(data['topics'],1):
 op=' open' if i==1 else ''
 body+=f'<details class="discrete-topic"{op}><summary id="tema-{t["id"]}">{pair(t["title"])}</summary><div class="lesson-body"><p class="goal">{pair(t["goal"])}</p><p>{pair(t["concept"])}</p><h3>{tr("Ejemplo trabajado","Worked example")}</h3><ol>'
 body+=''.join('<li>'+pair(s)+'</li>' for s in t['steps'])+'</ol><p class="warning"><strong>'+tr('Ojo:','Watch out:')+'</strong> '+pair(t['pitfall'])+'</p>'
 body+='<div class="lesson-actions"><a class="button" data-practice-topic="'+t['id']+'" href="#practica">'+tr('Practicar este tema','Practice this topic')+'</a>'
 if t['lab']:body+='<a class="discrete-alt" href="#lab-'+t['lab']+'">'+tr('Experimentar','Experiment')+'</a>'
 body+='</div></div></details>'
body+='</div></section>'
body+='<section id="practica"><h2>'+tr('Práctica guiada','Guided practice')+'</h2><p>'+tr('Elige un tema, confirma una respuesta y revisa por qué funciona cada opción. Tu avance se guarda en este navegador, sin cuenta.','Choose a topic, confirm an answer and review why each option works or not. Your progress is saved in this browser, without an account.')+'</p><div class="discrete-card"><div class="discrete-controls"><label for="practiceTopic">'+tr('Tema de práctica','Practice topic')+'<select id="practiceTopic"><option value="all">'+tr('Todos los temas','All topics')+'</option>'
body+=''.join(f'<option value="{t["id"]}">{pair(t["title"])}</option>' for t in data['topics'])+'<option value="errors">'+tr('Revisar errores y omitidas','Review errors and skipped items')+'</option></select></label></div><p id="practiceStats" class="discrete-stats" aria-live="polite"></p><progress id="practiceProgress" class="discrete-progress" value="0" max="30" aria-label="'+tr('Avance de práctica','Practice progress')+'"></progress><p id="practiceStatus" aria-live="polite"></p><div id="practiceQuestion"></div><div class="discrete-actions"><button class="discrete-alt" id="prevQ">'+tr('Anterior','Previous')+'</button><button class="discrete-alt" id="nextQ">'+tr('Siguiente','Next')+'</button><button class="discrete-alt" id="resetQ">'+tr('Reiniciar práctica','Reset practice')+'</button></div><p class="muted">'+tr('Practicar no equivale a una calificación oficial. Las soluciones son originales de MathUNAL.','Practice is not an official grade. Solutions are original MathUNAL content.')+'</p><noscript>'+tr('Activa JavaScript para resolver los ejercicios interactivos. Las lecciones siguen disponibles.','Enable JavaScript for the interactive exercises. The lessons remain available.')+'</noscript></div></section>'
body+='<section id="laboratorio"><h2>'+tr('Prueba las reglas en acción','See the rules in action')+'</h2><div class="discrete-labs">'
body+='<article class="discrete-card discrete-lab" id="lab-truth"><h3>'+tr('1. Tabla de verdad','1. Truth table')+'</h3><p>'+tr('Selecciona un conector y observa las cuatro combinaciones posibles de p y q.','Select a connective and inspect the four possible combinations of p and q.')+'</p><div class="discrete-controls"><label for="truthOp">'+tr('Conector','Connective')+'<select id="truthOp"><option value="and">'+tr('Conjunción ∧','Conjunction ∧')+'</option><option value="or">'+tr('Disyunción ∨','Disjunction ∨')+'</option><option value="imp">'+tr('Implicación →','Implication →')+'</option><option value="iff">'+tr('Equivalencia ↔','Equivalence ↔')+'</option><option value="xor">'+tr('O exclusiva ⊕','Exclusive or ⊕')+'</option></select></label></div><table class="discrete-table"><caption class="visually-hidden">'+tr('Tabla de verdad del conector','Truth table for the connective')+'</caption><thead><tr><th scope="col">p</th><th scope="col">q</th><th scope="col">'+tr('Resultado','Result')+'</th></tr></thead><tbody id="truthRows"></tbody></table><output id="truthResult" aria-live="polite"></output></article>'
body+='<article class="discrete-card discrete-lab" id="lab-sets"><h3>'+tr('2. Laboratorio de conjuntos','2. Set laboratory')+'</h3><p>'+tr('Activa o desactiva números en A y B. Observa unión, intersección, diferencia y diferencia simétrica.','Toggle numbers in A and B. Observe union, intersection, difference and symmetric difference.')+'</p><div class="discrete-split">'
for name,selected in [('A',{1,2,4}),('B',{2,3,4})]:
 body+=f'<fieldset class="discrete-set"><legend>{name}</legend><div class="discrete-toggle-grid">'
 for n in range(1,7):body+=f'<label><input type="checkbox" data-set="{name}" value="{n}"'+(' checked' if n in selected else '')+f' aria-label="{name}: {n}">{n}</label>'
 body+='</div></fieldset>'
body+='</div><output id="setsResult" aria-live="polite"></output></article>'
body+='<article class="discrete-card discrete-lab" id="lab-count"><h3>'+tr('3. ¿Cuántas posibilidades?','3. How many possibilities?')+'</h3><p>'+tr('Cambia el tamaño del grupo y el número de elecciones. Compara arreglos, combinaciones y códigos con repetición.','Change group size and the number of choices. Compare arrangements, combinations and codes with repetition.')+'</p><div class="discrete-controls"><label for="countN">'+tr('Elementos disponibles (n)','Available elements (n)')+'<select id="countN">'+''.join(f'<option value="{n}"'+(' selected' if n==6 else '')+f'>{n}</option>' for n in range(1,13))+'</select></label><label for="countR">'+tr('Elementos elegidos (r)','Chosen elements (r)')+'<select id="countR"></select></label><label for="countMode">'+tr('Modo de conteo','Counting mode')+'<select id="countMode"><option value="perm">'+tr('Orden importa, sin repetir','Order matters, no repeats')+'</option><option value="comb">'+tr('Orden no importa, sin repetir','Order does not matter, no repeats')+'</option><option value="repeat">'+tr('Orden importa, con repetición','Order matters, repeats allowed')+'</option></select></label></div><output id="countResult" aria-live="polite"></output></article></div></section>'
body+='<section class="university-callout"><h2>'+tr('Sigue practicando','Keep practicing')+'</h2><p>'+tr('Organiza tu estudio con las rutas y el plan de práctica de MathUNAL.','Organize your study with MathUNAL learning paths and practice planner.')+'</p><a class="button" href="/rutas-aprendizaje/">'+tr('Explorar rutas de aprendizaje','Explore learning paths')+'</a></section>'
# Visual-only identity adapter; original lesson data and motor are unchanged.
body=body.replace('class="wrap"','class="wrap mu-original"',1)
body=body.replace('<div class="intro"><span class="eyebrow">','<div class="intro"><div class="sec-split"><div class="sec-split-l"><span class="eyebrow sec-label">',1).replace('</h1><p>','</h1></div><p class="sec-split-r">',1).replace('</p><div class="stats">','</p></div><div class="stats">',1)
body=re.sub(r'<div class="stats">((?:<span><strong>[^<]+</strong>[^<]+</span>)+)</div>',lambda m:'<div class="hero-stats">'+''.join('<div class="hs-item"><span class="hs-n">'+n+'</span><span class="hs-l">'+t.strip()+'</span></div>' for n,t in re.findall(r'<span><strong>([^<]+)</strong>([^<]+)</span>',m[1]))+'</div>',body)
body=body.replace('<a class="button"','<a class="button btn-a"')
(here/'index.html').write_text(header+body+footer,encoding='utf-8')
# Minimal hub change + additional exact translations; existing content and links untouched.
hub=root/'index.html';s=hub.read_text()
s=re.sub(r'<a class="subject" href="/biblioteca/discretas/">.*?</a>','',s,flags=re.S)
s=re.sub(r'<section class="university-callout" id="nueva-discretas">.*?</section>','',s,flags=re.S)
s=s.replace('<script src="/biblioteca/discretas/i18n.js?v=1" defer></script>','').replace('<script src="/biblioteca/discretas/i18n.js?v=1"></script>','').replace('<strong>5</strong> materias nuevas','<strong>4</strong> materias nuevas').replace('<strong>78</strong> ejercicios propios','<strong>48</strong> ejercicios propios')
s=s.replace('<strong>4</strong> materias nuevas de ciencias','<strong>4</strong> materias nuevas').replace('<strong>48</strong> ejercicios propios de ciencias','<strong>48</strong> ejercicios propios')
s=s.replace('<strong>4</strong> materias nuevas','<strong>4</strong> '+tr('materias nuevas de ciencias','new science subjects')).replace('<strong>48</strong> ejercicios propios','<strong>48</strong> '+tr('ejercicios propios de ciencias','original science exercises'))
card='<section class="university-callout" id="nueva-discretas"><span class="eyebrow">'+tr('Nuevo · matemáticas universitarias','New · university mathematics')+'</span><h2>'+tr('Matemáticas discretas','Discrete mathematics')+'</h2><p>'+tr('Lógica, conjuntos, conteo, relaciones, recurrencias y grafos.','Logic, sets, counting, relations, recurrences and graphs.')+'</p><p>'+tr('6 lecciones · 30 ejercicios · 3 laboratorios','6 lessons · 30 exercises · 3 labs')+'</p><a class="button" href="/biblioteca/discretas/">'+tr('Estudiar Discretas →','Study Discrete Mathematics →')+'</a></section>'
needle='<section><h2>Elige qué estudiar</h2>'
assert s.count(needle)==1
s=s.replace(needle,card+needle)
hub.write_text(s,encoding='utf-8')
# New page merges the dictionary before BibliotecaLocale initializes. On the hub,
# a versioned script at the end of the document listens to the common locale event;
# this keeps the original head line identical and avoids a conflict with OG PR #43.
js = """/* Supplemental translations; preserve existing Biblioteca dictionary. */
(function(){
'use strict';
const extra=__DICT__;
if(window.BibliotecaEnglish){Object.assign(window.BibliotecaEnglish,extra);return;}
const nodes=[],w=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
let n;while(n=w.nextNode()){if(!n.parentElement||n.parentElement.closest('script,style,noscript,textarea'))continue;const raw=n.nodeValue,key=raw.trim();if(Object.hasOwn(extra,key))nodes.push([n,raw,key])}
document.addEventListener('biblioteca:language',ev=>{const en=ev.detail==='en';for(const [node,raw,key] of nodes)if(node.isConnected)node.nodeValue=en?raw.replace(key,extra[key]):raw});
})();
"""
(here/'i18n.js').write_text(js.replace('__DICT__',json.dumps(dict_entries,ensure_ascii=False,indent=2)),encoding='utf-8')
f=here/'index.html';t=f.read_text();needle='<script src="/biblioteca/locale-v1.js" defer></script>';assert t.count(needle)==1
f.write_text(t.replace(needle,'<script src="/biblioteca/discretas/i18n.js?v=1" defer></script>'+needle),encoding='utf-8')
t=hub.read_text();assert t.count('</body>')==1
hub.write_text(t.replace('</body>','<script src="/biblioteca/discretas/i18n.js?v=1"></script></body>'),encoding='utf-8')
print('static bilingual entries',len(dict_entries))
