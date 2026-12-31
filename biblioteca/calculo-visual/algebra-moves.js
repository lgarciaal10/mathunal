/* Exact, finite rewrite rules. No arbitrary text evaluation or CAS.
   A term = rational coefficient * atom * exp(expnt*t).  A shared exponential
   is kept separate until distributed or divided across equality. */
(function(root){
'use strict';
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const c=a%b;a=b;b=c}return a||1};
const rat=x=>{const n=Math.round(x*1000000),g=gcd(n,1000000);return[n/g,1000000/g]};
const term=(id,n,d=1,atom='',expnt=0)=>({id,n,d,atom,expnt});
const constant=(id,x,atom='',expnt=0)=>term(id,...rat(x),atom,expnt);
const clone=x=>JSON.parse(JSON.stringify(x));
const normalize=(n,d)=>{if(!d)throw Error('zero denominator');if(d<0){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]};
const make=(id,index,L,R,factor=0,side='R')=>({id,index,L,R,factor,side,history:[]});
function initial(id,r){
 switch(id){
 case 'ode2':{
   const pol=[constant('k0',r.y0),constant('k1',r.u1,'t')];
   if(r.resonant)pol.push(term('p2',r.c,2,'t^2'));
   else{
    const [dn,dd]=rat(r.d);
    pol.push(term('e',r.c*dd*dd,dn*dn,'',r.d),term('k2',-r.c*dd*dd,dn*dn),term('k3',-r.c*dd,dn,'t'));
    for(const x of pol)if(x.d<0){x.d=-x.d;x.n=-x.n}
   }
   return make(id,4,[term('y',1,1,'y')],pol,r.r);
 }
 case 'ode2-reduce':return make(id,2,[term('u2',1,1,"u^{\\prime\\prime}")],[term('force',r.c,1,'',r.b)],r.r,'L');
 case 'taylor':return make(id,2,[term('P',1,1,'P_2(x)')],[constant('a',r.a,'x'),constant('sa',r.s*r.a,'x'),constant('a2',r.a*r.a/2,'x^2'),constant('b',-r.b,'x^2')]);
 case 'implicit':return make(id,3,[constant('N',r.N),constant('D',r.D,"y^{\\prime}")],[term('zero',0)]);
 case 'fractions':return make(id,2,[term('dA',r.d,1,'A')],[constant('q',r.q),constant('ma',-r.m*r.a)]);
 case 'rational':return make(id,2,[term('dB',r.d,1,'B')],[constant('q',r.q),constant('ma',-r.m*r.a)]);
 default:return null;
 }
}
function identity(e,t,atoms={}){
 const value=x=>x.n/x.d*(x.atom==='t'?t:x.atom==='t^2'?t*t:x.atom?atoms[x.atom]??0:1)*Math.exp(x.expnt*t);
 const sum=side=>e[side].reduce((a,x)=>a+value(x),0)*Math.exp(e.side===side?e.factor*t:0);
 return [sum('L'),sum('R')];
}
function find(e,id){for(const side of ['L','R']){const i=e[side].findIndex(x=>x.id===id);if(i>=0)return{side,i,t:e[side][i]}}return null}
function move(before,source,target){
 if(!before||!source||!target||source===target)return{ok:false,why:'same'};
 const e=clone(before);e.history=[];let rule;
 if(source==='factor'){
  if(!e.factor)return{ok:false,why:'same'};
  if(target==='group'||find(e,target)?.side===e.side){
   for(const x of e[e.side])x.expnt+=e.factor;e.factor=0;rule='distribute';
  }else if(target==='equal'||target==='side-'+(e.side==='R'?'L':'R')||find(e,target)?.side!==e.side&&find(e,target)){
   const other=e.side==='R'?'L':'R';e.factor=-e.factor;e.side=other;rule='divideFactor';
  }else return{ok:false,why:'factorTarget'};
 }else if(source.startsWith('coef:')){
  const a=find(e,source.slice(5));
  if(!a||!a.t.n||a.t.n===a.t.d||e.factor||e[a.side].filter(x=>x.n!==0).length!==1)return{ok:false,why:'isolateFirst'};
  const dest=a.side==='L'?'R':'L';
  if(target!=='equal'&&target!=='side-'+dest&&find(e,target)?.side!==dest)return{ok:false,why:'divideTarget'};
  const n=a.t.n,d=a.t.d;for(const side of ['L','R'])for(const x of e[side])[x.n,x.d]=normalize(x.n*d,x.d*n);
  rule='divideCoefficient';
 }else if(source.startsWith('den:')||target.startsWith('den:')){
  const id=(source.startsWith('den:')?source:target).slice(4);
  const other=source.startsWith('den:')?target:source, f=find(e,id);
  if(!f||other!==id)return{ok:false,why:'ratioTarget'};
  const g=gcd(f.t.n,f.t.d);if(g===1||f.t.d===1)return{ok:false,why:'irreducible'};
  [f.t.n,f.t.d]=normalize(f.t.n,f.t.d);rule='reduce';
 }else {
  const a=find(e,source);if(!a)return{ok:false,why:'unknown'};
  const b=find(e,target);
  const dest=target==='equal'?(a.side==='L'?'R':'L'):target==='side-L'?'L':target==='side-R'?'R':b?.side;
  if(!dest)return{ok:false,why:'unknown'};
  if(dest!==a.side){
   if(e.factor)return{ok:false,why:'factorFirst'};
   if(a.t.n===0)return{ok:false,why:'zero'};
   e[a.side].splice(a.i,1);e[dest].splice(b?b.i+1:e[dest].length,0,{...a.t,n:-a.t.n});rule='transpose';
  }else if(b){
   if(a.t.atom===b.t.atom&&a.t.expnt===b.t.expnt){
    const [n,d]=normalize(a.t.n*b.t.d+b.t.n*a.t.d,a.t.d*b.t.d);
    e[dest][b.i]={...b.t,n,d};e[dest].splice(a.i,1);rule='combine';
   }else{
    [e[dest][a.i],e[dest][b.i]]=[e[dest][b.i],e[dest][a.i]];rule='swap';
   }
  }else return{ok:false,why:'same'};
 }
 // No changes to the underlying problem or its graph: only an equivalent equality.
 return{ok:true,rule,e};
}
const api={initial,identity,move,gcd};root.MUAlgebraMoves=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
