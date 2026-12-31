const assert=require('node:assert/strict'),D=require('./content.js'),C=require('./core.js'),M=require('./math.js');
let checks=0;const ck=(a,b)=>{checks++;assert.deepEqual(a,b)};
for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)for(let v=-4;v<=4;v++)for(let w=-4;w<=4;w++){
 const r=M.vector(x,y,v,w);
 if(v===0&&w===0)ck(r.projection,null);
 else{const [a,b]=r.projection;ck(Math.abs(a*w-b*v)<1e-10,true);ck(Math.abs((x-a)*v+(y-b)*w)<1e-10,true)}
 const q=M.systems(x,y,v,w);
 if(x===v){ck(q.kind,y===w?'same':'parallel')}
 else{ck(q.kind,'cross');const [n,d]=q.x,[p,z]=q.y;ck(n*x*z+y*d*z,p*d);ck(n*v*z+w*d*z,p*d);ck(d>0&&z>0,true)}
}
for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let c=-3;c<=3;c++)for(let d=-3;d<=3;d++){
 const r=M.matrix(a,b,c,d);
 ck(r.rank,a*d===b*c?(a||b||c||d?1:0):2);
 ck(r.det,a*d-b*c);
 ck(r.eigen,r.w[0]===r.w[1]?r.w[0]:null)
}
const state=C.clean(null,D.items);ck(C.score(D.items,state).answered,0);
state.answers[D.items[0].id]=D.items[0].key;state.answers[D.items[1].id]='skip';state.answers[D.items[2].id]=(D.items[2].key+1)%4;
ck(C.score(D.items,state),{correct:1,wrong:1,skipped:1,total:24,answered:3});
ck(C.clean({...state,answers:{...state.answers,bad:9}},D.items).answers,state.answers);
console.log(checks,'checks');
