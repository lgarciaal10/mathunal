const A=require('./algebra-moves'),R=require('./algebra-result'),M=require('./math'),assert=require('node:assert/strict');
const stations=[['ode2','ode2'],['ode2','ode2-reduce'],['implicit','implicit'],['fractions','fractions'],['rational','rational'],['taylor','taylor']];
let checks=0,inputs=0,transforms=0,vertical=0,changedSides=0;const ck=(x,m)=>{checks++;assert(x,m)};
function states(id){let out=[{...M.descriptors[id].defaults}];for(const [k,[a,b,step]] of Object.entries(M.descriptors[id].limits)){if(k==='l')continue;let arr=[];for(let x=a;x<=b+1e-9;x+=step)for(const s of out)arr.push({...s,[k]:x});out=arr}return out}
let seed=78234;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(const [id,k] of stations)for(const state of states(id)){
 const m=M[id](state),c=R.context(k,m),init=A.initial(k,m);let e=init;inputs++;
 let v=R.solve(e,c);ck(v.ok,k+' initial '+JSON.stringify(state));if(c.vertical){vertical++;ck(v.kind==='none'&&v.value===null,'vertical')}else{ck(v.kind==='finite','finite');ck(Math.abs(v.value-c.expected)<1e-9*Math.max(1,Math.abs(c.expected)),'value')}
 for(let n=0;n<4;n++){const terms=[...e.L,...e.R],ids=terms.map(t=>t.id),keys=[...ids,...terms.filter(t=>t.d!==1).map(t=>'den:'+t.id),...terms.map(t=>'coef:'+t.id),...(e.factor?['factor']:[])],targets=[...ids,'equal','side-L','side-R','group',...terms.filter(t=>t.d!==1).map(t=>'den:'+t.id)];let next=[];for(const a of keys)for(const b of targets){const r=A.move(e,a,b);if(r.ok)next.push(r.e)}if(!next.length)break;const newE=next[Math.floor(rnd()*next.length)],cmp=R.compare(e,newE,c);ck(cmp.ok,'result compare '+k+' '+JSON.stringify(state));ck(c.vertical?cmp.delta===null:Math.abs(cmp.delta)<1e-9*Math.max(1,Math.abs(c.expected)),'delta');if(cmp.before.left!==null&&Math.abs(cmp.before.left-cmp.after.left)>1e-8)changedSides++;transforms++;e=newE
 }
}
const m=M.ode2(M.descriptors.ode2.defaults),c=R.context('ode2',m),e=A.initial('ode2',m),d=A.move(e,'factor','side-L').e,cmp=R.compare(e,d,c);
ck(Math.abs(cmp.before.value-3*Math.exp(2))<1e-12,'screenshot actual value');ck(Math.abs(cmp.after.value-3*Math.exp(2))<1e-12,'after division');ck(Math.abs(cmp.after.left-3)<1e-12&&Math.abs(cmp.before.left-3*Math.exp(2))<1e-12,'different equality sides');
const bad=JSON.parse(JSON.stringify(e));bad.R[0].n+=1;ck(!R.compare(e,bad,c).ok,'non-equivalent change detected');
console.log(JSON.stringify({stations:6,inputs,transforms,checks,vertical,changedSides,example:{before:cmp.before,after:cmp.after,delta:cmp.delta}}))
