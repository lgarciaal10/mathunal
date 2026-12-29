'use strict';
// CHROMIUM=/ruta/chromium NODE_PATH=/ruta/deps/node_modules node test-invitation-view.cjs
const {chromium}=require('playwright-core'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),C=require('./core.js');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'};
const srv=http.createServer((req,res)=>{let p=path.join(root,new URL(req.url,'http://local').pathname);if(p.endsWith('/'))p+='index.html';if(!fs.existsSync(p)||fs.statSync(p).isDirectory())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res);});
const key='mu-interactive-v26',seed=C.fresh();C.start(seed,C.create('chemistry',2,111));seed.session.hints=2;seed.session.tries=1;const existing=JSON.stringify(seed);
let tests=0;const ok=(v,msg)=>{tests++;assert.ok(v,msg);};
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port,entry=base+'/aprender-interactivo/',browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const contexts=[];for(const w of [320,1366])for(const l of ['es','en'])for(const t of ['dark','gray','black','light'])contexts.push([w,l,t,'reduce']);contexts.push([320,'es','dark','no-preference'],[320,'en','light','no-preference']);
 for(const [width,lang,theme,motion] of contexts){
  const ctx=await browser.newContext({viewport:{width,height:width===320?650:900},hasTouch:width<700,isMobile:width<700,reducedMotion:motion,serviceWorkers:'block'});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await ctx.addInitScript(([lang,theme,existing,key])=>{if(!sessionStorage.setup){sessionStorage.setup='1';localStorage.setItem('mu-lang',lang);localStorage.setItem('mu-theme',theme);localStorage.setItem(key,existing);}
   window.inviteMoves=[];const original=Element.prototype.scrollIntoView;
   Element.prototype.scrollIntoView=function(opts){if(this.id==='invitation')inviteMoves.push(opts);return original.call(this,opts);};
  },[lang,theme,existing,key]);
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(entry+'?modelo=ohm&nivel=1');
  await p.waitForFunction(()=>document.activeElement.id==='invitation-heading');
  await p.waitForFunction(()=>{const b=document.querySelector('#invitation').getBoundingClientRect(),h=document.querySelector('header').getBoundingClientRect().bottom;return b.top>=h-1&&b.bottom<=innerHeight+1;});
  const result=await p.evaluate(key=>({state:localStorage.getItem(key),moves:inviteMoves,y:scrollY,box:document.querySelector('#invitation').getBoundingClientRect().toJSON(),focused:document.activeElement.id}),key);
  ok(result.state===existing,'entry changed state');ok(result.moves.length<=1,'scroll loop');ok(result.focused==='invitation-heading','focus');ok(result.box.bottom<=(width===320?650:900)+1,'buttons hidden');
  if(width===320){ok(result.moves.length===1,'mobile no auto reveal');ok(result.moves[0].behavior===(motion==='reduce'?'instant':'smooth'),'motion preference');ok(result.y>0,'mobile no scroll');}
  if(width===320&&theme==='dark'&&lang==='es'&&motion==='reduce')await p.screenshot({path:path.join(__dirname,'capturas','invitacion-visible-320-es.jpg'),type:'jpeg',quality:76});
  await p.waitForTimeout(150);const again=await p.evaluate(()=>inviteMoves.length);ok(again===result.moves.length,'second scroll');
  await p.goto(entry+'?modelo=ohm&nivel=99');await p.waitForSelector('#range-c');await p.waitForTimeout(90);
  ok(await p.locator('#invitation').isHidden(),'invalid appears');ok(await p.evaluate(()=>inviteMoves.length)===0,'invalid moved page');ok(await p.evaluate(key=>localStorage.getItem(key),key)===existing,'invalid changed state');
  await p.goto(entry);await p.waitForSelector('#range-c');await p.reload();await p.waitForSelector('#range-c');await p.waitForTimeout(90);
  ok(await p.locator('#invitation').isHidden());ok(await p.evaluate(()=>inviteMoves.length)===0,'ordinary reload moved page');ok(await p.evaluate(key=>localStorage.getItem(key),key)===existing);
  ok(errors.length===0,errors.join('; '));await ctx.close();console.log('PASS '+width+'px '+lang+'/'+theme+' '+motion);
 }
 console.log(tests+' checks, '+contexts.length+' contexts, one-time invitation view, keyboard focus, no unintended state change.');
 }finally{await browser.close();srv.close();}
})().catch(e=>{console.error(e);srv.close();process.exitCode=1;});
