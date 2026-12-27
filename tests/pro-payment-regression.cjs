// Run from repo root: node tests/pro-payment-regression.cjs
// Pago en curso ligado a la cuenta. Ejecuta las funciones reales de index.html con
// cuentas, referencias y un widget ficticios. Sin red, sin Wompi y sin dinero.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
function between(a,b){const i=html.indexOf(a),j=html.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return html.slice(i,j);}
const auth=between('window.__muAuth = (function(){','/* ── SINCRONIZACIÓN DE PROGRESO');
const core=between('  var PRO_COURSES =','  /* ── 9. Onboarding');
const A='aaaaaaaa-0000-4000-8000-000000000001',B='bbbbbbbb-0000-4000-8000-000000000002';
const CD='1000004',AL='1000006',DAY=864e5;
const ref=(course,uid,n=1)=>`mu_${course}_${uid}_${n}`;
const session=id=>({access_token:'t-'+id,refresh_token:'r-'+id,expires_at:Date.now()+36e5,user:{id,email:id.slice(0,1)+'@qa.invalid'}});
const tick=async(n=60)=>{for(let i=0;i<n;i++)await Promise.resolve();};

function init({user=A,search='',store={}}={}){
 const data={...store},calls=[],toasts=[],timers=[],rights={[A]:new Set(),[B]:new Set()};
 if(user)data['mu-auth']=JSON.stringify(session(user));
 const storage=new Proxy(data,{get(t,k){if(k==='getItem')return x=>Object.hasOwn(t,x)?t[x]:null;if(k==='setItem')return(x,v)=>{t[x]=String(v)};if(k==='removeItem')return x=>{delete t[x]};return t[k]}});
 const resp=(body,status=200)=>({ok:status<300,status,json:async()=>body});
 const el=()=>({textContent:'',onclick:null,disabled:false,classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)}}});
 const els={'sim-pw-overlay':el(),'sim-pw-pay':el(),'sim-pw-body':el()};
 const st={verify:()=>({ok:true,granted:false,results:[]}),holdSign:null,widget:null,fail:false};
 const window={addEventListener(){},__SIM_LOCAL:false,curLang:'es',SIM_POOL:{},SIM_TAX:{calcdif:{codigo:CD,materia:'Cálculo Diferencial'},alglin:{codigo:AL,materia:'Álgebra Lineal'}},
  MU_SB_URL:'https://synthetic.invalid',MU_SB_ANON:'fake',_muToast:m=>toasts.push(m),
  WidgetCheckout:class{constructor(c){this.config=c}open(cb){st.widget={config:this.config,finish:cb}}}};
 const location={href:'https://qa.invalid/'+search,origin:'https://qa.invalid',pathname:'/',search,hash:''};
 const ctx={window,EX:{},localStorage:storage,location,history:{replaceState(){}},console,URLSearchParams,
  document:{getElementById:id=>els[id]||null,querySelector:()=>null},setTimeout:(f,ms)=>{timers.push({f,ms});return timers.length},clearTimeout(){},
  _t:es=>es,_en:()=>false,_lsGet:k=>storage.getItem(k),
  fetch:async(url,o={})=>{
   const u=new URL(url),who=String(o.headers?.Authorization||'').replace('Bearer t-',''),body=o.body?JSON.parse(o.body):{};
   calls.push({path:u.pathname,who,body});
   if(st.fail)throw Error('sin red');
   if(u.pathname.endsWith('/sim_has_pro'))return resp(rights[who].has(body.p_course));
   if(u.pathname.endsWith('/sim_solutions'))return resp([]);
   if(u.pathname.endsWith('/logout'))return resp({});
   if(u.pathname.endsWith('/sim-wompi-sign')){if(st.holdSign)await st.holdSign;return resp({configured:true,publicKey:'pub_test_x',reference:ref(body.course_id,who),signature:'s',amountInCents:1200000,currency:'COP'});}
   if(u.pathname.endsWith('/sim-wompi-verify'))return resp(st.verify(who,body));
   throw Error('ruta inesperada '+u.pathname);
  }};
 vm.createContext(ctx);vm.runInContext(auth+core,ctx);
 return {window,storage,calls,toasts,timers,rights,els,st,
  runTimers:async()=>{const t=timers.splice(0);t.forEach(x=>x.f());await tick();},
  verifies:()=>calls.filter(c=>c.path.endsWith('/sim-wompi-verify')),
  grant:(uid,course)=>rights[uid].add(course),
  approve(uid,course,n){rights[uid].add(course);return {ok:true,granted:true,results:[{reference:ref(course,uid,n),status:'APPROVED',granted:true}]};}};
}
const key=uid=>'mu-sim-checkout-v2:'+uid;
const results=[];const check=(name,pass)=>{results.push([pass?'PASS':'FAIL',name]);};
const pay=async(x,slug='calcdif')=>{x.window._exam={_slug:slug};x.window.__simPaywall('corte');await tick();await x.els['sim-pw-pay'].onclick();await tick();};

(async()=>{
 {const x=init();await tick();await x.window.__simPro.syncFromServer();await pay(x);
  const f=JSON.parse(x.storage.getItem(key(A)));
  check('La marca del pago queda en la cuenta que pagó',f.ref===ref(CD,A)&&f.course===CD&&!x.storage.getItem('mu-sim-checkout'));
  x.st.verify=u=>x.approve(u,CD);x.st.widget.finish({transaction:{id:'tx1',status:'APPROVED'}});await tick(200);
  check('Pago aprobado activa esa materia y borra la marca',x.window.__simPro.isPro(CD)&&!x.window.__simPro.isPro(AL)&&!x.storage.getItem(key(A))&&x.toasts.includes('MathUNAL Pro activado ✓'));}
 {const x=init();await tick();await x.window.__simPro.syncFromServer();await pay(x);
  x.st.verify=()=>({ok:true,results:[{reference:ref(CD,A),status:'DECLINED'}]});
  await x.window.__simVerifyPayments({force:true});
  check('Un rechazo conserva la marca para el reintento',!!x.storage.getItem(key(A))&&!x.window.__simPro.anyPro());}
 {const x=init({user:B,store:{[key(A)]:JSON.stringify({ref:ref(CD,A),course:CD,ts:Date.now()})}});await tick();
  const r=await x.window.__simVerifyPayments();
  check('Otra cuenta no consulta el pago ajeno',r===false&&x.verifies().length===0&&!!x.storage.getItem(key(A)));}
 {const old={'mu-sim-checkout':JSON.stringify({ref:ref(CD,A),ts:Date.now()-DAY})};
  const x=init({store:old});await tick();x.st.verify=(u,b)=>{assert.equal(b.reference,ref(CD,A));return x.approve(u,CD);};
  const r=x.verifies().length?true:await x.window.__simVerifyPayments({force:true});await tick(200);
  check('Un pago que ya iba en curso pasa a su cuenta',r&&!x.storage.getItem('mu-sim-checkout'));
  const y=init({user:B,store:old});await tick();await y.window.__simVerifyPayments({force:true});
  check('La marca vieja de otra cuenta no se adopta ni se borra',!!y.storage.getItem('mu-sim-checkout')&&!y.storage.getItem(key(B))&&y.verifies().every(c=>!c.body.reference));
  const z=init({store:{'mu-sim-checkout':JSON.stringify({ref:ref(CD,A),ts:Date.now()-8*DAY})}});await tick();await z.window.__simVerifyPayments();
  check('La marca vieja vence a los 7 días',!z.storage.getItem('mu-sim-checkout')&&!z.storage.getItem(key(A)));}
 {const x=init();x.grant(A,AL);await x.window.__simPro.syncFromServer();x.st.verify=()=>({ok:true,results:[{reference:ref(AL,A),status:'APPROVED'}]});
  check('Un pago de otra materia no cuenta como este',await x.window.__simVerifyPayments({force:true,course:CD})===false);
  x.st.verify=()=>({ok:true,results:[{reference:ref(AL,B),status:'APPROVED'}]});
  check('Una referencia de otra cuenta se ignora',await x.window.__simVerifyPayments({force:true})===false);}
 {const x=init();await tick();await x.window.__simPro.syncFromServer();let go;x.st.holdSign=new Promise(r=>go=r);
  x.window._exam={_slug:'calcdif'};x.window.__simPaywall('corte');await tick();x.els['sim-pw-pay'].onclick();await tick();
  x.window.__muAuth.signOut();go();await tick();
  check('Cerrar sesión antes de abrir Wompi cancela el cobro',x.st.widget===null&&!x.storage.getItem(key(A)));}
 {const x=init();await tick();await x.window.__simPro.syncFromServer();await pay(x);x.window.__muAuth.signOut();const n=x.verifies().length;
  x.st.widget.finish({transaction:{id:'tx1',status:'APPROVED'}});await tick();
  check('Si cambió la sesión, el resultado queda para quien pagó',x.verifies().length===n&&!!x.storage.getItem(key(A))&&!x.window.__simPro.anyPro());}
 {const x=init();x.st.fail=true;await x.window.__simPro.syncFromServer();x.window._exam={_slug:'calcdif'};x.window.__simPaywall('corte');
  check('Sin conexión no se ofrece pagar',!x.els['sim-pw-overlay'].classList.contains('open')&&x.toasts.some(t=>/No pudimos verificar|Verificando/.test(t)));}
 {const x=init({search:'?id=tx9',store:{[key(A)]:JSON.stringify({ref:ref(CD,A),course:CD,ts:Date.now()})}});let n=0;
  x.st.verify=u=>++n<2?{ok:true,results:[{reference:ref(CD,A),status:'PENDING'}]}:x.approve(u,CD);
  await tick(200);for(let i=0;i<9;i++)await x.runTimers();
  check('Nequi o PSE: vuelve pendiente y se activa al confirmarse',x.window.__simPro.isPro(CD)&&x.toasts.at(-1)==='MathUNAL Pro activado ✓'&&x.verifies()[0].body.transaction_id==='tx9'&&!x.verifies()[0].body.reference);}
 {const x=init({search:'?id=tx9'});x.grant(A,AL);await tick(200);for(let i=0;i<10;i++)await x.runTimers();
  check('Pago sin confirmar no anuncia Pro por tener otra materia',!x.toasts.includes('MathUNAL Pro activado ✓')&&x.toasts.some(t=>/Todavía no vemos/.test(t)));}
 {const x=init({user:null,search:'?id=tx9'});await tick();for(let i=0;i<3;i++)await x.runTimers();
  check('Volver sin sesión pide entrar con la cuenta que pagó',x.toasts.some(t=>/cuenta con la que pagaste/.test(t))&&x.verifies().length===0);}
 results.forEach(r=>console.log(r.join('  ')));
 const bad=results.filter(r=>r[0]==='FAIL').length;console.log(`PASS ${results.length-bad} FAIL ${bad}; solo respuestas simuladas, no es una compra en el sandbox de Wompi.`);
 if(bad)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=2});
