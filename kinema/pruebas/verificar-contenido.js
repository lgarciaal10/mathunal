// Cifras de "Prueba esto", movilidad, gráficas nuevas y textos de contenido.js contra un cálculo independiente. Lo carga verificar.js.
const fs=require('fs');
module.exports=(K,ck)=>{
const{MECH,camPAm,ackErr,camS,shX,jan,FAMS,INFO,FUENTES}={...K,...new Function(fs.readFileSync(__dirname+'/../fuentes/contenido.js','utf8')+';return{FAMS,INFO,FUENTES}')()};
const EQ=JSON.parse(fs.readFileSync(__dirname+'/../fuentes/ecuaciones.json','utf8'));
const PI=Math.PI,TAU=2*PI,R=PI/180,S=Math.sin,C=Math.cos,A2=Math.atan2,H=Math.hypot,M=id=>MECH.find(m=>m.id===id),d1=(f,t,h=1e-5)=>(f(t+h)-f(t-h))/(2*h),d2=(f,t,h=1e-4)=>(f(t+h)-2*f(t)+f(t-h))/(h*h);
const wr=x=>A2(S(x),C(x)),ang=(f,t)=>u=>f(t)+wr(f(u)-f(t));
{const falta=MECH.filter(m=>{const i=INFO[m.id];return!i||!FAMS[i.fam]||!EQ[m.id]||!i.leg||!i.ver||i.use.some(u=>!FUENTES[u[2]])}).map(m=>m.id);ck('contenido: ficha completa y cada uso con fuente',!falta.length,falta.join())}
{const mal=[];for(const m of MECH)for(const l of INFO[m.id].lab||[])for(const k in l[1]){const p=m.P.find(p=>p.k===k);if(!p||l[1][k]<p.min||l[1][k]>p.max||Math.abs((l[1][k]-p.min)/(p.st||1)%1)>1e-9)mal.push(m.id+'.'+k)}ck('Prueba esto: medidas dentro de los deslizadores',!mal.length,mal.join())}
// gráficas nuevas = derivadas de la escena dibujada
const cmp=(id,k,ref,tol,skip)=>{const m=M(id),pl=m.plots[k];let e=0,n=0;const Ps=[Object.fromEntries(m.P.map(p=>[p.k,p.v])),Object.fromEntries(m.P.map(p=>[p.k,p.min])),Object.fromEntries(m.P.map(p=>[p.k,p.max]))];for(const P of Ps){const r=m.rg?m.rg(P):[-PI,PI];for(let i=0;i<97;i++){const t=r[0]+(r[1]-r[0])*(i+.37)/97;if(skip&&skip(P,t))continue;const a=pl.y(P,t),b=ref(m,P,t);e=Math.max(e,Math.abs(a-b)/Math.max(1,Math.abs(b)));n++}}ck(id+': gráfica «'+pl.nm+'» = derivada',n>50&&e<tol,'máx '+e.toExponential(1)+' ('+n+')')};
const px=(m,P)=>u=>m.id==='yugo-escoces'?m.f(P,u).T[0][0]:m.f(P,u).J[2][0][0];
for(const id of['biela-manivela','yugo-escoces']){cmp(id,1,(m,P,t)=>d1(px(m,P),t),1e-5);cmp(id,2,(m,P,t)=>d2(px(m,P),t),1e-5)}
cmp('retorno-rapido',1,(m,P,t)=>d1(ang(u=>{const E=m.f(P,u).T[0];return A2(E[1],E[0])},t),t),1e-5);
cmp('limadora',1,(m,P,t)=>d1(u=>m.f(P,u).T[0][0],t),1e-5);
cmp('ginebra',1,(m,P,t)=>d1(u=>m.plots[0].y(P,u)*R,t),1e-5,(P,t)=>Math.abs(Math.abs(t)-(PI/2-PI/P.n))<1e-3);
const seg=(m,P)=>u=>m.f(P,u).L[0][0][1];
cmp('leva',1,(m,P,t)=>d1(seg(m,P),t),1e-5);cmp('leva',2,(m,P,t)=>d2(seg(m,P),t),1e-4);
// ángulo de presión: entre la vertical y la recta que une el centro del rodillo con el punto de contacto del perfil
{const m=M('leva');let e=0;for(const P of[{h:20,Rb:32},{h:30,Rb:25},{h:8,Rb:50}])for(let i=0;i<60;i++){const t=(i+.4)*TAU/60,s=m.f(P,t),c=s.L[0][0];let b=[0,1e9];for(const q of s.S[0].p){const D=H(q[0]-c[0],q[1]-c[1]);if(D<b[1])b=[q,D]}e=Math.max(e,Math.abs(Math.abs(A2(b[0][0]-c[0],c[1]-b[0][1])/R)-Math.abs(m.plots[3].y(P,t))))}ck('leva: ángulo de presión = normal en el contacto dibujado',e<4,'máx '+e.toFixed(2)+'° (perfil de 360 puntos)')}
{const P={h:20,Rb:32},r=t=>39+camS(t,P.h);let e=0;for(let t=.1;t<TAU;t+=.07)e=Math.max(e,Math.abs(Math.atan(d1(r,t)/r(t))/R-M('leva').plots[3].y(P,t)));ck('leva: ángulo de presión = atan(ρ′/ρ)',e<1e-6,e.toExponential(1))}
cmp('tijera',1,(m,P,t)=>{const g=u=>{const L=m.f(P,u).L[0];return[P.n*L[1][1],L[1][0]]};return-d1(u=>g(u)[0],t)/d1(u=>g(u)[1],t)},1e-6);
{const m=M('ackermann');let e=0;for(const g of[8,23.75,32])for(let t=.05;t<28*R;t+=.03){const s=m.f({g},t),K2=s.J[1][0],A=s.J[3][0],out=A2(A[0]-K2[0],-(A[1]-K2[1]))+g*R,id=A2(1,1/Math.tan(t)+140/240);e=Math.max(e,Math.abs((out-id)/R-m.plots[1].y({g},t)))}ck('ackermann: gráfica de error',e<1e-9,e.toExponential(1))}
// movilidad: rango numérico del jacobiano de las barras dibujadas
const dof=(m,P,t,fijos)=>{const s=m.f(P,t),pts=[],id=p=>{let i=pts.findIndex(q=>H(q[0]-p[0],q[1]-p[1])<1e-6);if(i<0){pts.push(p);i=pts.length-1}return i},B=s.L.filter(l=>l[2]!==2).map(l=>[id(l[0]),id(l[1])]),fx=new Set(fijos(s).map(id)),fr=pts.map((_,i)=>i).filter(i=>!fx.has(i)),n=2*fr.length,A=B.map(([a,b])=>{const w=new Array(n).fill(0),dx=pts[a][0]-pts[b][0],dy=pts[a][1]-pts[b][1],L=H(dx,dy),ia=fr.indexOf(a),ib=fr.indexOf(b);if(ia>=0){w[2*ia]=dx/L;w[2*ia+1]=dy/L}if(ib>=0){w[2*ib]=-dx/L;w[2*ib+1]=-dy/L}return w});let rk=0;for(let c=0;c<n&&rk<A.length;c++){let p=rk;for(let i=rk;i<A.length;i++)if(Math.abs(A[i][c])>Math.abs(A[p][c]))p=i;if(Math.abs(A[p][c])<1e-9)continue;[A[rk],A[p]]=[A[p],A[rk]];for(let i=rk+1;i<A.length;i++){const f=A[i][c]/A[rk][c];for(let k=c;k<n;k++)A[i][k]-=f*A[rk][k]}rk++}return n-rk};
{const mal=[];for(const id of['cuatro-barras','peaucellier','cinco-barras','jansen','freudenstein','burmester']){const m=M(id),b=INFO[id].mob,P=Object.fromEntries(m.P.map(p=>[p.k,p.v])),r=m.rg?m.rg(P):null,t=r?r[0]+.4*(r[1]-r[0]):.7,g=dof(m,P,t,s=>s.J.filter(j=>j[1]===1).map(j=>j[0])),W=3*(b[0]-1)-2*b[1]-b[2];if(g!==W)mal.push(id+':'+g+'≠'+W)}
 const esp={'pantografo':2,'cinco-barras':2};for(const m of MECH){const b=INFO[m.id].mob;if(b&&3*(b[0]-1)-2*b[1]-b[2]!==(esp[m.id]||1))mal.push(m.id)}const n=4;if(2*n+2!==INFO.tijera.mob[0]||n+2*(n-1)+2!==INFO.tijera.mob[1])mal.push('tijera');ck('movilidad: Gruebler = grados de libertad del dibujo',!mal.length,mal.join())}
// cifras escritas en «Prueba esto» y en los textos, recalculadas
{const mal=[],num=(id,i)=>(INFO[id].lab[i][2].replace(/[−]/g,'-').match(/\d+(?:\.\d+)?/g)||[]).map(Number),is=(id,i,vals)=>vals.forEach(([v,d])=>{if(!num(id,i).includes(+(+v).toFixed(d))||Math.abs(+(+v).toFixed(d)-v)>.5000001*10**-d)mal.push(id+'#'+i+': '+v)}),L=(id,i)=>INFO[id].lab[i][1];
 for(const i of[0,1]){const P=L('cuatro-barras',i),v=[100,P.r,P.c,P.q].sort((a,b)=>a-b);is('cuatro-barras',i,[[v[0]+v[3],0],[v[1]+v[2],0]]);const g=v[0]+v[3]<=v[1]+v[2];if(g!==(i===0))mal.push('grashof')}
 {const m=M('biela-manivela'),P=L('biela-manivela',0),x=u=>m.f(P,u).J[2][0][0];is('biela-manivela',0,[[Math.abs(d2(x,0))/P.r,2],[Math.abs(d2(x,PI))/P.r,2]]);const Q=L('biela-manivela',1);let e=0;for(let t=0;t<TAU;t+=.001)e=Math.max(e,Math.abs(m.f(Q,t).J[2][0][0]-Q.l-Q.r*C(t)));is('biela-manivela',1,[[e,2],[2*Q.r,0]])}
 is('yugo-escoces',0,[[30,0]]);is('yugo-escoces',1,[[90,0]]);
 for(const id of['retorno-rapido','limadora'])for(const i of[0,1]){const P=L(id,i),phi=u=>A2(P.d+P.r*S(u),P.r*C(u)),N=400000;let up=0,p=phi(0),a=9,b=-9;for(let k=1;k<=N;k++){const v=phi(k*TAU/N);if(v>p)up++;p=v;a=Math.min(a,v);b=Math.max(b,v)}const Q=Math.max(up,N-up)/Math.min(up,N-up),be=2*Math.asin(P.r/P.d),Qf=(PI+be)/(PI-be);if(Math.abs(Q-Qf)>2e-4)mal.push(id+' Q '+Q+' '+Qf);is(id,i,[[Qf,3]]);if(id==='retorno-rapido'&&i)is(id,i,[[(b-a)/R,1]]);if(id==='limadora'){let u=1e9,w=-1e9;for(let k=0;k<7200;k++){const x=shX(P,k*TAU/7200);u=Math.min(u,x);w=Math.max(w,x)}is(id,i,[[w-u,1]])}}
 {const m=M('ginebra');[3,8].forEach((n,i)=>{const t0=-(PI/2-PI/n),ac=Math.abs(d2(u=>m.plots[0].y({n},u)*R,t0+2e-3,1e-4));if(Math.abs(ac-Math.tan(PI/n))>.02)mal.push('ginebra '+ac);is('ginebra',i,[[Math.tan(PI/n),2]])});is('ginebra',0,[[(.5+1/3)*100,0]]);is('ginebra',1,[[45,0]])}
 for(const i of[0,1]){const P=L('leva',i);let x=0;for(let t=0;t<TAU;t+=.0005){const r=P.Rb+7+camS(t,P.h);x=Math.max(x,Math.abs(Math.atan(d1(u=>camS(u,P.h),t)/r))/R)}is('leva',i,[[x,1]]);if(Math.abs(x-camPAm(P.Rb,P.h))>.01)mal.push('leva lectura')}
 is('cremallera',0,[[TAU*20,1]]);is('cremallera',1,[[TAU*60,1]]);is('planetario',0,[[24,0],[1+24/12,0]]);is('planetario',1,[[48,0],[1+48/12,0]]);
 for(const i of[0,1]){const P=L('peaucellier',i),s=M('peaucellier').f(P,.4);is('peaucellier',i,[[H(...s.J[2][0])*H(...s.T[0]),0],[s.T[0][0],1]])}
 {const m=M('recta-aproximada'),s=m.f({p:60},1.1);if(H(s.T[0][0]-s.J[3][0][0],s.T[0][1]-s.J[3][0][1])>1e-9)mal.push('recta 60')}
 for(const i of[0,1]){const P=L('cinco-barras',i);is('cinco-barras',i,[[P.r+P.l,0],[Math.abs(P.r-P.l),0]])}
 for(const i of[0,1]){let x=0;for(let t=.01;t<=28*R+1e-9;t+=28*R/2000)x=Math.max(x,Math.abs(ackErr(L('ackermann',i).g*R,Math.min(t,28*R)).err)/R);is('ackermann',i,[[x,2]])}
 for(const i of[0,1]){const n=L('tijera',i).n;is('tijera',i,[[n/Math.tan(.32),1]])}
 for(const i of[0,1]){const F=[...Array(3600)].map((_,k)=>jan(k*TAU/3600,L('jansen',i).m).F),X=F.map(p=>p[0]),Y=F.map(p=>p[1]),y0=Math.min(...Y),h=Math.max(...Y)-y0;is('jansen',i,[[Math.max(...X)-Math.min(...X),1]]);const ap=Y.filter(y=>y<y0+.07*h).length/36;if(Math.abs(ap-num('jansen',i).slice(-1)[0])>.8)mal.push('jansen apoyo '+ap)}
 ck('Prueba esto: todas las cifras recalculadas',!mal.length,mal.join(' | '))}
};
