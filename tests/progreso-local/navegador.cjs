// La página de verdad en Chromium, contra el Supabase local. Entra con el código que llega al correo.
const {chromium,devices}=require('playwright');const puerta=require('./puerta.cjs');const OUT=process.env.CAPTURAS;let ok=0,n=0;
const ck=(t,p,x='')=>{n++;if(p)ok++;console.log(p?'PASS':'FAIL',t,p?'':x);};
const dia=k=>{const d=new Date();d.setDate(d.getDate()-k);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const VIEJO={'mu-racha':{hist:{[dia(1)]:true,[dia(2)]:false,[dia(3)]:true},best:3,lastDay:dia(1)},'mu-formulas-learned':['F1','F2'],'mu-qotd-log':[{d:dia(1),m:'todas',k:'calcdif_p1',qi:0,pick:1,ok:1}]};
(async()=>{const P=await puerta(),run=Date.now().toString(36),br=await chromium.launch(),errs=[];
 try{P.archivo('reversa.sql')}catch(e){} P.archivo('migracion.sql');
 const equipo=async(o={})=>{const c=await br.newContext({viewport:{width:1366,height:850},serviceWorkers:'block',...o.ctx});
  await c.route(u=>!/^(127\.0\.0\.1|localhost)$/.test(u.hostname),r=>r.abort());
  await c.addInitScript(v=>{Object.defineProperty(window,'MU_SB_URL',{get:()=>'http://127.0.0.1:54321',set(){}});if(v&&!localStorage.getItem('sembrado')){localStorage.setItem('sembrado','1');Object.keys(v).forEach(k=>localStorage.setItem(k,JSON.stringify(v[k])));}},o.viejo||null);return c;};
 const pag=async(c)=>{const p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));await p.goto('http://127.0.0.1:8123/',{waitUntil:'load'});await p.waitForFunction(()=>window.__muSync&&window.__muRacha&&(document.getElementById('mu-racha-mount')||{}).innerHTML);return p;};
 const mail=q=>`${q}-${run}@example.test`;
 const entrar=async(p,q)=>{await p.evaluate(()=>window.__muAuthUI.open());await p.fill('#mu-auth-em',mail(q));await p.click('.mu-auth-go');await p.waitForSelector('#mu-auth-cd');await p.fill('#mu-auth-cd',await P.codigo(mail(q)));await p.click('.mu-auth-go');
  await p.waitForFunction(()=>window.__muAuth.session()&&window.__muSync.estado()==='guardado',null,{timeout:9000});await p.waitForTimeout(150);};
 const salir=p=>p.evaluate(()=>window.__muAcctChip.signOut());
 const ver=p=>p.evaluate(()=>{const s=window.__muSync.snapshot();return{dias:Object.keys(s.racha.hist).length,f:s.formulas.join(),r:window.__muRacha.get().streak};});
 const marcar=(p,x)=>p.evaluate(x=>{const s=new Set(window.__muSync.read('mu-formulas-learned'));s.has(x)?s.delete(x):s.add(x);window.__muSync.write('mu-formulas-learned',[...s]);},x);
 const subido=p=>p.waitForFunction(()=>window.__muSync.estado()==='guardado'&&!Object.keys(localStorage).some(k=>k.includes(':u:')&&k.includes(':op:')),null,{timeout:12000});
 const fila=q=>{const t=P.sql(`select json_build_object('rev',p.revision,'d',p.data) from progreso p join auth.users u on u.id=p.user_id where u.email='${mail(q)}'`);return t?JSON.parse(t):null;};
 const foto=(p,f,s)=>OUT&&(s?p.locator(s).screenshot({path:OUT+'/'+f}):p.screenshot({path:OUT+'/'+f}));

 { const c=await equipo({viejo:VIEJO}),p=await pag(c);let v=await ver(p);
  ck('Sin cuenta: la racha y las fórmulas de antes siguen ahí',v.dias===3&&v.f==='F1,F2'&&v.r===3,JSON.stringify(v));
  await p.evaluate(()=>window.__muAuthUI.open());await p.fill('#mu-auth-em',mail('ana'));await p.click('.mu-auth-go');await p.waitForSelector('#mu-auth-cd');await p.fill('#mu-auth-cd',await P.codigo(mail('ana')));await p.click('.mu-auth-go');
  await p.waitForFunction(()=>/¿Este progreso es tuyo\?/.test(document.querySelector('.mu-auth-box').textContent));v=await ver(p);
  ck('Al entrar pregunta antes de sumar lo del equipo',v.dias===0&&v.f===''&&!fila('ana')?.d.formulas.length,JSON.stringify(v));await foto(p,'pregunta-pc.png');
  await p.click('.mu-auth-go');await subido(p);v=await ver(p);let f=fila('ana');
  ck('Con un sí queda en la cuenta',v.dias===3&&v.r===3&&f.d.formulas.join()==='F1,F2'&&f.d.qotd.length===1&&f.d.racha.best===3,JSON.stringify([v,f]));
  ck('Lo viejo no se borró',await p.evaluate(()=>!!localStorage.getItem('mu-racha')&&!!localStorage.getItem('mu-formulas-learned')));
  await foto(p,'cuenta-guardado.png','#mu-racha-mount');
  await salir(p);v=await ver(p);ck('Al cerrar sesión no queda a la vista ni guardado en el equipo',v.dias===0&&v.f===''&&await p.evaluate(()=>!Object.keys(localStorage).some(k=>k.includes(':u:'))),JSON.stringify(v));
  await entrar(p,'beto');v=await ver(p);ck('Entra Beto: no hereda ni le ofrecen lo de Ana',v.dias===0&&v.f===''&&await p.evaluate(()=>window.__muSync.oferta()===null)&&!fila('beto'),JSON.stringify(v));
  await marcar(p,'DeBeto');await subido(p);await salir(p);await entrar(p,'ana');v=await ver(p);
  ck('Vuelve Ana: encuentra lo suyo y nada de Beto',v.dias===3&&v.f==='F1,F2',JSON.stringify(v));
  ck('Beto conserva solo lo suyo',fila('beto').d.formulas.join()==='DeBeto');
  // respuesta tardía
  P.fallas=x=>x.metodo==='GET'&&/progreso/.test(x.ruta)?{demoraRespuesta:1500}:null;p.evaluate(()=>{window.__muSync.pull()});await p.waitForTimeout(300);P.fallas=null;await salir(p);await entrar(p,'beto');await p.waitForTimeout(1600);v=await ver(p);
  ck('Una respuesta tardía de Ana no le cae a Beto',v.f==='DeBeto'&&v.dias===0&&fila('beto').d.formulas.join()==='DeBeto',JSON.stringify(v));
  // respuesta perdida
  const r0=fila('beto').rev;P.fallas=x=>/progreso_guardar/.test(x.ruta)?{despues:'cortar'}:null;
  await marcar(p,'Perdida');await p.waitForFunction(()=>window.__muSync.estado()==='pendiente',null,{timeout:6000});P.fallas=null;
  ck('Se pierde la respuesta: avisa que falta',/Falta subirlo/.test(await p.textContent('.mu-rc-acct-box')));await foto(p,'cuenta-pendiente.png','#mu-racha-mount');
  await subido(p);f=fila('beto');ck('Reintenta solo, sin duplicar ni volver a escribir',f.rev===r0+1&&f.d.formulas.join()==='DeBeto,Perdida',JSON.stringify(f));
  // sin red y recarga
  P.fallas=x=>/\/rest\//.test(x.ruta)?{antes:'cortar'}:null;await marcar(p,'SinRed');await p.waitForTimeout(1700);await p.reload();await p.waitForTimeout(700);v=await ver(p);
  ck('Sin red: el cambio sobrevive a recargar',v.f.includes('SinRed')&&!fila('beto').d.formulas.includes('SinRed'),JSON.stringify(v));
  P.fallas=null;await p.evaluate(()=>window.dispatchEvent(new Event('online')));await subido(p);ck('Vuelve la red: se sube',fila('beto').d.formulas.includes('SinRed'));
  // token vencido
  const antes=P.log.length;await p.evaluate(()=>{window.__muAuth.session().expires_at=Date.now()-1});await marcar(p,'Vencido');await subido(p);
  ck('Token vencido: renueva y guarda en la misma cuenta',P.log.slice(antes).some(x=>/refresh_token/.test(x.ruta))&&fila('beto').d.formulas.includes('Vencido'));
  // dos pestañas
  const p2=await pag(c);await p2.waitForTimeout(500);await Promise.all([...Array(8)].flatMap((_,i)=>[marcar(p,'T1-'+i),marcar(p2,'T2-'+i)]));await subido(p);await subido(p2);await p.waitForTimeout(300);
  const fs_=fila('beto').d.formulas.filter(x=>/^T\d-/.test(x)).length;ck('Dos pestañas a la vez: quedan los 16 cambios',fs_===16&&(await ver(p)).f===(await ver(p2)).f,fs_);
  await salir(p);await p2.waitForTimeout(400);v=await ver(p2);ck('Cierra sesión en una pestaña: la otra también deja de mostrarlo',v.f===''&&v.dias===0,JSON.stringify(v));await c.close(); }

 { // dos equipos con la misma cuenta
  const c1=await equipo(),c2=await equipo({ctx:{...devices['Pixel 7'],serviceWorkers:'block'}}),a=await pag(c1),b=await pag(c2);await entrar(a,'dos');await entrar(b,'dos');
  await Promise.all([...Array(6)].flatMap((_,i)=>[marcar(a,'A'+i),marcar(b,'B'+i)]));await subido(a);await subido(b);ck('Dos equipos a la vez: quedan los 12 cambios',fila('dos').d.formulas.length===12,JSON.stringify(fila('dos')));
  await a.evaluate(()=>window.__muSync.pull());await marcar(a,'B0');await subido(a);await b.evaluate(()=>window.__muSync.pull());await marcar(b,'B9');await subido(b);
  ck('Una fórmula desmarcada no revive desde el otro equipo',!fila('dos').d.formulas.includes('B0')&&fila('dos').d.formulas.includes('B9'),fila('dos').d.formulas.join());
  // responder de verdad la pregunta del día
  await a.evaluate(()=>document.querySelector('.mu-rc-opt').click());await subido(a);const f=fila('dos').d;ck('Responder la pregunta del día queda en la cuenta',Object.keys(f.racha.hist).join()===dia(0)&&f.qotd.length===1&&f.racha.best===1,JSON.stringify(f));
  ck('El panel de Luis lo sigue leyendo',P.sql("select coalesce((data #>> '{racha,best}')::int,0) from progreso p join auth.users u on u.id=p.user_id where email='"+mail('dos')+"'")==='1');
  const over=await b.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ck('Celular sin desborde',over<=0,over);await c1.close();await c2.close(); }

 { // sesión que ya venía abierta con la versión de hoy
  const c0=await equipo(),q=await pag(c0);await entrar(q,'fiel');await marcar(q,'F1');await subido(q);const ses=await q.evaluate(()=>localStorage.getItem('mu-auth'));await c0.close();
  const c=await equipo({viejo:{...VIEJO,'mu-auth':JSON.parse(ses)}}),p=await pag(c);await p.waitForFunction(()=>window.__muSync.estado()==='guardado');await p.waitForTimeout(200);
  let o=await p.evaluate(()=>window.__muSync.oferta());ck('Sesión ya abierta: ofrece lo que faltaba por subir, no lo suma solo',o&&o.dias===3&&o.formulas===1&&fila('fiel').d.formulas.join()==='F1',JSON.stringify(o));
  await p.setViewportSize({width:390,height:800});await foto(p,'oferta-390.png','#mu-racha-mount');await p.setViewportSize({width:320,height:700});const w=await p.evaluate(()=>{const b=document.querySelector('.mu-rc-acct.sumar');return b.scrollWidth-b.clientWidth});ck('La oferta cabe en 320 px',w<=0,w);
  for(const t of ['light','black','gray','dark']){await p.evaluate(t=>document.documentElement.setAttribute('data-theme',t),t);await p.waitForTimeout(600);const r=await p.evaluate(()=>{const L=c=>{const x=document.createElement('canvas').getContext('2d');x.fillStyle=c;x.fillRect(0,0,1,1);const d=[...x.getImageData(0,0,1,1).data].slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*d[0]+.7152*d[1]+.0722*d[2]};
    const bg=L(getComputedStyle(document.querySelector('.mu-rc-acct.sumar')).backgroundColor);return ['.sumar span','.sumar .no'].map(s=>{const a=L(getComputedStyle(document.querySelector('.mu-rc-acct'+s)).color);return +((Math.max(a,bg)+.05)/(Math.min(a,bg)+.05)).toFixed(2)})});ck('Contraste en tema '+t,r.every(x=>x>=4.5),r.join());await foto(p,'oferta-'+t+'.png','#mu-racha-mount');}
  await p.evaluate(()=>document.querySelector('.sumar .no').click());await p.reload();await p.waitForFunction(()=>window.__muSync.estado()==='guardado');ck('Con un no, no vuelve a preguntar ni sube nada',await p.evaluate(()=>window.__muSync.oferta()===null)&&fila('fiel').d.formulas.join()==='F1');
  await salir(p);ck('Eso viejo tampoco se le muestra a nadie más',(await ver(p)).dias===0);await p.evaluate(()=>window.setLang&&window.setLang('en'));await entrar(p,'beto2');ck('En inglés también',/Progress saved to/.test(await p.evaluate(()=>window.__muRacha.estadoTxt(true,'x'))));await c.close(); }

 { // si la migración no se ha aplicado
  P.archivo('reversa.sql');await new Promise(z=>setTimeout(z,1200));const filaV=q=>JSON.parse(P.sql(`select p.data from progreso p join auth.users u on u.id=p.user_id where u.email='${mail(q)}'`)||'null');
  const c=await equipo(),p=await pag(c);await entrar(p,'sinsql');await marcar(p,'Uno');await subido(p);await marcar(p,'Dos');await subido(p);ck('Sin la migración también guarda',filaV('sinsql').formulas.join()==='Dos,Uno',JSON.stringify(filaV('sinsql')));
  await salir(p);await entrar(p,'sinsql2');ck('Y tampoco mezcla cuentas',(await ver(p)).f===''&&!filaV('sinsql2'));await c.close(); }
 ck('Sin errores de JavaScript',!errs.length,errs.slice(0,3).join('|'));
 await br.close();P.cerrar();console.log(ok+'/'+n);process.exit(ok===n?0:1);})().catch(e=>{console.error(e);process.exit(1)});
