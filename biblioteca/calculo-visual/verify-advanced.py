"""Independent derivation and exhaustive parameter checks for the four V3 additions."""
import math,json,subprocess,sympy as S,numpy as np
from pathlib import Path
p=Path(__file__).resolve().parent
code="""const M=require('./math.js');const o={};for(const id of ['parts','improper','ode','lagrange']){let combos=[{}];for(const [key,[lo,hi,step]] of Object.entries(M.descriptors[id].limits)){const v=[];for(let n=lo;n<=hi+1e-9;n+=step)v.push(n);combos=combos.flatMap(r=>v.map(n=>({...r,[key]:n})));}o[id]=combos.map(M[id]);}console.log(JSON.stringify(o))"""
D=json.loads(subprocess.check_output(['node','-e',code],cwd=p,text=True))
x,k,b,c,y0,t,a,q,pow_,R=S.symbols('x k b c y0 t a q p R',real=True)
f=S.exp(k*x)*S.cos(b*x)
F=S.exp(k*x)*(k*S.cos(b*x)+b*S.sin(b*x))/(k*k+b*b)
assert S.simplify(S.diff(F,x)-f)==0
Fbad=S.exp(k*x)*(k*S.cos(b*x)+b*S.sin(b*x))/(k*k-b*b)
assert S.simplify(S.diff(Fbad,x)-(k*k+b*b)/(k*k-b*b)*f)==0
I=S.lambdify((k,b,x),F-F.subs(x,0),'math');Ffun=S.lambdify((k,b,x),F,'math')
Y=S.exp(-k*t)*(y0+c*(S.exp((b+k)*t)-1)/(b+k))
assert S.simplify(S.diff(Y,t)+k*Y-c*S.exp(b*t))==0
assert S.simplify(Y.subs(t,0)-y0)==0
res=S.exp(-k*t)*(y0+c*t)
assert S.simplify(S.diff(res,t)+k*res-c*S.exp(-k*t))==0
Yfun=S.lambdify((k,b,c,y0,t),Y,'math');resfun=S.lambdify((k,c,y0,t),res,'math')
dYfun=S.lambdify((k,b,c,y0,t),S.diff(Y,t),'math');dresfun=S.lambdify((k,c,y0,t),S.diff(res,t),'math')
# Explicit SymPy definite integrals for all eight exponents, plus shifted error cases.
lookup={}
for P in [S.Rational(i,2) for i in range(1,11)]:
 e1=S.integrate(x**(1-P),(x,1,R));e2=S.integrate(x**(-P),(x,1,R))
 lookup[float(P)]=(S.lambdify(R,e1,'math'),S.lambdify(R,e2,'math'),S.limit(e1,R,S.oo),S.limit(e2,R,S.oo))
checks=0
def ck(v,e):
 global checks
 checks+=1
 assert math.isclose(v,float(e),rel_tol=1e-9,abs_tol=1e-9),(v,e)
singular=0;resonances=0;double=0
for r in D['parts']:
 K,B,L=r['k'],r['b'],r['l']
 ck(r['value'],I(K,B,L));ck(r['F0'],Ffun(K,B,0));ck(r['FL'],Ffun(K,B,L));ck(r['wrongBound'],Ffun(K,B,L))
 if K*K==B*B:assert r['wrongSign'] is None;singular+=1
 else:ck(r['wrongSign'],I(K,B,L)*(K*K+B*B)/(K*K-B*B))
for r in D['improper']:
 P,m,Q,R0=r['p'],r['m'],r['q'],r['R'];f1,f2,l1,l2=lookup[P];e1,e2,j1,j2=lookup[P+1]
 ck(r['value'],m*f1(R0)+Q*f2(R0));ck(r['wrongExponent'],m*e1(R0)+Q*e2(R0));assert r['finite']==(l1!=S.oo)
 if l1==S.oo:assert r['limit'] is None
 else:ck(r['limit'],m*l1+Q*l2)
 if j1==S.oo:assert r['wrongLimit'] is None
 else:ck(r['wrongLimit'],m*j1+Q*j2)
 if P in [1,2]:assert r['formal'] is None
 else:ck(r['formal'],m/(P-2)+Q/(P-1))
for r in D['ode']:
 K,B,C,Y0,T=[r[z] for z in ['k','b','c','y0','t']]
 if B+K==0:ck(r['value'],resfun(K,C,Y0,T));ck(r['derivative'],dresfun(K,C,Y0,T));resonances+=1
 else:ck(r['value'],Yfun(K,B,C,Y0,T));ck(r['derivative'],dYfun(K,B,C,Y0,T))
 # Wrong factor solves the modified IVP with forcing exponent b-k; wrong initial with y0=0.
 BB=B-K;E=resfun(K,C,Y0,T) if K+BB==0 else Yfun(K,BB,C,Y0,T)
 ck(r['wrongFactor'],E);ck(r['wrongInitial'],resfun(K,C,0,T) if K+B==0 else Yfun(K,B,C,0,T))
 assert r['resonant']==(K+B==0)
# Independent symmetric eigenvalue solver for each coefficient tuple, then Rayleigh quotient and direction.
cache={}
for r in D['lagrange']:
 A,Q,C,R0,T=[r[z] for z in ['a','q','c','r','theta']]
 key=(A,Q,C)
 if key not in cache:cache[key]=np.linalg.eigvalsh(np.array([[A,C/2],[C/2,Q]],dtype=float))
 lo,hi=cache[key];ck(r['min'],lo);ck(r['max'],hi);ck(r['minValue'],lo*R0*R0);ck(r['maxValue'],hi*R0*R0)
 v=np.array([math.cos(math.radians(T)),math.sin(math.radians(T))])*R0;mat=np.array([[A,C/2],[C/2,Q]],dtype=float)
 ck(r['value'],v@mat@v)
 if A==Q and C==0:assert r['degenerate'] and r['angleMax'] is None;double+=1
 else:
  for name,e in [('angleMax',hi),('angleMin',lo)]:
   u=np.array([math.cos(math.radians(r[name])),math.sin(math.radians(r[name]))]);ck(u@mat@u,e)
 ck(r['wrongMax'],R0*R0*max(A,Q));ck(r['wrongMin'],R0*R0*min(A,Q))
 if r['badD']<0:assert r['wrongDetMax'] is None
 else:
  # Explicit check of roots of the erroneous characteristic polynomial.
  bad=np.roots([1,-(A+Q),A*Q+C*C/4])
  # np.roots may add tiny numerical imaginary parts at repeated roots.
  if max(abs(z.imag) for z in bad)<1e-6:
   ck(r['wrongDetMax'],R0*R0*max(z.real for z in bad));ck(r['wrongDetMin'],R0*R0*min(z.real for z in bad))
print({k:len(v) for k,v in D.items()})
print(checks,'independent numerical assertions;',singular,'false zero-denominator cases;',resonances,'resonant ODE cases;',double,'repeated eigenvalue cases')
print('Symbolic identities: integration by parts primitive and wrong derivative; power integrals and improper limits; ODE solution, initial condition and resonance.')
