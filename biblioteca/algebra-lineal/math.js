/* Pure mathematical models; exact integer inputs and rational solution pairs. */
(function(root){
'use strict';
function vector(ux,uy,vx,vy){
 const dot=ux*vx+uy*vy,den=vx*vx+vy*vy;
 return {dot,den,projection:den?[dot*vx/den,dot*vy/den]:null};
}
function matrix(a,b,c,d){
 const det=a*d-b*c,w=[a+b,c+d];
 return{det,rank:det!==0?2:(a||b||c||d)?1:0,w,eigen:w[0]===w[1]?w[0]:null};
}
function gcd(a,b){while(b){[a,b]=[b,a%b]}return Math.abs(a)||1}
function fraction(n,d){if(d<0){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]}
function systems(m1,b1,m2,b2){
 if(m1===m2)return{kind:b1===b2?'same':'parallel'};
 const x=fraction(b2-b1,m1-m2),y=fraction(m1*x[0]+b1*x[1],x[1]);return{kind:'cross',x,y};
}
const M={vector,matrix,systems};root.MULinearMath=M;if(typeof module!=='undefined')module.exports=M;
})(globalThis);
