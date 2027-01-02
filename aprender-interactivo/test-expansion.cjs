'use strict';
// Independent checks: discrete sums, published standard-normal definition, equations in SI.
const assert=require('node:assert/strict'),C=require('./core.js');
const phi={'.5':0.6914624612740131,'1':0.8413447460685429,'1.5':0.9331927987311419,'2':0.9772498680518208,'2.5':0.9937903346742238};
const normal=k=>phi[String(k)]??phi['.5'];
// Exact dynamic-programming binomial distribution (no choose/powers formula).
function bernoulli(n,p){let a=[1];for(let j=0;j<n;j++){const b=Array(a.length+1).fill(0);a.forEach((v,i)=>{b[i]+=v*(1-p);b[i+1]+=v*p;});a=b;}return a;}
const ref={
 linear:p=>[p.b+p.m*p.x,p.m*p.x,p.x*(p.b+(p.b+p.m*p.x))/2],
 growth:p=>{let end=p.P;for(let i=0;i<p.n;i++)end+=end*p.r/100;return [1+p.r/100,end,end-p.P];},
 acceleration:p=>{const end=p.v+p.a*p.t,mean=(p.v+end)/2;return [end,mean*p.t,mean];},
 ohm:p=>{const amp=p.V/p.R;return [amp,amp*amp*p.R,amp*amp*p.R*p.s];},
 normal:p=>{const upper=1-normal(p.k),middle=1-2*upper;return [middle*100,upper*100,middle*1000];},
 binomial:p=>{const a=bernoulli(p.n,p.p/100),mean=a.reduce((r,x,k)=>r+k*x,0);return [mean,a.reduce((r,x,k)=>r+(k-mean)**2*x,0),100*a[p.k]];},
 gas:p=>{const PPa=p.n*8.314*p.T/(p.V*1e-3);return [PPa/1000,(PPa*p.V*1e-3)*3/2,PPa/2000];},
 heat:p=>{const m=p.m*1e-3,c=p.c*1000;return [m*c*p.d,m*c,-m*c*(p.d+5)];},
 expansion:p=>{const m=p.L*1e-3,dl=(p.alpha/1000000)*p.d*m;return [dl*1000,(m+dl)*1000,(dl/m)*300];},
 pores:p=>{const solid=p.V-p.p*p.V/100,m=p.rho*solid;return [m/p.V,m,p.V-solid];}
};
let checks=0;function ok(x,msg){checks++;assert.ok(x,msg);}
function close(a,b,label){ok(Math.abs(a-b)<=1e-8*Math.max(1e-8,Math.abs(b)),label+' : '+a+' ≠ '+b);}
const ids=new Set();
for(const area of Object.keys(C.areas))for(const opt of C.conceptOptions(area)){
 ok(!ids.has(opt.id),'duplicate concept');ids.add(opt.id);
 for(let level=0;level<3;level++)for(let seed=0;seed<300;seed++){
  const c=C.create(area,level,seed*7919,opt.id),e=C.exercise(c),en=C.exercise(c,'en'),r=ref[opt.id](c.p)[level];
  close(e.answer,r,opt.id+'/'+level+'/'+seed);ok(Number.isFinite(e.answer));
  ok(e.id===en.id&&e.answer===en.answer&&e.title!==en.title&&e.assume!==en.assume&&e.hints.length===3&&en.hints.length===3);
  ok(e.givens.length===3&&e.givens.every((x,i)=>en.givens[i][0]===x[0]));
  ok(C.normalizeChallenge(c)&&C.grade(e,String(e.answer)).correct);
  ok(C.grade(e,C.displayAnswer(e,'en')).correct,JSON.stringify([opt.id,level,c,e.answer]));
  ok(C.grade(e,C.displayAnswer(e,'es')).correct);
  if(e.answer!==0){for(const f of [.995,1.005,.8,1.2])ok(!C.grade(e,String(e.answer*f)).correct);}
  else ok(!C.grade(e,'0.0000001').correct);
  const v=e.visual;ok(v.x[0]<v.x[1]&&v.y[0]<v.y[1]&&v.trace.length>1&&v.trace.every(p=>p.length===2&&p.every(Number.isFinite)));
  if(opt.id==='binomial')close(v.trace.reduce((s,p)=>s+p[1],0),100,'binomial mass');
  if(opt.id==='normal')ok(v.areas[0].length>50);
  const restored=C.normalizeChallenge(JSON.parse(JSON.stringify(c)));assert.deepEqual(restored,c);
  if(seed===1){let s=C.fresh();C.start(s,c);s.session.tries=1;ok(C.complete(s,e,'correct','2027-01-01'));assert.deepEqual(C.normalizeState(JSON.parse(JSON.stringify(s))),s);}
 }
}

// The reference explicitly recommends enough CDF digits for the strict 4-significant-figure grader.
// Exhaust all permitted k values, using the actual third hint and the stated formula.
const cases=[.5,1,1.5,2,2.5],formula=(level,cdf)=>[100*(2*cdf-1),100*(1-cdf),1000*(2*cdf-1)][level];
let hintAccepted=0,fourRejected=0;
for(const lang of ['es','en']) for(const k of cases) for(let level=0;level<3;level++){
 const c={...C.create('stats',level,1,'normal'),p:{mu:60,sd:8,k}},e=C.exercise(c,lang);
 const m=e.hints[2].match(/≈\s*(0[.,]\d{7})(?!\d)/);
 ok(!!m,'third hint supplies 7 CDF decimals');
 const cdf=Number(m[1].replace(',','.'));
 ok(Math.abs(cdf-normal(k))<=5.1e-8,'rounded CDF agrees with independent reference');
 ok(e.story.includes(lang==='es'?'al menos 7 decimales':'at least 7 decimal places'),'precision visible before answering');
 ok(e.assume.includes(lang==='es'?'al menos 7 decimales':'at least 7 decimal places'),'assumptions consistent');
 const ref=e.assume.match(/≈\s*(0[.,]\d{7})(?!\d)/);
 ok(!!ref&&ref[1]===m[1],'optional reference matches hint without using one');
 ok(e.error.includes(lang==='es'?'precisión de Φ':'precision of Φ'),'error feedback mentions precision');
 const rounded=C.roundAnswer(formula(level,cdf),e.precision.decimals);
 const raw=String(rounded).replace('.',lang==='es'?',':'.');
 ok(C.grade(e,raw).correct,'answer derived from the actual hint');hintAccepted++;
 const from4=C.roundAnswer(formula(level,Number(normal(k).toFixed(4))),e.precision.decimals);
 if(!C.grade(e,String(from4)).correct)fourRejected++;
}
assert.equal(hintAccepted,30);assert.equal(fourRejected,18);
console.log('PASS normal: '+hintAccepted+'/30 accepted with 7-decimal hint in both locales; four-decimal table reproduces '+fourRejected+'/30 rejections without changing grading.');
assert.equal(ids.size,10);
const c=C.create('math',0,3,'linear');assert.equal(C.normalizeChallenge({...c,concept:'ohm'}),null);assert.equal(C.normalizeChallenge({...c,concept:'__proto__'}),null);
const old=C.create('math',0,3);assert.ok(!Object.hasOwn(old,'concept'));assert.deepEqual(C.normalizeChallenge(old),old);assert.ok(C.exercise(old).id.startsWith('math:0:'));
console.log('PASS 10 nuevos modelos × 3 niveles × 300 semillas = 9.000 escenarios; '+checks+' comprobaciones; ES/EN, gráficos, precisión, persistencia y retrocompatibilidad.');
