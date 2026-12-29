'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pack=require('@sparticuz/chromium').default,axePath=require.resolve('axe-core/axe.min.js'),bank=require('./bank.js'),H=require('./hub.js');
const root=path.resolve(__dirname,'..'),mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{const u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let file=path.join(root,u);if(u.endsWith('/'))file=path.join(file,'index.html');if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)});
const output=process.argv[2]||path.join(__dirname,'capturas'),themes=['dark','gray','black','light'],langs=['es','en'],widths=[320,390,1181,1366],route=bank.routes.find(r=>r.id==='un-termo');
let runs=0,checks=0,axeRuns=0,navigations=0;
const same=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++},okay=(x,msg)=>{assert.ok(x,msg);checks++};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:await pack.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:true});
 try{
 fs.mkdirSync(output,{recursive:true});
 for(const width of widths)for(const theme of themes)for(const lang of langs){
  const reduced=width===320||theme==='black',ctx=await browser.newContext({viewport:{width,height:width<700?844:960},isMobile:width<700,hasTouch:width<700,serviceWorkers:'block',reducedMotion:reduced?'reduce':'no-preference',deviceScaleFactor:1});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await ctx.addInitScript(([theme,lang])=>{if(!sessionStorage.qa){sessionStorage.qa='1';localStorage.setItem('mu-theme',theme);localStorage.setItem('mu-lang',lang)}},[theme,lang]);
  const p=await ctx.newPage(),errors=[],badLocal=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)badLocal.push(r.url()+' '+r.status())});
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mathunal-learning-routes:v1')));
  const hrefs=sel=>p.locator(sel+' .related-link').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')));
  const overflow=async where=>same(await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),0,where+' '+width+'/'+theme+'/'+lang);
  const gas=['/aprender-interactivo/?modelo=gas&nivel=0','/docentes/?plantilla=idealgas'],heat=['/aprender-interactivo/?modelo=heat&nivel=0','/docentes/?plantilla=sensibleheat'];
  const url=base+'/rutas-aprendizaje/?tema=un-termo#rutas';
  await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelectorAll('#routeList .route').length===1);
  same(await hrefs('#routeList'),gas,'route card links');
  same(await p.locator('#routeList .related-link').first().textContent(),lang==='en'?'Lab: Ideal gas':'Laboratorio: Gas ideal','localized lab');
  same(await p.locator('#routeList .related-link').last().textContent(),lang==='en'?'Teacher workshop: Ideal gas':'Taller docente: Gas ideal','localized teacher');
  same(await p.locator('html').getAttribute('data-theme'),theme,'theme');
  await overflow('route card');
  if(width===1366&&theme==='dark'&&lang==='es'){await p.locator('#routeList').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(output,'conexiones-ruta-es.jpg'),type:'jpeg',quality:83});}
  if(width===320&&theme==='light'&&lang==='en'){await p.locator('#routeList').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(output,'conexiones-ruta-en-320.jpg'),type:'jpeg',quality:82});}
  await p.locator('#routeList button').click();
  same(await p.locator('.question-related').isHidden(),true,'no diversion before response');
  const answer=async(q,correct)=>{const value=correct?q.key:(q.key+1)%4;const radio=p.locator('input[name=answer][value="'+value+'"]');await radio.click();await p.locator('#practiceContent button[type=submit]').click();};
  const next=()=>p.locator('#practiceContent .action-row button[type=button]:visible').click();
  await answer(route.questions[0],true);
  same(await hrefs('.question-related'),gas,'feedback gas link');await overflow('feedback');
  if(width>=1181){await p.keyboard.press('Tab');same(await p.evaluate(()=>document.activeElement.getAttribute('href')),gas[0],'keyboard Tab lab access');await p.keyboard.press('Tab');same(await p.evaluate(()=>document.activeElement.getAttribute('href')),gas[1],'keyboard Tab teacher access');}
  same(await p.locator('.feedback-enter').evaluate(e=>getComputedStyle(e).animationName),reduced?'none':'study-feedback-in','motion preference');
  // With the companion PRs not yet integrated these valid paths fall back to the existing modules.
  async function followAndReturn(href){
   const before=H.normalize(await state());const anchor=p.locator('.question-related a[href="'+href+'"]');
   await Promise.all([p.waitForURL(u=>u.pathname===new URL(href,base).pathname&&u.search===new URL(href,base).search),anchor.click()]);
   await p.waitForLoadState('domcontentloaded');okay(await p.locator('main').count()>=1,'existing destination loaded');navigations++;
   await p.goBack({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('.question-related a')||document.querySelector('#resumePanel button'));
   same(H.normalize(await state()),before,'canonical local progress exact across navigation');
   if(!await p.locator('.question-related a:visible').count())await p.locator('#resumePanel button').first().click();
   same(H.normalize(await state()),before,'no duplicate response during resume');
   okay(await p.locator('.question-related a[href="'+href+'"]').isVisible(),'related link restored');
  }
  if(width===390){
   await p.addScriptTag({path:axePath});const axe=await p.evaluate(async()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));same(axe.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),[],'axe WCAG A/AA');axeRuns++;
   if(theme==='dark'&&lang==='es'){await p.locator('.question-related').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(output,'conexiones-feedback-390.jpg'),type:'jpeg',quality:83});}
   await followAndReturn(gas[0]);
  }
  await next();await answer(route.questions[1],true);same(await p.locator('.question-related').isHidden(),true,'unmatched question has no link');
  await next();await answer(route.questions[2],false);same(await hrefs('.question-related'),heat,'heat links');await overflow('heat feedback');
  if(width===390)await followAndReturn(heat[1]);
  await next();same(await p.locator('.result-stat').textContent(),'2 / 3','result preserved');same(await hrefs('#practiceContent'),heat,'missed topic first');await overflow('result');
  if(width===390&&theme==='dark'&&lang==='es'){await p.locator('.exercise>.related-resources').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(output,'conexiones-resultado-390.jpg'),type:'jpeg',quality:83});}
  const after=await state();same(after.latest['un-termo'].correct,2,'saved result');same(after.resume,null,'finished');same(Object.values(after.history).reduce((s,x)=>s+x.total,0),3,'three answers only');
  same(errors,[],'JS errors '+JSON.stringify(errors));same(badLocal,[],'local HTTP failures '+JSON.stringify(badLocal));runs++;console.error('PASS',width,theme,lang);await ctx.close();
 }
 console.log(JSON.stringify({runs,checks,axeRuns,navigations,chromium:browser.version()},null,2));
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
