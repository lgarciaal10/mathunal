// Esfera de la portada, en un navegador real y sin red externa.
// Uso, desde la raíz: node tests/esfera.cjs   (necesita playwright y Chromium)
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const RAIZ=path.resolve(process.argv[2]||path.join(__dirname,'..')),MIME={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=path.join(RAIZ,decodeURIComponent(new URL(q.url,'http://x').pathname));if(p.endsWith('/'))p+='index.html';
 if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404).end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r);});
let hechas=0;const fallas=[];const ok=(c,m)=>{hechas++;if(!c)fallas.push(m);};

(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const B='http://127.0.0.1:'+srv.address().port,br=await chromium.launch();
 const abrir=async(ancho,tema,extra={})=>{const c=await br.newContext({viewport:{width:ancho,height:800},isMobile:ancho<700,hasTouch:ancho<700,serviceWorkers:'block',...extra});
  await c.route('**/*',r=>r.request().url().startsWith(B)?r.continue():r.abort());
  await c.addInitScript(t=>{try{localStorage.setItem('mu-theme',t);}catch{}
   window.__cuadros=0;const o=CanvasRenderingContext2D.prototype.clearRect;CanvasRenderingContext2D.prototype.clearRect=function(...a){if(this.canvas.id==='hero-canvas')window.__cuadros++;return o.apply(this,a);};},tema);
  const p=await c.newPage();p.on('pageerror',e=>fallas.push(`error de consola ${ancho} ${tema}: ${e.message}`));await p.goto(B+'/');await p.waitForSelector('#mu-app #hero-canvas',{state:'attached'});await p.waitForTimeout(400);return p;};
 // Qué hay pintado: caja de lo dibujado (en px de CSS) y si hay naranja y azul
 const mirar=p=>p.evaluate(()=>{const c=document.querySelector('#mu-app #hero-canvas'),w=c.width,h=c.height,k=w/c.clientWidth,d=c.getContext('2d').getImageData(0,0,w,h).data;
  let a=w,b=h,x2=-1,y2=-1,naranja=0,azul=0,suma=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=4*(y*w+x);if(d[i+3]<12)continue;a=Math.min(a,x);x2=Math.max(x2,x);b=Math.min(b,y);y2=Math.max(y2,y);if(d[i]>d[i+2])naranja++;else azul++;suma=(suma*31+i+d[i+3])%1e9;}
  return {ancho:(x2-a)/k,alto:(y2-b)/k,cx:(x2+a)/2/k,cy:(y2+b)/2/k,naranja,azul,suma,W:c.clientWidth,H:c.clientHeight,k};});
 const cuadros=(p,ms)=>p.evaluate(ms=>new Promise(r=>{const a=window.__cuadros;setTimeout(()=>r(window.__cuadros-a),ms);}),ms);
 const bien=(m,d)=>{const D=2*.36*Math.min(m.W,m.H);
  ok(m.naranja>200&&m.azul>50,`${d}: sin líneas naranjas o azules (${m.naranja}, ${m.azul})`);
  ok(Math.abs(m.ancho-D)<D*.08&&Math.abs(m.alto-D)<D*.08,`${d}: mide ${m.ancho.toFixed()}×${m.alto.toFixed()}, debía ser ${D.toFixed()}`);
  ok(Math.abs(m.cx-m.W/2)<D*.05&&Math.abs(m.cy-m.H/2)<D*.05,`${d}: no está centrada`);};

 // 1. Se dibuja y gira en los cuatro temas, en computador y en celular
 for(const [w,k] of [[1366,1],[390,3]])for(const t of ['dark','gray','black','light']){const d=`${w} ${t}`,p=await abrir(w,t,{deviceScaleFactor:k});
  const m=await mirar(p);bien(m,d);ok(Math.abs(m.k-Math.min(k,2))<.02,`${d}: nitidez ${m.k}`);
  await p.waitForTimeout(500);ok((await mirar(p)).suma!==m.suma,`${d}: no gira`);
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('#hero-canvas')).opacity)==='0.24',`${d}: cambió la opacidad`);await p.context().close();}

 // 2. Vuelve al regresar al inicio, sin acumular animaciones
 {const p=await abrir(1366,'dark');const base=await cuadros(p,1000);
  for(let i=0;i<4;i++){await p.evaluate(()=>{location.hash='#formulas';});await p.waitForSelector('#mu-app #hero-canvas',{state:'detached'});ok(await cuadros(p,200)===0,'sigue animando fuera del inicio');
   await p.evaluate(()=>{location.hash='#home';});await p.waitForSelector('#mu-app #hero-canvas',{state:'attached'});await p.waitForTimeout(300);}
  bien(await mirar(p),'al volver al inicio');const n=await cuadros(p,1000);ok(n>0&&n<=base*1.5+5,`animaciones acumuladas: ${base} → ${n} cuadros por segundo`);
  // 3. Se detiene al bajar y sigue al subir
  await p.evaluate(()=>scrollTo({top:3000,behavior:'instant'}));await p.waitForTimeout(400);ok(await cuadros(p,400)===0,'anima sin estar a la vista');
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(400);ok(await cuadros(p,400)>0,'no sigue al volver arriba');
  // 4. Se ajusta al cambiar el tamaño de la ventana
  await p.setViewportSize({width:800,height:700});await p.waitForTimeout(400);bien(await mirar(p),'tras cambiar el tamaño');await p.context().close();}

 // 5. Con movimiento reducido se ve, pero quieta. Si la preferencia cambia, obedece
 {const p=await abrir(1366,'dark',{reducedMotion:'reduce'});bien(await mirar(p),'movimiento reducido');ok(await cuadros(p,500)===0,'se mueve con movimiento reducido');
  await p.emulateMedia({reducedMotion:'no-preference'});ok(await cuadros(p,500)>0,'no arranca al quitar movimiento reducido');
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(100);ok(await cuadros(p,400)===0,'no para al pedir movimiento reducido');await p.context().close();}

 // 6. Entrar por otra página y luego ir al inicio
 {const p=await abrir(1366,'dark');await p.goto('about:blank');await p.goto(B+'/#formulas');await p.waitForTimeout(500);await p.evaluate(()=>{location.hash='#home';});await p.waitForSelector('#mu-app #hero-canvas',{state:'attached'});await p.waitForTimeout(300);bien(await mirar(p),'entrando por Fórmulas');await p.context().close();}

 await br.close();srv.close();fallas.forEach(f=>console.log('FALLA',f));console.log(`${hechas} comprobaciones, ${fallas.length} fallas`);process.exit(fallas.length?1:0);
})().catch(e=>{console.error(e);fallas.forEach(f=>console.log('FALLA',f));process.exit(1);});
