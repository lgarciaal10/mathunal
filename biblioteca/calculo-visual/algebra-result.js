/* Numerical verification of the rewritten equality.  Each equation is linear
   in its specific unknown. Solve each form independently by collecting its
   coefficient and constant on both sides; compare with the verified model. */
(function(root){
'use strict';
function context(station,r){
 switch(station){
 case 'ode2':return{unknown:'y',argument:'t',point:r.t,expected:r.value,label:'y('+r.t+')'};
 case 'ode2-reduce':return{unknown:'u^{\\prime\\prime}',argument:'t',point:r.t,expected:r.c*Math.exp((r.b-r.r)*r.t),label:'u^{\\prime\\prime}('+r.t+')'};
 case 'implicit':return{unknown:'y^{\\prime}',argument:null,point:0,expected:r.slope,label:'y^{\\prime}(P)',vertical:r.D===0,px:r.p,py:r.q};
 case 'fractions':return{unknown:'A',argument:null,point:0,expected:r.A,label:'A'};
 case 'rational':return{unknown:'B',argument:null,point:0,expected:r.B,label:'B'};
 case 'taylor':return{unknown:'P_2(x)',argument:'x',point:r.eps,expected:(1+r.s)*r.a*r.eps+(r.a*r.a/2-r.b)*r.eps*r.eps,label:'P_2('+r.eps+')'};
 default:throw Error('Unsupported equation station');
 }
}
function collect(e,c,side){
 const factor=e.side===side?Math.exp(e.factor*c.point):1;let a=0,b=0;
 for(const q of e[side]){
  const n=q.n/q.d*Math.exp(q.expnt*c.point)*factor;
  if(q.atom===c.unknown)a+=n;
  else if(q.atom==='t'||q.atom==='x')b+=n*c.point;
  else if(q.atom==='t^2'||q.atom==='x^2')b+=n*c.point*c.point;
  else if(q.atom==='')b+=n;
  else throw Error('Unknown atom: '+q.atom)
 }
 return{a,b}
}
function solve(eq,c){
 const l=collect(eq,c,'L'),r=collect(eq,c,'R'),a=l.a-r.a,b=r.b-l.b;
 if(a===0)return{kind:b===0?'indeterminate':'none',value:null,left:null,right:null,ok:b!==0&&c.vertical&&c.expected===null};
 const value=b/a;
 const left=l.a*c.expected+l.b,right=r.a*c.expected+r.b;
 const tol=1e-10*Math.max(1,Math.abs(left),Math.abs(right));
 return{kind:'finite',value,left,right,residual:left-right,ok:c.expected!==null&&Number.isFinite(value)&&Math.abs(left-right)<=tol&&Math.abs(value-c.expected)<=1e-10*Math.max(1,Math.abs(value),Math.abs(c.expected))}
}
function compare(before,after,c){const a=solve(before,c),b=solve(after,c),finite=a.kind==='finite'&&b.kind==='finite',delta=finite?b.value-a.value:null;return{before:a,after:b,delta,ok:a.ok&&b.ok&&(finite||c.vertical)}}
const api={context,solve,compare};root.MUAlgebraResult=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
