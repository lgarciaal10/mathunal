'use strict';
const assert=require('node:assert/strict'),C=require('./core.js');
let n=0;function check(name,fn){fn();n++;console.log('PASS '+name);}
function near(a,b){assert.ok(Math.abs(a-b)<1e-9,`${a} ≠ ${b}`)}
function item(area,level,p){return C.exercise({...C.create(area,level,1),p});}
const m={a:2,b:-4,x:3,c:1},ph={v:20,a:4,r:1},st={mu:60,sigma:10,x:80,z:-1,n:25},ch={c:2,v:100,V:500,target:.2},ma={f:20,A:200,E:200,L:500};
check('Derivada, Vértice, Integral',()=>{near(item('math',0,m).answer,8);near(item('math',1,m).answer,1);near(item('math',2,m).answer,3);});
check('Frenado: tiempo, distancia, reacción',()=>{near(item('physics',0,ph).answer,5);near(item('physics',1,ph).answer,50);near(item('physics',2,ph).answer,70);});
check('Estadística: z, inversa, media muestral',()=>{near(item('stats',0,st).answer,2);near(item('stats',1,st).answer,50);near(item('stats',2,st).answer,10);});
check('Dilución: concentración, volumen inicial, volumen añadido',()=>{near(item('chemistry',0,ch).answer,.4);near(item('chemistry',1,ch).answer,50);near(item('chemistry',2,ch).answer,900);});
check('Materiales: MPa, microdeformación, mm',()=>{near(item('materials',0,ma).answer,100);near(item('materials',1,ma).answer,500);near(item('materials',2,ma).answer,.25);});
check('Parámetros deterministas',()=>assert.deepEqual(C.create('math',2,0),C.create('math',2,0)));
// Independent calculations in SI where appropriate, not calls to the implementation.
const expected={
 math:[p=>(p.a*(p.x+1)**2+p.b*(p.x+1)+p.c-(p.a*(p.x-1)**2+p.b*(p.x-1)+p.c))/2,p=>-p.b/p.a*.5,p=>p.x*(p.c+p.b*p.x/2+p.a*p.x*p.x/3)],
 physics:[p=>p.v/p.a,p=>.5*p.v*(p.v/p.a),p=>p.v*(p.r+.5*p.v/p.a)],
 stats:[p=>(p.x-p.mu)/p.sigma,p=>p.mu+p.z*p.sigma,p=>Math.sqrt(p.n)*(p.x-p.mu)/p.sigma],
 chemistry:[p=>p.c*(p.v/1000)/(p.V/1000),p=>1000*(p.target*(p.V/1000)/p.c),p=>1000*((p.v/1000)*p.c/p.target-p.v/1000)],
 materials:[p=>p.f*1e3/(p.A*1e-6)/1e6,p=>p.f*1e3/(p.A*1e-6)/(p.E*1e9)*1e6,p=>p.f*1e3*(p.L*1e-3)/(p.A*1e-6*p.E*1e9)*1e3]
};
check('6.000 escenarios: cálculo independiente, cuatro cifras, precisión extra y ±0,5%',()=>{
 let fractional=0,integer=0,extraChecks=0;
 for(const a of Object.keys(C.areas))for(let l=0;l<3;l++)for(let seed=0;seed<400;seed++){
  const c=C.create(a,l,seed*1991),e=C.exercise(c),ref=expected[a][l](c.p);
  assert.ok(C.normalizeChallenge(c));assert.ok(Number.isFinite(e.answer));
  assert.ok(Math.abs(e.answer-ref)<1e-8);
  assert.equal(e.hints.length,3);
  if(Number.isInteger(e.answer)){
   integer++;
   assert.equal(e.precision.exact,true);
   assert.ok(C.grade(e,String(Math.round(ref))).correct);
   assert.ok(!C.grade(e,String(e.answer+0.000001)).correct);
  }else{
   fractional++;
   assert.equal(e.precision.exact,false);
   assert.equal(e.precision.decimals,3-Math.floor(Math.log10(Math.abs(ref))));
   // Number.toPrecision is independent of both grade and displayAnswer.
   for(const digits of [4,5,6,7]){
    const input=ref.toPrecision(digits);
    assert.ok(C.grade(e,input).correct,`${a}/${l}/${seed}: ${ref}, ${input}`);
    assert.ok(C.grade(e,input.replace('.',',')).correct);
    if(digits>4)extraChecks+=2;
   }
   assert.ok(C.grade(e,C.displayAnswer(e)).correct);
   assert.ok(C.grade(e,C.displayAnswer(e,'en')).correct);
  }
  assert.ok(C.grade(e,String(e.answer)).correct);
  if(e.answer!==0){
   for(const scale of [.995,1.005,.8,1.2])assert.ok(!C.grade(e,String(e.answer*scale)).correct,`${a}/${l}/${seed}: accepted ${scale}`);
  }else assert.ok(!C.grade(e,'0.0000001').correct);
 }
 console.log(`  ${fractional} no enteros, ${integer} enteros; ${extraChecks} respuestas de mayor precisión comprobadas en ambos separadores.`);
});
check('Unidades explícitas en 15 familias',()=>{for(const a of Object.keys(C.areas))for(let l=0;l<3;l++)assert.ok(C.exercise(C.create(a,l,543)).unit);});
check('Coma, signos, exponentes y espacios',()=>{near(C.parseAnswer(' −2,50 '),-2.5);near(C.parseAnswer('+1.2e2'),120);near(C.parseAnswer('.25'),.25);near(C.parseAnswer(',25'),.25);});
check('Rechazo de resultados ambiguos o no finitos',()=>{for(const x of ['12 kg','1,2.3','NaN','Infinity','1e309','1 200','1,','',null,'0x10','1/2'])assert.equal(C.parseAnswer(x),null);});
check('Cero y signo',()=>{const e=item('stats',0,{...st,x:60});assert.ok(C.grade(e,'0').correct);const g=item('stats',0,{...st,x:40});assert.ok(C.grade(g,'-2').correct);assert.equal(C.grade(g,'2').correct,false);});
check('Precisión explícita; redondeo positivo, negativo, mitad y cero',()=>{
 const e=item('physics',0,{...ph,v:10,a:3});assert.ok(C.grade(e,'3,333').correct);assert.ok(!C.grade(e,'3,334').correct);
 assert.equal(C.roundAnswer(1.005,2),1.01);assert.equal(C.roundAnswer(-1.005,2),-1.01);assert.equal(C.roundAnswer(1.004999,2),1);assert.equal(C.roundAnswer(-1.004999,2),-1);assert.equal(C.roundAnswer(0,4),0);assert.equal(C.parseAnswer('1e-999'),null);
});
check('Regresión Claude: 42,06476, no doble redondeo',()=>{
 for(const sign of [-1,1]){
  const e={answer:sign*42.06476,precision:C.answerPrecision(sign*42.06476)};
  assert.equal(e.precision.decimals,2);
  for(const v of [42.06,42.065,42.0648,42.06476])assert.ok(C.grade(e,String(sign*v)).correct);
  for(const v of [42.07,42.0597])assert.ok(!C.grade(e,String(sign*v)).correct);
 }
});
check('Regresión Claude: 1188,81 µε y cuatro cifras significativas',()=>{
 const e={answer:1188.81,precision:C.answerPrecision(1188.81)};
 assert.equal(e.precision.decimals,0);
 assert.equal(C.displayAnswer(e),'1189');
 for(const v of [1188.8,1189,1188.81,1188.31,1189.31])assert.ok(C.grade(e,String(v)).correct);
 for(const v of [1188.3099,1189.3101,1188.81*.995,1188.81*1.005])assert.ok(!C.grade(e,String(v)).correct);
});
check('Dilución mínima (0,025), media unidad de último decimal y ±0,5%',()=>{
 const e=item('chemistry',0,{...ch,c:.5,v:50,V:1000});
 assert.equal(C.displayAnswer(e),'0,02500');
 for(const a of ['0,025','0.02500','2.50e-2','0.024995','0.025005'])assert.ok(C.grade(e,a).correct);
 for(const a of ['0.02','0.03','0.0249','0.0251','0.0249949','0.0250051','0'])assert.ok(!C.grade(e,a).correct);
});
check('Alargamiento pequeño: cuatro cifras y rechazo de vecinos fuera de tolerancia',()=>{
 const e=item('materials',2,{...ma,f:5,A:400,E:210,L:200});
 assert.equal(C.displayAnswer(e),'0,01190');assert.ok(C.grade(e,'0,0119').correct);assert.ok(C.grade(e,String(e.answer)).correct);
 assert.ok(C.grade(e,'0,011905').correct);assert.ok(!C.grade(e,'0,01191').correct);
 assert.ok(!C.grade(e,'0,01').correct);assert.ok(!C.grade(e,'0').correct);
});
check('Enteros exactos: no acepta desviación de 0,004',()=>{const e=item('physics',0,ph);assert.ok(C.grade(e,'5').correct);assert.ok(!C.grade(e,'5.004').correct);});
check('Canonical, Open Graph y versiones de los ocho activos propios',()=>{
 const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
 assert.match(html,/<link rel="canonical" href="https:\/\/mathunal\.com\/aprender-interactivo\/">/);
 for(const key of ['title','description','url','type','locale'])assert.ok(html.includes('property="og:'+key+'"'));
 assert.match(html,/property="og:url" content="https:\/\/mathunal\.com\/aprender-interactivo\/"/);
 const own=[...html.matchAll(/(?:href|src)="\.\/([^"]+\.(?:css|js))(\?v=\d+)?"/g)];
 assert.deepEqual(Object.fromEntries(own.map(x=>[x[1],x[2]])),{'style.css':'?v=4','identity.css':'?v=2','fidelidad.css':'?v=1','expansion.js':'?v=1','core.js':'?v=2','locale.js':'?v=3','connections.js':'?v=1','app.js':'?v=4'});
 assert.ok(!html.includes('/v11.html'));assert.ok(!html.includes('noindex'));
});
check('Valores fuera de rango y paso no entero rechazados',()=>{assert.equal(C.normalizeChallenge({...C.create('math'),p:{...m,a:0}}),null);assert.equal(C.normalizeChallenge({...C.create('math'),p:{...m,a:1.1}}),null);assert.equal(C.normalizeChallenge({...C.create('math'),area:'__proto__'}),null);assert.throws(()=>C.exercise(null));});
check('El nivel elimina controles irrelevantes',()=>{assert.equal(item('physics',0,ph).givens.some(x=>x[0]==='r'),false);assert.equal(item('stats',2,st).givens.some(x=>x[0]==='n'),true);assert.equal(item('chemistry',2,ch).givens.some(x=>x[0]==='V'),false);});
check('Historial sin intentos duplicados ni revelar como acierto',()=>{let s=C.fresh(),e=C.start(s,C.create('math',0,30));s.session.tries=1;assert.ok(C.complete(s,e,'correct','2027-01-01'));assert.equal(s.history[0].first,true);assert.ok(!C.complete(s,e,'correct','2027-01-01'));C.start(s,s.current);assert.ok(C.complete(s,e,'revealed','2027-01-01'));assert.equal(s.history.length,1);let e2=C.start(s,C.create('physics',2,50));assert.ok(C.complete(s,e2,'revealed','2027-01-01'));assert.equal(s.history[1].result,'revealed');assert.equal(s.history[1].first,false);});
check('Pistas se excluyen de sin pistas y persistencia restaura',()=>{let s=C.fresh(),c=C.create('stats',2,10),e=C.start(s,c);s.session.hints=1;s.session.tries=1;assert.ok(C.complete(s,e,'correct','2027-01-01'));const h=C.normalizeState(JSON.parse(JSON.stringify(s)));assert.deepEqual(h,s);assert.equal(h.history[0].first,false);});
check('Estado corrupto no genera IDs ni HTML arbitrarios',()=>{const s=C.normalizeState({v:1,current:{area:'<x>',level:0},history:[{id:'x',level:0,area:'unknown',result:'correct'}]});assert.deepEqual(s,C.fresh());});
check('Límite del historial: 300',()=>{let s=C.fresh();for(let i=0;i<305;i++){const e=C.start(s,{...C.create('math',0,i),p:{a:1+Math.floor(i/153),b:-8+Math.floor(i%153/9),x:3,c:-4+i%9}});s.session.tries=1;assert.ok(C.complete(s,e,'correct','2027-01-01'));}assert.equal(s.history.length,300);});
check('Mismo ejercicio visible sin duplicar por semilla ni controles ocultos',()=>{const c={...C.create('math',1,1),p:m},other={...c,seed:2,p:{...m,x:1}};assert.equal(C.exercise(c).id,C.exercise(other).id);let s=C.fresh(),e=C.start(s,c);assert.ok(C.complete(s,e,'revealed','2027-01-01'));e=C.start(s,other);s.session.tries=1;assert.ok(C.complete(s,e,'correct','2027-01-02'));assert.equal(s.history.length,1);assert.equal(s.history[0].result,'correct');assert.equal(s.history[0].first,false);});
check('Fecha Bogotá al cruce UTC',()=>{assert.equal(C.dayKey(new Date('2027-01-01T03:59:59Z')),'2026-12-31');assert.equal(C.dayKey(new Date('2027-01-01T05:00:00Z')),'2027-01-01');});
console.log(n+' grupos de comprobación aprobados.');
