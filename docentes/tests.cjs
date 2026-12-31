const assert=require('node:assert/strict'),m=require('./model.js');
const test=(title,fn)=>{fn();console.log('PASS',title)};
test('28 templates each computes finite numeric answer with educational steps',()=>{assert.equal(m.T.length,28);for(const t of m.T){const d=[t.id,...t.params.map(p=>p.min)],q=m.question(d);assert.ok(Number.isFinite(q.answer));assert.ok(q.stem&&q.steps.length>=2);assert.equal(m.score(d,q.answer).correct,true)}});
test('linear equation recalculated',()=>assert.equal(m.question(['lin',3,5,26]).answer,7));
test('discount 25 percent 20k',()=>assert.equal(m.question(['pct',20,25]).answer,15000));
test('derivative',()=>assert.equal(m.question(['der',2,3,4]).answer,19));
test('mean and statistical population variance',()=>{assert.equal(m.question(['mean',2,3,4,5]).answer,3.5);assert.equal(m.question(['var',1,2,3]).answer,2/3)});
test('probability percentage',()=>assert.equal(m.question(['prob',2,3]).answer,40));
test('physics distance and tension',()=>{assert.equal(m.question(['mr',5,6]).answer,30);assert.equal(m.question(['ohm',4,3]).answer,12)});
test('chemistry density and molarity',()=>{assert.equal(m.question(['dens',12,5]).answer,2.4);assert.equal(m.question(['mol',3,4]).answer,.75)});
test('materials force unit conversion and percentage strain',()=>{assert.equal(m.question(['stress',2,100]).answer,20);assert.equal(m.question(['strain',20,2]).answer,1)});
test('3 decimal tolerance and decimal comma',()=>{assert.ok(m.score(['mol',1,3],'0,333').correct);assert.ok(!m.score(['mol',1,3],'0.332').correct);assert.ok(!m.score(['mol',1,3],'').valid);assert.ok(!m.score(['mol',1,3],'1e3').valid);assert.ok(!m.score(['mol',1,3],'1.000,2').valid)});
test('seed determinism, new seed variation, selection level',()=>{let a=m.generate({area:'Matemáticas',level:'Colegio',seed:8}),b=m.generate({area:'Matemáticas',level:'Colegio',seed:8});assert.deepEqual(a,b);assert.notDeepEqual(a,m.generate({area:'Matemáticas',level:'Colegio',seed:9}));assert.ok(a.items.every(i=>m.byId.get(i[0]).level==='Colegio'))});
test('invalid count and impossible filters',()=>{assert.throws(()=>m.generate({count:17}));assert.throws(()=>m.generate({area:'Materiales',level:'Colegio',catalog:'classic'}));assert.throws(()=>m.generate({seed:Infinity}))});
test('strict descriptor, no names/answer fields allowed',()=>{const d=m.generate();assert.throws(()=>m.encode({...d,name:'Luis'}));assert.throws(()=>m.encode({...d,answers:[3]}));assert.throws(()=>m.validate({v:1,items:[['lin',1,2,3]]}));assert.throws(()=>m.validate({v:1,items:[['lin',2,3,5.5]]}));assert.throws(()=>m.validate({v:1,items:[['bad',2]]}));assert.throws(()=>m.validate({v:1,items:[]}));
const bad=Buffer.from(JSON.stringify({v:1,items:[['lin',2,2,2]],email:'person@example.com'})).toString('base64url');assert.throws(()=>m.decode(bad))});
test('canonical share/import roundtrip with edited params',()=>{const d=m.generate({count:16});d.items[0]=['ohm',4,3];const token=m.encode(d);assert.ok(token.length<=m.MAX_TOKEN);assert.deepEqual(m.decode(token),d);let base='https://test.example/docentes/';const link=m.share(d,base);assert.ok(link.startsWith(base+'#g='));assert.deepEqual(m.fromLink(link,base),d);assert.deepEqual(m.fromLink('#g='+token,base),d);assert.deepEqual(m.fromLink(token,base),d)});
test('malformed payload blocked; no external web lookup',()=>{for(const x of ['a'.repeat(2201),'%%%','e30','Zg=','/',''])assert.throws(()=>m.decode(x));const t=m.encode(m.generate());let b='https://test.example/docentes/';for(const s of ['https://evil.com/#g='+t,'javascript:alert(1)','https://test.example/docentes/?name=someone#g='+t,'https://test.example/other/#g='+t,'https://person@test.example/docentes/#g='+t])assert.throws(()=>m.fromLink(s,b))});
test('contribution validation, PII examples and ownership',()=>{const c={area:'Matemáticas',level:'Colegio',stem:'Ejercicio original: suma dos y tres.',answer:'5',explanation:'Al sumar los dos valores obtenemos cinco.',original:true};assert.equal(m.contribution(c).status,'borrador-no-enviado');assert.throws(()=>m.contribution({...c,email:'a@b.com'}));assert.throws(()=>m.contribution({...c,stem:c.stem+' abc@example.com'}));assert.throws(()=>m.contribution({...c,stem:c.stem+' 310 123 4567'}));assert.throws(()=>m.contribution({...c,explanation:c.explanation+' https://example.org/'}));assert.throws(()=>m.contribution({...c,original:false}))});
test('Independent numeric evaluation: 600 cases per template, 16800 total, both languages',()=>{
 const expected={
 lin:([a,b,c])=>(c-b)/a,
 pct:([price,d])=>price*(100-d)*10,
 der:([a,b,x])=>a*(2*x)+b,
 mean:xs=>xs.reduce((s,x)=>s+x,0)/xs.length,
 prob:([r,b])=>r/(r+b)*100,
 var:xs=>{let sum=0;for(const a of xs)for(const b of xs)sum+=(a-b)**2;return sum/(2*xs.length**2)},
 mr:([v,t])=>v*t,
 ohm:([r,i])=>i*r,
 dens:([m,v])=>m/v,
 mol:([n,v])=>n/v,
 stress:([n,a])=>n*1e3/a,
 strain:([l,d])=>d/l*10,
 disc:([a,b,c])=>4*a*a*((b/(2*a))**2-c/a), // completing square
 arithsum:([a,d,k])=>Array.from({length:k},(_,i)=>a+i*d).reduce((x,y)=>x+y,0),
 intlin:([a,b,x])=>x*(b+(a*x+b))/2, // trapezoid area
 median:xs=>{const ranks=xs.filter(x=>xs.filter(y=>y<=x).length>=3&&xs.filter(y=>y>=x).length>=3);assert.ok(ranks.length);return ranks[0]},
 probpair:([g,y])=>{const balls=Array.from({length:g+y},(_,i)=>i<g);let success=0,total=0;for(let i=0;i<balls.length;i++)for(let j=0;j<balls.length;j++)if(i!==j){total++;if(balls[i]&&balls[j])success++}return success*100/total},
 zscore:([x,m,s])=>x/s-m/s,
 mrua:([v,a,t])=>t*(v+(v+a*t))/2,
 seriesi:([v,r,s])=>{const drop=v*r/(r+s);return drop/r},
 elecenergy:([w,t])=>w/1000*t*60,
 sensibleheat:([m,dt])=>m/1000*4.18*dt,
 dilute:([c,v,k])=>{const mol=c*(v/1000),vol=v*k/1000;return mol/vol},
 idealgas:([n,t,v])=>n*(8.314*t)/(v/1000)/1000,
 masspct:([a,b])=>100/(1+b/a),
 young:([s,e])=>s*1e6/(e*1e-6)/1e9,
 thermalexp:([a,l,t])=>((l*t)*a*1e-6)*1000,
 plateweight:([l,w,t,d])=>l*(w*t*d)
 };
 for(const t of m.T)for(let i=0;i<600;i++){
  const params=t.params.map((p,j)=>i===0?p.min:i===1?p.max:p.min+((i*(17+j*13)+i*i*(j+1))%(p.max-p.min+1)));
  const es=m.question([t.id,...params]),en=m.question([t.id,...params],'en');
  assert.ok(Math.abs(es.answer-expected[t.id](params))<1e-9,t.id);
  assert.equal(en.answer,es.answer);assert.equal(en.unit,es.unit);assert.ok(en.stem!==es.stem);assert.equal(en.steps.length,es.steps.length);
  assert.equal(m.labels(t.id,'en').params.length,t.params.length);
 }
});
test('canonical directory and index.html resolve to the same activity; cross paths denied',()=>{const d=m.generate(),base='https://test.example/docentes/',token=m.encode(d);assert.deepEqual(m.fromLink('https://test.example/docentes/index.html#g='+token,base),d);assert.throws(()=>m.fromLink('https://test.example/other/index.html#g='+token,base))});
test('seeded shuffle varies the eligible topic sets across seeds 1–35 and remains reproducible',()=>{
 const sets=new Set(),orders=new Set();
 for(let seed=1;seed<=35;seed++){
  const settings={area:'Todas',level:'Ambos',count:6,seed};
  const d=m.generate(settings),ids=d.items.map(i=>i[0]);
  assert.deepEqual(m.generate(settings),d);
  assert.equal(new Set(ids).size,6);
  sets.add(ids.slice().sort().join(','));orders.add(ids.join(','));
 }
 assert.ok(sets.size>=20,'same six templates repeatedly');assert.equal(orders.size,35);
});
test('filtered shuffle completes each eligible cycle before a template repeats',()=>{
 for(const [area,level,count] of [['Todas','Ambos',16],['Matemáticas','Colegio',16],['Materiales','Universidad',16],['Química','Colegio',16]]){
  const eligible=m.T.filter(t=>(area==='Todas'||t.area===area)&&(level==='Ambos'||t.level===level)).map(t=>t.id);
  const ids=m.generate({area,level,count,seed:10}).items.map(x=>x[0]);
  assert.equal(ids.length,count);assert.ok(ids.every(id=>eligible.includes(id)));
  for(let i=0;i<count;i+=eligible.length){
   const cycle=ids.slice(i,i+eligible.length);
   assert.equal(new Set(cycle).size,cycle.length);
  }
 }
});
test('legacy full link generated with exact original PR head 8c2459a reopens unchanged',()=>{
 const oldLink='https://mathunal.com/docentes/#g=eyJ2IjoxLCJpdGVtcyI6W1siZGVyIiw0LDcsNl0sWyJtZWFuIiwyLDgsMTYsMTJdLFsicHJvYiIsMiwxMV0sWyJ2YXIiLDQsNyw5XSxbIm1yIiwxNiw5XSxbIm9obSIsMjAsN11dfQ';
 const expected={v:1,items:[['der',4,7,6],['mean',2,8,16,12],['prob',2,11],['var',4,7,9],['mr',16,9],['ohm',20,7]]};
 const d=m.fromLink(oldLink,'https://mathunal.com/docentes/');
 assert.deepEqual(d,expected);
 assert.equal(m.share(d,'https://mathunal.com/docentes/'),oldLink);
 assert.deepEqual(d.items.map(item=>m.question(item).answer),[55,9.5,200/13,38/9,144,140]);
 assert.notDeepEqual(m.generate({area:'Todas',level:'Ambos',count:6,seed:1}),d,'new generation should not replace the legacy descriptor');
});
test('exact and inexact decimal answers use the correct relation in ES and EN for all rational families',()=>{
 const cases=[
  [['lin',2,3,17],false],[['lin',3,2,16],true],[['lin',8,19,15],false], // exact negative
  [['prob',3,5],false],[['prob',2,4],true],
  [['var',1,4,7],false],[['var',1,1,2],true],
  [['dens',10,8],false],[['dens',10,6],true],
  [['mol',3,3],false],[['mol',1,3],true],
  [['stress',2,100],false],[['stress',1,21],true],
  [['strain',20,5],false],[['strain',30,1],true],
  [['pct',20,25],false],[['der',4,7,6],false],[['mean',1,2,3,5],false],
  [['mr',5,6],false],[['ohm',4,3],false]
 ];
 for(const lang of ['es','en'])for(const [item,inexact] of cases){
  const last=m.question(item,lang).steps.at(-1);
  assert.ok(last.includes(inexact?' ≈ ':' = '),item.join(',')+' '+last);
  assert.equal(last.includes('≈'),inexact,item.join(',')+' '+last);
 }
 for(const lang of ['es','en']){
  assert.match(m.question(['mol',3,3],lang).steps.at(-1),/3\/3 = 1 mol\/L/);
  assert.match(m.question(['mol',1,3],lang).steps.at(-1),/1\/3 ≈ 0[.,]333333 mol\/L/);
  assert.match(m.question(['var',1,2,3],lang).steps[0],/\/3 = 2/);
  assert.match(m.question(['var',1,1,2],lang).steps[0],/\/3 ≈ 1[.,]333333/);
 }
});
test('public canonical and Open Graph metadata, all own CSS/JS versioned',()=>{
 const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
 assert.match(html,/<link rel="canonical" href="https:\/\/mathunal\.com\/docentes\/">/);
 for(const p of ['title','description','url','type','locale'])assert.ok(html.includes('property="og:'+p+'"'),p);
 assert.match(html,/<meta property="og:url" content="https:\/\/mathunal\.com\/docentes\/">/);
 const own=[...html.matchAll(/(?:src|href)="(\.\/[^"]+?\.(?:js|css)[^"]*)"/g)].map(x=>x[1]);
 assert.equal(own.length,6);assert.ok(own.every(x=>/\?v=[12345]$/.test(x)));for(const name of ["locale.js","model.js"])assert.ok(own.includes("./"+name+"?v=3"));assert.ok(own.includes("./workspace.css?v=4"));assert.ok(own.includes("./workspace.js?v=5"));assert.ok(own.includes("./identity.css?v=2"));
 assert.ok(!html.includes('noindex')&&!html.includes('/v11.html'));
});

test('classic seeds can be reproduced; expanded adds 16 unique bilingual template IDs',()=>{
 assert.equal(m.CLASSIC_LENGTH,12);
 assert.deepEqual(m.T.slice(0,12).map(t=>t.id),['lin','pct','der','mean','prob','var','mr','ohm','dens','mol','stress','strain']);
 assert.equal(new Set(m.T.map(t=>t.id)).size,28);
 const old=m.generate({catalog:'classic',count:6,seed:1});assert.equal(m.eligible({catalog:'classic'}).length,12);
 assert.notDeepEqual(m.generate({count:6,seed:1}),old);
 for(const area of m.areas)for(const level of ['Colegio','Universidad']){
  assert.ok(m.eligible({area,level}).length>0);
  const d=m.generate({area,level,count:16,seed:999999999});
  assert.deepEqual(m.decode(m.encode(d)),d);assert.equal(m.reference(d),m.reference(m.decode(m.encode(d))));
 }
 assert.throws(()=>m.generate({catalog:'unknown'}));
});
test('new families match worked numeric examples and grade rounded answers',()=>{
 const data=[
  [['disc',2,5,3],1],[['arithsum',2,3,5],40],[['intlin',2,3,4],28],
  [['median',10,1,5,7,2],5],[['probpair',3,2],30],[['zscore',35,50,5],-3],
  [['mrua',5,2,4],36],[['seriesi',12,4,8],1],[['elecenergy',100,2],12],
  [['sensibleheat',200,10],8.36],[['dilute',3,40,2],1.5],
  [['idealgas',2,300,30],166.28],[['masspct',10,90],10],
  [['young',100,500],200],[['thermalexp',12,2,30],.72],[['plateweight',10,5,2,4],400]
 ];
 for(const [item,expected] of data){const q=m.question(item),en=m.question(item,'en');
  assert.ok(Math.abs(q.answer-expected)<1e-9,item[0]);assert.ok(m.score(item,q.answer.toFixed(3)).correct,item[0]);assert.ok(q.stem.endsWith('.' )||q.stem.endsWith('?'));assert.ok(en.steps.every(s=>typeof s==='string'));assert.equal(q.unit,en.unit)
 }
 const sample={v:1,items:data.map(x=>x[0])},ref=m.reference(sample);
 assert.equal(ref.length,8);assert.notEqual(m.reference({...sample,items:sample.items.slice(1)}),ref);
 const token=m.encode(sample);assert.ok(token.length<m.MAX_TOKEN);assert.deepEqual(m.decode(token),sample)
});

test('expanded catalog never repeats identical worksheet rows (200 seeds per area and level)',()=>{
 for(let seed=0;seed<200;seed++)for(const area of m.areas)for(const level of ['Colegio','Universidad']){
  const d=m.generate({area,level,count:16,seed});
  assert.equal(new Set(d.items.map(i=>JSON.stringify(i))).size,16);
 }
});

test('validated contextual template, duplicated/invalid values and shared challenge precedence',()=>{
 for(const t of m.T)assert.equal(m.requestedTemplate('?plantilla='+t.id,''),t.id);
 assert.equal(m.requestedTemplate('?plantilla=%69ntlin',''), 'intlin');
 for(const url of ['', '?plantilla=','?plantilla=desconocida','?plantilla=__proto__','?plantilla=ohm&plantilla=lin','?plantilla=%3Cscript%3E','?plantilla=https%3A%2F%2Fevil.example','?plantilla='+('x'.repeat(2100))])assert.equal(m.requestedTemplate(url,''),null,url);
 assert.equal(m.requestedTemplate('?plantilla=ohm','#g=anything'),null);
});
test('21 genuine route IDs, 9 lab links and no arbitrary URL generation',()=>{
 const expected={
 lin:['/rutas-aprendizaje/?tema=es-mat#rutas','/aprender-interactivo/?modelo=linear&nivel=0'],
 intlin:['/rutas-aprendizaje/?tema=un-int#rutas','/aprender-interactivo/?modelo=linear&nivel=2'],
 mrua:['/rutas-aprendizaje/?tema=un-mec#rutas','/aprender-interactivo/?modelo=acceleration&nivel=1'],
 ohm:['/rutas-aprendizaje/?tema=un-ele#rutas','/aprender-interactivo/?modelo=ohm&nivel=0'],
 zscore:['/rutas-aprendizaje/?tema=un-normal#rutas','/aprender-interactivo/?modelo=normal&nivel=0'],
 thermalexp:['/rutas-aprendizaje/?tema=un-res#rutas','/aprender-interactivo/?modelo=expansion&nivel=0'],
 idealgas:['/rutas-aprendizaje/?tema=un-termo#rutas','/aprender-interactivo/?modelo=gas&nivel=0'],
 sensibleheat:['/rutas-aprendizaje/?tema=un-termo#rutas','/aprender-interactivo/?modelo=heat&nivel=0'],
 elecenergy:['/rutas-aprendizaje/?tema=un-circ#rutas','/aprender-interactivo/?modelo=ohm&nivel=2']};
 for(const [id,links] of Object.entries(expected))assert.deepEqual(m.relatedResources(id).map(x=>x.href),links);
 const all=m.T.flatMap(t=>m.relatedResources(t.id));assert.equal(all.filter(x=>x.kind==='route').length,21);assert.equal(all.filter(x=>x.kind==='lab').length,9);
 for(const id of ['disc','arithsum','probpair','var','https://evil.example','__proto__'])assert.deepEqual(m.relatedResources(id),[]);
});
