// Menú de las cinco secciones, en un navegador real y sin red externa.
// Uso, desde la raíz: node tests/secciones.cjs   (necesita playwright y Chromium)
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const RAIZ=path.join(__dirname,'..'),MIME={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const archivo=u=>{let p=path.join(RAIZ,decodeURIComponent(u));if(p.endsWith('/'))p+='index.html';return p;};
const srv=http.createServer((q,r)=>{const p=archivo(new URL(q.url,'http://x').pathname);if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404).end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r);});
const ES=['Aprender','Laboratorios','Mi semestre','Herramientas','Docentes'],EN=['Learn','Labs','My semester','Tools','Teachers'];
const SPA=['/','/#materia?s=1000004','/#formulas','/#juegos','/#diagnostico','/#privacidad','/#acerca'];
const MU27=['/rutas-aprendizaje/','/aprender-interactivo/','/herramientas-academicas/','/docentes/'];
const EXT=['/biblioteca/','/biblioteca/fisica/','/biblioteca/estadistica/','/biblioteca/quimica/','/biblioteca/materiales/','/biblioteca/universidades/','/biblioteca/herramientas/','/malla/','/horario/'];
// Biblioteca pasa a español e inglés cuando trae su propio locale-v1.js; malla y horario siguen solo en español
const bibEN=fs.existsSync(archivo('/biblioteca/locale-v1.js'));
const soloES=new Set(EXT.filter(u=>!(bibEN&&u.startsWith('/biblioteca/'))));
let hechas=0;const fallas=[];
const ok=(c,m)=>{hechas++;if(!c)fallas.push(m);};
const igual=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+' → '+JSON.stringify(a));

(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const B='http://127.0.0.1:'+srv.address().port;
 const br=await chromium.launch();
 const abrir=async(w,lang,tema='dark',movil=w<700)=>{const c=await br.newContext({viewport:{width:w,height:800},isMobile:movil,hasTouch:movil,serviceWorkers:'block'});
  await c.route('**/*',r=>r.request().url().startsWith(B)?r.continue():r.abort());
  await c.addInitScript(([l,t])=>{try{if(sessionStorage.qa)return;sessionStorage.qa=1;localStorage.setItem('mu-lang',l);localStorage.setItem('mu-theme',t);}catch{}},[lang,tema]);
  const p=await c.newPage();p.on('pageerror',e=>fallas.push(`error de consola ${w} ${lang} ${p.url().replace(B,'')}: ${e.message}`));return p;};
 const ir=async(p,u)=>{await p.goto('about:blank');await p.goto(B+u,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.MuSecciones);
  if(SPA.includes(u))await p.waitForSelector('#mu-app nav [data-mus-url]',{state:'attached'});await p.waitForTimeout(150);};

 // 1. Los datos: nada vacío ni repetido, y Kinema solo cuando exista
 const src=fs.readFileSync(archivo('/secciones/secciones.js'),'utf8'),html=fs.readFileSync(archivo('/index.html'),'utf8');
 const KNOWN=['home','simulacro','materia','formulas','juegos','diagnostico','privacidad','acerca'];
 for(const l of src.split('\n').filter(l=>/\{url:'/.test(l))){const u=l.match(/url:'([^']+)'/)[1],pend=/pendiente:true/.test(l);
  const existe=u.startsWith('/#')?KNOWN.includes(u.slice(2))||html.includes(`id="${u.slice(2)}"`):fs.existsSync(archivo(u));
  ok(existe!==pend,`${u}: ${pend?'ya existe, quítale "pendiente"':'no existe'}`);}

 ok(/'Library \(ES\)'/.test(src)!==bibEN,bibEN?'Biblioteca ya está en inglés: quita "(ES)" del menú':'Biblioteca sigue solo en español: el menú debe decir "(ES)"');

 // 2. Todas las páginas, computador y celular, en los dos idiomas
 const tarea=async(w,lang)=>{const p=await abrir(w,lang);
  for(const u of [...SPA,...MU27,...EXT]){await ir(p,u);const quiere=lang==='en'&&!soloES.has(u)?EN:ES,donde=`${u} ${w} ${lang}`;
   const r=await p.evaluate(()=>{const vis=e=>!!(e&&e.getClientRects().length),q=s=>[...document.querySelectorAll(s)],caja=e=>e.getBoundingClientRect();
    const barra=q('[data-mus="barra"]')[0],tops=q('[data-mus="barra"] .mus-top');
    const cab=barra.closest('nav:not(.mu27-navlinks),header');
    const hermanos=[...cab.querySelectorAll('a.logo,.mu27-logo,.brand,.mat-nav-back,.nav-more-btn,.mu-acct-btn,.settings-btn,.burger,.mus-burger,.mu27-menu>summary,.mu27-gear>summary,.theme')].filter(vis);
    const cajas=[...tops.filter(vis),...hermanos].map(e=>[e.textContent.trim().slice(0,14)||e.className,caja(e)]);const choques=[];
    cajas.forEach(([n,a],i)=>{if(a.left<-1||a.right>innerWidth+1)choques.push(n+' se sale');cajas.slice(i+1).forEach(([m,b])=>{if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)choques.push(n+' × '+m);});});
    return {visible:tops.some(vis),nombres:tops.map(e=>e.childNodes[0].textContent),choques,
     ancho:document.documentElement.scrollWidth-document.documentElement.clientWidth,urls:q('[data-mus="barra"] [data-mus-url]').map(a=>a.dataset.musUrl)};});
   igual(r.nombres,quiere,'orden en '+donde);igual(r.choques,[],'choques en '+donde);ok(r.ancho<=0,`desborde de ${r.ancho}px en ${donde}`);
   ok(!r.urls.includes('/kinema/')||fs.existsSync(archivo('/kinema/')),'Kinema visible en '+donde);
   if(w>=1181)ok(r.visible,'barra oculta en '+donde);
   else{ok(!r.visible,'barra a la vista en '+donde);
    const b=p.locator(MU27.includes(u)?'.mu27-menu>summary':'.burger:visible,.mus-burger:visible').first();
    if(u==='/malla/'){const x=p.locator('dialog[open] button',{hasText:'Cerrar'}).first();if(await x.count())await x.click();}
    await b.click();await p.waitForTimeout(380);const s=MU27.includes(u)?'[data-mus="lista"]':'#mob';
    igual(await p.locator(s+' .mus-h').allTextContents(),MU27.includes(u)?quiere:[...quiere,quiere===EN?'More':'Más'],'orden del menú en '+donde);
    const m=await p.evaluate(s=>[...document.querySelectorAll(s+' .mus-l')].map(a=>a.dataset.musUrl),s);igual(m.slice(0,r.urls.length),r.urls,'mismos enlaces que en computador en '+donde);
    await p.keyboard.press('Escape');}
  }await p.context().close();};
 const anchos=[[1366,'es'],[1366,'en'],[1181,'es'],[1181,'en'],[390,'es'],[390,'en'],[320,'es'],[360,'es'],[1920,'es']];
 for(let i=0;i<anchos.length;i+=3)await Promise.all(anchos.slice(i,i+3).map(a=>tarea(...a)));

 // 3. Cada enlace del menú abre lo que dice
 {const p=await abrir(1366,'es');await ir(p,'/');const urls=await p.evaluate(()=>[...MuSecciones.secciones,MuSecciones.mas].flatMap(s=>s.items.map(i=>i.url)));
  for(const u of urls){await ir(p,'/');await p.evaluate(u=>{const a=[...document.querySelectorAll('#nav a,#mob a')].find(a=>new URL(a.href).pathname+new URL(a.href).hash===u);a.click();},u);await p.waitForTimeout(u.startsWith('/#')?900:500);
   const r=await p.evaluate(()=>({ruta:location.pathname+location.hash,pag:window.__muCurrentPage}));ok(r.ruta===u,`${u} abrió ${r.ruta}`);
   if(u.startsWith('/#')&&!KNOWN.includes(u.slice(2)))ok(await p.waitForFunction(id=>{const e=document.getElementById(id);return e&&Math.abs(e.getBoundingClientRect().top-72)<60;},u.slice(2),{timeout:5000}).then(()=>true,()=>false),`${u} no llegó a su sección`);}
  // enlaces antiguos que ya no están en el menú
  for(const u of ['/#promedio','/#calculadora','/#home','/biblioteca/herramientas/','/#simulacro']){await ir2(p,u);ok(await p.evaluate(()=>document.body.innerText.length>400),'enlace antiguo vacío '+u);}
  async function ir2(p,u){await p.goto('about:blank');const r=await p.goto(B+u,{waitUntil:'domcontentloaded'});ok(r.status()===200,u+' '+r.status());await p.waitForTimeout(500);}
  await p.context().close();}

 // 4. Teclado en computador
 {const p=await abrir(1366,'es');await ir(p,'/');const foco=()=>p.evaluate(()=>document.activeElement.textContent.trim().slice(0,30));
  const b=p.locator('#nav .mus-grupo>button').first();await b.focus();await p.keyboard.press('Enter');ok(await b.getAttribute('aria-expanded')==='true','Enter no abre');
  await p.keyboard.press('ArrowDown');ok((await foco()).startsWith('Materias'),'flecha abajo: '+await foco());await p.keyboard.press('ArrowUp');ok((await foco()).startsWith('Juegos'),'flecha arriba: '+await foco());
  await p.keyboard.press('Escape');ok(await b.getAttribute('aria-expanded')==='false'&&(await foco()).startsWith('Aprender'),'Escape no cierra o pierde el foco');
  await p.keyboard.press('Enter');await p.keyboard.press('Shift+Tab');ok(await b.getAttribute('aria-expanded')==='false','no cierra al salir con Tab');
  await p.locator('#nav-more-btn').focus();await p.keyboard.press('Enter');await p.keyboard.press('Escape');ok(await p.locator('#nav-more-btn').getAttribute('aria-expanded')==='false','Escape no cierra Más');
  igual(await p.locator('#nav-more-dd .nmd-title').allTextContents(),['Aportar','Comunidad','Apoyar el proyecto','Acerca de'],'grupo Más');
  const g=p.locator('#nav .settings-wrap .settings-btn');await g.focus();await p.keyboard.press('Enter');await p.keyboard.press('Escape');ok(await g.getAttribute('aria-expanded')==='false','Escape no cierra Ajustes');
  // buscador
  await p.locator('.nav-search').click();await p.waitForTimeout(120);await p.keyboard.type('prerrequisitos');await p.keyboard.press('Enter');await p.waitForURL('**/malla/');
  await ir(p,'/');await p.keyboard.press('Control+k');await p.waitForTimeout(120);await p.keyboard.type('kinema');ok(await p.locator('#cmd-empty').count()===(fs.existsSync(archivo('/kinema/'))?0:1),'Kinema en el buscador');await p.keyboard.press('Escape');
  ok(await p.locator('.mu-acct-btn:visible').count()===1,'no se ve la cuenta');
  // cambio de idioma sin recargar
  await g.click();await p.locator('#btn-en').click();await p.waitForTimeout(100);igual(await p.locator('#nav .mus-top').evaluateAll(l=>l.map(e=>e.childNodes[0].textContent)),EN,'cambio a inglés');
  igual(await p.locator('#nav-more-dd .nmd-title').allTextContents(),['Contribute','Community','Support us','About'],'grupo Más en inglés');
  await p.context().close();}

 // 5. Teclado y buscador en celular
 {const p=await abrir(390,'es');await ir(p,'/');const b=p.locator('.burger');await b.focus();await p.keyboard.press('Enter');await p.waitForTimeout(100);
  ok(await p.evaluate(()=>document.getElementById('mob').contains(document.activeElement)),'el foco no entra al menú');
  await p.keyboard.press('Shift+Tab');ok(await p.evaluate(()=>document.getElementById('mob').contains(document.activeElement)),'el foco se escapa del menú');
  await p.keyboard.press('Escape');ok(await b.getAttribute('aria-expanded')==='false'&&await p.evaluate(()=>document.activeElement.classList.contains('burger')),'Escape no cierra o pierde el foco');
  await b.click();await p.waitForTimeout(380);await p.locator('.mus-buscar').click();await p.waitForTimeout(120);ok(await p.locator('#cmd-overlay.open').count()===1,'el buscador no abre en celular');await p.keyboard.press('Escape');
  await b.click();await p.waitForTimeout(380);await p.locator('#mob a[data-mus-url="/#formulas"]').click();await p.waitForTimeout(500);ok(await p.evaluate(()=>location.hash==='#formulas'&&!document.documentElement.classList.contains('mob-open')),'el menú queda abierto al navegar');
  await p.context().close();}

 // 6. Contraste del menú en los cuatro temas
 await Promise.all(['dark','gray','black','light'].map(async t=>{for(const u of ['/','/docentes/','/malla/','/biblioteca/']){const p=await abrir(1366,'es',t);await ir(p,u);
  if(u==='/malla/'){await p.waitForTimeout(600);await p.keyboard.press('Escape');await p.waitForTimeout(300);} // la bienvenida toma el foco y cierra el menú, como debe ser
  await p.evaluate(()=>document.querySelector('.mus-grupo>button').click());await p.waitForTimeout(250);
  const min=await p.evaluate(()=>{const rgb=c=>c.match(/[\d.]+/g).map(Number),L=c=>{const v=c.slice(0,3).map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2];};
   const dd=document.querySelector('.mus-dd:not([hidden])'),f=L(rgb(getComputedStyle(dd).backgroundColor));return Math.min(...[...dd.querySelectorAll('.mus-t,.mus-s')].map(e=>{const a=L(rgb(getComputedStyle(e).color));return (Math.max(a,f)+.05)/(Math.min(a,f)+.05);}));});
  ok(min>=4.5,`contraste ${min.toFixed(2)} en ${u} tema ${t}`);await p.context().close();}}));

 await br.close();srv.close();
 fallas.forEach(f=>console.log('FALLA',f));console.log(`${hechas} comprobaciones, ${fallas.length} fallas`);process.exit(fallas.length?1:0);
})().catch(e=>{console.error(e);fallas.forEach(f=>console.log('FALLA',f));process.exit(1);});
