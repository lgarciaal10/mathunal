const assert=require('node:assert/strict'),m=require('./model.js');
const test=(title,fn)=>{fn();console.log('PASS',title)};
test('12 templates each computes finite numeric answer with educational steps',()=>{assert.equal(m.T.length,12);for(const t of m.T){const d=[t.id,...t.params.map(p=>p.min)],q=m.question(d);assert.ok(Number.isFinite(q.answer));assert.ok(q.stem&&q.steps.length>=2);assert.equal(m.score(d,q.answer).correct,true)}});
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
test('invalid count and impossible filters',()=>{assert.throws(()=>m.generate({count:17}));assert.throws(()=>m.generate({area:'Materiales',level:'Colegio'}));assert.throws(()=>m.generate({seed:Infinity}))});
test('strict descriptor, no names/answer fields allowed',()=>{const d=m.generate();assert.throws(()=>m.encode({...d,name:'Luis'}));assert.throws(()=>m.encode({...d,answers:[3]}));assert.throws(()=>m.validate({v:1,items:[['lin',1,2,3]]}));assert.throws(()=>m.validate({v:1,items:[['lin',2,3,5.5]]}));assert.throws(()=>m.validate({v:1,items:[['bad',2]]}));assert.throws(()=>m.validate({v:1,items:[]}));
const bad=Buffer.from(JSON.stringify({v:1,items:[['lin',2,2,2]],email:'person@example.com'})).toString('base64url');assert.throws(()=>m.decode(bad))});
test('canonical share/import roundtrip with edited params',()=>{const d=m.generate({count:16});d.items[0]=['ohm',4,3];const token=m.encode(d);assert.ok(token.length<=m.MAX_TOKEN);assert.deepEqual(m.decode(token),d);let base='https://test.example/docentes/';const link=m.share(d,base);assert.ok(link.startsWith(base+'#g='));assert.deepEqual(m.fromLink(link,base),d);assert.deepEqual(m.fromLink('#g='+token,base),d);assert.deepEqual(m.fromLink(token,base),d)});
test('malformed payload blocked; no external web lookup',()=>{for(const x of ['a'.repeat(2201),'%%%','e30','Zg=','/',''])assert.throws(()=>m.decode(x));const t=m.encode(m.generate());let b='https://test.example/docentes/';for(const s of ['https://evil.com/#g='+t,'javascript:alert(1)','https://test.example/docentes/?name=someone#g='+t,'https://test.example/other/#g='+t,'https://person@test.example/docentes/#g='+t])assert.throws(()=>m.fromLink(s,b))});
test('contribution validation, PII examples and ownership',()=>{const c={area:'Matemáticas',level:'Colegio',stem:'Ejercicio original: suma dos y tres.',answer:'5',explanation:'Al sumar los dos valores obtenemos cinco.',original:true};assert.equal(m.contribution(c).status,'borrador-no-enviado');assert.throws(()=>m.contribution({...c,email:'a@b.com'}));assert.throws(()=>m.contribution({...c,stem:c.stem+' abc@example.com'}));assert.throws(()=>m.contribution({...c,stem:c.stem+' 310 123 4567'}));assert.throws(()=>m.contribution({...c,explanation:c.explanation+' https://example.org/'}));assert.throws(()=>m.contribution({...c,original:false}))});
test('Independent numeric evaluation: 600 cases per template, 7200 total, both languages',()=>{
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
 strain:([l,d])=>d/l*10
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
