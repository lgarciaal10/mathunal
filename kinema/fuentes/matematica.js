const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,H=Math.hypot,A2=Math.atan2,SQ=Math.sqrt,R=PI/180;
const clamp=(x,a=-1,b=1)=>Math.max(a,Math.min(b,x)),wrap=x=>((x%TAU)+TAU)%TAU,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const ci=(A,ra,B,rb,s)=>{const dx=B[0]-A[0],dy=B[1]-A[1],d=H(dx,dy)||1e-9,a=(ra*ra-rb*rb+d*d)/(2*d),h=SQ(Math.max(0,ra*ra-a*a)),ux=dx/d,uy=dy/d;return[A[0]+a*ux-s*h*uy,A[1]+a*uy+s*h*ux]};
const MECH=[],add=o=>MECH.push(o),memo=(fn)=>{let k=null,v;return(...a)=>{const kk=a.join('|');if(kk!==k){k=kk;v=fn(...a)}return v}};
// ---------- series de las gráficas. Los ángulos (ang:true) se desenvuelven: sin saltos falsos de 360°
const turn=(y,ref)=>y+360*Math.round((ref-y)/360);
const unwrapDeg=ys=>{let p=null;return ys.map(y=>{if(!isFinite(y))return y;p=p===null?y:turn(y,p);return p})};
const norm90=a=>((a+90)%360+360)%360-90; // ángulo en [−90°, 270°)
const serie=(pl,P,xr,N=200)=>{const ts=[],xs=[];for(let i=0;i<=N;i++){const t=xr[0]+(xr[1]-xr[0])*i/N;ts.push(t);xs.push(pl.x(P,t))}
 let ys=ts.map(t=>pl.y(P,t)),y2=pl.y2?ts.map(t=>pl.y2(P,t)):[];
 if(pl.ang){const place=a=>{const u=unwrapDeg(a),f=u.filter(isFinite);if(!f.length)return u;const mean=f.reduce((s,v)=>s+v,0)/f.length,k=360*Math.floor((mean+90)/360);return u.map(v=>v-k)};
  if(pl.anchor){const an=pl.anchor(P);ys=unwrapDeg(ys);if(an){const k=turn(pl.y(P,an.t),an.y)-pl.y(P,an.t);let j=0;ts.forEach((t,i)=>{if(Math.abs(t-an.t)<Math.abs(ts[j]-an.t))j=i});const d=turn(pl.y(P,an.t),ys[j])-pl.y(P,an.t);ys=ys.map(v=>v+k-d)}}
  else{ys=place(ys);if(pl.y2)y2=place(y2)}}
 return{ts,xs,ys,y2}};
const cursorY=(pl,sr,t,y)=>{if(!pl.ang||!isFinite(y))return y;let j=0;sr.ts.forEach((u,i)=>{if(Math.abs(u-t)<Math.abs(sr.ts[j]-t))j=i});return isFinite(sr.ys[j])?turn(y,sr.ys[j]):y};
// ---------- 1 cuatro barras
const fbB=(P,t)=>{const A=[P.r*C(t),P.r*S(t)];return{A,B:ci(A,P.c,[100,0],P.q,1)}};
const fbOK=(P,t)=>{const D=H(P.r*C(t)-100,P.r*S(t));return D<=P.c+P.q&&D>=Math.abs(P.c-P.q)};
const fbType=P=>{const L=[100,P.r,P.c,P.q],s=Math.min(...L),l=Math.max(...L),pq=L[0]+L[1]+L[2]+L[3]-s-l;if(s+l>pq+1e-9)return'Triple balancín';return['Doble manivela','Manivela‑balancín','Doble balancín','Balancín‑manivela'][L.indexOf(s)]};
add({id:'cuatro-barras',nm:'Cuatro barras',tag:['Barras'],sub:'El eslabonamiento más simple con un solo grado de libertad.',w:1.1,
 P:[{k:'r',l:'Manivela',min:10,max:45,v:28},{k:'c',l:'Acoplador',min:55,max:110,v:80},{k:'q',l:'Balancín',min:50,max:110,v:70}],
 rg:P=>{let best=null,run=null;for(let i=0;i<=360;i++){const t=-PI+i*TAU/360,ok=fbOK(P,t);if(ok){if(!run)run=[t,t];else run[1]=t}else if(run){if(!best||run[1]-run[0]>best[1]-best[0])best=run;run=null}}if(run&&(!best||run[1]-run[0]>best[1]-best[0]))best=run;return best&&best[1]-best[0]>6.2?null:best&&[best[0]+.02,best[1]-.02]},
 f(P,t){const O=[0,0],O4=[100,0],{A,B}=fbB(P,t),th=A2(B[1]-A[1],B[0]-A[0]),T=[A[0]+50*C(th+.7),A[1]+50*S(th+.7)],D=H(A[0]-100,A[1]),mu=Math.acos(clamp((P.c*P.c+P.q*P.q-D*D)/(2*P.c*P.q)))/R;
  return{L:[[O,A,1],[A,B,0],[B,O4,0],[O,O4,2]],J:[[O,1],[O4,1],[A,0],[B,0],[T,2]],S:[{g:'poly',p:[A,B,T],col:'b',fill:1}],T:[T],R:[['Ángulo de transmisión μ',mu.toFixed(1)+'°'],['Tipo',fbType(P)]]}},
 plot:{xl:'θ₂ (°)',yl:'θ₄ (°)',x:(P,t)=>t/R,y:(P,t)=>{const{B}=fbB(P,t);return A2(B[1],B[0]-100)/R}}});
// ---------- 2 biela-manivela
add({id:'biela-manivela',nm:'Biela-manivela',tag:['Barras','Potencia'],sub:'Convierte giro en vaivén y vaivén en giro. Está en todo motor de pistón.',w:1.6,
 P:[{k:'r',l:'Manivela',min:15,max:45,v:30},{k:'l',l:'Biela',min:70,max:130,v:90}],
 f(P,t){const r=P.r,l=P.l,A=[r*C(t),r*S(t)],x=r*C(t)+SQ(l*l-r*r*S(t)**2),B=[x,0],M=mid(A,B),O=[0,0];
  return{L:[[O,A,1],[A,B,0]],J:[[O,1],[A,0],[B,0],[M,2]],S:[{g:'poly',p:[[x-16,-12],[x+4,-12],[x+4,12],[x-16,12]],col:'b',fill:1},{g:'line',p:[-34,-15],q:[r+l+30,-15],col:'m'},{g:'line',p:[-34,15],q:[r+l+30,15],col:'m'}],T:[M],R:[['Posición del pistón',x.toFixed(1)],['Carrera (2r)',(2*r).toFixed(0)]]}},
 plot:{xl:'θ (°)',yl:'x pistón',x:(P,t)=>t/R,y:(P,t)=>P.r*C(t)+SQ(P.l*P.l-P.r*P.r*S(t)**2)}});
// ---------- 3 yugo escocés
add({id:'yugo-escoces',nm:'Yugo escocés',tag:['Barras','Potencia'],sub:'Un movimiento senoidal exacto a partir de un giro uniforme.',w:1.6,
 P:[{k:'r',l:'Radio',min:15,max:45,v:30}],
 f(P,t){const r=P.r,A=[r*C(t),r*S(t)],x=A[0],O=[0,0];
  return{L:[[O,A,1]],J:[[O,1],[A,2]],S:[{g:'circ',c:O,r,col:'m',dash:1},{g:'poly',p:[[x-6,-r-20],[x+6,-r-20],[x+6,r+20],[x-6,r+20]],col:'b',fill:1},{g:'line',p:[x,-r-4],q:[x,r+4],col:'w',w:2},{g:'line',p:[x+6,0],q:[x+95,0],col:'b',w:5}],T:[A],R:[['Posición x = r·cos θ',x.toFixed(2)],['Velocidad (por rad/s)',(-r*S(t)).toFixed(2)]]}},
 plot:{xl:'θ (°)',yl:'x',x:(P,t)=>t/R,y:(P,t)=>P.r*C(t)}});
// ---------- 4 retorno rápido (Whitworth)
add({id:'retorno-rapido',nm:'Retorno rápido',tag:['Barras','Potencia'],sub:'Avanza lento cuando trabaja y regresa rápido en vacío.',w:1.3,
 P:[{k:'d',l:'Distancia entre ejes',min:55,max:110,v:80},{k:'r',l:'Radio de la manivela',min:18,max:50,v:35}],
 f(P,t){const{d,r}=P,O4=[0,0],O2=[0,d],A=[r*C(t),d+r*S(t)],phi=A2(A[1],A[0]),Lz=d+r+34,E=[Lz*C(phi),Lz*S(phi)],be=2*Math.asin(Math.min(.99,r/d)),Q=(PI+be)/(PI-be);
  return{L:[[O2,A,1],[O4,E,0]],J:[[O2,1],[O4,1],[A,0],[E,2]],S:[{g:'circ',c:O2,r,col:'m',dash:1}],T:[E],R:[['Razón de tiempos Q',Q.toFixed(3)],['Oscilación de la palanca',(be/R).toFixed(1)+'°']]}},
 plot:{xl:'θ (°)',yl:'φ palanca (°)',x:(P,t)=>t/R,y:(P,t)=>A2(P.d+P.r*S(t),P.r*C(t))/R}});
// ---------- 5 Ginebra
const gvPhi=(n,t)=>{const a=100*S(PI/n),tp=wrap(t+PI)-PI,c=Math.floor((t+PI)/TAU),tau=PI/2-PI/n;return{tp,c,fe:Math.abs(tp)<=tau?A2(a*S(tp),100-a*C(tp)):Math.sign(tp)*PI/n}};
add({id:'ginebra',nm:'Cruz de Malta',tag:['Levas','Intermitente'],sub:'Convierte un giro continuo en saltos con pausas, como en un proyector de cine.',w:1.4,
 P:[{k:'n',l:'Ranuras',min:3,max:8,v:4,st:1}],
 f(P,t){const n=P.n,Cc=100,a=Cc*S(PI/n),Rw=SQ(Cc*Cc-a*a),{tp,c,fe}=gvPhi(n,t),Wp=[Cc,0],pin=[a*C(t),a*S(t)],rot=-(c*TAU/n+fe),sl=[];
  for(let j=0;j<n;j++){const an=PI+rot+j*TAU/n;sl.push({g:'line',p:[Cc+(Cc-a)*C(an),(Cc-a)*S(an)],q:[Cc+Rw*C(an),Rw*S(an)],col:'b',w:7})}
  return{L:[[[0,0],pin,1]],J:[[[0,0],1],[Wp,1],[pin,2]],S:[{g:'circ',c:Wp,r:Rw,col:'b',fill:1},{g:'circ',c:[0,0],r:a+14,col:'m',dash:1},...sl],T:[pin],R:[['Avance por vuelta',(360/n).toFixed(1)+'°'],['Tiempo de reposo',((.5+1/n)*100).toFixed(0)+'%']]}},
 plot:{xl:'θ motriz (°)',yl:'giro de la cruz (°)',xr:()=>[-PI,PI],x:(P,t)=>t/R,y:(P,t)=>(gvPhi(P.n,t).fe+PI/P.n)/R}});
// ---------- 6 leva
const camS=(th,h)=>{th=wrap(th);const b=TAU/3;if(th<b){const u=th/b;return h*(u-S(TAU*u)/TAU)}if(th<PI)return h;if(th<PI+b){const u=(th-PI)/b;return h*(1-(u-S(TAU*u)/TAU))}return 0};
const RR=7,camProf=memo((Rb,h,N=360)=>{const pts=[],rho=f=>Rb+RR+camS(f,h);for(let i=0;i<N;i++){const f=i*TAU/N,e=1e-4,r0=rho(f),dr=(rho(f+e)-rho(f-e))/(2*e),tx=dr*C(f)-r0*S(f),ty=dr*S(f)+r0*C(f),tl=H(tx,ty);pts.push([r0*C(f)-RR*ty/tl,r0*S(f)+RR*tx/tl])}return pts});
add({id:'leva',nm:'Leva y seguidor',tag:['Levas'],sub:'Un perfil que ordena el movimiento. Así abren las válvulas de un motor.',w:1.2,
 P:[{k:'h',l:'Alzada',min:8,max:30,v:20},{k:'Rb',l:'Radio base',min:25,max:50,v:32}],
 f(P,t){const rot=PI/2-t,cr=C(rot),sr=S(rot),prof=camProf(P.Rb,P.h).map(p=>[p[0]*cr-p[1]*sr,p[0]*sr+p[1]*cr]),s=camS(t,P.h),RC=[0,P.Rb+RR+s];
  return{L:[[RC,[0,RC[1]+70],0]],J:[[[0,0],1]],S:[{g:'poly',p:prof,col:'a',fill:1},{g:'circ',c:RC,r:RR,col:'b',fill:1},{g:'line',p:[-9,RC[1]+20],q:[-9,RC[1]+66],col:'m'},{g:'line',p:[9,RC[1]+20],q:[9,RC[1]+66],col:'m'}],T:[],R:[['Desplazamiento s',s.toFixed(2)],['Ángulo de presión',Math.abs(camPA(P,t)).toFixed(1)+'°'],['Presión máxima',camPAm(P.Rb,P.h).toFixed(1)+'°'],['Alzada',P.h.toFixed(0)]]}},
 plot:{xl:'θ de la leva (°)',yl:'s seguidor',x:(P,t)=>t/R,y:(P,t)=>camS(t,P.h)}});
// ---------- 7 engranajes
const M5=5,gOff=(z,rot)=>{const p=TAU/z;let e=wrap(rot)%p;return e>p/2?e-p:e}; // desfase del diente más cercano al ángulo 0
add({id:'engranajes',nm:'Engranajes',tag:['Engranajes'],sub:'Relación fija entre dos ejes. Lo que se pierde en velocidad se gana en par.',w:1.0,
 P:[{k:'z1',l:'Dientes del piñón',min:8,max:24,v:12,st:1},{k:'z2',l:'Dientes de la rueda',min:12,max:40,v:20,st:1}],
 f(P,t){const{z1,z2}=P,r1=M5*z1/2,r2=M5*z2/2,G2=[r1+r2,0];
  return{L:[],J:[[[0,0],1],[G2,1]],S:[{g:'gear',c:[0,0],r:r1,z:z1,rot:t,col:'a'},{g:'gear',c:G2,r:r2,z:z2,rot:PI-PI/z2-z1/z2*t,col:'b'}],T:[],R:[['Relación ω₂/ω₁',(-z1/z2).toFixed(3)],['Par ×',(z2/z1).toFixed(2)]]}}});
// ---------- 8 piñón y cremallera
add({id:'cremallera',nm:'Piñón y cremallera',tag:['Engranajes'],sub:'De giro a línea recta, como en la dirección de un automóvil.',w:1.0,
 P:[{k:'z',l:'Dientes del piñón',min:8,max:24,v:12,st:1}],
 f(P,t){const z=P.z,r=M5*z/2,pp=TAU*r/z,th=Math.min(10,r*.32),ro=-r-.55*th,ti=-r+.45*th,x0=r*t+r*PI/2,base=((x0%pp)+pp)%pp,pts=[];
  for(let k=-9;k<=9;k++){const gc=base+pp/2+k*pp;pts.push([gc-pp*.5,ro],[gc-pp*.28,ro],[gc-pp*.15,ti],[gc+pp*.15,ti],[gc+pp*.28,ro],[gc+pp*.5,ro])}
  const poly=[[pts[0][0],ro-16],...pts,[pts[pts.length-1][0],ro-16]];
  return{L:[],J:[[[0,0],1]],S:[{g:'gear',c:[0,0],r,z,rot:t,col:'a'},{g:'poly',p:poly,col:'b',fill:1}],T:[],R:[['Desplazamiento',(r*t).toFixed(1)],['Paso',pp.toFixed(2)]]}},
 V:P=>{const r=M5*P.z/2;return[-r-60,-r-40,r+60,r+30]}});
// ---------- 9 planetario
add({id:'planetario',nm:'Tren planetario',tag:['Engranajes'],sub:'Mucha reducción en poco espacio, con los ejes alineados.',w:1.4,
 P:[{k:'zp',l:'Dientes del planeta',min:6,max:18,v:12,st:3}],
 f(P,t){const Zs=12,Zp=P.zp,Zr=Zs+2*Zp,m=3.4,Rs=m*Zs/2,Rp=m*Zp/2,Rr=m*Zr/2,tc=t*Zs/(Zs+Zr),pp=TAU/Zp,pr=TAU/Zr,rp0=PI-pp/2+tc*(1-Zr/Zp),S_=[{g:'gear',c:[0,0],r:Rr,z:Zr,rot:(Zp%2?pr/2:0),int:1,col:'m'},{g:'gear',c:[0,0],r:Rs,z:Zs,rot:t,col:'a'}],L=[],J=[[[0,0],1]],ca=[];
  for(let k=0;k<3;k++){const an=tc+k*TAU/3,c=[(Rs+Rp)*C(an),(Rs+Rp)*S(an)];S_.push({g:'gear',c,r:Rp,z:Zp,rot:rp0+k*TAU/3,col:'b'});L.push([[0,0],c,0]);J.push([c,0]);ca.push(c)}
  const tr=[ca[0][0]+Rp*.82*C(rp0),ca[0][1]+Rp*.82*S(rp0)];
  return{L,J,S:S_,T:[tr],R:[['Reducción (aro fijo)',((Zs+Zr)/Zs).toFixed(2)+' : 1'],['ω portador / ω sol',(Zs/(Zs+Zr)).toFixed(3)]]}}});
// ---------- 10 Peaucellier
add({id:'peaucellier',nm:'Peaucellier–Lipkin',tag:['Barras','Línea recta'],sub:'Traza una recta exacta usando solo barras articuladas.',w:1.0,
 P:[{k:'l',l:'Barras largas',min:55,max:95,v:85},{k:'s',l:'Lados del rombo',min:30,max:55,v:40}],
 rg:P=>{const r=40,q=Math.max(0,(P.l-P.s)/(2*r)),tm=2*Math.acos(Math.min(.97,q))*.985;return[-tm,tm]},
 f(P,t){const{l,s}=P,r=40,O=[0,0],Q=[r,0],M=[r+r*C(t),r*S(t)],A=ci(O,l,M,s,1),B=ci(O,l,M,s,-1),Pp=[A[0]+B[0]-M[0],A[1]+B[1]-M[1]],x0=(l*l-s*s)/(2*r);
  return{L:[[Q,M,1],[O,A,0],[O,B,0],[A,M,0],[M,B,0],[A,Pp,0],[Pp,B,0]],J:[[O,1],[Q,1],[M,0],[A,0],[B,0],[Pp,2]],S:[{g:'line',p:[x0,-120],q:[x0,120],col:'g',dash:1}],T:[Pp],R:[['Desvío de la recta',Math.abs(Pp[0]-x0).toExponential(1)],['|OM|·|OP| = l² − s²',(H(M[0],M[1])*H(Pp[0],Pp[1])).toFixed(1)]]}}});
// ---------- 11 manivela-balancín de línea recta aproximada
const slPath=memo((g,c,q,p,N=360)=>{const pts=[];for(let k=0;k<N;k++){const t=k*TAU/N,A=[24*C(t),24*S(t)],B=ci(A,c,[g,0],q,1),th=A2(B[1]-A[1],B[0]-A[0]);pts.push([A[0]+p*C(th),A[1]+p*S(th)])}return pts});
// tramo contiguo más largo (≤ 70% del ciclo) cuyos puntos se apartan de su cuerda a lo sumo 0.4% de ella; búsqueda exhaustiva
const slStraight=memo((pts)=>{const N=pts.length;let best={n:0,f:0,len:0,dev:0};for(let i=0;i<N;i++)for(let n=Math.floor(N*.7);n>Math.max(best.n,8);n--){const p0=pts[i],p1=pts[(i+n)%N],ch=H(p1[0]-p0[0],p1[1]-p0[1]);if(ch<1e-6)continue;let dm=0;for(let k=1;k<n&&dm<=.004*ch;k++){const p=pts[(i+k)%N];dm=Math.max(dm,Math.abs((p1[0]-p0[0])*(p0[1]-p[1])-(p0[0]-p[0])*(p1[1]-p0[1]))/ch)}if(dm<=.004*ch){best={n,f:n/N,len:ch,dev:dm};break}}return best});
add({id:'recta-aproximada',nm:'Línea casi recta',tag:['Barras','Línea recta'],sub:'Un punto del acoplador dibuja un tramo casi recto.',w:1.1,
 P:[{k:'p',l:'Posición del trazador',min:50,max:110,v:90}],
 f(P,t){const g=66,c=60,q=90,O=[0,0],O4=[g,0],A=[24*C(t),24*S(t)],B=ci(A,c,O4,q,1),th=A2(B[1]-A[1],B[0]-A[0]),T=[A[0]+P.p*C(th),A[1]+P.p*S(th)],st=slStraight(slPath(g,c,q,P.p));
  return{L:[[O,A,1],[A,B,0],[B,O4,0],[A,T,0],[O,O4,2]],J:[[O,1],[O4,1],[A,0],[B,0],[T,2]],S:[],T:[T],R:[['Tramo casi recto',(st.f*100).toFixed(0)+'% del ciclo'],['Desvío máx.',st.len?(st.dev/st.len*100).toFixed(2)+'%':'—']]}}});
// ---------- 12 Ackermann
const AW=140,AL=240,AA=20;
const ackD2=(g,d1)=>{const K1=[-AW/2,AL],K2=[AW/2,AL],tt=AW-2*AA*S(g),A1=[K1[0]+AA*S(g+d1),K1[1]-AA*C(g+d1)],n0=[K2[0]-AA*S(g),K2[1]-AA*C(g)],c1=ci(A1,tt,K2,AA,1),c2=ci(A1,tt,K2,AA,-1),P=H(c1[0]-n0[0],c1[1]-n0[1])<H(c2[0]-n0[0],c2[1]-n0[1])?c1:c2;return{A1,A2:P,d2:A2(P[0]-K2[0],-(P[1]-K2[1]))+g}};
const ackPair=(g,t)=>{const q=Math.abs(t),o=ackD2(g,q);return t>=0?{d1:q,d2:o.d2,A1:o.A1,A2:o.A2}:{d1:-o.d2,d2:-q,A1:[-o.A2[0],o.A2[1]],A2:[-o.A1[0],o.A1[1]]}};
const ackErr=(g,t)=>{const q=Math.abs(t);if(q<1e-3)return{di:0,dout:0,ideal:0,err:0};const dout=ackD2(g,q).d2,ideal=Math.atan(1/(1/Math.tan(q)+AW/AL));return{di:q,dout,ideal,err:dout-ideal}};
add({id:'ackermann',nm:'Dirección Ackermann',tag:['Barras','Locomoción'],sub:'Las dos ruedas giran ángulos distintos para trazar curvas sin patinar.',w:1.0,
 P:[{k:'g',l:'Ángulo de los brazos γ (°)',min:8,max:32,v:23.75,st:.25}],
 rg:()=>[-28*R,28*R],
 f(P,t){const g=P.g*R,K1=[-AW/2,AL],K2=[AW/2,AL],{d1,d2,A1,A2:A2p}=ackPair(g,t),e=ackErr(g,t),wh=(K,d)=>{const c=C(d),s=S(d),p=[[-7,-16],[7,-16],[7,16],[-7,16]].map(q=>[K[0]+q[0]*c-q[1]*s,K[1]+q[0]*s+q[1]*c]);return{g:'poly',p,col:'a',fill:1}},ax=(K,d)=>({g:'line',p:K,q:[K[0]+(d>=0?-1:1)*0,K[1]],col:'m'});
  const lines=[[K1,d1],[K2,d2]].map(([K,d])=>{const sn=S(d);if(Math.abs(sn)<1e-3)return null;const s_=-AL/sn,X=[K[0]+s_*C(d),0];return{g:'line',p:K,q:X,col:'g',dash:1}}).filter(Boolean);
  return{L:[[K1,A1,1],[K2,A2p,1],[A1,A2p,0]],J:[[K1,1],[K2,1],[A1,0],[A2p,0]],S:[{g:'line',p:[-AW/2-60,0],q:[AW/2+60,0],col:'m',w:3},{g:'poly',p:[[-AW/2+10,-12],[AW/2-10,-12],[AW/2-10,AL+12],[-AW/2+10,AL+12]],col:'m',fill:1},wh(K1,d1),wh(K2,d2),wh([-AW/2,0],0),wh([AW/2,0],0),...lines],T:[],R:[['Rueda interior / exterior',(Math.abs(e.di)/R).toFixed(1)+'° / '+(Math.abs(e.dout)/R).toFixed(1)+'°'],['Error vs. Ackermann ideal',(Math.abs(e.err)/R).toFixed(2)+'°']]}},
 V:()=>[-AW/2-130,-40,AW/2+130,AL+70],
 plot:{xl:'rueda interior (°)',yl:'rueda exterior (°)',xr:()=>[0,28*R],x:(P,t)=>t/R,y:(P,t)=>ackD2(P.g*R,t).d2/R,y2:(P,t)=>Math.atan(1/(1/Math.tan(Math.max(t,1e-3))+AW/AL))/R,y2l:'ideal'}});
// ---------- 13 tijera
add({id:'tijera',nm:'Plataforma de tijera',tag:['Barras','Potencia'],sub:'Mucha altura desplegada y casi nada de espacio al guardarla.',w:1.0,
 P:[{k:'n',l:'Pisos de tijera',min:2,max:7,v:4,st:1},{k:'l',l:'Longitud de cada brazo',min:20,max:30,v:24}],
 rg:()=>[.32,1.2],
 f(P,t){const n=P.n,l=P.l,h=2*l*S(t),w=2*l*C(t),L=[],J=[],T=[w/2,n*h];
  for(let k=0;k<n;k++){L.push([[0,k*h],[w,(k+1)*h],0],[[w,k*h],[0,(k+1)*h],0]);J.push([[w/2,(k+.5)*h],0])}
  J.push([[0,0],1],[[w,0],0],[[0,n*h],0],[[w,n*h],0]);for(let k=1;k<n;k++)J.push([[0,k*h],0],[[w,k*h],0]);
  return{L,J,S:[{g:'poly',p:[[-16,n*h],[w+16,n*h],[w+16,n*h+9],[-16,n*h+9]],col:'b',fill:1},{g:'line',p:[-30,-5],q:[w+90,-5],col:'m',w:3}],T:[T],R:[['Altura',(n*h).toFixed(1)],['Ancho de la base',w.toFixed(1)],['Subida por cierre',(n/Math.tan(t)).toFixed(1)]]}},
 plot:{xl:'ángulo del brazo (°)',yl:'altura',xr:()=>[.32,1.2],x:(P,t)=>t/R,y:(P,t)=>P.n*2*P.l*S(t)}});
// ---------- 14 pata de Jansen
const JN={a:38,b:41.5,c:39.3,d:40.1,e:55.8,f:39.4,g:36.7,h:65.7,i:49,j:50,k:61.9,l:7.8},SG=[-1,-1,1,-1,1];
const jan=(t,m=15)=>{const G=[-JN.a,-JN.l],J1=[m*C(t),m*S(t)],J2=ci(J1,JN.j,G,JN.b,SG[0]),J3=ci(J2,JN.e,G,JN.d,SG[1]),J4=ci(J1,JN.k,G,JN.c,SG[2]),J5=ci(J3,JN.f,J4,JN.g,SG[3]),F=ci(J4,JN.i,J5,JN.h,SG[4]);return{G,J1,J2,J3,J4,J5,F}};
const janInfo=memo((m)=>{const F=[];for(let k=0;k<360;k++)F.push(jan(k*R,m).F);const ys=F.map(p=>p[1]),y0=Math.min(...ys),Hh=Math.max(...ys)-y0,idx=[];F.forEach((p,i)=>{if(p[1]<y0+.07*Hh)idx.push(i)});let dx=0;idx.forEach(i=>dx+=F[(i+1)%360][0]-F[i][0]);const sgn=dx>0?-1:1,vf=Math.abs(dx/idx.length)*(180/PI)*-1;return{y0,H:Hh,W:Math.max(...F.map(p=>p[0]))-Math.min(...F.map(p=>p[0])),flat:idx.length/360,sgn,vf}});
add({id:'jansen',nm:'Pata de Jansen',tag:['Barras','Locomoción'],sub:'La pata caminante de las esculturas de Theo Jansen.',w:1.5,
 P:[{k:'m',l:'Radio de la manivela',min:9,max:16,v:15}],
 f(P,t){const inf=janInfo(P.m),tt=inf.sgn*t,{G,J1,J2,J3,J4,J5,F}=jan(tt,P.m),O=[0,0];
  return{L:[[O,J1,1],[J1,J2,0],[G,J2,0],[J2,J3,0],[G,J3,0],[J1,J4,0],[G,J4,0],[J3,J5,0],[J4,J5,0],[J4,F,0],[J5,F,0]],J:[[O,1],[G,1],[J1,0],[J2,0],[J3,0],[J4,0],[J5,0],[F,2]],S:[{g:'poly',p:[J4,J5,F],col:'b',fill:1},{g:'ticks',y:inf.y0-3,off:inf.vf*(inf.sgn*t)*-1*-1}],T:[F],R:[['Zancada (ancho del pie)',inf.W.toFixed(1)],['Fracción de apoyo',(inf.flat*100).toFixed(0)+'%']]}}});

// ===== ampliación: limadora, pantógrafo, cinco barras; estática y síntesis del cuatro barras =====
const shX=(P,t)=>{const{d,r}=P,A=[r*C(t),d+r*S(t)],phi=A2(A[1],A[0]),Lz=d+r+34,E=[Lz*C(phi),Lz*S(phi)],yR=Lz+30;return E[0]+SQ(Math.max(0,150*150-(yR-E[1])**2))};
const shQ=memo((d,r)=>{const N=1440;let up=0,pv=shX({d,r},0);for(let i=1;i<=N;i++){const x=shX({d,r},i*TAU/N);if(x>pv)up++;pv=x}return Math.max(up,N-up)/Math.max(1,Math.min(up,N-up))});
const shStroke=memo((d,r)=>{let a=1e9,b=-1e9;for(let i=0;i<360;i++){const x=shX({d,r},i*TAU/360);a=Math.min(a,x);b=Math.max(b,x)}return b-a});
add({id:'limadora',nm:'Limadora',tag:['Barras','Potencia'],sub:'El retorno rápido en una máquina, con carro y herramienta.',w:1.2,
 P:[{k:'d',l:'Distancia entre ejes',min:55,max:110,v:80},{k:'r',l:'Radio de la manivela',min:18,max:50,v:35}],
 f(P,t){const{d,r}=P,O4=[0,0],O2=[0,d],A=[r*C(t),d+r*S(t)],phi=A2(A[1],A[0]),Lz=d+r+34,E=[Lz*C(phi),Lz*S(phi)],yR=Lz+30,Rm=[shX(P,t),yR],be=2*Math.asin(Math.min(.99,r/d)),Q=(PI+be)/(PI-be);
  return{L:[[O2,A,1],[O4,E,0],[E,Rm,0]],J:[[O2,1],[O4,1],[A,0],[E,0],[Rm,2]],S:[{g:'circ',c:O2,r,col:'m',dash:1},{g:'poly',p:[[Rm[0]-8,yR-12],[Rm[0]+56,yR-12],[Rm[0]+56,yR+12],[Rm[0]-8,yR+12]],col:'b',fill:1},{g:'line',p:[Rm[0]+56,yR],q:[Rm[0]+86,yR],col:'b',w:5},{g:'line',p:[-70,yR-14],q:[shStroke(P.d,P.r)+d+80,yR-14],col:'m'}],T:[Rm],R:[['Q de la palanca (fórmula)',Q.toFixed(3)],['Q del carro (medido)',shQ(d,r).toFixed(3)],['Carrera del carro',shStroke(d,r).toFixed(1)]]}},
 plot:{xl:'θ (°)',yl:'posición del carro',x:(P,t)=>t/R,y:(P,t)=>shX(P,t)}});
// pantógrafo: O fijo; I en la barra AD a fracción 1/2; T = O + 2(I−O)
const PA={a:60,b:40,c:20,w:36,tt:.5};
const pantIn=(rho,t)=>[60+rho*(C(t)+.3*C(5*t)),rho*(S(t)+.3*S(5*t))];
const pantIn_path=memo(rho=>{const p=[];for(let k=0;k<240;k++)p.push(pantIn(rho,k*TAU/240));return p});
const pant=(I)=>{const{a,b,c,w,tt}=PA,r=H(I[0],I[1]),cb=clamp((r*r-a*a-(tt*w)**2)/(2*a*tt*w)),be=Math.acos(cb),ph=A2(I[1],I[0])-A2(tt*w*S(be),a+tt*w*C(be)),u=[C(ph),S(ph)],wv=[w*C(ph+be),w*S(ph+be)],O=[0,0],A=[a*u[0],a*u[1]],B=[(a+b)*u[0],(a+b)*u[1]],D=[A[0]+wv[0],A[1]+wv[1]],Cc=[B[0]+wv[0],B[1]+wv[1]],T=[Cc[0]+c*u[0],Cc[1]+c*u[1]];return{O,A,B,D,C:Cc,T,I:[A[0]+tt*wv[0],A[1]+tt*wv[1]]}};
add({id:'pantografo',nm:'Pantógrafo',tag:['Barras'],sub:'Copia un dibujo al doble de tamaño sin calcular nada.',w:.8,
 P:[{k:'rho',l:'Tamaño del dibujo',min:5,max:13,v:10}],
 f(P,t){const I0=pantIn(P.rho,t),s=pant(I0),err=H(s.T[0]-2*s.I[0],s.T[1]-2*s.I[1]);
  return{L:[[s.O,s.B,1],[s.D,s.T,0],[s.A,s.D,0],[s.B,s.C,0],[s.O,s.T,2]],J:[[s.O,1],[s.A,0],[s.B,0],[s.D,0],[s.C,0],[s.I,2],[s.T,2]],S:[{g:'poly',p:pantIn_path(P.rho),col:'m'}],T:[s.T],R:[['Escala salida / entrada','2 : 1'],['Error de similitud',err.toExponential(1)]]}}});
// cinco barras con efector arrastrable (cinemática inversa)
const FD=60,fiveFeas=(P,E)=>[[-FD/2,0],[FD/2,0]].every(M=>{const d=H(E[0]-M[0],E[1]-M[1]);return d<=P.r+P.l-1e-6&&d>=Math.abs(P.r-P.l)+1e-6});
const fiveIK=(P,E0)=>{const Ec=[0,-(P.r+P.l)*.62];let E=E0;if(!fiveFeas(P,E)){let lo=0,hi=1;for(let i=0;i<40;i++){const m=(lo+hi)/2;fiveFeas(P,[Ec[0]+(E0[0]-Ec[0])*m,Ec[1]+(E0[1]-Ec[1])*m])?lo=m:hi=m}E=[Ec[0]+(E0[0]-Ec[0])*lo,Ec[1]+(E0[1]-Ec[1])*lo]}
 const M1=[-FD/2,0],M2=[FD/2,0],A=ci(M1,P.r,E,P.l,-1),B=ci(M2,P.r,E,P.l,1);return{M1,M2,A,B,E}};
const fiveAuto=(P,t)=>[P.s*S(t),-(P.r+P.l)*.62+P.s*.8*S(2*t+.6)];
add({id:'cinco-barras',nm:'Cinco barras',tag:['Barras','Robótica'],sub:'Un robot de dos motores. Arrastra el punto y se calculan los ángulos.',w:.9,drag:true,
 P:[{k:'r',l:'Brazo proximal',min:35,max:60,v:45},{k:'l',l:'Brazo distal',min:55,max:90,v:70},{k:'s',l:'Tamaño del movimiento automático',min:10,max:40,v:25}],
 V:P=>[-(P.r+P.l)-30,-(P.r+P.l)-20,(P.r+P.l)+30,P.r+20],
 f(P,t,ptr){const{M1,M2,A,B,E}=fiveIK(P,ptr||fiveAuto(P,t)),q1=A2(A[1]-M1[1],A[0]-M1[0])/R,q2=A2(B[1]-M2[1],B[0]-M2[0])/R;
  return{L:[[M1,A,1],[M2,B,1],[A,E,0],[B,E,0],[M1,M2,2]],J:[[M1,1],[M2,1],[A,0],[B,0],[E,2]],S:[{g:'circ',c:M1,r:P.r+P.l,col:'m',dash:1},{g:'circ',c:M2,r:P.r+P.l,col:'m',dash:1}],T:[E],R:[['Motor izquierdo',norm90(q1).toFixed(1)+'°'],['Motor derecho',norm90(q2).toFixed(1)+'°'],['Efector',E[0].toFixed(0)+', '+E[1].toFixed(0)]]}},
 plot:{xl:'fase (°)',yl:'ángulos de los motores (°)',ang:true,x:(P,t)=>t/R,y:(P,t)=>{const{M1,A}=fiveIK(P,fiveAuto(P,t));return A2(A[1]-M1[1],A[0]-M1[0])/R},y2:(P,t)=>{const{M2,B}=fiveIK(P,fiveAuto(P,t));return A2(B[1]-M2[1],B[0]-M2[0])/R}}});
// cuatro barras: estática y síntesis de retorno rápido
const fbStat=(Lg,A,B,T2)=>{const ux=B[0]-A[0],uy=B[1]-A[1],l=H(ux,uy),u=[ux/l,uy/l],cr=A[0]*u[1]-A[1]*u[0];if(Math.abs(cr)<1e-9)return null;const Fc=-T2/(cr*1e-3),rB=[B[0]-Lg,B[1]],f=[-Fc*u[0],-Fc*u[1]];return{Fc,Tout:(rB[0]*f[1]-rB[1]*f[0])*1e-3}};
const FB=MECH.find(m=>m.id==='cuatro-barras');FB.P.push({k:'T',l:'Par de entrada T₂ (N·m, longitudes en mm)',min:-50,max:50,v:10,st:1});
{const f0=FB.f;FB.f=(P,t)=>{const s=f0(P,t),st=fbStat(100,s.J[2][0],s.J[3][0],P.T);if(st)s.R.push(['Par de salida T₄',st.Tout.toFixed(1)+' N·m'],['Fuerza en el acoplador',Math.abs(st.Fc).toFixed(0)+' N '+(st.Fc>0?'(tensión)':'(compresión)')]);else s.R.push(['Estática','posición singular']);return s}}
const fbSynth=(L4,psiDeg,Q)=>{const L1=100,ps=psiDeg*R,be=PI*(Q-1)/(Q+1),B1=[L4*C(-ps/2),L4*S(-ps/2)],B2=[L4*C(ps/2),L4*S(ps/2)],g=ph=>{const O=[L1*C(ph),L1*S(ph)],u=[B1[0]-O[0],B1[1]-O[1]],v=[B2[0]-O[0],B2[1]-O[1]];return Math.abs(A2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]))-be};
 for(let k=0;k<720;k++){let a=k*PI/360,b=(k+1)*PI/360;if(g(a)*g(b)>=0)continue;for(let i=0;i<50;i++){const m=(a+b)/2;if(g(a)*g(m)<=0)b=m;else a=m}const ph=(a+b)/2,O=[L1*C(ph),L1*S(ph)],d1=H(B1[0]-O[0],B1[1]-O[1]),d2=H(B2[0]-O[0],B2[1]-O[1]),far=Math.max(d1,d2),near=Math.min(d1,d2),P={r:(far-near)/2,c:(far+near)/2,q:L4},s1=O[0]*B1[1]-O[1]*B1[0],s2=O[0]*B2[1]-O[1]*B2[0];
  if(s1*s2<=0)continue;
  if(P.r>=10&&P.r<=45&&P.c>=55&&P.c<=110&&fbType(P)==='Manivela‑balancín')return P}return null};
FB.acts=[{l:'45°, Q = 1.25',fn:()=>fbSynth(60,45,1.25)},{l:'35°, Q = 1.15',fn:()=>fbSynth(70,35,1.15)},{l:'60°, Q = 1.3',fn:()=>fbSynth(55,60,1.3)}];
{const ORDER=['cuatro-barras','biela-manivela','yugo-escoces','retorno-rapido','limadora','ginebra','leva','engranajes','cremallera','planetario','peaucellier','pantografo','recta-aproximada','cinco-barras','ackermann','tijera','jansen'];MECH.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id))}

// ===== segunda ampliación: Freudenstein, Burmester y editor libre =====
const track=(L,t0,B,dT)=>{const n=Math.max(1,Math.ceil(Math.abs(dT)/.005)),h=dT/n;let t=t0;for(let i=0;i<n;i++){t+=h;const A=[L[1]*C(t),L[1]*S(t)],D=H(A[0]-L[0],A[1]);if(D>L[2]+L[3]||D<Math.abs(L[2]-L[3]))return null;const c1=ci(A,L[2],[L[0],0],L[3],1),c2=ci(A,L[2],[L[0],0],L[3],-1);B=H(c1[0]-B[0],c1[1]-B[1])<=H(c2[0]-B[0],c2[1]-B[1])?c1:c2}return{t,B}};
const wpi=x=>((x+PI)%TAU+TAU)%TAU-PI,dirD=(a,b,d)=>d*(((d*(b-a))%TAU)+TAU)%TAU;
function freud(L1,a,da,b,db){const x=[],y=[];for(let j=1;j<=3;j++){const t=a+da/2-da/2*C(PI*(2*j-1)/6);x.push(t*R);y.push((b+db/da*(t-a))*R)}
 const M=x.map((t,i)=>[C(y[i]),-C(t),1]),r=x.map((t,i)=>C(y[i]-t)),det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]),D=det(M);if(Math.abs(D)<1e-12)return null;
 const K=[0,1,2].map(c=>det(M.map((row,i)=>row.map((v,k)=>k===c?r[i]:v)))/D);if(K[0]<=0||K[1]<=0)return null;const L2=L1/K[0],L4=L1/K[1],L3s=L1*L1+L2*L2+L4*L4-2*L2*L4*K[2];if(L3s<=0)return null;return{L:[L1,L2,SQ(L3s),L4],x,y}}
const frDesign=memo((a,da,b,db)=>{const d=freud(100,a,da,b,db);if(!d||!d.L.every(v=>v>=8&&v<=300))return null;const[L1,L2,L3,L4]=d.L;
 for(const br of[1,-1]){const A0=[L2*C(d.x[0]),L2*S(d.x[0])],B0=ci(A0,L3,[L1,0],L4,br);if(Math.abs(wpi(A2(B0[1],B0[0]-L1)-d.y[0]))>1e-6)continue;let t=d.x[0],B=B0,ok=true;
  for(let j=1;j<3&&ok;j++){const s=track(d.L,t,B,d.x[j]-t);if(!s||Math.abs(wpi(A2(s.B[1],s.B[0]-L1)-d.y[j]))>1e-6){ok=false;break}t=s.t;B=s.B}if(ok)return{...d,br}}return null});
const frFeas=(L,t)=>{const D=H(L[1]*C(t)-L[0],L[1]*S(t));return D<=L[2]+L[3]&&D>=Math.abs(L[2]-L[3])};
const ghost=(A,B,k)=>[{g:'line',p:A,q:B,col:'g',dash:1,w:2.5},{g:'circ',c:A,r:2.2,col:'g',fill:1},{g:'circ',c:B,r:2.2,col:'g',fill:1},{g:'txt',p:[(A[0]+B[0])/2,(A[1]+B[1])/2],s:String(k+1),col:'g',dy:-9}];
add({id:'freudenstein',nm:'Síntesis de función',tag:['Síntesis','Barras'],sub:'Método de Freudenstein. Pides la función y se calculan las barras.',w:1.0,
 P:[{k:'a',l:'θ₂ inicial (°)',min:0,max:180,v:40},{k:'da',l:'Recorrido de entrada Δθ₂ (°)',min:20,max:120,v:50},{k:'b',l:'θ₄ inicial (°)',min:0,max:360,v:190},{k:'db',l:'Recorrido de salida Δθ₄ (°)',min:-80,max:80,v:-20}],
 rg:P=>{const d=frDesign(P.a,P.da,P.b,P.db);if(!d)return null;let lo=d.x[0],hi=d.x[2];if(lo>hi)[lo,hi]=[hi,lo];const e=.12;return[frFeas(d.L,lo-e)?lo-e:lo,frFeas(d.L,hi+e)?hi+e:hi]},
 f(P,t){const d=frDesign(P.a,P.da,P.b,P.db),L=d?d.L:[100,28,80,70],br=d?d.br:1,[L1,L2,L3,L4]=L,O=[0,0],O4=[L1,0],pos=u=>{const A=[L2*C(u),L2*S(u)];return{A,B:ci(A,L3,O4,L4,br)}},{A,B}=pos(t),gh=[];
  if(d)d.x.forEach((u,k)=>{const q=pos(u);gh.push(...ghost(q.A,q.B,k))});
  let err=0;if(d)d.x.forEach((u,i)=>{const q=pos(u);err=Math.max(err,Math.abs(wpi(A2(q.B[1],q.B[0]-L1)-d.y[i])))});
  return{L:[[O,A,1],[A,B,0],[B,O4,0],[O,O4,2]],J:[[O,1],[O4,1],[A,0],[B,0]],S:gh,T:[],R:d?[['Barras L₂ · L₃ · L₄',L2.toFixed(1)+' · '+L3.toFixed(1)+' · '+L4.toFixed(1)],['Error en los 3 puntos',(err/R).toExponential(1)+'°'],['Tipo',fbType({r:L2,c:L3,q:L4})]]:[['Estado','Sin diseño real con esos datos'],['Prueba','cambia θ₄ inicial o el signo de Δθ₄']]}},
 plot:{xl:'θ₂ (°)',yl:'θ₄ (°) · gris: función pedida',ang:true,anchor:P=>{const d=frDesign(P.a,P.da,P.b,P.db);return d?{t:d.x[1],y:d.y[1]/R}:null},x:(P,t)=>t/R,y:(P,t)=>{const d=frDesign(P.a,P.da,P.b,P.db);if(!d)return NaN;const A=[d.L[1]*C(t),d.L[1]*S(t)],B=ci(A,d.L[2],[d.L[0],0],d.L[3],d.br);return A2(B[1],B[0]-d.L[0])/R},y2:(P,t)=>P.b+P.db/P.da*(t/R-P.a),y2l:'pedida'}});
// Burmester: 3 posiciones del acoplador
function burm(Pz,a,b){const pos=(p,l)=>[p[0]+l[0]*C(p[2]*R)-l[1]*S(p[2]*R),p[1]+l[0]*S(p[2]*R)+l[1]*C(p[2]*R)],cc=q=>{const[A,B,Cc]=q,d=2*(A[0]*(B[1]-Cc[1])+B[0]*(Cc[1]-A[1])+Cc[0]*(A[1]-B[1]));if(Math.abs(d)<1e-9)return null;const a2=A[0]**2+A[1]**2,b2=B[0]**2+B[1]**2,c2=Cc[0]**2+Cc[1]**2;return[(a2*(B[1]-Cc[1])+b2*(Cc[1]-A[1])+c2*(A[1]-B[1]))/d,(a2*(Cc[0]-B[0])+b2*(A[0]-Cc[0])+c2*(B[0]-A[0]))/d]};
 const Ak=Pz.map(p=>pos(p,a)),Bk=Pz.map(p=>pos(p,b)),O2=cc(Ak),O4=cc(Bk);if(!O2||!O4)return null;const g=A2(O4[1]-O2[1],O4[0]-O2[0]),rot=q=>{const dx=q[0]-O2[0],dy=q[1]-O2[1];return[dx*C(-g)-dy*S(-g),dx*S(-g)+dy*C(-g)]};
 return{L:[H(O4[0]-O2[0],O4[1]-O2[1]),H(Ak[0][0]-O2[0],Ak[0][1]-O2[1]),H(a[0]-b[0],a[1]-b[1]),H(Bk[0][0]-O4[0],Bk[0][1]-O4[1])],t:Ak.map(q=>{const r=rot(q);return A2(r[1],r[0])}),Bt:Bk.map(rot)}}
const buDesign=memo((x,y,f,f0,lb)=>{const Pz=[0,.5,1].map(s=>[x*s,y*4*s*(1-s),f0+f*s]),r=burm(Pz,[0,0],[lb,0]);if(!r||!r.L.every(v=>v>=10&&v<=300))return null;
 for(const dir of[1,-1]){let t=r.t[0],B=r.Bt[0],ok=true;const tt=[t];for(let j=1;j<3&&ok;j++){const dT=dirD(t,r.t[j],dir),s=track(r.L,t,B,dT);if(!s||H(s.B[0]-r.Bt[j][0],s.B[1]-r.Bt[j][1])>1e-6){ok=false;break}t=s.t;B=s.B;tt.push(t)}
  if(ok){const A0=[r.L[1]*C(r.t[0]),r.L[1]*S(r.t[0])],c1=ci(A0,r.L[2],[r.L[0],0],r.L[3],1),br=H(c1[0]-r.Bt[0][0],c1[1]-r.Bt[0][1])<1e-6?1:-1;return{...r,tt,br,Pz,lb}}}return null});
add({id:'burmester',nm:'Síntesis de tres posiciones',tag:['Síntesis','Barras'],sub:'Método de Burmester. Pides tres posiciones y salen los pivotes.',w:.9,
 P:[{k:'x',l:'Recorrido horizontal',min:30,max:90,v:60},{k:'y',l:'Altura del arco',min:6,max:40,v:16},{k:'f',l:'Giro total del acoplador (°)',min:20,max:90,v:50},{k:'f0',l:'Giro inicial (°)',min:-30,max:30,v:0},{k:'lb',l:'Separación de los pivotes A–B',min:40,max:80,v:70}],
 rg:P=>{const d=buDesign(P.x,P.y,P.f,P.f0,P.lb);return d?[Math.min(...d.tt),Math.max(...d.tt)]:null},
 f(P,t){const d=buDesign(P.x,P.y,P.f,P.f0,P.lb),L=d?d.L:[100,28,80,70],br=d?d.br:1,O=[0,0],O4=[L[0],0],pos=u=>{const A=[L[1]*C(u),L[1]*S(u)],B=ci(A,L[2],O4,L[3],br),th=A2(B[1]-A[1],B[0]-A[0]),T=[(A[0]+B[0])/2-22*S(th),(A[1]+B[1])/2+22*C(th)];return{A,B,T}},{A,B,T}=pos(t),gh=[];
  if(d)d.t.forEach((u,k)=>{const q=pos(u);gh.push(...ghost(q.A,q.B,k))});
  return{L:[[O,A,1],[A,B,0],[B,O4,0],[O,O4,2]],J:[[O,1],[O4,1],[A,0],[B,0],[T,2]],S:[...gh,{g:'poly',p:[A,B,T],col:'b',fill:1}],T:[T],R:d?[['Barras L₁ · L₂ · L₃ · L₄',d.L.map(v=>v.toFixed(0)).join(' · ')],['Las 3 posiciones','mismo circuito ✓'],['Tipo',fbType({r:d.L[1],c:d.L[2],q:d.L[3]})]]:[['Estado','Sin diseño continuo con esos datos'],['Prueba','cambia el giro o el arco']]}}});
// ===== editor libre (resolvedor general de restricciones, ya verificado) =====
function msolve(J,B,M,th){const tip=J[M.t],pv=J[M.p];tip.x=pv.x+M.d*C(th);tip.y=pv.y+M.d*S(th);const fr=[];J.forEach((j,i)=>{if(!j.f&&i!==M.t)fr.push(i)});const ix={};fr.forEach((i,k)=>ix[i]=k);const n=fr.length*2;let rm=0;
 for(let it=0;it<40;it++){const r=[],rows=[];for(const l of B){if(l.m)continue;const a=J[l.a],b=J[l.b],dx=b.x-a.x,dy=b.y-a.y,d=H(dx,dy)||1e-12,w={};r.push(d-l.d);if(l.a in ix){w[2*ix[l.a]]=-dx/d;w[2*ix[l.a]+1]=-dy/d}if(l.b in ix){w[2*ix[l.b]]=dx/d;w[2*ix[l.b]+1]=dy/d}rows.push(w)}
  for(const i of fr)if(J[i].s){const al=J[i].a||0,sa=S(al),ca=C(al),px=J[i].px||0,py=J[i].py!==undefined?J[i].py:J[i].y0;r.push(-sa*(J[i].x-px)+ca*(J[i].y-py));const w={};w[2*ix[i]]=-sa;w[2*ix[i]+1]=ca;rows.push(w)}
  rm=Math.max(0,...r.map(Math.abs));if(rm<1e-11||!n)return rm;const A=Array.from({length:n},()=>new Array(n+1).fill(0));
  rows.forEach((w,k)=>{const ks=Object.keys(w).map(Number);for(const p of ks){for(const q of ks)A[p][q]+=w[p]*w[q];A[p][n]-=w[p]*r[k]}});for(let p=0;p<n;p++)A[p][p]+=1e-9;
  for(let c=0;c<n;c++){let p=c;for(let i=c+1;i<n;i++)if(Math.abs(A[i][c])>Math.abs(A[p][c]))p=i;[A[c],A[p]]=[A[p],A[c]];const v=A[c][c];if(Math.abs(v)<1e-14)continue;for(let i=c+1;i<n;i++){const f=A[i][c]/v;for(let k=c;k<=n;k++)A[i][k]-=f*A[c][k]}}
  const dx=new Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=A[i][n];for(let k=i+1;k<n;k++)s-=A[i][k]*dx[k];dx[i]=Math.abs(A[i][i])<1e-14?0:s/A[i][i]}fr.forEach((i,k)=>{J[i].x+=dx[2*k];J[i].y+=dx[2*k+1]})}return rm}
function mmarch(E,dth){const n=Math.max(1,Math.ceil(Math.abs(dth)/(PI/360))),h=dth/n,sv=()=>E.J.map(j=>[j.x,j.y]),ld=s=>s.forEach((p,i)=>{E.J[i].x=p[0];E.J[i].y=p[1]});
 for(let i=0;i<n;i++){const s0=sv();if(msolve(E.J,E.B,E.M,E.th+h)<1e-7){E.th+=h;continue}let lo=0,hi=1,best=s0;for(let k=0;k<25;k++){const m=(lo+hi)/2;ld(s0);if(msolve(E.J,E.B,E.M,E.th+h*m)<1e-7){lo=m;best=sv()}else hi=m}ld(best);E.th+=h*lo;return false}return true}
const ED={J:[],B:[],M:null,th:0,dir:1,lim:null,blk:0,tool:'mv',sel:null,drag:null,view:null,ex:''};
const edMk=(x,y,f)=>({x,y,f:!!f,s:false,y0:y,a:0,px:x,py:y});
function edLoad(nm){const th0=40*R;let J=[],B=[],M=null;
 if(nm==='Biela‑manivela'){const r=30,l=100,A=[r*C(th0),r*S(th0)],x=A[0]+SQ(l*l-A[1]*A[1]);J=[edMk(0,0,1),edMk(A[0],A[1]),edMk(x,0)];J[2].s=true;B=[{a:0,b:1,d:r,m:true},{a:1,b:2,d:l}];M={p:0,t:1,d:r}}
 else if(nm!=='Vacío'){const A=[30*C(th0),30*S(th0)],Bq=ci(A,80,[100,0],70,1),t3=A2(Bq[1]-A[1],Bq[0]-A[0]),Pq=[A[0]+50*C(t3+40*R),A[1]+50*S(t3+40*R)];J=[edMk(0,0,1),edMk(A[0],A[1]),edMk(Bq[0],Bq[1]),edMk(100,0,1),edMk(Pq[0],Pq[1])];B=[{a:0,b:1,d:30,m:true},{a:1,b:2,d:80},{a:2,b:3,d:70},{a:1,b:4,d:0},{a:2,b:4,d:0}];M={p:0,t:1,d:30};
  if(nm==='Seis barras'){J.push(edMk(Pq[0]-20,Pq[1]-40),edMk(90,30,1));B.push({a:4,b:5,d:0},{a:5,b:6,d:0})}B.forEach(l=>{if(!l.d)l.d=H(J[l.a].x-J[l.b].x,J[l.a].y-J[l.b].y)})}
 Object.assign(ED,{J,B,M,th:M?th0:0,lim:null,blk:0,dir:1,sel:null,drag:null,view:null,ex:nm})}
const edRelen=h=>{const J=ED.J;ED.B.forEach(l=>{if(l.a===h||l.b===h)l.d=H(J[l.a].x-J[l.b].x,J[l.a].y-J[l.b].y)});if(J[h].s){J[h].y0=J[h].y;J[h].px=J[h].x;J[h].py=J[h].y}if(ED.M&&(ED.M.p===h||ED.M.t===h)){const a=J[ED.M.p],b=J[ED.M.t];ED.M.d=H(b.x-a.x,b.y-a.y);ED.th=A2(b.y-a.y,b.x-a.x)}};
const edAsp=v=>{const w=v[2]-v[0],hh=v[3]-v[1];if(w<1.6*hh){const c=(v[0]+v[2])/2,nw=1.6*hh;v[0]=c-nw/2;v[2]=c+nw/2}else{const c=(v[1]+v[3])/2,nh=w/1.6;v[1]=c-nh/2;v[3]=c+nh/2}return v};
const edGrow=(x,y,r)=>{const v=ED.view||edView(),m=20+r;let ch=false;if(x-m<v[0]){v[0]=x-m;ch=true}if(y-m<v[1]){v[1]=y-m;ch=true}if(x+m>v[2]){v[2]=x+m;ch=true}if(y+m>v[3]){v[3]=y+m;ch=true}if(ch)edAsp(v)};
const edView=()=>{let x0=-60,y0=-60,x1=60,y1=60;ED.J.forEach(j=>{x0=Math.min(x0,j.x);x1=Math.max(x1,j.x);y0=Math.min(y0,j.y);y1=Math.max(y1,j.y)});if(ED.M){const p=ED.J[ED.M.p];x0=Math.min(x0,p.x-ED.M.d);x1=Math.max(x1,p.x+ED.M.d);y0=Math.min(y0,p.y-ED.M.d);y1=Math.max(y1,p.y+ED.M.d)}return ED.view=edAsp([x0-30,y0-30,x1+30,y1+30])};
const edStatus=()=>{const M=ED.M,fr=ED.J.filter((j,i)=>!j.f&&!(M&&i===M.t)),n2=2*fr.length,mc=ED.B.filter(l=>!l.m).length+fr.filter(j=>j.s).length;return!M?'sin motor':n2===mc?'bien restringido ✓':n2>mc?'flexible: faltan '+(n2-mc):'sobrerrestringido: sobran '+(mc-n2)};
add({id:'editor',nm:'Taller libre',tag:['Taller'],sub:'Arma tu propio mecanismo con barras, correderas y un motor.',w:1,editor:true,
 P:[],V:()=>ED.view||edView(),
 tick(dt){if(!ED.M||ED.drag!==null||!dt)return;const g=ED.lim,w=.9;if(g&&g.lo!=null&&g.hi!=null&&g.hi-g.lo>1e-3){const mid=(g.lo+g.hi)/2,amp=(g.hi-g.lo)/2*.999;let ph=Math.asin(clamp((ED.th-mid)/amp));if(ED.dir<0)ph=PI-ph;ph+=w*dt/Math.max(amp,.05);ED.dir=C(ph)>=0?1:-1;if(!mmarch(ED,mid+amp*S(ph)-ED.th))ED.lim=null}else if(!mmarch(ED,ED.dir*w*dt)){ED.lim=ED.lim||{lo:null,hi:null};ED.lim[ED.dir>0?'hi':'lo']=ED.th;ED.dir=-ED.dir;ED.blk=15}if(ED.blk>0)ED.blk--},
 ptr(kind,p,sc,tol=16){const J=ED.J,hit=()=>{let b=-1,bd=tol;J.forEach((j,i)=>{const d=H(j.x-p[0],j.y-p[1])*sc;if(d<bd){bd=d;b=i}});return b};
  if(kind==='move'){if(ED.drag!==null){const j=J[ED.drag];j.x=p[0];j.y=p[1];edRelen(ED.drag);edGrow(j.x,j.y,0);return true}return false}
  if(kind==='up'){const was=ED.drag!==null;ED.drag=null;return was}
  const h=hit(),t=ED.tool,isM=i=>ED.M&&(ED.M.t===i||ED.M.p===i);ED.lim=null;
  if(t==='aj'&&h<0){J.push({x:p[0],y:p[1],f:false,s:false,y0:p[1],a:0,px:p[0],py:p[1]});edGrow(p[0],p[1],0);return true}
  if(h<0){ED.sel=null;return false}
  if(t==='mv'){ED.drag=h;return true}
  if(t==='br'){if(ED.sel===null){ED.sel=h;return false}const a=ED.sel;if(a!==h&&!ED.B.some(l=>(l.a===a&&l.b===h)||(l.a===h&&l.b===a)))ED.B.push({a,b:h,d:H(J[h].x-J[a].x,J[h].y-J[a].y)});ED.sel=null;return true}
  if(t==='fj'){if(!isM(h))J[h].f=!J[h].f;return true}
  if(t==='co'){const j=J[h];if(!j.f&&!(ED.M&&ED.M.t===h)){if(!j.s){j.s=true;j.a=0}else{j.a=(j.a||0)+PI/12;if(j.a>PI-1e-6)j.s=false}j.y0=j.y;j.px=j.x;j.py=j.y}return true}
  if(t==='mo'){if(ED.sel===null){ED.sel=h;return false}if(ED.sel!==h){const a=ED.sel;ED.sel=null;ED.B.forEach(l=>l.m=false);let l=ED.B.find(l=>(l.a===a&&l.b===h)||(l.a===h&&l.b===a));if(!l){l={a,b:h,d:0};ED.B.push(l)}l.m=true;l.a=a;l.b=h;J[a].f=true;J[h].f=false;J[h].s=false;ED.M={p:a,t:h,d:0};edRelen(h);edGrow(J[ED.M.p].x,J[ED.M.p].y,ED.M.d);return true}return false}
  if(t==='bo'){if(isM(h))ED.M=null;ED.B=ED.B.filter(l=>l.a!==h&&l.b!==h);const rm=i=>i>h?i-1:i;ED.B.forEach(l=>{l.a=rm(l.a);l.b=rm(l.b)});if(ED.M){ED.M.p=rm(ED.M.p);ED.M.t=rm(ED.M.t)}J.splice(h,1);ED.sel=null;return true}return false},
 f(P,t){const J=ED.J,L=[],Jn=[],Sh=[],adj=new Set(ED.B.flatMap(l=>[l.a+'-'+l.b,l.b+'-'+l.a])),seen=new Set();
  ED.B.forEach(l=>{L.push([[J[l.a].x,J[l.a].y],[J[l.b].x,J[l.b].y],l.m?1:0]);J.forEach((_,c)=>{if(c!==l.a&&c!==l.b&&adj.has(l.a+'-'+c)&&adj.has(l.b+'-'+c)){const k=[l.a,l.b,c].sort().join();if(!seen.has(k)){seen.add(k);Sh.push({g:'poly',p:[l.a,l.b,c].map(i=>[J[i].x,J[i].y]),col:'b',fill:1})}}})});
  J.forEach((j,i)=>{Jn.push([[j.x,j.y],j.f?1:(ED.M&&i===ED.M.t?2:0)]);if(ED.sel===i)Sh.push({g:'circ',c:[j.x,j.y],r:11,col:'a'});if(j.s){const ca=C(j.a||0),sa=S(j.a||0);Sh.push({g:'line',p:[j.x-ca*400,j.y-sa*400],q:[j.x+ca*400,j.y+sa*400],col:'m',dash:1},{g:'poly',p:[[-9,-6],[9,-6],[9,6],[-9,6]].map(q=>[j.x+q[0]*ca-q[1]*sa,j.y+q[0]*sa+q[1]*ca]),col:'b',fill:1})}});
  const free=J.findIndex((j,i)=>!j.f&&!(ED.M&&i===ED.M.t)&&i!==ED.M?.t);
  return{L,J:Jn,S:Sh,T:free>=0&&ED.M?[[J[free].x,J[free].y]]:[],R:[['Estado',ED.blk>0?'LÍMITE: el mecanismo se traba':edStatus()],['Articulaciones · barras',J.length+' · '+ED.B.length],['θ del motor',ED.M?(((ED.th/R)%360+360)%360).toFixed(1)+'°':'—']]}}});
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
{const BU=MECH.find(m=>m.id==='burmester'),FR=MECH.find(m=>m.id==='freudenstein');
 BU.al='No todas las combinaciones tienen solución';BU.acts=[{l:'Buscar otro diseño válido',fn:()=>{for(let i=0;i<800;i++){const p={x:rnd(30,90),y:rnd(6,40),f:rnd(20,90),f0:rnd(-30,30),lb:rnd(40,80)};if(buDesign(p.x,p.y,p.f,p.f0,p.lb))return p}return null}}];
 FR.al='No todas las combinaciones tienen solución';FR.acts=[{l:'Buscar otro diseño válido',fn:()=>{for(let i=0;i<800;i++){const p={a:rnd(0,180),da:rnd(20,120),b:rnd(0,360),db:rnd(-80,80)};if(frDesign(p.a,p.da,p.b,p.db))return p}return null}}]}
{const ORDER=['cuatro-barras','biela-manivela','yugo-escoces','retorno-rapido','limadora','ginebra','leva','engranajes','cremallera','planetario','peaucellier','pantografo','recta-aproximada','cinco-barras','ackermann','tijera','jansen','freudenstein','burmester','editor'];MECH.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id))}

edLoad('Cuatro barras');
// ===== tercera ampliación: velocidades, aceleraciones y μ(θ₂) del cuatro barras =====
const fbKin=(P,t)=>{const g=100,{A,B}=fbB(P,t),th3=A2(B[1]-A[1],B[0]-A[0]),th4=A2(B[1],B[0]-g),s34=S(th3-th4);if(Math.abs(s34)<1e-9)return null;const L2=P.r,L3=P.c,L4=P.q,w3=L2*S(th4-t)/(L3*s34),w4=L2*S(t-th3)/(L4*S(th4-th3)),px=50*C(th3+.7),py=50*S(th3+.7),
 vp=H(-L2*S(t)-w3*py,L2*C(t)+w3*px),Rr=L2*C(t)+w3*w3*L3*C(th3)-w4*w4*L4*C(th4),Ri=L2*S(t)+w3*w3*L3*S(th3)-w4*w4*L4*S(th4),det=L3*L4*s34,a3=-L4*(Rr*C(th4)+Ri*S(th4))/det,a4=-L3*(Ri*S(th3)+Rr*C(th3))/det,ap=H(-L2*C(t)-a3*py-w3*w3*px,-L2*S(t)+a3*px-w3*w3*py);return{th3,th4,w3,w4,vp,a3,a4,ap}};
const fbMu=(P,t)=>{const A=[P.r*C(t),P.r*S(t)],D=H(A[0]-100,A[1]);return Math.acos(clamp((P.c*P.c+P.q*P.q-D*D)/(2*P.c*P.q)))/R};
const fbMuR=memo((r,c,q)=>{const P={r,c,q},rg=FBM.rg(P),lo=rg?rg[0]:0,hi=rg?rg[1]:TAU;let mn=1e9,mx=-1e9,ef=1e9;for(let i=0;i<=720;i++){const u=fbMu(P,lo+(hi-lo)*i/720);mn=Math.min(mn,u);mx=Math.max(mx,u);ef=Math.min(ef,u,180-u)}return{min:mn,max:mx,eff:ef}});
const FBM=MECH.find(m=>m.id==='cuatro-barras'),cl_=(v,k)=>clamp(v,-k,k),X_=(P,t)=>t/R;
FBM.plots=[
 {nm:'θ₄',xl:'θ₂ (°)',yl:'ángulo de salida θ₄ (°)',ang:true,x:X_,y:(P,t)=>{const{B}=fbB(P,t);return A2(B[1],B[0]-100)/R}},
 {nm:'μ',xl:'θ₂ (°)',yl:'ángulo de transmisión μ (°) · zona roja: fuera de 40°–140°',x:X_,y:fbMu,bands:[[0,40],[140,180]],yinc:[30,150]},
 {nm:'ω₄/ω₂',xl:'θ₂ (°)',yl:'relación de velocidades ω₄/ω₂',x:X_,y:(P,t)=>{const k=fbKin(P,t);return k?cl_(k.w4,10):0}},
 {nm:'α₄/ω₂²',xl:'θ₂ (°)',yl:'aceleración angular α₄/ω₂²',x:X_,y:(P,t)=>{const k=fbKin(P,t);return k?cl_(k.a4,60):0}},
 {nm:'|v_P|',xl:'θ₂ (°)',yl:'velocidad del punto P por rad/s',x:X_,y:(P,t)=>{const k=fbKin(P,t);return k?Math.min(k.vp,400):0}}];
FBM.plot=FBM.plots[0];
FBM.tab=(P,t)=>{const k=fbKin(P,t),m=fbMuR(P.r,P.c,P.q);if(!k)return[['Velocidades y aceleraciones','posición singular (μ = 0° o 180°)']];
 return[['ω₃ / ω₂',k.w3.toFixed(3)],['ω₄ / ω₂',k.w4.toFixed(3)],['Ventaja mecánica T₄ / T₂',Math.abs(k.w4)<1e-9?'∞':(1/k.w4).toFixed(3)],['|v_P| por rad/s',k.vp.toFixed(2)],['α₃ / ω₂²',k.a3.toFixed(3)],['α₄ / ω₂²',k.a4.toFixed(3)],['|a_P| por (rad/s)²',k.ap.toFixed(2)],['μ mínimo · máximo',m.min.toFixed(1)+'° · '+m.max.toFixed(1)+'°'],['μ efectivo mínimo',m.eff.toFixed(1)+'°'+(m.eff>=40?' ✓':' (menor que 40°)')]]};

// ===== cuarta ampliación: velocidad y aceleración de los demás mecanismos (por ω = 1 rad/s), ángulo de presión de la leva =====
{const M=id=>MECH.find(m=>m.id===id),X=(P,t)=>t/R,vel='velocidad por rad/s',ace='aceleración por (rad/s)²',set=(id,first,more)=>{const m=M(id);m.plots=[{nm:first,...m.plot},...more.map(o=>({xl:m.plot.xl,xr:m.plot.xr,x:X,...o}))];m.plot=m.plots[0]};
 set('biela-manivela','Posición',[{nm:'Velocidad',yl:vel,y:(P,t)=>bmK(P,t).v},{nm:'Aceleración',yl:ace,y:(P,t)=>bmK(P,t).a}]);
 set('yugo-escoces','Posición',[{nm:'Velocidad',yl:vel,y:(P,t)=>-P.r*S(t)},{nm:'Aceleración',yl:ace,y:(P,t)=>-P.r*C(t)}]);
 set('retorno-rapido','Ángulo',[{nm:'Velocidad',yl:'velocidad de la palanca / velocidad de la manivela',y:qrW}]);
 set('limadora','Posición',[{nm:'Velocidad',yl:vel+' (positiva hacia la derecha)',y:shV}]);
 set('ginebra','Giro',[{nm:'Velocidad',yl:'velocidad de la cruz / velocidad motriz',y:gvW}]);
 set('leva','Posición',[{nm:'Velocidad',yl:vel,y:(P,t)=>camV(t,P.h)},{nm:'Aceleración',yl:ace,y:(P,t)=>camA(t,P.h)},{nm:'Presión',yl:'ángulo de presión (°), zona roja sobre 30°',y:camPA,bands:[[30,90],[-90,-30]],yinc:[-32,32]}]);
 set('ackermann','Ruedas',[{nm:'Error',yl:'error frente al ideal (°)',y:(P,t)=>ackErr(P.g*R,t).err/R}]);
 set('tijera','Altura',[{nm:'Subida por cierre',yl:'altura ganada por unidad que se cierra la base',y:(P,t)=>P.n/Math.tan(t)}]);
 M('ackermann').plots[0].leg=['mecanismo','ideal'];M('freudenstein').plot.leg=['obtenida','pedida'];M('freudenstein').plot.yl='ángulo de salida θ₄ (°)';M('cinco-barras').plot.leg=['motor izquierdo','motor derecho'];
 const pl=(id,k)=>M(id).plots[k];pl('biela-manivela',0).yl='posición del pistón';pl('yugo-escoces',0).yl='posición';pl('retorno-rapido',0).yl='ángulo de la palanca (°)';pl('ginebra',0).yl='giro de la cruz (°)';pl('leva',0).yl='desplazamiento del seguidor';pl('ackermann',0).yl='ángulo de la rueda exterior (°)';
 FBM.plots[1].yl='ángulo de transmisión μ (°), zona roja fuera de 40° a 140°'}
function bmK(P,t){const r=P.r,l=P.l,s=S(t),c=C(t),q=SQ(l*l-r*r*s*s);return{v:-r*s-r*r*s*c/q,a:-r*c-r*r*(c*c-s*s)/q-r**4*s*s*c*c/q**3}}
function qrW(P,t){const{d,r}=P;return r*(r+d*S(t))/(r*r+d*d+2*r*d*S(t))}
function shV(P,t){const{d,r}=P,phi=A2(d+r*S(t),r*C(t)),L=d+r+34,u=L+30-L*S(phi),w=qrW(P,t);return w*L*(-S(phi)+u*C(phi)/SQ(150*150-u*u))}
function gvW(P,t){const n=P.n,l=S(PI/n),tp=wrap(t+PI)-PI;return Math.abs(tp)<=PI/2-PI/n?l*(C(tp)-l)/(1+l*l-2*l*C(tp)):0}
function camV(th,h){th=wrap(th);const b=TAU/3;return th<b?h/b*(1-C(TAU*th/b)):th<PI?0:th<PI+b?-h/b*(1-C(TAU*(th-PI)/b)):0}
function camA(th,h){th=wrap(th);const b=TAU/3;return th<b?TAU*h/b/b*S(TAU*th/b):th<PI?0:th<PI+b?-TAU*h/b/b*S(TAU*(th-PI)/b):0}
function camPA(P,t){return Math.atan(camV(t,P.h)/(P.Rb+RR+camS(t,P.h)))/R}
function camPAm(Rb,h){let m=0;for(let i=0;i<=720;i++)m=Math.max(m,camPA({Rb,h},i*TAU/3/720));return m}
