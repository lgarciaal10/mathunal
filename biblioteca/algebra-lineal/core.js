/* Local practice state, isolated from other modules. */
(function(root){
'use strict';
function clean(raw,items){const state={v:1,selected:'all',current:null,answers:{},pending:{}};if(raw?.v!==1)return state;const ids=new Set(items.map(x=>x.id)),topics=new Set(items.map(x=>x.topic));if(raw.selected==='all'||raw.selected==='errors'||topics.has(raw.selected))state.selected=raw.selected;if(ids.has(raw.current))state.current=raw.current;for(const id of ids){for(const k of ['answers','pending']){const v=raw[k]?.[id];if(v==='skip'||Number.isInteger(v)&&v>=0&&v<=3)state[k][id]=v}}
 return state;
}
function score(items,state){let correct=0,wrong=0,skipped=0;for(const x of items){const v=state.answers[x.id];if(v==='skip')skipped++;else if(v===x.key)correct++;else if(Number.isInteger(v))wrong++}return{correct,wrong,skipped,total:items.length,answered:correct+wrong+skipped}}
const C={clean,score};root.MULinearCore=C;if(typeof module!=='undefined')module.exports=C;
})(globalThis);
