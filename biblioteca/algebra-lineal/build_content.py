from pathlib import Path
import json
p=Path(__file__).resolve().parent
def pair(x):
    return dict(zip(('es','en'),x))
def val(s):
    a=s.split('~');return pair(a if len(a)==2 else [s,s])
topics=[]
for row in json.loads((p/'lessons.json').read_text()):
    topics.append({k:pair(v) if isinstance(v,list) and k!='steps' else [pair(s) for s in v] if k=='steps' else v for k,v in row.items()})
items=[]; counts={}
for line in (p/'questions.tsv').read_text().splitlines():
    f=line.split('|');assert len(f)==15,(len(f),line);t=f[0];counts[t]=counts.get(t,0)+1
    # deterministic rotation, ensures every answer letter six times
    opts=[{'text':val(f[3+i]),'why':pair(f[7+2*i:9+2*i])} for i in range(4)]
    key=len(items)%4;opts=opts[-key:]+opts[:-key] if key else opts
    items.append({'id':f'lin-{t}-{counts[t]:02d}','topic':t,'stem':pair(f[1:3]),'options':opts,'key':key})
assert len(items)==24 and all(v==4 for v in counts.values())
(p/'content.js').write_text('/* Original MathUNAL free material. Rebuild: python build_content.py */\n(function(root){const data='+json.dumps(dict(topics=topics,items=items),ensure_ascii=False,separators=(',',':'))+';root.MULinearData=data;if(typeof module!=="undefined")module.exports=data;})(globalThis);\n')
