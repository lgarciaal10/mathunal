/* Pure logic, set and counting functions, and local practice state. */
(function(root){
'use strict';
const rows=[[false,false],[false,true],[true,false],[true,true]];
const ops={and:(p,q)=>p&&q,or:(p,q)=>p||q,imp:(p,q)=>!p||q,iff:(p,q)=>p===q,xor:(p,q)=>p!==q};
function truth(op){if(!Object.hasOwn(ops,op))throw Error('operator');return rows.map(([p,q])=>({p,q,r:ops[op](p,q)}))}
function sets(a,b){const A=new Set(a),B=new Set(b),sort=x=>[...x].sort((u,v)=>u-v);return{union:sort(new Set([...A,...B])),inter:sort([...A].filter(x=>B.has(x))),diff:sort([...A].filter(x=>!B.has(x))),sym:sort([...A,...B].filter(x=>A.has(x)!==B.has(x)))}}
function counting(n,r,order,repeat){
 if(!Number.isInteger(n)||!Number.isInteger(r)||n<1||n>12||r<1||r>(repeat?12:n))throw Error('range');
 if(repeat&&!order)throw Error('unsupported');
 let p=1,f=1;for(let i=0;i<r;i++){p*=repeat?n:n-i;f*=i+1}
 return order?p:p/f;
}
function clean(raw,items){const state={v:1,selected:'all',current:null,answers:{},pending:{}};if(raw?.v!==1)return state;const ids=new Set(items.map(x=>x.id)),topics=new Set(items.map(x=>x.topic));if(raw.selected==='all'||raw.selected==='errors'||topics.has(raw.selected))state.selected=raw.selected;if(ids.has(raw.current))state.current=raw.current;for(const id of ids){for(const k of ['answers','pending']){const v=raw[k]?.[id];if(v==='skip'||Number.isInteger(v)&&v>=0&&v<=3)state[k][id]=v}}
 return state;
}
function score(items,state){let correct=0,wrong=0,skipped=0;for(const x of items){const v=state.answers[x.id];if(v==='skip')skipped++;else if(v===x.key)correct++;else if(Number.isInteger(v))wrong++}return{correct,wrong,skipped,total:items.length,answered:correct+wrong+skipped}}
const C={truth,sets,counting,clean,score};root.MUDiscreteCore=C;if(typeof module!=='undefined')module.exports=C;
})(globalThis);
