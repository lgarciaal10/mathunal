/* Usage: node verify-compatibility.cjs /path/to/V2/math.js */
const assert=require('node:assert/strict'),path=require('node:path'),old=require(path.resolve(process.argv[2])),now=require('./math.js');
let count=0;for(const [id,t] of Object.entries(old.descriptors)){assert.deepEqual(now.descriptors[id],t);let inputs=[{}];for(const [k,[lo,hi,step]] of Object.entries(t.limits)){let v=[];for(let x=lo;x<=hi+1e-9;x+=step)v.push(x);inputs=inputs.flatMap(r=>v.map(n=>({...r,[k]:n})))}for(const x of inputs){assert.deepEqual(now[id](x),old[id](x),id+JSON.stringify(x));count++}}
console.log(count+' prior input cases identical, all prior descriptors and returned objects preserved.');
