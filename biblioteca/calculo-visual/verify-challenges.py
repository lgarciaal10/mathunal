"""Independently verify repeated root ODE and repeated-pole substitution."""
from pathlib import Path
import subprocess,json,math,sympy as S
p=Path(__file__).resolve().parent
code="""const M=require('./math.js'),o={};for(const id of ['ode2','rational']){let combos=[{}];for(const [key,[lo,hi,step]] of Object.entries(M.descriptors[id].limits)){const v=[];for(let n=lo;n<=hi+1e-9;n+=step)v.push(n);combos=combos.flatMap(r=>v.map(n=>({...r,[key]:n})));}o[id]=combos.map(M[id]);}console.log(JSON.stringify(o))"""
D=json.loads(subprocess.check_output(['node','-e',code],cwd=p,text=True))
t,r,b,c,y0,v0,u,a,m,q,L=S.symbols('t r b c y0 v0 u a m q L',real=True)
d=b-r
Y=S.exp(r*t)*(y0+(v0-r*y0)*t+c*(S.exp(d*t)-1-d*t)/d**2)
Y0=S.exp(r*t)*(y0+(v0-r*y0)*t+c*t*t/2)
op=lambda y:S.diff(y,t,2)-2*r*S.diff(y,t)+r*r*y
assert S.simplify(op(Y)-c*S.exp(b*t))==0
assert S.simplify(op(Y0)-c*S.exp(r*t))==0
for f in [Y,Y0]:
 assert S.simplify(f.subs(t,0)-y0)==0 and S.simplify(S.diff(f,t).subs(t,0)-v0)==0
Yfn=S.lambdify((r,b,c,y0,v0,t),Y,'math')
YR=S.lambdify((r,c,y0,v0,t),Y0,'math')
Yd=S.lambdify((r,b,c,y0,v0,t),S.diff(Y,t),'math')
YRd=S.lambdify((r,c,y0,v0,t),S.diff(Y0,t),'math')
aa,bb,cc=S.symbols('A B C')
coef=S.solve(S.Poly(S.expand(aa*(u+a)*(u+b)+bb*(u+b)+cc*(u+a)**2-(m*u+q)),u).coeffs(),(aa,bb,cc))
A,B,C=coef[aa],coef[bb],coef[cc]
F=A*S.log(u+a)-B/(u+a)+C*S.log(u+b)
assert S.simplify(S.diff(F,u)-(m*u+q)/((u+a)**2*(u+b)))==0
assert S.simplify(S.diff(F+2*B/(u+a),u)-(A/(u+a)-B/(u+a)**2+C/(u+b)))==0
Cfn=S.lambdify((a,b,m,q),(A,B,C),'math');Ifn=S.lambdify((a,b,m,q,L),F.subs(u,L)-F.subs(u,0),'math')
checks=0;res=0;zeroB=0;zeroC=0
def ck(v,e):
 global checks
 checks+=1
 assert math.isclose(v,float(e),rel_tol=1e-9,abs_tol=1e-9),(v,e)
for z in D['ode2']:
 R,Bb,Cc,Y00,V00,T=[z[k] for k in ['r','b','c','y0','v0','t']];D0=Bb-R
 if D0==0:
  ck(z['value'],YR(R,Cc,Y00,V00,T));ck(z['derivative'],YRd(R,Cc,Y00,V00,T));res+=1
  ck(z['wrongPower'],YR(R,0,Y00,V00,T));ck(z['residualWrong'],0);ck(z['wrongInitial'],YR(R,Cc,Y00,V00+R*Y00,T))
 else:
  ck(z['value'],Yfn(R,Bb,Cc,Y00,V00,T));ck(z['derivative'],Yd(R,Bb,Cc,Y00,V00,T));ck(z['wrongPower'],Yfn(R,Bb,Cc*D0*D0,Y00,V00,T));ck(z['residualWrong'],Cc*D0*D0*math.exp(Bb*T));ck(z['wrongInitial'],Yfn(R,Bb,Cc,Y00,V00+R*Y00,T))
for z in D['rational']:
 a0,b0,m0,q0,L0=[z[k] for k in ['a','b','m','q','l']]
 Aa,Bb,Cc=Cfn(a0,b0,m0,q0)
 ck(z['A'],Aa);ck(z['B'],Bb);ck(z['C'],Cc)
 ck(z['A']+z['C'],0);ck(z['A']*(a0+b0)+z['B']+2*a0*z['C'],m0);ck(z['A']*a0*b0+z['B']*b0+a0*a0*z['C'],q0)
 I=Ifn(a0,b0,m0,q0,L0);ck(z['value'],I);ck(z['wrongPower'],I-2*Bb*(1/a0-1/(L0+a0)));ck(z['wrongCoefficient'],I-2*Cc*math.log((L0+b0)/b0))
 zeroB+=Bb==0;zeroC+=Cc==0
print({k:len(v) for k,v in D.items()});print(checks,'independent comparisons;',res,'repeated-root resonance cases;',zeroB,'zero repeated-pole coefficients;',zeroC,'zero simple-pole coefficients')
print('Symbolic verification: both ODE branches and initial conditions; exact partial fraction identity and antiderivative.')
