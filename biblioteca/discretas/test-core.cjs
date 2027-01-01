const assert=require('node:assert/strict'),C=require('./core.js'),D=require('./content.js');let n=0;const ck=(a,b)=>{assert.deepEqual(a,b);n++};
for(let mask=0;mask<64;mask++)for(let mask2=0;mask2<64;mask2++){
 const a=Array.from({length:6},(_,i)=>i+1).filter((_,i)=>mask&(1<<i)),b=Array.from({length:6},(_,i)=>i+1).filter((_,i)=>mask2&(1<<i)),r=C.sets(a,b);ck(r.union.length,a.length+b.length-r.inter.length);ck(r.diff.length,a.length-r.inter.length);ck(r.sym.length,r.union.length-r.inter.length);ck(r.union,[...new Set([...a,...b])].sort((x,y)=>x-y));
}
let f=n=>{let r=1;for(let x=2;x<=n;x++)r*=x;return r};
for(let n=1;n<=12;n++)for(let r=1;r<=12;r++){ck(C.counting(n,r,true,true),n**r);if(r<=n){ck(C.counting(n,r,true,false),f(n)/f(n-r));ck(C.counting(n,r,false,false),f(n)/f(r)/f(n-r));}}
for(const [op,count] of Object.entries({and:1,or:3,imp:3,iff:2,xor:2}))ck(C.truth(op).filter(x=>x.r).length,count);
const s=C.clean({v:1,selected:'__proto__',current:'fake',answers:{fake:0,[D.items[0].id]:8}},D.items);ck(s.selected,'all');ck(Object.keys(s.answers).length,0);
for(const q of D.items){s.answers[q.id]=q.key}
ck(C.score(D.items,s),{correct:30,wrong:0,skipped:0,total:30,answered:30});
s.answers[D.items[0].id]='skip';s.answers[D.items[1].id]=(D.items[1].key+1)%4;ck(C.score(D.items,s),{correct:28,wrong:1,skipped:1,total:30,answered:30});
// Truth of p → q depends on both values, not on p being true alone.
const imp=D.items.find(q=>q.id==='dis-logica-01'),tt=imp.options.find(o=>o.value==='TT');
ck(imp.options[imp.key].value,'TF');
ck(tt.why.es,'En esta fila el consecuente también es verdadero; por eso la implicación es verdadera.');
ck(tt.why.en,'In this row the consequent is also true, so the implication is true.');
for(const [p,q,r] of [[true,true,true],[true,false,false],[false,true,true],[false,false,true]])ck(C.truth('imp').find(x=>x.p===p&&x.q===q).r,r);
console.log(n,'core assertions')
