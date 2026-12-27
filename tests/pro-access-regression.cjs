// Run from repo root: node tests/pro-access-regression.cjs
// Read-only audit: exact client functions with synthetic accounts, questions, and
// in-process mock server. No real token, user's data, network, or payment.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
function between(a,b,startAt=0){const i=html.indexOf(a,startAt),j=html.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return html.slice(i,j);}
const core=between('  var PRO_COURSES =','  /* ── Red de seguridad de pagos');
const gate=between('  window.__simProGate=function(ex){','  /* ── Retorno desde Wompi');
const auth=between('window.__muAuth = (function(){','/* ── SINCRONIZACIÓN DE PROGRESO');
const accountLogout=between('  function signOut(){\n    _open=false;','  document.addEventListener(\'click\', function(){ if(_open)');
const tax={calcdif:{codigo:'1000004'},alglin:{codigo:'1000006'}};
const mockRow={A:{src:'QA-A',body:{pasos:['SYNTHETIC_A']},body_en:{pasos:['SYNTHETIC_A_EN']}},B:{src:'QA-B',body:{pasos:['SYNTHETIC_B']}}};
function init(){
 const data={},calls=[],paywall=[],rights={A:new Set(['1000004']),B:new Set(['1000006']),F:new Set()};
 let hold=false,pending=[],fail=false,holdSol=false,pendingSol=[],holdRefresh=false,pendingRefresh=[],rejectRefresh=false,offset=0,listeners={};
 class FakeDate extends Date{static now(){return Date.now()+offset}}
 const storage=new Proxy(data,{get(t,k){if(k==='getItem')return x=>Object.hasOwn(t,x)?t[x]:null;if(k==='setItem')return(x,v)=>{t[x]=String(v)};if(k==='removeItem')return x=>{delete t[x]};return t[k]}});
 const resp=(body,status=200)=>({ok:status>=200&&status<300,status,json:async()=>body});
 const window={addEventListener:(event,f)=>{(listeners[event]||(listeners[event]=[])).push(f)},__SIM_LOCAL:false,curLang:'es',SIM_TAX:tax,SIM_POOL:{calcdif:[{_src:'QA-A',resumen:'A free teaser',pasos:['ORIGINAL_FREE']}],alglin:[{_src:'QA-B',resumen:'B free teaser'}]},__simPaywall:ctx=>paywall.push(ctx),MU_SB_URL:'https://synthetic.invalid',MU_SB_ANON:'fake-publishable'};
 const EX={a:{preguntas:[window.SIM_POOL.calcdif[0]]},b:{preguntas:[window.SIM_POOL.alglin[0]]}};
 const ctx={window,EX,localStorage:storage,location:{href:'https://qa.invalid/',hash:''},document:{getElementById:()=>null},_open:false,render:()=>{},console,Date:FakeDate,
  fetch:async (url,opts={})=>{
   assert(url.startsWith('https://synthetic.invalid'),'unexpected network URL');
   const u=new URL(url),who=String(opts.headers?.Authorization||'').replace('Bearer token-',''),body=opts.body?JSON.parse(opts.body):{};
   calls.push({path:u.pathname,who,course:body.p_course});
   if(u.pathname==='/auth/v1/verify'){const id=body.email.split('@')[0];assert(['A','B','F'].includes(id));return resp({access_token:'token-'+id,refresh_token:'refresh-'+id,user:{id,email:body.email},expires_in:3600});}
   if(u.pathname==='/auth/v1/logout')return resp({});
   if(u.pathname==='/auth/v1/token'){
     if(rejectRefresh)return resp({},400);
     const id=body.refresh_token.replace('refresh-','');
     const answer=resp({access_token:'token-'+id,refresh_token:'refresh-'+id,user:{id,email:id+'@qa.invalid'},expires_in:3600});
     if(holdRefresh)return new Promise(resolve=>pendingRefresh.push(()=>resolve(answer)));
     return answer;
   }
   if(u.pathname==='/rest/v1/rpc/sim_has_pro'){
    if(fail)throw Error('synthetic outage');
    const answer=rights[who]?.has(body.p_course)||false;
    if(hold)return new Promise(resolve=>pending.push(()=>resolve(resp(answer))));
    return resp(answer);
   }
   if(u.pathname==='/rest/v1/sim_solutions'){
    const result=resp([...(rights[who]?.has('1000004')?[mockRow.A]:[]),...(rights[who]?.has('1000006')?[mockRow.B]:[])]);
    if(holdSol)return new Promise(resolve=>pendingSol.push(()=>resolve(result)));
    return result;
   }
   throw Error('Unexpected synthetic path '+u.pathname);
  }
 };
 vm.createContext(ctx);vm.runInContext(auth+core+gate+accountLogout,ctx);
 const login=id=>window.__muAuth.verify(id+'@qa.invalid','000000');
 return {ctx,window,storage,calls,paywall,rights,login,sync:()=>window.__simPro.syncFromServer(),fetchSol:()=>window.__simFetchSol(),
  setHold:v=>hold=v,release:()=>{const todo=pending;pending=[];todo.forEach(f=>f())},setFail:v=>fail=v,setRejectRefresh:v=>rejectRefresh=v,advance:ms=>offset+=ms,setHoldSol:v=>holdSol=v,releaseSol:()=>{pendingSol.splice(0).forEach(f=>f())},setHoldRefresh:v=>holdRefresh=v,releaseRefresh:()=>{pendingRefresh.splice(0).forEach(f=>f())},storageEvent:()=>{(listeners.storage||[]).forEach(f=>f({key:'mu-auth'}))}};
}
const results=[];
function observed(name,pass,detail){results.push({name,status:pass?'PASS':'FAIL',detail});}
(async()=>{
 const x=init(),w=x.window,p=w.__simPro,gate=w.__simProGate,qaA={_slug:'calcdif',_corte:1},qaB={_slug:'alglin',_corte:1};
 observed('Anonymous fresh account',!p.anyPro()&&!gate(qaA)&&gate({_slug:'calcdif'})&&x.calls.length===0,'Anonymous gated; historic test remains accessible.');
 await x.login('F');await x.sync();
 observed('Free account',!p.anyPro()&&!gate(qaA)&&!gate(qaB),'Free account has no rights.');
 x.ctx.signOut();await x.login('A');await x.sync();await x.fetchSol();
 observed('Pro A course isolation',p.isPro('calcdif')&&!p.isPro('alglin')&&gate(qaA)&&!gate(qaB)&&w.SIM_POOL.calcdif[0].pasos?.[0]==='SYNTHETIC_A'&&!w.SIM_POOL.alglin[0].pasos,'Mock server grants A; no B solution in fresh fetch.');
 x.ctx.signOut();
 observed('Account chip logout clears rights',!p.anyPro()&&!gate(qaA),'Normal account chip removes rights keys.');
 observed('Logout purges solution state',!w.__simSolReady&&!Object.keys(w.__simSolBySrc).length&&w.SIM_POOL.calcdif[0].pasos?.[0]==='ORIGINAL_FREE','Logout restores original free data, clears fetched maps/flag.');
 await x.login('B');await x.sync();await x.fetchSol();
 observed('Account B with separate course',p.isPro('alglin')&&!p.isPro('calcdif')&&gate(qaB)&&!gate(qaA)&&w.SIM_POOL.alglin[0].pasos?.[0]==='SYNTHETIC_B'&&w.SIM_POOL.calcdif[0].pasos?.[0]==='ORIGINAL_FREE','B retrieves its own course after A logout; original A data restored.');
 const y=init();await y.login('A');await y.sync();y.window.__muAuth.signOut();
 observed('Central auth logout clears access',!y.window.__simPro.anyPro()&&!y.window.__simProGate(qaA),'Central signOut immediately clears rights regardless of entry point.');
 const z0=init();await z0.login('A');z0.setFail(true);await z0.sync();
 observed('Rights lookup exception fails closed',!z0.window.__simPro.anyPro()&&!z0.window.__simProGate(qaA)&&z0.paywall.length===0,'Outage without a previous confirmation denies access and does not offer to pay.');
 // Changed on purpose (Dec 27): a network failure is not a revocation. See PR notes.
 const z=init();await z.login('A');await z.sync();await z.fetchSol();z.setFail(true);await z.sync();
 const kept=z.window.__simPro.isPro('calcdif')&&z.window.__simSolReady&&!z.window.__simPro.isPro('alglin');
 z.advance(12*36e5+1);await z.window.__muAuth.refresh();await z.sync();
 observed('Outage keeps confirmed rights for a limited time',kept&&!z.window.__simPro.anyPro()&&!z.window.__simProGate(qaA),'Same identity keeps what the server confirmed, gains nothing, and loses it after 12 h.');
 const z2=init();await z2.login('A');await z2.sync();z2.setFail(true);await z2.sync();z2.setFail(false);z2.rights.A.clear();await z2.sync();
 observed('Confirmed revocation after outage',!z2.window.__simPro.anyPro()&&!z2.window.__simProGate(qaA),'First successful answer revokes immediately.');
 const r=init();await r.login('A');r.setHold(true);const task=r.sync();for(let i=0;i<8;i++)await Promise.resolve();r.ctx.signOut();r.release();await task;
 observed('Logout during pending entitlement refresh',!r.window.__simPro.anyPro()&&!r.window.__simProGate(qaA),'Late entitlement response is discarded after logout.');
 const v=init();await v.login('A');await v.sync();v.setHoldSol(true);const sol=v.fetchSol();for(let i=0;i<8;i++)await Promise.resolve();v.ctx.signOut();v.releaseSol();await sol;
 observed('Logout during solution fetch',!v.window.__simSolReady&&!Object.keys(v.window.__simSolBySrc).length&&v.window.SIM_POOL.calcdif[0].pasos[0]==='ORIGINAL_FREE','Late solution response cannot repopulate maps or overwrite inline free material.');
 const h=init();await h.login('A');await h.sync();await h.fetchSol();h.rights.A.add('1000006');await h.sync();await h.fetchSol();
 observed('Additional entitlement same identity',h.window.__simPro.isPro('alglin')&&h.window.SIM_POOL.alglin[0].pasos?.[0]==='SYNTHETIC_B','Adding a course invalidates solution fetch and reloads both granted courses.');
 h.rights.A.delete('1000004');await h.sync();await h.fetchSol();
 observed('Revocation of one course',!h.window.__simPro.isPro('calcdif')&&h.window.__simPro.isPro('alglin')&&h.window.SIM_POOL.calcdif[0].pasos[0]==='ORIGINAL_FREE'&&h.window.SIM_POOL.alglin[0].pasos[0]==='SYNTHETIC_B','Revoked course restores original data; remaining grant works.');
 // Changed on purpose (Dec 27): the access token expires every hour; a session that can be renewed is not closed.
 const e=init();await e.login('A');await e.sync();await e.fetchSol();e.window.__muAuth.session().expires_at=Date.now()-1;
 const during=e.window.__simPro.isPro('calcdif')&&e.window.__simSolReady;await e.sync();
 observed('Expired token renews without losing access',during&&e.window.__simPro.isPro('calcdif')&&e.window.__simSolReady&&e.calls.filter(x=>x.path==='/auth/v1/token').length===1,'Eleven parallel checks trigger a single renewal.');
 const e2=init();await e2.login('A');await e2.sync();await e2.fetchSol();e2.window.__muAuth.session().expires_at=Date.now()-1;delete e2.window.__muAuth.session().refresh_token;
 observed('Expired session',!e2.window.__simPro.anyPro()&&!e2.window.__simSolReady&&e2.window.SIM_POOL.calcdif[0].pasos[0]==='ORIGINAL_FREE','Expired identity that cannot be renewed fails closed and restores original fields.');
 const e3=init();await e3.login('A');await e3.sync();await e3.fetchSol();e3.window.__muAuth.session().expires_at=Date.now()-1;e3.setRejectRefresh(true);await e3.sync();
 observed('Rejected renewal closes the session',!e3.window.__muAuth.session()&&!e3.window.__simPro.anyPro()&&!e3.window.__simSolReady,'Server rejects the refresh token: access ends.');
 const c=init();await c.login('A');await c.sync();await c.fetchSol();c.storage.removeItem('mu-auth');c.storageEvent();
 observed('Logout in another tab',!c.window.__muAuth.session()&&!c.window.__simPro.anyPro()&&!c.window.__simSolReady,'Storage event invalidates in-memory session and solution cache.');
 const j=init();await j.login('A');await j.sync();j.setHoldRefresh(true);const refresher=j.window.__muAuth.refresh();for(let i=0;i<8;i++)await Promise.resolve();j.ctx.signOut();j.releaseRefresh();await refresher;
 observed('Logout during token refresh',!j.window.__muAuth.session()&&!j.window.__simPro.anyPro(),'Late refresh does not re-authenticate signed-out user.');
 const l=init();l.storage.setItem('mu-sim-pro','1');l.storage.setItem('mu-sim-pro-srv-1000004','1');
 observed('Legacy cached flags outside dev',!l.window.__simPro.anyPro()&&!l.window.__simProGate(qaA),'Legacy flags do not grant access.');
 let loaded=false;const rc={window:{__simProGate:()=>false},_exam:qaA,_loadProgress:()=>{loaded=true}};
 vm.createContext(rc);vm.runInContext(between('function resumeExam(){','function _updateSidexHeader(){'),rc);rc.resumeExam();
 observed('Resume protected exam',!loaded,'Resume calls the authorization guard before restoring progress.');
 console.log(JSON.stringify(results,null,2));console.log('PASS',results.filter(x=>x.status==='PASS').length,'FAIL',results.filter(x=>x.status==='FAIL').length,'; mock results only, actual RLS not verified.');
 if(results.some(x=>x.status==='FAIL'))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=2});
