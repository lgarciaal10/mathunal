(function(){
"use strict";
const $=id=>document.getElementById(id),Qa=(s,r=document)=>[...r.querySelectorAll(s)];
let lang=document.documentElement.lang==='en'?'en':'es';
const tr=s=>lang==='en'?textEN(s):String(s);
const staticText=[],staticAttrs=[];
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(walker.nextNode()){const n=walker.currentNode;if(n.parentElement.closest('script,style,svg')||!n.nodeValue.trim())continue;staticText.push([n,n.nodeValue])}
document.querySelectorAll('[aria-label],[title]').forEach(n=>['aria-label','title'].forEach(a=>{if(n.hasAttribute(a))staticAttrs.push([n,a,n.getAttribute(a)])}));
const applyStatic=()=>{document.documentElement.lang=lang==='en'?'en':'es-CO';for(const[n,s]of staticText)n.nodeValue=s.replace(s.trim(),tr(s.trim()));for(const[n,a,s]of staticAttrs)n.setAttribute(a,tr(s));$('lang').textContent=lang==='en'?'ES':'EN'};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const MQ=matchMedia('(max-width:940px), (max-height:500px)'),TOUCH=matchMedia('(pointer:coarse)').matches; // MQ debe coincidir con la hoja de estilos
const COL={};const readCols=()=>{const cs=getComputedStyle(document.documentElement);['bg','card','ink','mut','line','acc','b','g','w','bad'].forEach(k=>COL[k]=cs.getPropertyValue('--'+k).trim())};
const hexA=(h,a)=>{h=(h||'#888').trim();if(h[0]!=='#')return h;h=h.slice(1);if(h.length===3)h=h.replace(/./g,x=>x+x);const n=parseInt(h,16);return'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'};
const cl=k=>COL[k==='a'?'acc':k]||COL.mut;
const defP=m=>Object.fromEntries(m.P.map(p=>[p.k,p.v]));
const rangeOf=(m,P)=>m.rg?m.rg(P):null;
const tOf=(m,P,clk)=>{const r=rangeOf(m,P);if(!r)return clk*m.w;return(r[0]+r[1])/2+(r[1]-r[0])/2*Math.sin(clk*m.w*.9)};
const BB={};
function bbox(m,P){const key=m.id+JSON.stringify(P);if(m.V)return m.V(P);if(BB[key])return BB[key];const r=rangeOf(m,P),lo=r?r[0]:0,hi=r?r[1]:TAU;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const ad=p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])};
  for(let k=0;k<=60;k++){const s=m.f(P,lo+(hi-lo)*k/60);s.L.forEach(l=>{ad(l[0]);ad(l[1])});s.J.forEach(j=>ad(j[0]));s.S.forEach(sh=>{if(sh.g==='circ'){ad([sh.c[0]-sh.r,sh.c[1]-sh.r]);ad([sh.c[0]+sh.r,sh.c[1]+sh.r])}else if(sh.g==='gear'){const q=sh.r+12;ad([sh.c[0]-q,sh.c[1]-q]);ad([sh.c[0]+q,sh.c[1]+q])}else if(sh.g==='poly'){sh.p.forEach(ad)}else if(sh.g==='line'){ad(sh.p);ad(sh.q)}})}
  return BB[key]=[x0,y0,x1,y1]}
const PTH={};function pathOf(m,P){const key=m.id+JSON.stringify(P);if(key in PTH)return PTH[key];const r=rangeOf(m,P),lo=r?r[0]:0,hi=r?r[1]:TAU,pts=[];for(let k=0;k<=240;k++){const s=m.f(P,lo+(hi-lo)*k/240);if(!s.T.length)return PTH[key]=null;pts.push(s.T[0])}return PTH[key]=pts}
const stroke=(c,col,w,dash)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[])};
function gear(c,T,k,sh,col,o){const ctr=sh.c,r=sh.r,z=sh.z,rot=sh.rot,s=sh.int?-1:1,th=Math.min(10,r*.32),r0=r-s*.55*th,rt=r+s*.45*th,p=TAU/z,a0=T(ctr);
  c.beginPath();if(sh.int)c.arc(a0[0],a0[1],(r+th+10)*k,0,TAU);
  for(let i=0;i<z;i++){const a=rot+i*p;[[r0,-.5],[r0,-.28],[rt,-.15],[rt,.15],[r0,.28],[r0,.5]].forEach((e,j)=>{const pt=T([ctr[0]+e[0]*Math.cos(a+e[1]*p),ctr[1]+e[0]*Math.sin(a+e[1]*p)]);(i||j)?c.lineTo(pt[0],pt[1]):c.moveTo(pt[0],pt[1])})}
  c.closePath();c.fillStyle=hexA(col,sh.int?.14:.22);c.fill(sh.int?'evenodd':'nonzero');stroke(c,hexA(col,.95),o.thumb?1.2:1.8);c.stroke();
  if(!sh.int){c.beginPath();c.arc(a0[0],a0[1],r*k*.17,0,TAU);c.stroke();const q=T([ctr[0]+r*.62*Math.cos(rot),ctr[1]+r*.62*Math.sin(rot)]);c.beginPath();c.moveTo(a0[0],a0[1]);c.lineTo(q[0],q[1]);c.lineWidth=o.thumb?2:2.6;c.stroke()}}
function render(c,W,H,m,P,t,o){
  const bb=bbox(m,P),pad=o.thumb?14:o.pad||42,padB=o.thumb?14:o.padB||88,pr=o.padR||0,k=Math.min((W-2*pad-pr)/Math.max(bb[2]-bb[0],1),(H-pad-padB)/Math.max(bb[3]-bb[1],1)),ox=(W-pr-(bb[2]+bb[0])*k)/2,oy=pad+((H-pad-padB)-(bb[3]-bb[1])*k)/2+bb[3]*k,T=p=>[ox+p[0]*k,oy-p[1]*k],s=m.f(P,t,o.ptr);s._tf=[ox,oy,k];
  c.clearRect(0,0,W,H);c.lineCap='round';c.lineJoin='round';
  for(const sh of s.S){const col=cl(sh.col||'mut');
    if(sh.g==='line'){const a=T(sh.p),b=T(sh.q);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);stroke(c,hexA(col,sh.dash?.6:.9),(sh.w||2)*(o.thumb?.6:1),sh.dash?[6,6]:null);c.stroke()}
    else if(sh.g==='circ'){const a=T(sh.c);c.beginPath();c.arc(a[0],a[1],sh.r*k,0,TAU);if(sh.fill){c.fillStyle=hexA(col,.13);c.fill()}stroke(c,hexA(col,sh.dash?.5:.9),sh.dash?1.2:2,sh.dash?[5,6]:null);c.stroke()}
    else if(sh.g==='poly'){c.beginPath();sh.p.forEach((p,i)=>{const q=T(p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();if(sh.fill){c.fillStyle=hexA(col,.2);c.fill()}stroke(c,hexA(col,.95),o.thumb?1.2:1.8);c.stroke()}
    else if(sh.g==='gear')gear(c,T,k,sh,col,o);
    else if(sh.g==='txt'){const a=T(sh.p);c.font="500 14px 'IBM Plex Mono',monospace";c.textAlign='center';c.fillStyle=col;c.fillText(sh.s,a[0],a[1]+(sh.dy||0))}
    else if(sh.g==='ticks'){const y=T([0,sh.y])[1],st=18*k;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);const off=((sh.off*k)%st+st)%st;for(let x=-st+off;x<W+st;x+=st){c.moveTo(x,y);c.lineTo(x-st*.3,y+7)}stroke(c,hexA(cl('mut'),.8),1.6);c.stroke()}}
  c.setLineDash([]);
  if(o.path){c.beginPath();o.path.forEach((p,i)=>{const q=T(p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});stroke(c,hexA(cl('acc'),.3),1.4);c.stroke()}
  for(const j of s.J){const a=T(j[0]),r=o.thumb?3.6:5.6;
    if(j[1]===1){const w=r*1.9,y=a[1]+r*2.9;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(a[0]-w,y);c.lineTo(a[0]+w,y);c.closePath();c.fillStyle=cl('card');c.fill();stroke(c,cl('mut'),1.4);c.stroke();
      c.beginPath();c.moveTo(a[0]-w*1.5,y);c.lineTo(a[0]+w*1.5,y);for(let i=-1;i<=1.01;i+=.5){c.moveTo(a[0]+i*w*1.3+2,y);c.lineTo(a[0]+i*w*1.3-r*.7,y+r)}c.stroke()}}
  c.setLineDash([]);
  for(const l of s.L){const a=T(l[0]),b=T(l[1]);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);if(l[2]===2){stroke(c,hexA(cl('mut'),.6),1.5,[6,6]);c.stroke()}else{const w=o.thumb?4:7;stroke(c,cl('card'),w+3);c.stroke();stroke(c,l[2]===1?cl('acc'):cl('b'),w);c.stroke()}}
  c.setLineDash([]);
  if(o.trail&&o.trail.length>2){const n=o.trail.length;for(let i=1;i<n;i++){const a=T(o.trail[i-1]),b=T(o.trail[i]),f=i/n;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);stroke(c,hexA(cl('acc'),.12+.85*f),1+3.4*f);c.stroke()}}
  for(const j of s.J){const a=T(j[0]),r=o.thumb?3.6:5.6;
    c.beginPath();c.arc(a[0],a[1],j[1]===2?r*1.15:r,0,TAU);c.fillStyle=j[1]===2?cl('acc'):cl('card');c.fill();stroke(c,j[1]===2?cl('card'):cl('w'),2);c.stroke()}
  return s}
const plotOf=m=>m.plots?m.plots[(cur&&cur.pi)||0]:m.plot;
const PD={};function plotData(m,P){const pl=plotOf(m),key=m.id+(m.plots?'#'+((cur&&cur.pi)||0):'')+JSON.stringify(P);if(key in PD)return PD[key];if(!pl)return PD[key]=null;const r=rangeOf(m,P),xr=pl.xr?pl.xr(P):(r||[0,TAU]),sr=serie(pl,P,xr),{ts,xs,ys,y2}=sr;let y0=1e9,y1=-1e9;
  for(const v of[...ys,...y2])if(isFinite(v)){y0=Math.min(y0,v);y1=Math.max(y1,v)}if(y0>y1){y0=0;y1=1}
  if(pl.yinc){y0=Math.min(y0,pl.yinc[0]);y1=Math.max(y1,pl.yinc[1])}if(y1-y0<1e-9){y0-=1;y1+=1}return PD[key]={xr,ts,xs,ys,y2,y0,y1,bands:pl.bands}}
const niceT=(a,b,n)=>{const raw=(b-a)/n,p=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,2.5,5,10].map(m=>m*p).find(v=>v>=raw),o=[];for(let v=Math.ceil(a/st-1e-9)*st;v<=b+st*1e-9;v+=st)o.push(v);return{o,d:Math.max(0,-Math.floor(Math.log10(st)+1e-9)+(st/Math.pow(10,Math.floor(Math.log10(st)+1e-9))===2.5?1:0))}};
const PL={l:52,r:14,t:10,b:42};
function drawPlot(c,W,H,m,P,t){c.clearRect(0,0,W,H);const pd=plotData(m,P);if(!pd)return;const{l:L,t:Tt}=PL,pw=W-L-PL.r,ph=H-Tt-PL.b,x0=pd.xs[0],x1=pd.xs[pd.xs.length-1],dy=(pd.y1-pd.y0)*.07,ya=pd.y0-dy,yb=pd.y1+dy,X=x=>L+(x-x0)/((x1-x0)||1)*pw,Y=y=>Tt+ph-(y-ya)/(yb-ya)*ph,pl=plotOf(m),neg=x=>x.replace('-','−');
  c.font="500 12.5px 'IBM Plex Mono',monospace";c.lineJoin='round';c.fillStyle=cl('mut');c.textAlign='right';const yt=niceT(ya,yb,4);
  for(const v of yt.o){const y=Y(v);c.beginPath();c.moveTo(L,y);c.lineTo(L+pw,y);stroke(c,cl('line'),1);c.stroke();c.fillText(neg((Math.abs(v)<1e-12?0:v).toFixed(yt.d)),L-10,y+4)}
  c.textAlign='center';const sp0=x1-x0,xt=Math.abs(sp0-360)<1e-6?{o:[0,1,2,3,4].map(i=>x0+90*i),d:0}:niceT(x0,x1,W<420?3:5);for(const v of xt.o)c.fillText(neg((Math.abs(v)<1e-9?0:v).toFixed(xt.d)),Math.min(X(v),W-12),Tt+ph+18);
  c.font="400 13px 'Space Grotesk',sans-serif";c.fillText(tr(pl.xl).replace('(°)',lang==='en'?'in degrees':'en grados'),L+pw/2,H-5);
  if(pd.bands){c.fillStyle=hexA(cl('bad'),.14);pd.bands.forEach(bd=>{const p=Math.max(Tt,Math.min(Tt+ph,Y(bd[1]))),q=Math.max(Tt,Math.min(Tt+ph,Y(bd[0])));c.fillRect(L,p,pw,q-p)})}
  const line=(arr,col,w)=>{c.beginPath();let on=false;arr.forEach((y,i)=>{if(!isFinite(y)){on=false;return}const px=X(pd.xs[i]),py=Y(y);on?c.lineTo(px,py):c.moveTo(px,py);on=true});stroke(c,col,w);c.stroke()};
  if(pd.y2.length)line(pd.y2,cl('mut'),2);line(pd.ys,cl('b'),2.4);
  const sp=pd.xr[1]-pd.xr[0],tt=m.id==='ackermann'?Math.abs(t):t,tc=Math.abs(sp-TAU)<1e-6?pd.xr[0]+(((tt-pd.xr[0])%TAU)+TAU)%TAU:Math.min(pd.xr[1],Math.max(pd.xr[0],tt)),yc=cursorY(pl,pd,tc,pl.y(P,tc)),cx=X(pl.x(P,tc)),cy=Y(yc);if(!isFinite(yc))return;
  c.beginPath();c.moveTo(cx,Tt);c.lineTo(cx,Tt+ph);stroke(c,cl('acc'),1.4);c.stroke();c.beginPath();c.arc(cx,cy,5.5,0,TAU);c.fillStyle=cl('acc');c.fill();stroke(c,cl('card'),2);c.stroke()}
function fitCanvas(cv,aspect){const r=cv.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);return{c,w,h}}
// ---- galería
let cur=null;const cards=[];
function buildGallery(){
  ['Todos',...FAMS].forEach((t,k)=>{const b=document.createElement('button');b.className='chip';b.innerHTML=tr(t)+'<i>'+(k?MECH.filter(m=>INFO[m.id].fam===k-1).length:MECH.length)+'</i>';b.setAttribute('aria-pressed',!k);b.onclick=()=>{Qa('.chip').forEach(x=>x.setAttribute('aria-pressed',x===b));cards.forEach(c=>{c.el.hidden=!(!k||INFO[c.m.id].fam===k-1)})};$('flt').appendChild(b)});
  MECH.forEach((m,i)=>{const a=document.createElement('a');a.className='card';a.href='#'+m.id;
    a.innerHTML='<canvas class="th" aria-hidden="true"></canvas><div class="meta"><h3>'+tr(m.nm)+'</h3><p>'+tr(m.sub)+'</p></div>';
    $('grid').appendChild(a);cards.push({m,P:defP(m),cv:a.querySelector('canvas'),el:a,vis:true,ph:i*.9+.4})});
  const io=new IntersectionObserver(es=>es.forEach(e=>{const o=cards.find(c=>c.el===e.target);if(o)o.vis=e.isIntersecting}),{rootMargin:'80px'});cards.forEach(c=>io.observe(c.el))}
let gclk=0;
function drawThumbs(){for(const o of cards){if(!o.vis||o.el.hidden)continue;const{c,w,h}=fitCanvas(o.cv);const t=tOf(o.m,o.P,RM?1.3+o.ph:gclk*.65+o.ph);render(c,w,h,o.m,o.P,t,{thumb:true,path:null})}
  const hv=$('hcv');if(hv.offsetParent&&scrollY<420){const{c,w,h}=fitCanvas(hv),m=MECH.find(x=>x.id==='jansen'),P=defP(m);render(c,w,h,m,P,RM?1.3:gclk*1.1,{pad:22,padB:26,path:pathOf(m,P)})}}
// ---- detalle
const ICO={pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'};
const setPlay=v=>{cur.playing=v;$('pp').innerHTML=(v?ICO.pause:ICO.play)+'<span>'+tr(v?'Pausa':'Reproducir')+'</span>';$('pp').setAttribute('aria-label',tr(v?'Pausa':'Reproducir'))};
const fillIn=i=>i.style.setProperty('--f',(i.value-i.min)/(i.max-i.min)*100+'%');
const setP=np=>{Object.assign(cur.P,np);Object.keys(np).forEach(k=>{const i=$('p_'+k);if(i){i.value=np[k];i._show(np[k])}});cur.trail.length=0};
const labOff=()=>{cur.li=-1;Qa('#labb .btn').forEach(b=>b.setAttribute('aria-pressed',false));$('labt').textContent=tr('Elige una opción y mira qué cambia en el dibujo y en la gráfica.')};
function openDet(m,preserve=false){if(!preserve)cur={m,P:defP(m),clk:0,playing:!RM,speed:1,trail:[],trailOn:true,rk:'',rt:0,li:-1};const oldY=scrollY;cur.rk='';cur.tk='';cur.rt=0;cur.tt=0;const i=MECH.indexOf(m),inf=INFO[m.id];
  $('gal').hidden=true;$('det').hidden=false;document.body.classList.add('indet');$('ro').innerHTML='';if(!preserve)scrollTo(0,0);document.title=tr(m.nm)+' · {{NOMBRE}}';
  $('cnt').textContent=(i+1)+' / '+MECH.length;$('dnm').textContent=tr(m.nm);$('dsub').textContent=tr(m.sub);$('dtxt').textContent=tr(inf.txt);$('deq').innerHTML=EQ[m.id];if(lang==='en')$('deq').querySelector('svg').setAttribute('aria-label',EN_EQ[i]);$('dleg').textContent=tr(inf.leg);$('dver').textContent=tr(inf.ver);if(!preserve)Qa('details').forEach(d=>d.open=false);
  const mb=inf.mob;$('dmob').hidden=!mb;if(mb){const M=3*(mb[0]-1)-2*mb[1]-mb[2];$('dmob').innerHTML=lang==='en'?'It has '+mb[0]+' links, '+mb[1]+' one-degree-of-freedom pairs'+(mb[2]?' and '+mb[2]+' two-degree-of-freedom pairs':'')+'. Mobility <b>M = '+M+'</b>'+(mb[3]?', '+tr(mb[3]):'')+'.':'Tiene '+mb[0]+' eslabones, '+mb[1]+' pares de un grado de libertad'+(mb[2]?' y '+mb[2]+' de dos':'')+'. Movilidad <b>M = '+M+'</b>'+(mb[3]?', '+mb[3]:'')+'.'}
  $('usc').hidden=!inf.use.length;$('duse').innerHTML=inf.use.map(u=>'<li><b>'+tr(u[0])+'</b><span>'+tr(u[1])+'</span></li>').join('');$('dsrc').innerHTML=[...new Set(inf.use.map(u=>u[2]))].map(k=>'<li><a href="'+FUENTES[k][1]+'" target="_blank" rel="noopener">'+tr(FUENTES[k][0])+'</a></li>').join('');
  buildPlotHead(m);$('tbc').hidden=!m.tab;
  $('lab').hidden=!inf.lab;$('labb').innerHTML='';(inf.lab||[]).forEach((l,li)=>{const b=document.createElement('button');b.className='btn';b.textContent=tr(l[0]);b.setAttribute('aria-pressed',cur.li===li);b.onclick=()=>{cur.li=li;setP(l[1]);Qa('#labb .btn').forEach(x=>x.setAttribute('aria-pressed',x===b));$('labt').textContent=tr(l[2])};$('labb').appendChild(b)});if(inf.lab){if(cur.li>=0)$('labt').textContent=tr(inf.lab[cur.li][2]);else labOff()}
  const box=$('sld');box.innerHTML='';m.P.forEach(p=>{const row=document.createElement('div'),id='p_'+p.k;row.className='row';row.innerHTML='<label for="'+id+'">'+tr(p.l)+'</label><output class="mono"></output><input id="'+id+'" type="range" min="'+p.min+'" max="'+p.max+'" step="'+(p.st||1)+'" value="'+cur.P[p.k]+'">';box.appendChild(row);const inp=row.querySelector('input'),out=row.querySelector('output'),fmt=v=>(+v).toFixed(p.st&&p.st<1?2:(Number.isInteger(+p.min)&&!p.st?0:(p.st>=1?0:1)));inp._show=v=>{out.textContent=fmt(v);fillIn(inp)};inp._show(cur.P[p.k]);inp.oninput=()=>{cur.P[p.k]=+inp.value;inp._show(inp.value);cur.trail.length=0;if(inf.lab)labOff()}});
  setPlay(cur.playing);$('tr').setAttribute('aria-pressed',cur.trailOn);setSpeed(cur.speed);$('big').style.cursor=m.editor?'crosshair':(m.drag?'grab':'');$('big').style.touchAction=(m.drag||m.editor)?'none':'';buildActs(m,inf,preserve);if(preserve)scrollTo(0,oldY)}
function buildPlotHead(m){const pl=plotOf(m);$('plc').hidden=!pl;if(!pl)return;const box=$('pch');box.innerHTML='';box.hidden=!m.plots;
  if(m.plots)m.plots.forEach((q,i)=>{const b=document.createElement('button');b.className='btn';b.textContent=tr(q.nm);b.setAttribute('aria-pressed',i===(cur.pi||0));b.onclick=()=>{cur.pi=i;buildPlotHead(m)};box.appendChild(b)});
  const y=tr(pl.yl);$('plh').textContent=y[0].toUpperCase()+y.slice(1);$('leg').innerHTML=pl.leg?pl.leg.map(l=>'<span><i></i>'+tr(l)+'</span>').join(''):''}
let galY=0;
function closeDet(){const was=!!cur;cur=null;fsOff();$('det').hidden=true;$('gal').hidden=false;document.body.classList.remove('indet');document.title='{{NOMBRE}} · '+tr('mecanismos en movimiento');if(was)scrollTo({top:galY,behavior:'instant'})}
function setSpeed(v){if(!cur)return;cur.speed=v;Qa('#spd .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===v))}
[.25,.5,1,2].forEach(v=>{const b=document.createElement('button');b.className='btn';b.textContent=v+'×';b.dataset.v=v;b.onclick=()=>setSpeed(v);$('spd').appendChild(b)});
$('pp').onclick=()=>{if(cur)setPlay(!cur.playing)};
$('rs').onclick=()=>{if(cur){cur.clk=0;cur.trail.length=0}};
$('tr').onclick=()=>{if(cur){cur.trailOn=!cur.trailOn;cur.trail.length=0;$('tr').setAttribute('aria-pressed',cur.trailOn)}};
const go=d=>{if(!cur)return;const i=(MECH.indexOf(cur.m)+d+MECH.length)%MECH.length;location.hash=MECH[i].id};
$('prv').onclick=()=>go(-1);$('nxt').onclick=()=>go(1);
// pantalla completa: la del navegador y, si no existe o la bloquean (iPhone, visores en iframe), una propia con CSS
const stg=document.querySelector('.stage'),fsOff=()=>{stg.classList.remove('fs');document.body.classList.remove('lock')},fsOn=()=>{stg.classList.add('fs');document.body.classList.add('lock')};
const fs=()=>{if(document.fullscreenElement)return void document.exitFullscreen();if(stg.classList.contains('fs'))return fsOff();if(!stg.requestFullscreen)return fsOn();try{const q=stg.requestFullscreen();if(q&&q.catch)q.catch(fsOn)}catch(e){fsOn()}};$('fsb').onclick=fs;
// actualiza las lecturas sin reconstruirlas, para no perder el desplazamiento de la tira en celular
function setPills(box,R){while(box.children.length>R.length)box.lastChild.remove();while(box.children.length<R.length){const d=document.createElement('div');d.className='pill';d.innerHTML='<span></span><b></b>';box.appendChild(d)}
  R.forEach((r,i)=>{const[a,b]=box.children[i].children;if(a.textContent!==tr(r[0]))a.textContent=tr(r[0]);if(b.textContent!==tr(r[1])){b.textContent=tr(r[1]);box.children[i].classList.toggle('tx',!/\d/.test(r[1]));box.children[i].classList.toggle('lg',String(r[1]).length>16)}})}
function drawBig(now){if(cur.ptr&&!cur.down&&now-cur.pt>2500)cur.ptr=null;const m=cur.m;if(m.tick&&cur.dt)m.tick(cur.dt);const{c,w,h}=fitCanvas($('big')),t=tOf(m,cur.P,cur.clk),path=m.editor?null:pathOf(m,cur.P);
  const nar=MQ.matches,ro=$('ro'),s=render(c,w,h,m,cur.P,t,{path,trail:cur.trailOn?cur.trail:null,ptr:cur.ptr,pad:nar?22:40,padR:nar&&['limadora','pantografo'].includes(m.id)?44:0,padB:nar?26:44});
  cur.tf=s._tf;
  if(cur.playing&&cur.trailOn&&s.T.length){cur.trail.push(s.T[0]);if(cur.trail.length>110)cur.trail.shift()}
  if(now-cur.rt>90){cur.rt=now;const key=s.R.map(r=>r[1]).join('|')+m.id;if(key!==cur.rk){cur.rk=key;setPills(ro,s.R)}}
  if(m.tab&&now-(cur.tt||0)>90){cur.tt=now;const rows=m.tab(cur.P,t),kk=rows.map(r=>r[1]).join('|');if(kk!==cur.tk){cur.tk=kk;$('tbl').innerHTML=rows.map(r=>'<div class="tb"><span>'+tr(r[0])+'</span><b>'+tr(r[1])+'</b></div>').join('')}}
  const p=fitCanvas($('plot'));drawPlot(p.c,p.w,p.h,m,cur.P,t)}
function buildEditorUI(box,preserve){if(!preserve&&!ED.J.length)edLoad('Cuatro barras');const HINT={mv:'Arrastra una articulación y las barras que llegan a ella toman la nueva longitud.',aj:'Clic en un espacio vacío para crear una articulación libre.',br:'Clic en dos articulaciones para unirlas con una barra.',fj:'Clic en una articulación para fijarla a la bancada o soltarla.',co:'Clic en una articulación libre y queda obligada a deslizar en una guía. Clics repetidos la giran de 15° en 15°.',mo:'Clic en el pivote fijo y luego en el extremo de la manivela motriz.',bo:'Clic en una articulación para borrarla con sus barras.'},
  say=s=>{const t=tr(s);return TOUCH?(lang==='en'?t.replace(/Click/g,'Tap').replace(/clicks/g,'taps'):t.replace(/Clic en/g,'Toca').replace(/Clics repetidos/g,'Toques repetidos')):t},
  mk=(t,cls)=>{const e=document.createElement(cls||'span');if(!cls)e.className='lbl';e.textContent=tr(t||'');return e};
  const hint=document.createElement('p');hint.className='hint';hint.textContent=say(HINT[ED.tool]);box.appendChild(mk('Herramienta'));
  const pb=document.createElement('div');pb.className='pb';[['mv','Mover'],['aj','+ Articulación'],['br','+ Barra'],['fj','Fijar / soltar'],['co','Corredera'],['mo','Motor'],['bo','Borrar']].forEach(([k,v])=>{const b=document.createElement('button');b.className='btn';b.textContent=tr(v);b.dataset.t=k;b.setAttribute('aria-pressed',ED.tool===k);b.onclick=()=>{ED.tool=k;ED.sel=null;Qa('[data-t]',pb).forEach(x=>x.setAttribute('aria-pressed',x===b));hint.textContent=say(HINT[k])};pb.appendChild(b)});box.appendChild(pb);box.appendChild(hint);
  box.appendChild(mk('Ejemplos'));const p2=document.createElement('div');p2.className='pb';['Cuatro barras','Biela‑manivela','Seis barras','Vacío'].forEach(nm=>{const b=document.createElement('button');b.className='btn';b.textContent=tr(nm);b.onclick=()=>{edLoad(nm);cur.trail.length=0};p2.appendChild(b)});box.appendChild(p2)}
function buildActs(m,inf,preserve){const box=$('sld');if(m.editor)buildEditorUI(box,preserve);
  if(m.acts){const l=document.createElement('span');l.className='lbl';l.textContent=tr(m.al||'Diseñar según el barrido del balancín y la Q');const pb=document.createElement('div');pb.className='pb';m.acts.forEach(a=>{const b=document.createElement('button');b.className='btn';b.textContent=tr(a.l);b.onclick=()=>{const np=a.fn(cur.P);if(!np)return;setP(np);if(inf.lab)labOff()};pb.appendChild(b)});box.appendChild(l);box.appendChild(pb)}}
const bigc=$('big'),wp=e=>{if(!cur||!cur.tf||!(cur.m.drag||cur.m.editor))return null;const r=bigc.getBoundingClientRect(),tf=cur.tf;return[((e.clientX-r.left)-tf[0])/tf[2],(tf[1]-(e.clientY-r.top))/tf[2]]};
bigc.addEventListener('pointerdown',e=>{const p=wp(e);if(!p)return;try{bigc.setPointerCapture(e.pointerId)}catch(x){}cur.down=true;if(cur.m.editor){if(cur.m.ptr('down',p,cur.tf[2],e.pointerType==='mouse'?16:26))cur.trail.length=0;return}cur.ptr=p;cur.pt=performance.now();cur.trail.length=0;bigc.style.cursor='grabbing'});
bigc.addEventListener('pointermove',e=>{if(!cur||!cur.down)return;const p=wp(e);if(!p)return;if(cur.m.editor){cur.m.ptr('move',p,cur.tf[2]);return}cur.ptr=p;cur.pt=performance.now()});
const upP=()=>{if(!cur)return;if(cur.m.editor){cur.m.ptr('up',[0,0],1);cur.down=false;return}cur.down=false;cur.pt=performance.now();bigc.style.cursor=cur.m.drag?'grab':''};bigc.addEventListener('pointerup',upP);bigc.addEventListener('pointercancel',upP);
// ---- arrastrar sobre la gráfica mueve el mecanismo
const pcv=$('plot'),scrub=e=>{const pd=cur&&plotData(cur.m,cur.P);if(!pd)return;const r=pcv.getBoundingClientRect(),u=Math.max(0,Math.min(1,(e.clientX-r.left-PL.l)/(r.width-PL.l-PL.r))),t=pd.xr[0]+u*(pd.xr[1]-pd.xr[0]),rg=rangeOf(cur.m,cur.P);setPlay(false);cur.ptr=null;cur.trail.length=0;
  cur.clk=rg?Math.asin(Math.max(-1,Math.min(1,(t-(rg[0]+rg[1])/2)/((rg[1]-rg[0])/2))))/(cur.m.w*.9):t/cur.m.w};let scr=false;
pcv.addEventListener('pointerdown',e=>{if(!cur)return;scr=true;try{pcv.setPointerCapture(e.pointerId)}catch(x){}scrub(e)});pcv.addEventListener('pointermove',e=>{if(scr)scrub(e)});['pointerup','pointercancel'].forEach(k=>pcv.addEventListener(k,()=>scr=false));
// ---- teclado, tema, ruta
document.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,select'))return;const k=e.key;
  // Navigation owns its shortcuts first: Escape closes its panel/dropdown, never the mechanism.
  if(e.defaultPrevented||document.querySelector('.mus-panel.open,.mus-grupo > button[aria-expanded=true],#more-menu[open]')||e.target.closest?.('.top,.mus-panel'))return;
  if(!cur){return}
  if(k===' '&&!(e.target.closest&&e.target.closest('button,a'))){e.preventDefault();$('pp').click()}
  else if(k==='ArrowRight')go(1);else if(k==='ArrowLeft')go(-1);
  else if(k==='+'||k==='='||k==='-'||k==='_'){const L=[.25,.5,1,2],i=Math.max(0,Math.min(3,L.indexOf(cur.speed)+((k==='-'||k==='_')?-1:1)));setSpeed(L[i])}
  else if(k==='f'||k==='F')fs();else if(k==='Escape'&&!document.fullscreenElement){if(stg.classList.contains('fs'))fsOff();else location.hash='galeria'}});
// More is native details; shared menu remains the single source of routes.
const more=$('more-menu'),top=document.querySelector('.top');
const closeMore=restore=>{if(!more.open)return;more.open=false;if(restore)more.querySelector('summary').focus()};
window.closeNavMore=()=>closeMore(false);
document.addEventListener('click',e=>{if(!more.contains(e.target))closeMore(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&more.open){closeMore(true);e.preventDefault()}});
window.addEventListener('resize',()=>{if(innerWidth<=1180)closeMore(false)});
const navScroll=()=>top.classList.toggle('scrolled',scrollY>20);window.addEventListener('scroll',navScroll,{passive:true});navScroll();
const themes=['dark','gray','black','light'],themeNames=['Oscuro','Gris','Negro','Claro'];
const setTheme=t=>{if(!themes.includes(t))return;document.documentElement.dataset.theme=t;readCols();updateThemeLabel();document.querySelector('meta[name=theme-color]').content=COL.bg};
function updateThemeLabel(){const n=themeNames[themes.indexOf(document.documentElement.dataset.theme)]||themeNames[0],t=tr('Tema')+': '+tr(n)+'. '+tr('Cambiar tema');$('thm').title=t;$('thm').setAttribute('aria-label',t)}
$('thm').onclick=()=>{const n=themes[(themes.indexOf(document.documentElement.dataset.theme)+1)%themes.length];setTheme(n);try{localStorage.setItem('mu-theme',n)}catch(e){}};
function setLanguage(next){lang=next==='en'?'en':'es';applyStatic();updateThemeLabel();Qa('.chip').forEach((b,k)=>{b.firstChild.nodeValue=tr(['Todos',...FAMS][k])});cards.forEach(c=>{c.el.querySelector('h3').textContent=tr(c.m.nm);c.el.querySelector('p').textContent=tr(c.m.sub)});if(cur)openDet(cur.m,true);else document.title='{{NOMBRE}} · '+tr('mecanismos en movimiento')}
$('lang').onclick=()=>{setLanguage(lang==='es'?'en':'es');try{localStorage.setItem('mu-lang',lang)}catch(e){}};
window.addEventListener('storage',e=>{if(e.key==='mu-theme')setTheme(e.newValue);if(e.key==='mu-lang')setLanguage(e.newValue)});
function route(){const id=location.hash.slice(1),m=MECH.find(x=>x.id===id);if(m){if(!cur)galY=scrollY;openDet(m)}else closeDet()}
addEventListener('hashchange',route);
applyStatic();setTheme(document.documentElement.dataset.theme);new MutationObserver(()=>{readCols();updateThemeLabel()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});buildGallery();route();
let last=performance.now(),fr=0;
(function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;fr++;if(!RM)gclk+=dt;
  if(cur){cur.dt=cur.playing?dt*cur.speed:0;cur.clk+=cur.dt;drawBig(now)}else if(fr%2===0||RM&&fr<4)drawThumbs();
  requestAnimationFrame(frame)})(last);
})();
