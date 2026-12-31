"""Independently check valid parameter combinations and common mistake models via SymPy."""
from pathlib import Path
import subprocess,json,math,sympy as S
p=Path(__file__).resolve().parent
code="""const m=require('./math.js');const o={};for(const [id,t] of Object.entries(m.descriptors).filter(([id])=>['implicit','box','fractions','taylor'].includes(id))){const keys=Object.keys(t.limits);let combos=[{}];for(const k of keys){const [l,h,s]=t.limits[k];const vals=[];for(let v=l;v<=h+1e-9;v+=s)vals.push(v);combos=combos.flatMap(p=>vals.map(v=>({...p,[k]:v})));}if(id==='fractions')combos=combos.filter((_,i)=>i%1===0);o[id]=combos.map(r=>m[id](r));}console.log(JSON.stringify(o))"""
D=json.loads(subprocess.check_output(['node','-e',code],cwd=p,text=True))
x,y,z,h,a,b,m,q,L=S.symbols('x y z h a b m q L',real=True)
F=x*x+h*x*y+y*y;N=S.diff(F,x);Den=S.diff(F,y)
V=x*(a-2*x)*(b-2*x);dV=S.diff(V,x);ddd=S.diff(dV,x)
Vp=S.lambdify((a,b,x),V,'math');DV=S.lambdify((a,b,x),dV,'math');DD=S.lambdify((a,b,x),ddd,'math')
AA,BB=S.symbols('AA BB');coef=S.solve([AA+BB-m,b*AA+a*BB-q],(AA,BB));coeff=S.lambdify((a,b,m,q),(coef[AA],coef[BB]),'math')
G=coef[AA]*S.log(x+a)+coef[BB]*S.log(x+b);Gfn=S.lambdify((a,b,m,q,x),G,'math')
assert S.simplify(S.diff(G,x)-(m*x+q)/((x+a)*(x+b)))==0
checks=0
def ck(v,e,tol=1e-9):
 global checks
 checks+=1
 assert math.isclose(v,float(e),rel_tol=tol,abs_tol=tol),(v,e)
nulls=0
for r in D['implicit']:
 p0,q0,h0=r['p'],r['q'],r['h']
 ck(r['c'],F.subs({x:p0,y:q0,h:h0}));ck(r['N'],N.subs({x:p0,y:q0,h:h0}));ck(r['D'],Den.subs({x:p0,y:q0,h:h0}))
 if r['D']==0:assert r['slope'] is None and r['N']!=0;nulls+=1
 else:ck(r['slope'], -float(N.subs({x:p0,y:q0,h:h0}))/float(Den.subs({x:p0,y:q0,h:h0})))
 ck(r['omitted'],-r['N']/(2*q0))
for r in D['box']:
 a0,b0,x0=r['a'],r['b'],r['x'];u,v=r['lower'],r['upper'];edge=min(a0,b0)/2
 assert 0<=x0<=edge and 0<u<edge and v>=edge-1e-10
 ck(r['V'],Vp(a0,b0,x0));ck(r['dV'],DV(a0,b0,x0));ck(DV(a0,b0,u),0);ck(DV(a0,b0,v),0)
 ck(r['maximum'],Vp(a0,b0,u));ck(r['second'],DD(a0,b0,u));assert r['second']<0 and r['wrongDisc']<0
 ck(Vp(a0,b0,edge),0)
for r in D['fractions']:
 a0,b0,m0,q0,l=r['a'],r['b'],r['m'],r['q'],r['l'];u,v=coeff(a0,b0,m0,q0)
 ck(r['A'],u);ck(r['B'],v);ck(r['A']+r['B'],m0);ck(r['A']*b0+r['B']*a0,q0)
 ck(r['value'],Gfn(a0,b0,m0,q0,l)-Gfn(a0,b0,m0,q0,0))
 ck(r['wrongSign'],-u*math.log((l+a0)/a0)+v*math.log((l+b0)/b0))
 ck(r['wrongLower'],Gfn(a0,b0,m0,q0,l))
# Taylor expansion independently checked symbolically for all a,b,sign choices.
pairs=0
for a0 in range(1,5):
 for b0 in range(6):
  for sg in [-1,1]:
   f=(S.exp(a0*x)-1+sg*a0*x-b0*x*x)/x**2
   left=S.limit(f,x,0,dir='-');right=S.limit(f,x,0,dir='+');pairs+=1
   assert (left==right==S.Rational(a0*a0,2)-b0) if sg==-1 else (left==-S.oo and right==S.oo)
   for r in D['taylor']:
    if [r['a'],r['b'],r['s']]!=[a0,b0,sg]:continue
    e=S.Rational(str(r['eps']))
    ck(r['left'],f.subs(x,-e).evalf(40),2e-9);ck(r['right'],f.subs(x,e).evalf(40),2e-9)
    assert r['finite']==(sg==-1)
    if sg==-1:ck(r['result'],left)
    else:assert r['result'] is None
print({k:len(v) for k,v in D.items()})
print(checks,'numerical comparisons;',pairs,'symbolic pairs of one-sided limits;',nulls,'vertical tangent cases')
