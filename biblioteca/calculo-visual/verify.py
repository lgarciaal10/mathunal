"""Validate every meaningful UI value combination against independent SymPy formulas."""
from pathlib import Path
import subprocess,json,sympy as sp,math
p=Path(__file__).resolve().parent
code="""const m=require('./math.js');const o={};for(const [id,t] of Object.entries(m.descriptors)){const keys=Object.keys(t.limits);let combos=[{}];for(const k of keys){const [l,h,s]=t.limits[k];const values=[];for(let v=l;v<=h+1e-9;v+=s)values.push(v);combos=combos.flatMap(p=>values.map(v=>({...p,[k]:v})));}o[id]=combos.map(r=>m[id](r));}console.log(JSON.stringify(o))"""
D=json.loads(subprocess.check_output(['node','-e',code],cwd=p,text=True))
x,a,b,c,P,X,L,s=sp.symbols('x a b c P X L s',real=True)
func=(a*x+s*b)**2
df=sp.diff(func,x)
A=x*(P/2-x);dA=sp.diff(A,x);crit=sp.solve(dA,x)[0]
F=sp.integrate(s*(x-c),x)
checks=0
def ck(v,e):
 global checks
 checks+=1
 assert math.isclose(v,float(e),rel_tol=1e-10,abs_tol=1e-9),(v,e)
chain_y=sp.lambdify((a,b,s,x),func,'math')
chain_df=sp.lambdify((a,b,s,x),df,'math')
opt_area=sp.lambdify((P,x),A,'math');opt_df=sp.lambdify((P,x),dA,'math')
opt_crit=sp.lambdify(P,crit,'math');opt_max=sp.lambdify(P,A.subs(x,crit),'math')
integral=sp.lambdify((s,c,x),F,'math')
for r in D['chain']:
 t=[r[k] for k in ['a','b','s','x']]
 ck(r['y'],chain_y(*t));ck(r['slope'],chain_df(*t));ck(r['vertex'],-r['s']*r['b']/r['a'])
 ck(r['slope'],r['a']*r['wrong'])
for r in D['optimization']:
 p0,x0=r['p'],r['x']
 assert 0<=x0<=p0/2
 ck(r['area'],opt_area(p0,x0));ck(r['derivative'],opt_df(p0,x0));ck(r['vertex'],opt_crit(p0));ck(r['maximum'],opt_max(p0));ck(r['wrong'],p0/2+2*x0)
for r in D['area']:
 z,l,sgn=r['c'],r['l'],r['s'];cut=max(0,min(z,l))
 v=integral(sgn,z,l)-integral(sgn,z,0)
 u=abs(integral(sgn,z,cut)-integral(sgn,z,0))+abs(integral(sgn,z,l)-integral(sgn,z,cut))
 ck(r['signed'],v);ck(r['geometric'],u);ck(r['left']+r['right'],v);assert r['geometric']+1e-9>=abs(r['signed'])
for a0 in range(1,5):
 for sign in [-1,1]:
  expr=(x*x+sign*a0*a0)/(x-a0)
  right=sp.limit(expr,x,a0,dir='+');left=sp.limit(expr,x,a0,dir='-')
  if sign==-1:assert right==left==2*a0
  else:assert right==sp.oo and left==-sp.oo
  for r in D['limit']:
   if r['a']!=a0 or r['s']!=sign:continue
   eps=sp.Rational(str(r['epsilon']))
   ck(r['leftValue'],expr.subs(x,a0-eps));ck(r['rightValue'],expr.subs(x,a0+eps))
   assert r['finite']==(sign==-1)
   if sign==-1:ck(r['result'],right)
   else:assert r['result'] is None
print({k:len(v) for k,v in D.items()})
print(checks,'independent numerical checks; 8 analytical one-sided limit pairs')
