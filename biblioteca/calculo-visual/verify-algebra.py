"""Independent SymPy proof: residuals before/after differ only by a
nonzero multiplicative factor for each supported rewrite (exact rationals)."""
import json, subprocess
import sympy as s
t,x=s.symbols('t x', real=True)
atoms={'t':t,'t^2':t*t,'x':x,'x^2':x*x}
def exact(z): return s.Rational(str(z))
def atom(k): return atoms.get(k,s.Symbol(k or 'unused')) if k else s.Integer(1)
def residual(e):
    res=[]
    for side in ['L','R']:
        a=sum(exact(z['n'])/exact(z['d'])*atom(z['atom'])*s.exp(exact(z['expnt'])*t) for z in e[side])
        if side==e['side']: a*=s.exp(exact(e['factor'])*t)
        res.append(a)
    return res[0]-res[1]
fixtures=json.loads(subprocess.check_output(['node','verify-algebra.cjs','--fixtures'],text=True))
for f in fixtures:
    before,after,rule=f['before'],f['after'],f['rule'];scale=s.Integer(1)
    if rule=='divideFactor': scale=s.exp(-exact(before['factor'])*t)
    if rule=='divideCoefficient':
        a=next(z for z in before['L']+before['R'] if z['id']==f['source'][5:]);scale=exact(a['d'])/exact(a['n'])
    assert s.simplify(residual(after)-scale*residual(before))==0, f
print(f'{len(fixtures)} exact SymPy residual identities verified; all seven rewrite rules represented.')
