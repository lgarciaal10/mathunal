const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pack=require('@sparticuz/chromium').default,axePath=require.resolve('axe-core/axe.min.js'),bank=require('./bank.js'),en=require('./bank-en.js');
const root=path.resolve(__dirname,'..'),mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{const u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let file=path.join(root,u);if(u.endsWith('/'))file=path.join(file,'index.html');if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)});
const output=process.argv[2]||path.join(__dirname,'capturas'), themes=['dark','gray','black','light'],langs=['es','en'],widths=[320,390,1181,1366],newRoutes=bank.routes.filter(r=>!bank.legacyQuestionIds.includes(r.questions[0].id));let checks=0,runs=0,axeRuns=0,axeViolations=[];
const check=(ok,msg)=>{assert.ok(ok,msg);checks++};
const same=(a,b,msg)=>{assert.equal(a,b,msg);checks++};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const executablePath=await pack.executablePath();const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:true});
 try {
 fs.mkdirSync(output,{recursive:true});
 for(const width of widths)for(const theme of themes)for(const lang of langs){
  const reduced=width===320||theme==='black',ctx=await browser.newContext({viewport:{width,height:width<700?844:960},isMobile:width<700,hasTouch:width<700,serviceWorkers:'block',reducedMotion:reduced?'reduce':'no-preference',deviceScaleFactor:1});
  const page=await ctx.newPage(),errors=[],badLocal=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)badLocal.push(r.url()+' '+r.status())});
  await ctx.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
  await ctx.addInitScript(([theme,lang])=>{if(!sessionStorage.qa){sessionStorage.qa='1';localStorage.setItem('mu-theme',theme);localStorage.setItem('mu-lang',lang)}},[theme,lang]);
  const route=newRoutes[runs%newRoutes.length],fields=lang==='en'?en.routes[route.id]:[route.title,route.context,route.sequence];
  await page.goto(base+'/rutas-aprendizaje/#rutas',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.MathLearningBank&&document.querySelectorAll('#routeList .route').length===28);
  const overflow=async(label)=>same(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),0,label+' '+width+'/'+theme+'/'+lang);
  same(await page.locator('#routeTotal').textContent(),'28','route total');same(await page.locator('#questionTotal').textContent(),'84','question total');
  same(await page.locator('html').getAttribute('data-theme'),theme,'theme');same(await page.locator('html').getAttribute('lang'),lang==='en'?'en-US':'es-CO','language');
  check(await page.evaluate(()=>getComputedStyle(document.querySelector('.intro h1')).fontFamily.includes('Literata')),'title font');check(await page.evaluate(()=>getComputedStyle(document.body).fontFamily.includes('Space Grotesk')),'body font');
  same(await page.locator('link[rel=canonical]').getAttribute('href'),'https://mathunal.com/rutas-aprendizaje/','canonical');
  await overflow('list');
  if(width===1366&&theme==='dark'&&lang==='es')await page.screenshot({path:path.join(output,'desktop-rutas.jpg'),type:'jpeg',quality:83});
  await page.locator('#query').fill(fields[0]);
  same(await page.locator('#routeList .route').count(),1,'search exact text');same(await page.locator('#routeList h3').textContent(),fields[0],'localized route title');
  await page.locator('#routeList button').click();await overflow('question');
  for(let idx=0;idx<route.questions.length;idx++){
   const q=route.questions[idx],choice=idx===0?(q.key+1)%4:q.key,entry=lang==='en'?en.questions[q.id]:[q.skill,q.stem,q.options,q.notes,q.study];
   same(await page.locator('#question-title').textContent(),entry[1]+' (MathUNAL)','localized stem/title');
   same(await page.locator('#practiceContent progress').getAttribute('max'),'3','progress total');
   const radio=page.locator('input[name=answer][value="'+choice+'"]');if(width>=1181){await radio.focus();await page.keyboard.press('Space')}else await radio.tap();
   await page.locator('#practiceContent button[type=submit]').click();
   same(await page.locator('.option.correct input').getAttribute('value'),String(q.key),'unique correct option');
   same(await page.locator('.option.correct').count(),1,'correct count');
   same(await page.locator('.option.wrong').count(),idx===0?1:0,'wrong count');
   same(await page.locator('.opt-note').count(),4,'all four explanations');
   check((await page.locator('.feedback').textContent()).includes(entry[4]),'study hint shown');
   same(await page.locator('#practiceContent progress').evaluate(e=>e.value),idx+1,'progress after response');
   if(idx===0){same(await page.locator('.feedback-enter').evaluate(e=>getComputedStyle(e).animationName),reduced?'none':'study-feedback-in','motion preference');
    if(width===390&&lang==='es'){await page.waitForTimeout(200);await page.locator('.feedback').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(output,'mobile-feedback-'+theme+'.jpg'),type:'jpeg',quality:82});}
    if(width===390&&theme==='light'&&lang==='en'){await page.locator('#practiceContent').screenshot({path:path.join(output,'mobile-pregunta-completa.jpg'),type:'jpeg',quality:80});}
    if(width===390){await page.addScriptTag({path:axePath});const result=await page.evaluate(async()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));axeRuns++;axeViolations.push(...result.violations.map(v=>({theme,lang,id:v.id,nodes:v.nodes.map(n=>n.target)})));}
    if(width===1366&&theme==='dark'&&lang==='en'){await page.reload({waitUntil:'domcontentloaded'});await page.locator('#resumePanel button').first().click();same(await page.locator('.feedback-enter').count(),0,'restored feedback without repeated animation');const raw=await page.evaluate(()=>JSON.parse(localStorage.getItem('mathunal-learning-routes:v1')));same(Object.values(raw.history).reduce((n,h)=>n+h.total,0),1,'no duplicate answer on reload');}
   }
   await overflow('feedback');await page.locator('#practiceContent .action-row button[type=button]:visible').click();
  }
  same(await page.locator('.result-stat').textContent(),'2 / 3','result');check(await page.locator('.result-stat').evaluate(e=>e.classList.contains('result-enter')),'result transition');
  await overflow('result');
  if(width===1366&&theme==='dark'&&lang==='es'){await page.waitForTimeout(200);await page.screenshot({path:path.join(output,'desktop-resultado.jpg'),type:'jpeg',quality:83});}
  await page.locator('#practiceContent .action-row button').last().click();
  await page.locator('#query').fill(fields[0]);
  same(await page.locator('#routeList .route-progress').evaluate(e=>e.value),3,'practiced count after review');
  if(width===1366&&theme==='dark'&&lang==='es'){await page.locator('#routeList').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(output,'desktop-avance.jpg'),type:'jpeg',quality:83});}
  same(await page.locator('#routeList .route-progress').getAttribute('aria-label'),lang==='en'?'3/3 questions practiced':'3/3 preguntas practicadas','practiced accessible label');
  await overflow('route progress');
  await page.locator('[data-screen=plan]').click();
  check(await page.locator('#topicChoices input[value="'+route.id+'"]').count()===1,'new route selectable in planner');
  await overflow('planner');
  same(errors.length,0,'page errors '+JSON.stringify(errors));same(badLocal.length,0,'local HTTP errors '+JSON.stringify(badLocal));
  runs++;console.error('PASS',width,theme,lang,route.id);await ctx.close();
 }
 console.log(JSON.stringify({runs,checks,axeRuns,axeViolations,chromium:browser.version()},null,2));
 if(axeViolations.length)process.exitCode=1;
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
