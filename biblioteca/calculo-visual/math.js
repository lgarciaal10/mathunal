/* Original, free MathUNAL models. No eval, remote data or arbitrary expressions. */
(function(root){
'use strict';
const descriptors={
 chain:{defaults:{a:3,b:2,s:1,x:1},limits:{a:[1,4,1],b:[1,4,1],s:[-1,1,2],x:[-2,2,.25]}},
 optimization:{defaults:{p:24,x:4},limits:{p:[12,40,4],x:[0,20,.25]}},
 area:{defaults:{c:2,l:4,s:1},limits:{c:[-2,6,.5],l:[1,6,.5],s:[-1,1,2]}},
 limit:{defaults:{a:2,s:-1,h:1},limits:{a:[1,4,1],s:[-1,1,2],h:[0,3,1]}}
};
const STEPS=[.5,.1,.01,.001];
function clean(id,raw){
 const d=descriptors[id];if(!d)throw new Error('exercise');
 const out={...d.defaults};
 for(const [k,[lo,hi,step]] of Object.entries(d.limits)){const v=raw?.[k];if(typeof v==='number'&&Number.isFinite(v)){out[k]=Math.min(hi,Math.max(lo,Math.round((v-lo)/step)*step+lo));}}
 if(id==='optimization')out.x=Math.min(out.p/2,out.x);
 return out;
}
function chain(raw){const {a,b,s,x}=clean('chain',raw),u=a*x+s*b,y=u*u,slope=2*a*u,wrong=2*u;return{a,b,s,x,u,y,slope,wrong,vertex:-s*b/a}}
function optimization(raw){const {p,x}=clean('optimization',raw),half=p/2,other=half-x,area=x*other,vertex=half/2,maximum=vertex*vertex,derivative=half-2*x,wrong=half+2*x;return {p,x,half,other,area,vertex,maximum,derivative,wrong}}
function area(raw){const{c,l,s}=clean('area',raw),F=x=>s*(x*x/2-c*x),signed=F(l),cross=Math.min(l,Math.max(0,c)),left=F(cross),right=F(l)-left,geometric=Math.abs(left)+Math.abs(right);return{c,l,s,signed,geometric,left,right,cross}}
function limit(raw){const{a,s,h}=clean('limit',raw),epsilon=STEPS[h],left=a-epsilon,right=a+epsilon,value=x=>s===-1?x+a:(x*x+a*a)/(x-a);return{a,s,h,epsilon,left,right,leftValue:value(left),rightValue:value(right),finite:s===-1,result:s===-1?2*a:null}}
const api={descriptors,STEPS,clean,chain,optimization,area,limit};root.MUCalcVisualMath=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
