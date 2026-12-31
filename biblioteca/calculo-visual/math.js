/* Original MathUNAL problems, v2: pure controlled university-level models. */
(function(root){
'use strict';
const descriptors={
 implicit:{defaults:{k:1,s:1,p:1,q:2},limits:{k:[.5,1.5,.5],s:[-1,1,2],p:[-3,3,.5],q:[1,3,.5]}},
 box:{defaults:{a:30,b:20,x:4},limits:{a:[16,36,2],b:[12,30,2],x:[0,18,.25]}},
 fractions:{defaults:{a:1,d:2,m:3,n:2,s:1,l:3},limits:{a:[1,3,1],d:[1,3,1],m:[1,5,1],n:[1,5,1],s:[-1,1,2],l:[1,6,.5]}},
 taylor:{defaults:{a:2,b:3,s:-1,h:1},limits:{a:[1,4,1],b:[0,5,1],s:[-1,1,2],h:[0,3,1]}},
 parts:{defaults:{a:1,b:1,s:1,l:3},limits:{a:[.5,2,.5],b:[.5,2,.5],s:[-1,1,2],l:[.5,4,.5]}},
 improper:{defaults:{m:2,n:1,s:1,p:2,cut:2},limits:{m:[1,3,1],n:[1,3,1],s:[-1,1,2],p:[.5,4,.5],cut:[0,5,1]}},
 ode:{defaults:{k:1,b:-1,c:2,y0:1,t:2},limits:{k:[.5,2,.5],b:[-3,2,.5],c:[1,4,1],y0:[-2,3,1],t:[0,4,.25]}},
 lagrange:{defaults:{a:3,b:1,s:1,c:2,r:2,theta:30},limits:{a:[1,4,1],b:[1,4,1],s:[-1,1,2],c:[-3,3,1],r:[1,3,1],theta:[0,360,10]}},
 ode2:{defaults:{r:1,b:1,c:2,y0:1,v0:0,t:2},limits:{r:[-1,1,.5],b:[-2,2,.5],c:[1,3,1],y0:[-1,2,1],v0:[-1,2,1],t:[0,3,.25]}},
 rational:{defaults:{a:1,d:2,m:2,n:1,s:1,l:2},limits:{a:[1,3,1],d:[1,3,1],m:[1,3,1],n:[1,3,1],s:[-1,1,2],l:[.5,3,.5]}}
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
/* Analytic extension. No division by zero: confluent cases use their exact limit. */
const CUTS=[2,5,10,25,50,100];
function parts(raw){const{a,b,s,l}=clean('parts',raw),k=s*a,den=k*k+b*b,badDen=k*k-b*b,F=x=>Math.exp(k*x)*(k*Math.cos(b*x)+b*Math.sin(b*x))/den;
 return {a,b,s,l,k,den,badDen,F0:F(0),FL:F(l),value:F(l)-F(0),wrongSign:badDen===0?null:(Math.exp(k*l)*(k*Math.cos(b*l)+b*Math.sin(b*l))-k)/badDen,wrongBound:F(l)};
}
function powerIntegral(exponent,R){return exponent===0?Math.log(R):Math.expm1(exponent*Math.log(R))/exponent}
function improperValue(m,q,p,R){return m*powerIntegral(2-p,R)+q*powerIntegral(1-p,R)}
function improper(raw){const{m,n,s,p,cut}=clean('improper',raw),q=s*n,R=CUTS[cut],finite=p>2,value=improperValue(m,q,p,R);
 return{m,n,s,p,cut,q,R,finite,value,limit:finite?m/(p-2)+q/(p-1):null,wrongExponent:improperValue(m,q,p+1,R),wrongLimit:p>1?m/(p-1)+q/p:null,formal:p===1||p===2?null:m/(p-2)+q/(p-1)};
}
function phi(d,t){return d===0?t:Math.expm1(d*t)/d}
function odeValue(k,b,c,y0,t){return Math.exp(-k*t)*(y0+c*phi(k+b,t))}
function ode(raw){const{k,b,c,y0,t}=clean('ode',raw),d=k+b,value=odeValue(k,b,c,y0,t);
 return{k,b,c,y0,t,d,resonant:d===0,value,derivative:c*Math.exp(b*t)-k*value,wrongFactor:Math.exp(-k*t)*(y0+c*phi(b,t)),wrongInitial:odeValue(k,b,c,0,t)};
}
function lagValue(a,q,c,r,theta){const t=theta*Math.PI/180,u=Math.cos(t),v=Math.sin(t);return r*r*(a*u*u+q*v*v+c*u*v)}
function lagrange(raw){const{a,b,s,c,r,theta}=clean('lagrange',raw),q=s*b,D=(a-q)**2+c*c,delta=Math.sqrt(D),max=(a+q+delta)/2,min=(a+q-delta)/2,degenerate=D===0,ang=degenerate?null:((Math.atan2(c,a-q)*90/Math.PI)%360+360)%360,badD=(a-q)**2-c*c;
 return{a,b,s,c,r,theta,q,D,degenerate,max,min,maxValue:r*r*max,minValue:r*r*min,angleMax:ang,angleMin:ang===null?null:(ang+90)%360,value:lagValue(a,q,c,r,theta),wrongMax:r*r*Math.max(a,q),wrongMin:r*r*Math.min(a,q),badD,wrongDetMax:badD<0?null:r*r*(a+q+Math.sqrt(badD))/2,wrongDetMin:badD<0?null:r*r*(a+q-Math.sqrt(badD))/2};
}
/* Second-order repeated-root operator, and repeated-pole rational integral. */
function psi(d,t){if(d===0)return t*t/2;return expRemainder(d*t)/(d*d)}
function ode2Value(r,b,c,y0,v0,t){return Math.exp(r*t)*(y0+(v0-r*y0)*t+c*psi(b-r,t))}
function ode2(raw){const{r,b,c,y0,v0,t}=clean('ode2',raw),d=b-r,u1=v0-r*y0,u2=c*psi(d,t),factor=Math.exp(r*t),value=ode2Value(r,b,c,y0,v0,t),badPower=factor*(y0+u1*t+(d===0?0:c*expRemainder(d*t)));
 return {r,b,c,y0,v0,t,d,resonant:d===0,u1,u2,value,derivative:r*value+factor*(u1+c*phi(d,t)),wrongPower:badPower,wrongInitial:factor*(y0+v0*t+u2),residualWrong:d===0?0:c*d*d*Math.exp(b*t)};
}
function rationalValue(a,b,m,q,L){const d=b-a,B=(q-m*a)/d,C=(q-m*b)/(d*d),A=-C,la=Math.log((L+a)/a),lb=Math.log((L+b)/b),rep=1/a-1/(L+a);return {A,B,C,la,lb,rep,value:A*la+B*rep+C*lb}}
function rational(raw){const{a,d,m,n,s,l}=clean('rational',raw),b=a+d,q=s*n,z=rationalValue(a,b,m,q,l);return {a,b,d,m,n,s,q,l,...z,wrongPower:z.A*z.la-z.B*z.rep+z.C*z.lb,wrongCoefficient:z.A*z.la+z.B*z.rep-z.C*z.lb}}
const api={descriptors,STEPS,CUTS,clean,implicit,box,fractions,taylor,taylorValue,parts,powerIntegral,improper,improperValue,phi,ode,odeValue,lagrange,lagValue,psi,ode2,ode2Value,rational,rationalValue};root.MUCalcVisualMath=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
