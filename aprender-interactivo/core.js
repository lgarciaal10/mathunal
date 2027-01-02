/* Práctica interactiva · ejercicios paramétricos originales. No usa red, eval ni datos de cuentas. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./expansion.js'):root.MUPracticeExpansion);if(typeof module==='object'&&module.exports)module.exports=api;else root.MUInteractive=api;})(globalThis,function(Expansion){
'use strict';
const fields={
 math:[['a','Coeficiente a',1,5,1],['b','Coeficiente b',-8,8,1],['x','Punto x',1,5,1],['c','Término independiente c',-4,4,1]],
 physics:[['v','Velocidad inicial (m/s)',10,30,1],['a','Magnitud de desaceleración (m/s²)',2,8,1],['r','Tiempo de reacción (s)',0.5,1.5,0.1]],
 stats:[['mu','Media de referencia',40,80,5],['sigma','Desviación estándar',4,16,2],['x','Valor observado',30,100,2],['z','Puntuación z dada',-2,2,0.5],['n','Tamaño de muestra',4,100,1]],
 chemistry:[['c','Concentración inicial (mol/L)',0.5,3,0.1],['v','Volumen de concentrado (mL)',50,200,10],['V','Volumen final (mL)',250,1000,50],['target','Concentración objetivo (mol/L)',0.1,0.4,0.1]],
 materials:[['f','Fuerza axial (kN)',5,30,1],['A','Área transversal (mm²)',100,400,10],['E','Módulo elástico (GPa)',70,210,10],['L','Longitud (mm)',200,1000,50]]
};
const areas={math:{name:'Matemáticas',label:'Función y cambio',symbol:'ƒ',desc:'Derivadas e integrales de una parábola.'},physics:{name:'Física',label:'Frenado de un vehículo',symbol:'v',desc:'Movimiento rectilíneo con desaceleración constante.'},stats:{name:'Estadística',label:'Distancia a la media',symbol:'z',desc:'Estandarización y distribución de medias.'},chemistry:{name:'Química',label:'Dilución de una solución',symbol:'M',desc:'Conservación de cantidad de soluto.'},materials:{name:'Materiales',label:'Barra en tracción',symbol:'σ',desc:'Esfuerzo y deformación axial elástica.'}};
const levels=['Inicial','Intermedio','Avanzado'];
const fmt=(n,p=3)=>Number(n).toLocaleString('es-CO',{maximumFractionDigits:p,useGrouping:false});
const f=fmt, rnd=(n,p=8)=>+Number(n).toFixed(p);
function makeRng(seed){let x=seed>>>0||1;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function create(area,level=0,seed=Date.now()>>>0,concept='base'){
 if(!areas[area]||!Number.isInteger(level)||level<0||level>2)throw Error('Ejercicio inválido');
 const rows=concept==='base'?fields[area]:Expansion.fields(area,concept);if(!rows)throw Error('Concepto inválido');
 const random=makeRng(seed);let p={};for(const [key,,min,max,step] of rows)p[key]=rnd(min+Math.floor(random()*(Math.round((max-min)/step)+1))*step);
 return {area,level,seed:seed>>>0,p,...(concept==='base'?{}:{concept})};
}
function normalizeChallenge(c){
 if(!c||!Object.hasOwn(areas,c.area)||!Number.isInteger(c.level)||c.level<0||c.level>2||!Number.isInteger(c.seed)||c.seed<0||c.seed>0xffffffff||!c.p)return null;
 const concept=c.concept===undefined?'base':c.concept,rows=concept==='base'?fields[c.area]:typeof concept==='string'?Expansion.fields(c.area,concept):null;if(!rows)return null;
 let p={};for(const [key,,min,max,step] of rows){const v=c.p[key];if(typeof v!=='number'||!Number.isFinite(v)||v<min-1e-8||v>max+1e-8||Math.abs((v-min)/step-Math.round((v-min)/step))>1e-6)return null;p[key]=rnd(v);}
 return {area:c.area,level:c.level,seed:c.seed,p,...(concept==='base'?{}:{concept})};
}
const active={math:[['a','b','x','c'],['a','b','c'],['a','b','x','c']],physics:[['v','a'],['v','a'],['v','a','r']],stats:[['mu','sigma','x'],['mu','sigma','z'],['mu','sigma','x','n']],chemistry:[['c','v','V'],['c','V','target'],['c','v','target']],materials:[['f','A'],['f','A','E'],['f','A','E','L']]};
function exercise(challenge,lang='es'){
 const c=normalizeChallenge(challenge);if(!c)throw Error('Parámetros inválidos');
 const {area,level,p}=c;if(c.concept){const e=Expansion.exercise(c,lang);const integer=Math.round(e.answer);if(integer!==0&&Math.abs(e.answer-integer)<=8*Number.EPSILON*Math.abs(integer))e.answer=integer;return {...e,precision:answerPrecision(e.answer),id:[area,c.concept,level,...e.givens.map(row=>p[row[0]])].join(':')};}
 let title,story,unit,answer,hints,error,assume,givens,visual;
 if(area==='math'){
  const {a,b,x,c:k}=p,fn=t=>a*t*t+b*t+k;
  const expression=`${f(a)}x² ${b>=0?'+':'−'} ${f(Math.abs(b))}x ${k>=0?'+':'−'} ${f(Math.abs(k))}`;
  story=`Considera la función f(x) = ${expression}.`;
  assume='Función polinómica real. La integral indicada es con signo, no el área geométrica absoluta.';
  if(level===0){title=`Calcula la pendiente de f en x = ${f(x)}.`;unit='sin unidad';answer=2*a*x+b;hints=['Deriva cada término por separado. La derivada de una constante es cero.',`f′(x) = 2(${f(a)})x ${b>=0?'+':'−'} ${f(Math.abs(b))}.`,`Sustituye: 2 × ${f(a)} × ${f(x)} + (${f(b)}).`];error='No confundas el valor de la función con su pendiente. El término constante no aparece en f′.';}
  if(level===1){title='¿En qué valor de x es horizontal la tangente?';unit='sin unidad';answer=-b/(2*a);hints=['Una recta horizontal tiene pendiente cero. Usa f′(x), no f(x).',`0 = 2 × ${f(a)} × x + (${f(b)}).`,`Aísla x: −(${f(b)}) / (2 × ${f(a)}).`];error='La raíz de f(x) no es necesariamente el punto donde f′(x)=0. Revisa el signo al despejar.';}
  if(level===2){title=`Calcula la integral definida de 0 a ${f(x)} de f(x).`;unit='sin unidad';answer=a*x**3/3+b*x*x/2+k*x;hints=['Una primitiva se obtiene aumentando el exponente y dividiendo por el nuevo exponente.',`F(t) = (${f(a)}/3)t³ + (${f(b)}/2)t² + (${f(k)})t.`,`Evalúa F(${f(x)}) y resta F(0). Conserva el signo de cada término.`];error='La integral definida no es f(x) × x en general. Revisa el término lineal de la primitiva y el signo de b.';}
  visual={kind:'math',fn,point:level===1?-b/(2*a):x,level,a,b,k};
 }
 if(area==='physics'){
  const {v,a,r}=p,t=v/a,d=v*v/(2*a);
  story=`Un vehículo se mueve en línea recta a ${f(v)} m/s. Al frenar, mantiene una desaceleración de magnitud ${f(a)} m/s² hasta detenerse.`;
  assume='Modelo ideal de desaceleración uniforme en terreno horizontal. El tiempo de reacción solo se considera cuando está indicado. No es una recomendación de seguridad vial.';
  if(level===0){title='¿Cuánto tiempo dura el frenado?';unit='s';answer=t;hints=['Al detenerse, la velocidad final es cero.','Usa v_f = v_i − a × t.',`Despeja: t = ${f(v)} / ${f(a)}.`];error='Usa a como magnitud positiva: la velocidad disminuye. Distancia y tiempo tienen unidades distintas.';}
  if(level===1){title='¿Qué distancia recorre desde que empieza a frenar?';unit='m';answer=d;hints=['El área bajo la curva velocidad-tiempo es la distancia. Durante el frenado es un triángulo.','Combina t = v/a con distancia = v × t / 2.',`Sustituye d = ${f(v)}² / (2 × ${f(a)}).`];error='No uses v × t sin dividir por dos: la velocidad cae de forma lineal hasta cero.';}
  if(level===2){story+=` Antes de frenar, transcurren ${f(r)} s de reacción a velocidad constante.`;title='¿Cuál es la distancia total desde que detecta la situación hasta detenerse?';unit='m';answer=v*r+d;hints=['Distingue la fase de reacción de la fase de frenado.','Suma el área rectangular durante la reacción y el área triangular durante el frenado.',`D = (${f(v)} × ${f(r)}) + ${f(v)}² / (2 × ${f(a)}).`];error='Incluye la distancia recorrida antes de aplicar el freno. No sumes tiempos a distancias.';}
  visual={kind:'physics',v,a,reaction:level===2?r:0,t,d};
 }
 if(area==='stats'){
  const {mu,sigma,x,z,n}=p;
  assume='Se supone desviación poblacional conocida. Para la media muestral, observaciones independientes e idénticamente distribuidas; normalidad de la media como modelo ilustrativo.';
  if(level===0){story=`La distribución de referencia tiene media ${f(mu)} y desviación estándar ${f(sigma)}. Una observación vale ${f(x)}.`;title='Calcula su puntuación z.';unit='sin unidad';answer=(x-mu)/sigma;hints=['z mide la posición relativa en desviaciones estándar.','Usa z = (x − μ) / σ.',`Sustituye (${f(x)} − ${f(mu)}) / ${f(sigma)}.`];error='No dividas por la media. Si el valor está por debajo de μ, z debe ser negativa.';}
  if(level===1){story=`Una distribución tiene media ${f(mu)} y desviación estándar ${f(sigma)}. Un valor tiene puntuación z = ${f(z)}.`;title='Recupera el valor original x.';unit='unidades de la variable';answer=mu+z*sigma;hints=['La ecuación z = (x − μ)/σ transforma la escala original.', 'Despeja x = μ + zσ.',`Sustituye ${f(mu)} + (${f(z)}) × ${f(sigma)}.`];error='Multiplica z por σ y luego suma μ. La z no es el valor en la escala original.';}
  if(level===2){story=`La población tiene media ${f(mu)} y desviación estándar ${f(sigma)}. Una muestra independiente de ${n} observaciones arroja media ${f(x)}.`;title='Calcula la puntuación z de la media muestral.';unit='sin unidad';answer=(x-mu)/(sigma/Math.sqrt(n));hints=['La variabilidad de las medias de muestras no es la de una observación individual.','El error estándar es σ/√n. Usa esa cantidad en el denominador de z.',`z = (${f(x)} − ${f(mu)}) / (${f(sigma)} / √${n}).`];error='No dividas por σ ni por σ/n. Para estandarizar una media de muestra, usa σ/√n.';}
  visual={kind:'stats',mu,sigma:level===2?sigma/Math.sqrt(n):sigma,x:level===1?mu+z*sigma:x};
 }
 if(area==='chemistry'){
  const {c:stock,v,V,target}=p;
  assume='Dilución ideal sin reacción ni pérdida de soluto; los volúmenes se tratan como aditivos. Simulación de cálculo, no protocolo de laboratorio.';
  if(level===0){story=`Tienes ${f(v)} mL de una solución de concentración ${f(stock)} mol/L y la diluyes hasta ${f(V)} mL.`;title='Calcula la concentración final.';unit='mol/L';answer=stock*v/V;hints=['La cantidad de soluto permanece constante.','C₁V₁ = C₂V₂. Usa ambos volúmenes en la misma unidad.',`C₂ = ${f(stock)} × ${f(v)} / ${f(V)}.`];error='No confundas volumen final con volumen añadido. Ambos volúmenes deben estar en la misma unidad.';}
  if(level===1){story=`Necesitas ${f(V)} mL de una solución de ${f(target)} mol/L a partir de un concentrado de ${f(stock)} mol/L.`;title='¿Qué volumen de concentrado necesitas?';unit='mL';answer=target*V/stock;hints=['Conserva la cantidad de soluto: C₁V₁=C₂V₂.','Despeja V₁ = C₂V₂/C₁.',`V₁ = ${f(target)} × ${f(V)} / ${f(stock)}.`];error='No multipliques por C₁: para una solución más diluida necesitas menos concentrado que volumen final.';}
  if(level===2){story=`Se parte de ${f(v)} mL a ${f(stock)} mol/L y se desea llegar a ${f(target)} mol/L.`;title='¿Cuántos mL de solvente se agregan?';unit='mL';answer=stock*v/target-v;hints=['Primero calcula el volumen final conservando el soluto.','V₂ = C₁V₁/C₂. El solvente añadido es V₂ − V₁.',`V añadido = ${f(stock)} × ${f(v)} / ${f(target)} − ${f(v)}.`];error='El volumen calculado con la igualdad de dilución es el volumen final, no el volumen añadido.';}
  const pre=level===1?target*V/stock:v,post=level===2?stock*v/target:V;
  visual={kind:'chemistry',pre,post,stock,end:stock*pre/post};
 }
 if(area==='materials'){
  const {f:force,A,E,L}=p,sigma=force*1000/A,eps=sigma/(E*1000);
  story=`Una barra recta, de área transversal ${f(A)} mm², recibe una fuerza axial de tracción de ${f(force)} kN.`;
  assume='Modelo uniaxial ideal, sección constante, material hipotético en régimen elástico lineal. No comprueba resistencia, fatiga ni seguridad estructural.';
  if(level===0){title='Calcula el esfuerzo normal promedio.';unit='MPa';answer=sigma;hints=['El esfuerzo normal promedio se define como fuerza dividida entre área.','Convierte kN a N; 1 N/mm² = 1 MPa.',`σ = ${f(force)} × 1000 / ${f(A)}.`];error='Recuerda que un kN equivale a 1000 N. Usar N/mm² produce directamente MPa.';}
  if(level===1){story+=` El módulo de Young es ${f(E)} GPa.`;title='Calcula la deformación unitaria en microdeformación (µε).';unit='µε';answer=eps*1e6;hints=['En elasticidad lineal, ε=σ/E.','Convierte E de GPa a MPa para que coincida con σ; después multiplica por 10⁶.',`ε (µε) = [(${f(force)} × 1000 / ${f(A)}) / (${f(E)} × 1000)] × 10⁶.`];error='Unifica unidades de σ y E. Multiplica por un millón para convertir la deformación adimensional a µε.';}
  if(level===2){story+=` Su módulo de Young es ${f(E)} GPa y la longitud inicial ${f(L)} mm.`;title='Calcula el alargamiento de la barra.';unit='mm';answer=eps*L;hints=['Primero calcula el esfuerzo axial y la deformación unitaria.','La deformación unitaria es ΔL/L, así que ΔL = εL.',`ΔL = [(${f(force)} × 1000 / ${f(A)}) / (${f(E)} × 1000)] × ${f(L)}.`];error='La deformación unitaria no es una distancia. Multiplica por la longitud y unifica las unidades del módulo.';}
  visual={kind:'materials',force,A,E,L,sigma,eps,delta:eps*L};
 }
 givens=fields[area].filter(r=>active[area][level].includes(r[0]));
 // The requested precision also sets the acceptance interval.
 const precision=answerPrecision(answer);
 return {precision,id:[area,level,...active[area][level].map(key=>p[key])].join(':'),title,story,unit,answer,hints,error,assume,givens,visual};
}
// Exact integers (including zero); all nonintegers request four significant
// digits. Noninteger values below 1 obtain the corresponding decimal scale.
function answerPrecision(answer){
 if(Number.isInteger(answer))return {exact:true,decimals:0};
 return {exact:false,decimals:3-Math.floor(Math.log10(Math.abs(answer)))};
}
function roundAnswer(value,decimals){
 const factor=10**decimals,scaled=Math.abs(value)*factor;
 if(!Number.isFinite(scaled))return value;
 // Only floating-point noise near the midpoint is corrected, not student error.
 return Math.sign(value)*Math.floor(scaled+0.5+Number.EPSILON*scaled*2)/factor;
}
function displayAnswer(e,lang='es'){
 const {exact,decimals}=e.precision;
 const fractionDigits=Math.max(0,decimals);
 return (exact?e.answer:roundAnswer(e.answer,decimals)).toLocaleString(lang==='en'?'en-US':'es-CO',{minimumFractionDigits:fractionDigits,maximumFractionDigits:fractionDigits,useGrouping:false});
}
function parseAnswer(raw){
 if(typeof raw!=='string')return null;let s=raw.trim().replace('−','-');
 if(!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d{1,3})?$/.test(s))return null;
 let n=Number(s.replace(',','.'));if(!Number.isFinite(n)||(n===0&&/[1-9]/.test(s.split(/[eE]/)[0])))return null;return n;
}
function grade(e,raw){
 const n=parseAnswer(raw),p=e.precision||answerPrecision(e.answer);
 if(n===null)return {valid:false,correct:false,value:null};
 if(p.exact)return {valid:true,correct:n===e.answer,value:n};
 // Grade against the unrounded answer, never round the student's input again.
 // Half a unit at the requested scale accepts correct additional digits even
 // when they would round in the opposite direction a second time.
 const step=10**(-p.decimals),tol=step/2;
 const noise=4*Number.EPSILON*Math.max(Math.abs(e.answer),Math.abs(n),step);
 const correct=Math.abs(n-e.answer)<=tol+noise;
 return {valid:true,correct,value:n};
}
function dayKey(date=new Date()){
 const f=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'});const v=Object.fromEntries(f.formatToParts(date).map(p=>[p.type,p.value]));return [v.year,v.month,v.day].join('-');
}
function fresh(){return {v:1,current:null,history:[],session:null};}
function normalizeState(s){const out=fresh();if(!s||s.v!==1)return out;out.current=normalizeChallenge(s.current);if(Array.isArray(s.history))out.history=s.history.filter(x=>x&&typeof x.id==='string'&&x.id.length<160&&Object.hasOwn(areas,x.area)&&Number.isInteger(x.level)&&x.level>=0&&x.level<=2&&['correct','revealed'].includes(x.result)&&Number.isInteger(x.tries)&&x.tries>=0&&x.tries<10000&&typeof x.first==='boolean'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)).slice(-300).map(x=>({id:x.id,area:x.area,level:x.level,result:x.result,tries:x.tries,first:x.first,date:x.date}));if(out.current&&s.session&&s.session.id===exercise(out.current).id){const x=s.session;if(Number.isInteger(x.tries)&&x.tries>=0&&x.tries<=9999&&Number.isInteger(x.hints)&&x.hints>=0&&x.hints<=3&&['open','correct','revealed'].includes(x.result)){out.session={id:x.id,tries:x.tries,hints:x.hints,result:x.result};}}return out;}
function start(s,c){const e=exercise(c);s.current=normalizeChallenge(c);s.session={id:e.id,tries:0,hints:0,result:'open'};return e;}
function complete(s,e,result,day=dayKey()){
 if(!['correct','revealed'].includes(result)||!s.session||s.session.id!==e.id||s.session.result!=='open')return false;
 const session=s.session;session.result=result;const record={id:e.id,area:s.current.area,level:s.current.level,result,tries:session.tries,first:result==='correct'&&session.tries===1&&session.hints===0,date:day};
 // Completion is recorded at most once per exact parameter instance. A replay still works but doesn't inflate totals.
 const previous=s.history.findIndex(x=>x.id===e.id);if(previous<0){s.history.push(record);s.history=s.history.slice(-300);}else if(s.history[previous].result==='revealed'&&result==='correct'){s.history[previous]={...record,tries:Math.min(9999,s.history[previous].tries+record.tries),first:false};}
 return true;
}
return {areas,fields,levels,conceptOptions:Expansion.options,fmt,create,normalizeChallenge,exercise,answerPrecision,roundAnswer,displayAnswer,parseAnswer,grade,dayKey,fresh,normalizeState,start,complete};
});
