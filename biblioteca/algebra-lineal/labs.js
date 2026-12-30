(function(){
'use strict';
const M=window.MULinearMath,L=window.BibliotecaLocale,$=id=>document.getElementById(id);
if(!M||!L||!$('vectorChart'))return;
const T=(es,en)=>L.lang==='en'?en:es,ns='http://www.w3.org/2000/svg',num=id=>Number($(id).value);
const fmt=n=>new Intl.NumberFormat(L.lang==='en'?'en-US':'es-CO',{maximumFractionDigits:3,useGrouping:false}).format(Object.is(n,-0)?0:n);
const vec=p=>'('+p.map(fmt).join('; ')+')',frac=f=>f[1]===1?String(f[0]):f.join('/');
function node(type,attrs={},txt){const x=document.createElementNS(ns,type);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);if(txt!==undefined)x.textContent=txt;return x}
function chart(id,span){
 const svg=$(id),map=([x,y])=>[160+x*136/span,160-y*136/span];
 svg.replaceChildren();
 const pointStr=pts=>pts.map(p=>map(p).join(',')).join(' ');
 function ln(p,q,cls){const [x1,y1]=map(p),[x2,y2]=map(q);svg.append(node('line',{x1,y1,x2,y2,class:cls}))}
 const step=span>20?5:span>10?2:1;
 for(let i=-Math.floor(span/step)*step;i<=span;i+=step){ln([i,-span],[i,span],'grid');ln([-span,i],[span,i],'grid');if(i!==0&&(step>1||i%2===0)){const [x,y]=map([i,0]);svg.append(node('text',{x,y:y+13,'text-anchor':'middle'},String(i)));const [a,b]=map([0,i]);svg.append(node('text',{x:a-4,y:b-3,'text-anchor':'end'},String(i)))}}
 ln([-span,0],[span,0],'axis');ln([0,-span],[0,span],'axis');
 svg.append(node('text',{x:300,y:154,'text-anchor':'end'},'x'),node('text',{x:167,y:20},'y'));
 function poly(pts,cls){svg.append(node('polygon',{points:pointStr(pts),class:cls}))}
 function arrow(p,cls,label){ln([0,0],p,cls);const [x,y]=map(p);const [ox,oy]=map([0,0]);const dx=x-ox,dy=y-oy,n=Math.hypot(dx,dy);if(n){const ux=dx/n,uy=dy/n;svg.append(node('path',{d:'M '+(x-9*ux+4*uy)+' '+(y-9*uy-4*ux)+' L '+x+' '+y+' L '+(x-9*ux-4*uy)+' '+(y-9*uy+4*ux),class:cls}))}const anchor=x>270?'end':'start';svg.append(node('text',{x:x+(anchor==='end'?-6:6),y:Math.max(14,y-7),'text-anchor':anchor},label))}
 function dot(p){const [cx,cy]=map(p);svg.append(node('circle',{cx,cy,r:4,class:'point'}))}
 return{ln,poly,arrow,dot};
}
function setResult(id,lines){
 const out=$(id);out.replaceChildren(...lines.map(([value,math])=>{const line=document.createElement('div');line.textContent=value;if(math)line.className='math-value';return line}))
}
function values(ids){ids.forEach(id=>{$(id+'-value').textContent=$(id).value})}
function vector(){
 const ids=['ux','uy','vx','vy'];values(ids);
 const [ux,uy,vx,vy]=ids.map(num),r=M.vector(ux,uy,vx,vy),c=chart('vectorChart',6);
 c.arrow([ux,uy],'first','u');c.arrow([vx,vy],'second','v');
 if(r.projection){c.arrow(r.projection,'reference','p');c.ln(r.projection,[ux,uy],'reference');c.dot(r.projection)}
 setResult('vectorResult',[[T('Producto punto: ','Dot product: ')+r.dot,true],[r.projection?T('Proyección p ≈ ','Projection p ≈ ')+vec(r.projection):T('v = 0: no hay dirección sobre la cual proyectar.','v = 0: there is no direction to project onto.')],[r.projection?T('Residuo u − p ≈ ','Residual u − p ≈ ')+vec([ux-r.projection[0],uy-r.projection[1]]):'']]);
}
const transformPresets={identity:[1,0,0,1],shear:[1,2,0,1],reflect:[-1,0,0,1],singular:[1,2,1,2],eigen:[2,1,1,2]};
const systemPresets={cross:[1,1,-1,3],parallel:[1,1,1,-1],same:[-1,2,-1,2]};
const matrixIds=['a','b','c','d'],systemIds=['m1','b1','m2','b2'];
function selected(presets,ids){for(const [key,v] of Object.entries(presets))document.querySelector('[data-preset="'+key+'"]').setAttribute('aria-pressed',String(v.every((n,i)=>n===num(ids[i]))))}
function matrix(){
 values(matrixIds);selected(transformPresets,matrixIds);
 const [a,b,c,d]=matrixIds.map(num),r=M.matrix(a,b,c,d),g=chart('matrixChart',Math.max(3,Math.max(...[a,b,c,d,...r.w].map(Math.abs))+1));
 g.poly([[0,0],[1,0],[1,1],[0,1]],'reference');g.poly([[0,0],[a,c],r.w,[b,d]],'area');g.arrow([a,c],'first','Ae₁');g.arrow([b,d],'second','Ae₂');
 g.dot(r.w);
 setResult('matrixResult',[[T('Determinante: ','Determinant: ')+r.det+'   ·   '+T('Rango: ','Rank: ')+r.rank,true],[T('Área transformada: ','Transformed area: ')+Math.abs(r.det)],[r.det===0?T('Colapsa el cuadrado: no es invertible.','The square collapses: not invertible.'):r.det<0?T('Invierte la orientación.','Reverses orientation.'):T('Conserva la orientación.','Preserves orientation.')],[T('Aw = ','Aw = ')+vec(r.w)+'; w = (1; 1)',true],[r.eigen===null?T('w no es autovector de esta matriz.','w is not an eigenvector of this matrix.'):T('w es autovector con λ = ','w is an eigenvector with λ = ')+r.eigen]]);
}
function clipped(m,b,s){const pts=[];const add=(x,y)=>{if(Math.abs(x)<=s+1e-9&&Math.abs(y)<=s+1e-9&&!pts.some(p=>Math.hypot(p[0]-x,p[1]-y)<1e-8))pts.push([x,y])};add(-s,-m*s+b);add(s,m*s+b);if(m){add((-s-b)/m,-s);add((s-b)/m,s)}return pts.slice(0,2)}
function systems(){
 values(systemIds);selected(systemPresets,systemIds);const [m1,b1,m2,b2]=systemIds.map(num),r=M.systems(m1,b1,m2,b2),point=r.kind==='cross'?[r.x[0]/r.x[1],r.y[0]/r.y[1]]:null;
 const span=point?Math.max(6,Math.ceil(Math.max(...point.map(Math.abs))/2)*2):6,g=chart('systemsChart',span);
 for(const [m,b,cls] of [[m1,b1,'first'],[m2,b2,'second']]){const pts=clipped(m,b,span);if(pts.length===2)g.ln(pts[0],pts[1],cls)}
 if(point)g.dot(point);
 setResult('systemsResult',[[`y = ${m1}x ${b1<0?'−':'+'} ${Math.abs(b1)}; y = ${m2}x ${b2<0?'−':'+'} ${Math.abs(b2)}`,true],[r.kind==='cross'?T('Solución única: ','Unique solution: ')+'('+frac(r.x)+'; '+frac(r.y)+')':r.kind==='same'?T('Infinitas soluciones: las rectas coinciden.','Infinitely many solutions: the lines coincide.'):T('Ninguna solución: las rectas son paralelas distintas.','No solution: the lines are distinct and parallel.')],[T('Línea continua: ecuación 1. Línea discontinua: ecuación 2.','Solid line: equation 1. Dashed line: equation 2.')]]);
}
const tasks=[[[ 'ux','uy','vx','vy'],vector],[matrixIds,matrix],[systemIds,systems]];
for(const [ids,render] of tasks)for(const id of ids)$(id).addEventListener('input',render);
for(const [presets,ids,render,svgId] of [[transformPresets,matrixIds,matrix,'matrixChart'],[systemPresets,systemIds,systems,'systemsChart']])for(const [name,v] of Object.entries(presets)){document.querySelector('[data-preset="'+name+'"]').addEventListener('click',()=>{ids.forEach((id,i)=>$(id).value=v[i]);render();const s=$(svgId);s.getAnimations().forEach(a=>a.cancel());if(!matchMedia('(prefers-reduced-motion: reduce)').matches)s.animate([{opacity:.65},{opacity:1}],{duration:210,easing:'cubic-bezier(.2,.8,.2,1)'})})}
const media=matchMedia('(prefers-reduced-motion: reduce)');media.addEventListener?.('change',()=>{if(media.matches)for(const id of ['matrixChart','systemsChart'])$(id).getAnimations().forEach(a=>a.cancel())});
document.addEventListener('biblioteca:language',()=>tasks.forEach(([,render])=>render()));
tasks.forEach(([,render])=>render());
})();
