from pathlib import Path
import subprocess,json,ast,collections
import sympy as s
p=Path(__file__).parent
D=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./content.js")))'],cwd=p,text=True))
M=s.Matrix
x,y,k,t=s.symbols('x y k t')
# Independent calculations, using the literal mathematical data from the stems, not the answer index.
expected=[
 M([3,-2]).dot(M([4,5])),
 M([-3,4,12]).norm(),
 tuple(M([2,0])*(M([5,1]).dot(M([2,0]))/M([2,0]).dot(M([2,0])))),
 s.solve(M([2,k,1]).dot(M([3,-2,4])),k)[0],
 M([[4,-2],[3,1]]).det(),
 (M([[2,1],[0,-3]])*M([[1,4],[-2,5]]))[0,1],
 M([[3,1],[2,1]]).inv()[1,0],
 s.solve(M([[t,6],[2,4]]).det(),t)[0],
 s.solve([2*x+y-8,x-y-1],(x,y))[x],
 len(s.linsolve([x+3*y-4,2*x+6*y-9],(x,y))),
 s.solve(2*7-k,k)[0],
 4-3,
 M([[1,2,3],[2,4,6],[0,1,1]]).rank(),
 5-3,
 len(M([[1,-2,1]]).nullspace()),
 s.solve(M([[3,k],[-1,2]]).det(),k)[0],
 tuple(M([[2,-1],[1,3]])*M([2,-1])),
 abs(M([[2,-1],[1,3]]).det()),
 M([[1,2],[0,0]]).rank(),
 tuple(M([[0,-1],[1,0]])*M([[1,1],[0,1]])*M([2,3])),
 max(M([[4,2],[0,-1]]).eigenvals()),
 (M([[2,1],[1,2]])*M([1,1]))[0],
 M([[5,0],[0,-2]]).det(),
 len((M([[2,1],[0,2]])-2*s.eye(2)).nullspace())
]
def read(v):
 if v in ['Infinitas','Infinitely many']:return s.oo
 v=v.replace('−','-')
 if v.startswith('('):return tuple(s.Integer(n) for n in ast.literal_eval(v))
 return s.Integer(v)
assert len(D['items'])==len(expected)==24
counts=collections.Counter()
for q,w in zip(D['items'],expected):
 assert q['stem']['es'] and q['stem']['en']
 for lo in ['es','en']:
  opts=[read(o['text'][lo]) for o in q['options']]
  assert len(set(opts))==4,(q['id'],lo,opts)
  hits=[i for i,o in enumerate(opts) if o==w]
  assert hits==[q['key']],(q['id'],lo,w,opts)
  assert all(o['why'][lo] for o in q['options'])
 counts[q['key']]+=1
 print(q['id'],str(w))
assert counts=={0:6,1:6,2:6,3:6}
print('24/24 independientes; 192 opciones comprobadas ES/EN; 6 claves por letra.')
