// Calendario en celular, contraste de la portada y movimiento reducido en la malla.
// Uso, desde la raíz: node tests/portada-accesible.cjs   (necesita playwright y Chromium)
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const RAIZ=path.join(__dirname,'..'),MIME={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let p=path.join(RAIZ,decodeURIComponent(new URL(q.url,'http://x').pathname));if(p.endsWith('/'))p+='index.html';if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404).end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r);});
let hechas=0;const fallas=[],ok=(c,m)=>{hechas++;if(!c)fallas.push(m);};
/* Textos que fallaban. El fondo se compone con las capas de color sólido o translúcido de sus padres. */
/* El Inicio v3 (PR 17) quita a propósito estas piezas de la portada vieja; si alguna vuelve, su contraste se mide igual. */
const QUITADOS=new Set(['.au-tab.on','.au-msg-check','#cpb-sin','.cp-j-num','.cp-j-switch','.sim-prev-ico','.mc-pop','.smap-hd-tag','.smt-branch-node','.smt-leaf-more']);
const TEXTOS=['.mu-rc-acct button','.mu-rc-q-badge','.mu-dato-kind','.mu-rc-wd-l','.au-tab.on','.au-msg-check','#cpb-sin','.cp-j-num','.cp-j-switch','.sim-prev-ico','.sim-prev-arr','.panic-l h4','.panic-l p',
 '.mu-cal-next-cd','.mu-cal-next-d','.mu-cal-more summary','.mu-cal-row-date','.mu-cal-row-tag','.mu-cal-row-cd','.mc-pop','.prox-pill','.calc-tab.on','.wa-texto','.wa-lleno','.aportar-flecha','.aportar-mail-cta','.cc-link',
 '.prom-add-btn','#prom-hint','.ap-tag','.ap-btn-wa','.faq-ico','.smap-hd-tag','.smt-branch-node','.smt-leaf-more','.fact','.foot-g h4','.foot-legal','.foot-cor','.mu-sprint-cta'];
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const B='http://127.0.0.1:'+srv.address().port,br=await chromium.launch();
 const abrir=async(w,tema,lang,quieto)=>{const c=await br.newContext({viewport:{width:w,height:800},isMobile:w<700,serviceWorkers:'block',reducedMotion:quieto?'reduce':'no-preference'});
  await c.route('**/*',r=>r.request().url().startsWith(B)?r.continue():r.abort());
  await c.addInitScript(([t,l])=>{localStorage.setItem('mu-theme',t);localStorage.setItem('mu-lang',l);window.__saltos=[];const o=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(x){__saltos.push(x&&x.behavior);return o.call(this,x);};
   window.__anim=new Set();addEventListener('animationstart',e=>__anim.add(e.animationName),true);},[tema,lang]);
  const p=await c.newPage();p.on('pageerror',e=>fallas.push('error de consola: '+e.message));return p;};
 const calendario=async(w,lang)=>{const p=await abrir(w,'dark',lang,true);await p.goto(B+'/');await p.waitForSelector('.mu-cal-nexts',{state:'attached'});await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{document.querySelectorAll('.mu-cal-more').forEach(d=>d.open=true);const m=document.querySelector('#mu-calendario-mount').getBoundingClientRect();
   return {sobra:document.documentElement.scrollWidth-document.documentElement.clientWidth,fuera:[...document.querySelectorAll('#mu-calendario-mount *')].filter(e=>e.getBoundingClientRect().right>m.right+.5).map(e=>String(e.className)),filas:document.querySelectorAll('.mu-cal-row').length};});
  ok(r.filas>0,`calendario sin fechas ${w} ${lang}`);ok(r.sobra<=0,`la página se desborda ${r.sobra}px a ${w} ${lang}`);ok(!r.fuera.length,`se sale del calendario a ${w} ${lang}: ${r.fuera.slice(0,4)}`);await p.context().close();};
 const contraste=async tema=>{const p=await abrir(1366,tema,'es',true);await p.goto(B+'/');await p.waitForSelector('.mu-cal-nexts',{state:'attached'});await p.waitForSelector('.sim-prev-card',{state:'attached'});await p.waitForTimeout(400);
  const r=await p.evaluate(lista=>{document.querySelectorAll('.fi').forEach(e=>e.classList.add('v'));document.querySelectorAll('.mu-cal-more').forEach(d=>d.open=true);
   const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});const rgba=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255];};
   const sobre=(f,b)=>f.slice(0,3).map((v,i)=>v*f[3]+b[i]*(1-f[3]));const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b;};
   return lista.map(s=>{const l=[...document.querySelectorAll(s)];let peor=99,n=0;
    for(const e of l){n++;const cad=[];let op=1;for(let x=e;x;x=x.parentElement){const c=getComputedStyle(x);cad.push(rgba(c.backgroundColor));if(!x.matches('.mu-cal-row,.fi'))op*=+c.opacity;}
     if(op<.05)continue;/* aparece al bajar */const fondo=cad.reverse().reduce((b,c)=>sobre(c,b),[255,255,255]);const t=rgba(getComputedStyle(e).color);t[3]*=op;const a=lum(sobre(t,fondo)),b=lum(fondo);peor=Math.min(peor,(Math.max(a,b)+.05)/(Math.min(a,b)+.05));}
    return [s,n,peor];});},TEXTOS);
  for(const [s,n,c] of r){ok(n>0||QUITADOS.has(s),`${s} ya no existe`);ok(c>=4.5||c===99,`${s} en ${tema}: ${c.toFixed(2)}`);}await p.context().close();};
 const malla=async quieto=>{const p=await abrir(1366,'dark','es',quieto);await p.goto(B+'/malla/');await p.waitForSelector('.card');await p.waitForTimeout(900);
  const an=await p.evaluate(()=>[...__anim]);await p.evaluate(()=>{const b=document.querySelector('.item[data-g]');b.click();document.querySelector('#rstops li').click();});
  const s=await p.evaluate(()=>__saltos.filter(Boolean));ok(s.length>=2,'la malla no saltó a la materia');
  if(quieto){ok(!an.length,'la malla se anima con movimiento reducido: '+an);ok(!s.includes('smooth'),'desplazamiento suave con movimiento reducido');}
  else{ok(an.includes('aparece'),'la malla perdió su entrada');ok(s.includes('smooth'),'la malla perdió el desplazamiento suave');}await p.context().close();};
 await Promise.all([calendario(320,'es'),calendario(320,'en'),calendario(360,'es'),calendario(390,'es')]);
 await Promise.all(['dark','gray','black','light'].map(contraste));
 await Promise.all([malla(true),malla(false)]);
 await br.close();srv.close();
 console.log(`${hechas} comprobaciones, ${fallas.length} fallas`);fallas.forEach(f=>console.log(' ✗ '+f));process.exit(fallas.length?1:0);
})();
