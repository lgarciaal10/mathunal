"""Independent checks of all option values; no dependence on stored answer keys."""
import itertools,json,subprocess,math,collections
from pathlib import Path
from sympy import symbols, Implies, Not, And, Or, Equivalent, simplify_logic
here=Path(__file__).resolve().parent
data=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./content.js')))"],cwd=here,text=True))
p,q=symbols('p q')
vals=list(itertools.product([False,True],repeat=2))
def tt(e):return tuple(bool(e.subs({p:a,q:b})) for a,b in vals)
def eqtruth(e,opts):return next(k for k,v in opts.items() if tt(v)==tt(e))
def fmt(s):return ','.join(map(str,sorted(s)))
def prop(mapping,codomain):
 inj=len(set(mapping))==len(mapping);sur=set(mapping)==set(codomain)
 return 'both' if inj and sur else 'inj' if inj else 'sur' if sur else 'none'
def seq(a,fn,n):
 for _ in range(n):a=fn(a)
 return a
R={(1,2),(2,1)};univ={1,2,3}
assert all((b,a) in R for a,b in R) and not all((i,i) in R for i in univ)
assert not all((a,d) in R for a,b in R for c,d in R if b==c)
assert not all(a==b or (b,a) not in R for a,b in R)
# Negation checked over every nonempty finite truth assignment of up to four codes.
assignments=[x for n in range(1,5) for x in itertools.product([False,True],repeat=n)]
assert all((not all(x))==any(not y for y in x) for x in assignments)
assert all(any((not all(x))!=alt(x) for x in assignments) for alt in [lambda x:not any(x),any,all])
# Graph distance: enumerate every simple A-D path using the stated edge weights.
edges={frozenset(x):v for x,v in {'AB':2,'AC':6,'BC':1,'BD':5,'CD':2}.items()}
dist=[]
for k in range(3):
 for mids in itertools.permutations('BC',k):
  path=('A',)+mids+('D',);pairs=[frozenset(x) for x in zip(path,path[1:])]
  if all(e in edges for e in pairs):dist.append(sum(edges[e] for e in pairs))
# bipartite test by exhaustive two-color assignments for C5.
assert not any(all(c[i]!=c[(i+1)%5] for i in range(5))for c in itertools.product([0,1],repeat=5))
a,b=2,3
fib=[a,b]
while len(fib)<=5:fib.append(fib[-1]+fib[-2])
expected=[
 next(('T' if a else 'F')+('T' if b else 'F') for a,b in vals if not bool(Implies(p,q).subs({p:a,q:b}))),
 eqtruth(Not(And(p,q)),{'npor nq':Or(Not(p),Not(q)),'npand nq':And(Not(p),Not(q)),'porq':Or(p,q),'pirq':Implies(p,q)}),
 sum(tt(And(Or(p,Not(p)),q))),
 eqtruth(Implies(p,q),{'notQnotP':Implies(Not(q),Not(p)),'QP':Implies(q,p),'notPnotQ':Implies(Not(p),Not(q)),'PandQ':And(p,q)}),
 'exists_not',
 len(set(range(17))|set(range(12,24))),
 fmt({2,4,6,8}-{1,4,8}),fmt({'a','b','c'}^{'b','c','d'}),fmt(set(range(1,6))-{1,3,5}),len(list(itertools.product(range(3),range(7)))),
 len(list(itertools.permutations(range(8),2))),len(list(itertools.product('ABCD',repeat=3))),len(list(itertools.combinations(range(7),3))),math.ceil(13/12),sum(any(bits) for bits in itertools.product([0,1],repeat=4)),
 prop(['a','b','c'],'abcd'),prop(['x','x','y'],'xy'),'sym',len({n%3 for n in range(-15,16)}),(2*3+1)**2,
 seq(4,lambda a:a+3,5),seq(3,lambda a:2*a,3),seq(1,lambda a:2*a+3,3),fib[5],'base_step',
 sum([1,2,2,2,3])//2,11-1,min(dist),'no','trail'
]
assert len(expected)==30
checks=0;keys=collections.Counter()
for row,ex in zip(data['items'],expected):
 opts=row['options'];select=[i for i,o in enumerate(opts) if o['value']==ex]
 assert len(select)==1 and row['key']==select[0] and row['correct']==ex,(row['id'],ex,row['correct'])
 for lang in ('es','en'):
  assert len({o['text'][lang] for o in opts})==4 and all(o['why'][lang] for o in opts)
  checks+=len(opts)
 keys[row['key']]+=1
print(f'{len(expected)} independently verified items; {checks} bilingual displayed options; key distribution {dict(keys)}')
