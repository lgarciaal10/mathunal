"""
Banco de formatos de horarios.

Genera horarios de mentira en 17 formatos distintos (listas, tablas con tabulaciones, cuadrículas con días en columnas,
horas en 12 o 24 horas, días abreviados, ruido entre líneas, etc.), los pega en el lector y mide cuántas franjas
recupera y cuántas inventa. Con --ruido simula errores de pegado reales: saltos de línea de Windows, espacios raros,
sangrías, texto duplicado, basura de la página mezclada y textos cortados.

Uso
    python banco_de_formatos.py                       # formatos limpios
    python banco_de_formatos.py --ruido basura        # con basura mezclada
    python banco_de_formatos.py --semilla 3 --n 100

Ruidos disponibles  windows, espacios, sangria, duplicado, minusculas, basura, recorte

Ojo  los formatos los inventé yo. Que el lector saque 100 por ciento aquí no prueba que lea bien un formato real
que nadie ha visto todavía. Cuando tengas horarios reales, conviértelos en casos nuevos aquí.
"""
import argparse, collections, json, os, random, re, sys, unicodedata
KIND=''
NOMBRES=["Cálculo Diferencial","Álgebra Lineal","Física Mecánica","Programación de Computadores","Estática","Dibujo Técnico","Química General","Ecuaciones Diferenciales","Termodinámica","Mecánica de Fluidos","Estadística I","Inglés II","Cátedra de Sede","Taller de Escritura","Introducción a la Ingeniería","Ciencia de Materiales","Electricidad y Magnetismo"]
SALONES=["M8-201","21-304","19-102","Aula 12-101","Virtual","Sala 3","Lab. 19-102","Salón 20-105","Aula M8-201"]
DIAS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado']
AB=['Lun','Mar','Mié','Jue','Vie','Sáb']
nrm=lambda s:re.sub(r'[^a-z0-9 ]+',' ',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower()).strip()
def hh(m,f='24'):
    h,mi=divmod(m,60)
    if f=='24': return f'{h:02d}:{mi:02d}'
    if f=='24s': return f'{h}:{mi:02d}'
    return f"{(h-1)%12+1}:{mi:02d} {'AM' if h<12 else 'PM'}"
def curso(i):
    nombre=NOMBRES[i%len(NOMBRES)]
    k=random.choice([1,2,2,3]);ini=random.choice([6,7,8,9,10,14,16]);dur=random.choice([2,2,2,3,1]);dias=sorted(random.sample(range(6),k))
    mismo=random.random()<.7
    slots=[(d,(ini if mismo else random.choice([6,8,10,14,16]))*60,dur) for d in dias]
    slots=[(d,s,s+dur*60) for d,s,dur in slots]
    return dict(nombre=nombre,code=f'{random.randint(1000000,3999999)}-M',g=random.randint(1,9),salon=random.choice(SALONES),slots=slots,prof=random.choice(['Ana Gómez','Carlos Ruiz','Profesor X']))
def esperado(cs): return {(nrm(c['nombre']),d+1,s,e) for c in cs for d,s,e in c['slots']}
def ruido_cab(): return random.choice([["Horario de clases - Periodo 2026-2","Estudiante: Estudiante Y","Documento: 1000000000"],["Programa: Ingeniería Mecánica","Sede: Medellín","Total créditos: 17"],[]])
def T1(cs):  # nombre arriba y una línea por franja
    o=ruido_cab()
    for c in cs:
        o.append(f"{c['code']} {c['nombre'].upper()} Grupo {c['g']}"); o+= [f"{DIAS[d]} {hh(s)} - {hh(e)} {c['salon']}" for d,s,e in c['slots']]
    return o
def T2(cs):  # todo en una línea
    return ruido_cab()+[f"{c['code']} {c['nombre']} Grupo {c['g']} {DIAS[d]} {hh(s)}-{hh(e)} {c['salon']}" for c in cs for d,s,e in c['slots']]
def T3(cs):  # con barras
    return [f"{c['nombre']} | {DIAS[d]} | {hh(s)} - {hh(e)} | {c['salon']}" for c in cs for d,s,e in c['slots']]
def T4(cs):  # tabulaciones
    return ruido_cab()+[f"{c['code']}\t{c['nombre']}\t{c['g']}\t{DIAS[d]}\t{hh(s)}-{hh(e)}\t{c['salon']}" for c in cs for d,s,e in c['slots']]
def T5(cs):  # abreviado y 12 horas
    o=[]
    for c in cs:
        o.append(c['nombre']); o+=[f"{AB[d]} {hh(s,'12')} - {hh(e,'12')} {c['salon']}" for d,s,e in c['slots']]
    return o
def T6(cs):  # días agrupados
    o=[]
    for c in cs:
        o.append(c['nombre']); g=collections.defaultdict(list)
        for d,s,e in c['slots']: g[(s,e)].append(d)
        for (s,e),ds in g.items():
            nd=' y '.join([', '.join(DIAS[x] for x in ds[:-1]),DIAS[ds[-1]]]) if len(ds)>1 else DIAS[ds[0]]
            o.append(f"{nd} {hh(s,'24s')} a {hh(e,'24s')} {c['salon']}")
    return o
def T7(cs):  # ruido entre líneas
    o=ruido_cab()
    for c in cs:
        o+= [f"{c['nombre']} ({c['code']})",f"Profesor: {c['prof']}",f"Créditos: {random.choice([2,3,4])}  Cupos: 30"]
        o+= [f"{DIAS[d]} {hh(s)} - {hh(e)} Salón {c['salon']}" for d,s,e in c['slots']]
    return o
def T8(cs):  # mayúsculas y sin tildes
    return [unicodedata.normalize('NFD',l).encode('ascii','ignore').decode().upper() for l in T1(cs)]
def T9(cs):  # numeradas y con viñetas
    o=[]
    for i,c in enumerate(cs,1):
        o.append(f"{i}. {c['nombre']}"); o+=[f"  • {DIAS[d]} {hh(s)} - {hh(e)}" for d,s,e in c['slots']]
    return o
def T10(cs): # "de ... a ..."
    o=[]
    for c in cs:
        o.append(c['nombre']); o+=[f"{DIAS[d]} de {hh(s,'24s')} a {hh(e,'24s')} horas - {c['salon']}" for d,s,e in c['slots']]
    return o
def T11(cs): # salón primero
    return [f"{c['salon']} - {c['nombre']} - {DIAS[d]} {hh(s)}-{hh(e)}" for c in cs for d,s,e in c['slots']]
def T12(cs): # filas tipo tabla: día, inicio, fin, materia, salón
    return [f"{DIAS[d]}\t{hh(s)}\t{hh(e)}\t{c['nombre']}\t{c['salon']}" for c in cs for d,s,e in c['slots']]
def T13(cs): # espacios múltiples en vez de tabs
    return [f"{c['code']}   {c['nombre']}   {DIAS[d]}   {hh(s)} - {hh(e)}   {c['salon']}" for c in cs for d,s,e in c['slots']]
def T14(cs): # día arriba y materias debajo
    o=[];por=collections.defaultdict(list)
    for c in cs:
        for d,s,e in c['slots']: por[d].append((s,e,c))
    for d in sorted(por):
        o.append(DIAS[d].upper())
        for s,e,c in sorted(por[d],key=lambda x:x[0]): o.append(f"{hh(s)} - {hh(e)} {c['nombre']} {c['salon']}")
    return o

def GRID(cs,label='range',sep='\t'):
    bloques={}  # (dia,hora)->nombre
    for c in cs:
        for d,s,e in c['slots']:
            for m in range(s,e,60): bloques[(d,m)]=f"{c['nombre']} ({c['salon']})"
    if not bloques: return []
    h0=min(m for _,m in bloques);h1=max(m for _,m in bloques)+60
    o=[sep.join(['Hora']+DIAS)]
    for m in range(h0,h1,60):
        lab=f"{hh(m,'24s')} - {hh(m+60,'24s')}" if label=='range' else (hh(m) if label=='start' else f"{hh(m,'12')}")
        o.append(sep.join([lab]+[bloques.get((d,m),'') for d in range(6)]))
    return o
def T15(cs): return GRID(cs,'range')
def T16(cs): return GRID(cs,'start')
def T17(cs): return GRID(cs,'12')
TEMPLATES=[('T1 nombre arriba + franjas',T1),('T2 todo en una línea',T2),('T3 con barras |',T3),('T4 tabulaciones',T4),('T5 abreviado y AM/PM',T5),('T6 días agrupados',T6),
 ('T7 ruido entre líneas',T7),('T8 MAYÚSCULAS sin tildes',T8),('T9 numeradas y viñetas',T9),('T10 "de X a Y horas"',T10),('T11 salón primero',T11),('T12 fila: día/inicio/fin/materia',T12),
 ('T13 espacios múltiples',T13),('T14 agrupado por día',T14),('T15 cuadrícula con rango',T15),('T16 cuadrícula hora de inicio',T16),('T17 cuadrícula AM/PM',T17)]

BASURA=["Cargando...","© 2026 Universidad","Ver más","Imprimir horario","Inicio > Mi horario","Volver","Actualizado hace 5 minutos","Cerrar sesión","Menú principal","1 2 3 4 5","----------","Descargar PDF"]
def perturb(txt,kind):
    L=txt.split('\n')
    if kind=='windows': return '\r\n'.join(l+random.choice(['','  ','\t ']) for l in L).replace('\r\n','\r\n\r\n' if random.random()<.5 else '\r\n')
    if kind=='espacios': return '\n'.join(re.sub(r' ',lambda m:random.choice([' ','  ','\u00a0',' \u00a0']),l) for l in L)
    if kind=='duplicado': return txt+'\n\n'+txt
    if kind=='recorte':
        k=random.randint(1,max(1,len(L)-1));return '\n'.join(L[:k])+random.choice(['','\nLunes 0'])
    if kind=='basura':
        o=[]
        for l in L:
            if random.random()<.25:o.append(random.choice(BASURA))
            o.append(l)
        return '\n'.join(random.choice(BASURA) for _ in range(2))+'\n'+'\n'.join(o)+'\n'+random.choice(BASURA)
    if kind=='minusculas': return txt.lower()
    if kind=='sangria': return '\n'.join(random.choice(['','   ','\t',' \t '])+l for l in L)
    return txt
def coincide(par,exp):
    return any(p[1:]==e[1:] and (p[0]==e[0] or e[0] in p[0] or p[0] in e[0]) for p in par for e in [exp])

def evaluar(pg, semilla=7, n=40, ruido=''):
    """pg es una página abierta en horario/. Devuelve el resumen por formato y los ejemplos que fallaron."""
    global KIND
    random.seed(semilla); KIND = ruido
    filas, tot_r, tot_p, sob_t, fallos = [], 0, 0, 0, []
    for nombre, T in TEMPLATES:
        rec = exp_n = sob = 0; ej = None
        for _ in range(n):
            cs = [curso(random.randrange(len(NOMBRES))) for _ in range(random.randint(2, 5))]
            vis = set(); cs2 = []
            for c in cs:
                if c['nombre'] not in vis: vis.add(c['nombre']); cs2.append(c)
            cs = cs2
            if T in (T15, T16, T17):   # una cuadricula no puede mostrar dos materias en la misma casilla
                ocupado = set(); libres = []
                for c in cs:
                    cel = {(d, m) for d, st, en in c['slots'] for m in range(st, en, 60)}
                    if not (cel & ocupado): libres.append(c); ocupado |= cel
                cs = libres
            txt = perturb('\n'.join(T(cs)), KIND)
            ex = esperado(cs)
            r = pg.evaluate("t=>parse(t).res.map(e=>[e.name,e.day,e.s,e.e])", txt)
            par = {(nrm(a), d, s, e) for a, d, s, e in r}
            ok_ = lambda pp, e: pp[1:] == e[1:] and (pp[0] == e[0] or e[0] in pp[0] or pp[0] in e[0])
            hit = {e for e in ex if any(ok_(pp, e) for pp in par)}
            extra = {pp for pp in par if not any(ok_(pp, e) for e in ex)}
            rec += len(hit); exp_n += len(ex) if KIND != 'recorte' else len(hit); sob += len(extra)
            if (extra or (KIND != 'recorte' and len(hit) < len(ex))) and ej is None: ej = (txt[:300], sorted(ex - hit)[:2], sorted(extra)[:2])
        tot_r += rec; tot_p += exp_n; sob_t += sob
        filas.append((nombre, 100 * rec / exp_n if exp_n else 100.0, sob))
        if ej: fallos.append((nombre, ej))
    return dict(filas=filas, recuperado=100 * tot_r / tot_p if tot_p else 100.0, sobran=sob_t, fallos=fallos)

if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    ap = argparse.ArgumentParser()
    ap.add_argument('--sitio', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
    ap.add_argument('--semilla', type=int, default=7); ap.add_argument('--n', type=int, default=40); ap.add_argument('--ruido', default='')
    a = ap.parse_args()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None); pg = b.new_page()
        pg.goto('file://' + os.path.abspath(os.path.join(a.sitio, 'horario', 'index.html'))); pg.wait_for_timeout(600)
        r = evaluar(pg, a.semilla, a.n, a.ruido)
        print(f"{'formato':36} {'recuperó':>9} {'sobran':>7}")
        for nombre, pct, sob in r['filas']: print(f"{nombre:36} {pct:8.1f}% {sob:7}")
        print(f"\nTOTAL recuperado {r['recuperado']:.1f}%  |  franjas inventadas {r['sobran']}")
        for nombre, (txt, falta, sobra) in r['fallos'][:3]:
            print('\n--', nombre); print('   texto  ', repr(txt[:200])); print('   falta  ', falta); print('   sobra  ', sobra)
        b.close()
