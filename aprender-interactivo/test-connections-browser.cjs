'use strict';
// CHROMIUM=/ruta/chromium NODE_PATH=/ruta/deps/node_modules node test-connections-browser.cjs
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),C=require('./core.js');
const root=path.resolve(__dirname,'..'),mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
const srv=http.createServer((req,res)=>{let p=path.join(root,new URL(req.url,'http://local').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||fs.statSync(p).isDirectory())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res);});
const key='mu-interactive-v26',initial=C.fresh();let ex=C.start(initial,C.create('math',1,777));initial.session.tries=1;C.complete(initial,ex,'correct','2026-12-29');C.start(initial,C.create('chemistry',2,765));initial.session.hints=2;initial.session.tries=2;
const old=JSON.stringify(initial);
let checks=0;function ok(v,msg){checks++;assert.ok(v,msg);}
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port,entry=base+'/aprender-interactivo/';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  console.log('Chromium '+browser.version());
  for(const width of [320,1366])for(const lang of ['es','en'])for(const theme of ['dark','gray','black','light']){
   const ctx=await browser.newContext({viewport:{width,height:900},isMobile:width<700,hasTouch:width<700,serviceWorkers:'block',reducedMotion:'reduce'});
   await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   await ctx.addInitScript(([lang,theme,old])=>{try{if(!sessionStorage.setup){sessionStorage.setup='yes';localStorage.setItem('mu-theme',theme);localStorage.setItem('mu-lang',lang);localStorage.setItem('mu-interactive-v26',old);}}catch{}},[lang,theme,old]);
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
   const state=()=>p.evaluate(k=>localStorage.getItem(k),key);
   async function nav(query){await p.goto(entry+query);await p.waitForSelector('#range-c');}
   await nav('?modelo=ohm&nivel=1');
   ok(await state()===old,'old unfinished state overwritten');
   ok(await p.locator('#invitation').isVisible());ok((await p.locator('#invitation-heading').textContent()).includes(lang==='en'?'Intermediate':'Intermedio'));
   ok(await p.locator('#invitation-detail').textContent()=== (lang==='en'?'Your current challenge is unchanged. Starting the suggested challenge replaces the open attempt only; completed history stays intact.':'Tu reto actual sigue intacto. Solo al iniciar el sugerido se sustituye el intento abierto; el historial completado no cambia.'));
   ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'invite overflow');
   if(width===320&&theme==='dark'&&lang==='es'||width===1366&&theme==='light'&&lang==='en'){
    await p.locator('#invitation').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(__dirname,'capturas','conexion-'+width+'-'+lang+'.jpg'),type:'jpeg',quality:76});
   }
   if(width===320){await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const a=await p.evaluate(()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));ok(a.violations.length===0,JSON.stringify(a.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)}))));}
   await p.locator('#invitation-dismiss').focus();await p.keyboard.press('Enter');ok(await p.locator('#invitation').isHidden());ok(await state()===old);
   ok(await p.evaluate(()=>document.activeElement.id==='concept'),'dismiss does not focus selector');
   await nav('?modelo=ohm&nivel=1');await p.locator('#invitation-start').focus();await p.keyboard.press('Enter');
   const selected=JSON.parse(await state());ok(selected.current.area==='physics'&&selected.current.concept==='ohm'&&selected.current.level===1);
   ok(selected.history.length===initial.history.length&&JSON.stringify(selected.history)===JSON.stringify(initial.history));
   ok(selected.session.result==='open'&&selected.session.tries===0&&selected.session.hints===0);
   ok(await p.locator('#related a').count()===2,'related links missing');
   ok(await p.locator('#related a').first().getAttribute('href')==='/rutas-aprendizaje/?tema=un-ele#rutas');
   ok(await p.locator('#related a').last().getAttribute('href')==='/docentes/?plantilla=ohm');
   ok(await p.evaluate(()=>document.activeElement.id==='module-heading'),'accepted invite no focus');
   ok(await p.locator('#invitation').isHidden());ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'related overflow');
   if(width===320&&theme==='dark'&&lang==='es'){await p.locator('#related').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(__dirname,'capturas','conexion-relacionados-320-es.jpg'),type:'jpeg',quality:76});}
   await p.locator('#hint').click();const existing=await state();
   await p.reload();await p.waitForSelector('#range-V');ok(await state()===existing,'reload overwrote same exercise');
   ok((await p.locator('#invitation-start').textContent()).includes(lang==='es'?'Continuar':'Continue'));
   await p.locator('#invitation-start').click();ok(await state()===existing,'continue reset same challenge');
   await p.goto(entry+'?modelo=ohm&nivel=01');ok(await p.locator('#invitation').isHidden(),'malformed level');
   ok(await state()===existing,'invalid invitation altered progress');
   await p.goto(entry+'?modelo=%3Cimg%20src=x%3E&nivel=0');ok(await p.locator('#invitation').isHidden(),'invalid model accepted');ok(await state()===existing);
   await p.goto(entry+'?modelo=ohm&nivel=1&nivel=0');ok(await p.locator('#invitation').isHidden(),'duplicate level accepted');ok(await state()===existing);
   await p.goto(entry+'?modelo=binomial&nivel=2');ok(await p.locator('#invitation').isVisible());await p.locator('#invitation-start').click();ok(await p.locator('#related').isHidden(),'false topic match');
   ok(errors.length===0,errors.join('; '));await ctx.close();console.log('PASS '+width+'px '+lang+'/'+theme);
  }
  // All 30 actual deep link model/level combinations through real URL loads.
  const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  for(const area of Object.keys(C.areas))for(const model of C.conceptOptions(area))for(let level=0;level<3;level++){
   await page.goto(entry+'?modelo='+model.id+'&nivel='+level);await page.locator('#invitation-start').click();const state=JSON.parse(await page.evaluate(k=>localStorage.getItem(k),key));ok(state.current.area===area&&state.current.concept===model.id&&state.current.level===level,model.id+'/'+level);
  }
  ok(errors.length===0,errors.join('; '));await ctx.close();console.log(checks+' browser checks passed, 16 theme/device/language contexts + 30 actual invitation URLs; eight axe scans.');
 }finally{await browser.close();srv.close();}
})().catch(e=>{console.error(e);srv.close();process.exitCode=1;});
