/* Enumerate the actual model domain, independently evaluate the residual before
   and after rewrites for arbitrary variable assignments; produce exact fixtures
   for the separate SymPy symbolic verifier. */
const assert=require('node:assert/strict'),M=require('./math.js'),A=require('./algebra-moves.js');
const stations=[['ode2','ode2'],['ode2','ode2-reduce'],['implicit','implicit'],['fractions','fractions'],['rational','rational'],['taylor','taylor']];
let cases=0,checks=0,moves=0,blocked=0,seen={},fixtures=[],x=12345;
const draw=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);
function states(id){const keys=Object.keys(M.descriptors[id].limits).filter(k=>!['t','l','h'].includes(k));let out=[{...M.descriptors[id].defaults}];for(const k of keys){const [a,b,step]=M.descriptors[id].limits[k],arr=[];for(let v=a;v<=b+1e-10;v+=step)for(const s of out)arr.push({...s,[k]:v});out=arr}return out}
function value(e,t,atoms){const ev=side=>e[side].reduce((acc,q)=>acc+(q.n/q.d)*Math.exp(q.expnt*t)*(q.atom==='t'?t:q.atom==='t^2'?t*t:q.atom?atoms[q.atom]??1:1),0)*Math.exp(e.side===side?e.factor*t:0);return ev('L')-ev('R')}
function ck(a,b,label){checks++;assert(Math.abs(a-b)<1e-8*(1+Math.abs(a)+Math.abs(b)),label+': '+a+' != '+b)}
function swap(e,s,t){const r=A.move(e,s,t);if(!r.ok){blocked++;return e}moves++;seen[r.rule]=(seen[r.rule]||0)+1;
 for(const tm of [-.3,.7,1.3]){let atoms={y:2.19,'y^{\\prime}':-1.5,'u^{\\prime\\prime}':1.9,'A':1.6,'B':-2.1,'P_2(x)':4.6,x:tm,'x^2':tm*tm};let scale=1;if(r.rule==='divideFactor')scale=Math.exp(-e.factor*tm);if(r.rule==='divideCoefficient'){const a=[...e.L,...e.R].find(a=>a.id===s.slice(5));scale=a.d/a.n}ck(value(r.e,tm,atoms),value(e,tm,atoms)*scale,r.rule)}
 if(!fixtures.some(f=>f.rule===r.rule&&f.before.id===e.id&&f.before.factor===e.factor))fixtures.push({rule:r.rule,before:e,after:r.e,source:s,target:t});
 return r.e
}
for(const [model,station] of stations)for(const input of states(model)){const r=M[model](input);let e=A.initial(station,r);cases++;
 // Independently check the initial equality on the actual solution (or polynomial).
 for(const t of [.13,.91,2.2]){
  const atoms={y:M.ode2Value(r.r||0,r.b||0,r.c||0,r.y0||0,r.v0||0,t), 'u^{\\prime\\prime}':(r.c||0)*Math.exp((r.d||0)*t), 'y^{\\prime}':r.slope??0,A:r.A,B:r.B,'P_2(x)':(1+r.s)*r.a*t+(r.a*r.a/2-r.b)*t*t,x:t,'x^2':t*t};
  if(station!=='implicit'||r.D!==0)ck(value(e,t,atoms),0,'initial '+station)
 }
 // Random reachable transitions with deterministic seed, excluding unsupported actions.
 for(let j=0;j<7;j++){const ids=[...e.L,...e.R].map(a=>a.id),sources=[...ids,...[...e.L,...e.R].filter(a=>a.d!==1).map(a=>'den:'+a.id),...[...e.L,...e.R].map(a=>'coef:'+a.id),...(e.factor?['factor']:[])],targets=[...ids,'equal','side-L','side-R','group',...[...e.L,...e.R].filter(a=>a.d!==1).map(a=>'den:'+a.id)];const candidate=[];for(const a of sources)for(const b of targets)if(A.move(e,a,b).ok)candidate.push([a,b]);if(!candidate.length)break;const [a,b]=candidate[Math.floor(draw()*candidate.length)];e=swap(e,a,b)}
}
const ode=A.initial('ode2',M.ode2(M.descriptors.ode2.defaults));
let e=swap(ode,'k0','k1');e=swap(e,'p2','den:p2');e=swap(e,'factor','group');e=swap(e,'k1','side-L');
assert.equal(A.move(ode,'k0','side-L').why,'factorFirst');assert.equal(A.move(ode,'den:p2','k0').ok,false);assert.equal(A.move(ode,'coef:k1','side-L').ok,false);
e=swap(ode,'factor','side-L');e=swap(e,'factor','group');assert.equal(e.L[0].expnt,-1);
e=A.initial('fractions',M.fractions(M.descriptors.fractions.defaults));e=swap(e,'q','ma');e=swap(e,'coef:dA','side-R');assert.equal(e.L[0].n,1);
for(const rule of ['swap','combine','transpose','distribute','divideFactor','divideCoefficient','reduce'])assert(seen[rule],rule);
if(process.argv.includes('--fixtures'))console.log(JSON.stringify(fixtures));else console.log(JSON.stringify({stations:stations.length,cases,moves,checks,blocked,ruleCounts:seen,symbolicFixtures:fixtures.length}));
