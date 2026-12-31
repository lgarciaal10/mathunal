const assert=require('node:assert/strict'),M=require('./math.js'),I=require('./inline-models.js');
let count=0,stations=0,checks=0;
for(const [id,d] of Object.entries(M.descriptors)){for(const variant of [d.defaults,Object.fromEntries(Object.entries(d.limits).map(([k,v])=>[k,v[0]])),Object.fromEntries(Object.entries(d.limits).map(([k,v])=>[k,v[1]]))]){
 const clean=M.clean(id,variant),r=M[id](clean),s=I.specs(id,r);assert.equal(s.length,3);assert.equal(new Set(s.map(v=>v.index)).size,3);
 for(const st of s){checks++;assert(st.index>=0&&st.index<6);assert(typeof st.result==='string'&&st.result.length>0&&!/NaN|undefined/.test(st.result));const keys=st.lines.flat().filter(x=>x.k).map(x=>x.k);assert(new Set(keys).size>=2);for(const k of keys){assert(Object.hasOwn(d.limits,k),id+' '+k);assert(d.limits[k].includes(clean[k])||clean[k]>=d.limits[k][0]&&clean[k]<=d.limits[k][1]);checks++};if(variant===d.defaults){count+=keys.length;stations++}}
}}
console.log(stations+' stations, '+count+' editable token occurrences, '+checks+' descriptor/range checks at default and extrema.');
let cases=0,rows=0;
for(const [id,d] of Object.entries(M.descriptors)){let inputs=[{}];for(const [k,[lo,hi,st]] of Object.entries(d.limits)){const vals=[];for(let v=lo;v<=hi+1e-9;v+=st)vals.push(v);inputs=inputs.flatMap(r=>vals.map(v=>({...r,[k]:v})))}for(const v of inputs){for(const s of I.specs(id,M[id](v))){assert(typeof s.result==='string'&&!/NaN|undefined/.test(s.result),id+':'+s.result);rows++}cases++}}
console.log(cases+' model cases, '+rows+' valid editable-station results.');
