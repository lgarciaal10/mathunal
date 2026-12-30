/* Original MathUNAL problems, v2: pure controlled university-level models. */
(function(root){
'use strict';
const descriptors={
 implicit:{defaults:{k:1,s:1,p:1,q:2},limits:{k:[.5,1.5,.5],s:[-1,1,2],p:[-3,3,.5],q:[1,3,.5]}},
 box:{defaults:{a:30,b:20,x:4},limits:{a:[16,36,2],b:[12,30,2],x:[0,18,.25]}},
 fractions:{defaults:{a:1,d:2,m:3,n:2,s:1,l:3},limits:{a:[1,3,1],d:[1,3,1],m:[1,5,1],n:[1,5,1],s:[-1,1,2],l:[1,6,.5]}},
 taylor:{defaults:{a:2,b:3,s:-1,h:1},limits:{a:[1,4,1],b:[0,5,1],s:[-1,1,2],h:[0,3,1]}}
};
const STEPS=[.2,.05,.01,.001];
function clean(id,raw){const t=descriptors[id];if(!t)throw Error('model');const r={...t.defaults};for(const [k,[lo,hi,step]] of Object.entries(t.limits)){const v=raw?.[k];if(typeof v==='number'&&Number.isFinite(v))r[k]=Math.max(lo,Math.min(hi,Math.round((v-lo)/step)*step+lo));}if(id==='box')r.x=Math.min(r.x,Math.min(r.a,r.b)/2);return r}
function implicit(raw){const{k,s,p,q}=clean('implicit',raw),h=k*s,c=p*p+h*p*q+q*q,N=2*p+h*q,D=h*p+2*q;
 return {k,s,p,q,h,c,N,D,slope:D===0?null:-N/D,omitted:-N/(2*q),wrongSign:D===0?null:N/D};
}
function box(raw){const{a,b,x}=clean('box',raw),edge=Math.min(a,b)/2,S=a+b,disc=a*a-a*b+b*b,lower=(S-Math.sqrt(disc))/6,upper=(S+Math.sqrt(disc))/6,V=t=>t*(a-2*t)*(b-2*t);
 return {a,b,x,edge,S,disc,lower,upper,V:V(x),maximum:V(lower),dV:a*b-4*S*x+12*x*x,wrongDV:a*b-2*S*x+12*x*x,wrongDisc:4*S*S-48*a*b,second:24*lower-4*S};
}
function fractions(raw){const{a,d,m,n,s,l}=clean('fractions',raw),b=a+d,q=s*n,A=(q-m*a)/d,B=(m*b-q)/d,logA=Math.log((l+a)/a),logB=Math.log((l+b)/b),value=A*logA+B*logB;
 return {a,b,d,m,n,s,q,l,A,B,value,wrongSign:-A*logA+B*logB,wrongLower:A*Math.log(l+a)+B*Math.log(l+b)};
}
function expRemainder(t){if(Math.abs(t)>.2)return Math.expm1(t)-t;let term=t*t/2,sum=term;for(let n=3;n<=14;n++){term*=t/n;sum+=term}return sum}
function taylorValue(a,b,s,x){if(x===0)return null;const t=a*x;return (expRemainder(t)+(s===1?2*t:0))/(x*x)-b}
function taylor(raw){const{a,b,s,h}=clean('taylor',raw),eps=STEPS[h],result=a*a/2-b;
 return {a,b,s,h,eps,finite:s===-1,result:s===-1?result:null,left:taylorValue(a,b,s,-eps),right:taylorValue(a,b,s,eps),wrongFactor:a*a-b,wrongTwice:result};
}
const api={descriptors,STEPS,clean,implicit,box,fractions,taylor,taylorValue};root.MUCalcVisualMath=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
