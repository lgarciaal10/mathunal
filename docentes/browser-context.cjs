/* Cross-module suggestion: real Chromium; all local requests only.
 NODE_PATH=/tmp/deps/node_modules CHROMIUM_PATH=/path/chromium node docentes/browser-context.cjs */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),m=require('./model.js');
const ROOT=path.resolve(__dirname,'..'),OUT=process.env.DOCENTES_CAPTURE_DIR;
const MIME={'.js':'application/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const server=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(new URL(q.url,'http://x').pathname));if(f.endsWith('/'))f+='index.html';if(!f.startsWith(ROOT+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404).end();return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const check=(v,d)=>{assert.ok(v,d);checks++};let checks=0,scans=0;
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const guide={v:1,items:[['lin',4,10,42],['mol',2,4]]},key='mu-docentes-parametros-v26';
 try{
 for(const width of [320,1366])for(const theme of ['dark','gray','black','light'])for(const lang of ['es','en']){
  if(process.env.DOCENTES_CONTEXT_SMOKE==='1'&&(theme!=='dark'||lang!=='es'))continue;
  const ctx=await browser.newContext({viewport:{width,height:920},deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce',isMobile:width<700,hasTouch:width<700});try{
   await ctx.addInitScript(({theme,lang,guide,key})=>{localStorage.setItem('mu-theme',theme);localStorage.setItem('mu-lang',lang);if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(guide))},{theme,lang,guide,key});
   await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();if(u.startsWith('https://fonts.googleapis.com/')){
    const fonts=[['Literata','literata-900',900],['Space Grotesk','space-grotesk-400',400],['Space Grotesk','space-grotesk-500',500],['Space Grotesk','space-grotesk-700',700],['IBM Plex Mono','ibm-plex-mono-400',400],['IBM Plex Mono','ibm-plex-mono-500',500]];
    return r.fulfill({status:200,contentType:'text/css',body:fonts.map(([family,file,weight])=>`@font-face{font-family:"${family}";font-weight:${weight};src:url("${base}/malla/fuentes/${file}.woff2") format("woff2")}`).join('\n')});}return r.abort()});
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const cur=async()=>m.fromLink(await p.locator('#share-url').inputValue(),base+'/docentes/');
   const overflow=async()=>check(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'overflow');
   await p.goto(base+'/docentes/?plantilla=intlin');await p.locator('#topic-suggestion').waitFor();await p.evaluate(()=>document.fonts.ready);
   await p.waitForFunction(()=>document.activeElement?.id==='topic-title');
   check(await p.locator('#topic-suggestion').evaluate(e=>{const r=e.getBoundingClientRect(),h=document.querySelector('.mu27-sitehead').getBoundingClientRect().bottom;return r.top>=h-1&&r.bottom<=innerHeight+1}),'invitation fully visible below sticky header');
   check(JSON.stringify(await cur())===JSON.stringify(guide),'suggestion leaves worksheet');check(await p.evaluate(k=>localStorage.getItem(k),key)===JSON.stringify(guide),'no storage mutation');
   check((await p.locator('#topic-title').innerText())===m.labels('intlin',lang).title,'localized contextual title');
   check(await p.locator('#topic-suggestion').evaluate(e=>getComputedStyle(e).animationName)==='none','reduced motion');await overflow();
   if(width===320){
    if(!(await p.evaluate(()=>typeof axe!=='undefined')))await p.addScriptTag({path:require.resolve('axe-core')});const a=await p.evaluate(async()=>await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));check(a.violations.length===0,'suggestion axe '+JSON.stringify(a.violations.map(v=>v.id)));scans++;
   }
   if(OUT&&theme==='dark'&&lang==='es'){await p.locator('#topic-suggestion').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(OUT,'contexto-'+width+'.jpg'),fullPage:false,type:'jpeg',quality:85});}
   await p.locator('#topic-start').focus();await p.keyboard.press('Space');check(!(await p.locator('#topic-suggestion').isVisible()),'hide after action');
   const made=await cur();check(made.items.length===1&&made.items[0][0]==='intlin','explicit one exercise');check((await p.locator('#editor-count').innerText())===(lang==='en'?'1 exercise':'1 ejercicio'),'singular count');check(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).items[0][0],key)==='intlin','saved after action');
   check(!new URL(p.url()).searchParams.has('plantilla'),'transient parameter removed');
   check(await p.locator('#edit-list summary').evaluate(e=>document.activeElement===e),'focus editor');
   const links=await p.locator('#edit-list .related-study a').evaluateAll(a=>a.map(x=>x.getAttribute('href')));assert.deepEqual(links,m.relatedResources('intlin').map(x=>x.href));checks++;
   check(await p.locator('#sheet a').count()===0,'not in student sheet');await p.locator('#show-key').click();check(await p.locator('#sheet a').count()===0,'not in key');await p.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));check(await p.locator('#print-area a').count()===0,'not in printed key');
   if(OUT&&theme==='dark'&&lang==='es'&&width===1366){await p.locator('#edit-list .related-study').scrollIntoViewIfNeeded();await p.evaluate(()=>scrollBy({top:290,behavior:'instant'}));await p.screenshot({path:path.join(OUT,'recursos-1366.jpg'),fullPage:false,type:'jpeg',quality:85});}
   if(width===320){
    if(!(await p.evaluate(()=>typeof axe!=='undefined')))await p.addScriptTag({path:require.resolve('axe-core')});const a=await p.evaluate(async()=>await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));check(a.violations.length===0,'axe '+JSON.stringify(a.violations.map(v=>v.id)));scans++;
   }
   await p.locator('#undo').click();check(JSON.stringify(await cur())===JSON.stringify(guide),'undo exact previous descriptor');
   check(await p.evaluate(k=>localStorage.getItem(k),key)===JSON.stringify(guide),'undo restored storage');
   await p.goto(base+'/docentes/?plantilla=ohm');await p.locator('#topic-dismiss').click();check(!(await p.locator('#topic-suggestion').isVisible()),'dismiss');
   check(JSON.stringify(await cur())===JSON.stringify(guide),'dismiss unchanged');
   await p.goto(base+'/docentes/?plantilla=ohm&plantilla=lin');await p.waitForTimeout(450);check(await p.evaluate(()=>document.activeElement?.id!=='topic-title'&&scrollY<5),'invalid duplicate no jump');check(!(await p.locator('#topic-suggestion').isVisible()),'duplicate ignored');
   await p.goto(base+'/docentes/?plantilla=%3Cscript%3E');await p.waitForTimeout(450);check(await p.evaluate(()=>document.activeElement?.id!=='topic-title'&&scrollY<5),'invalid no jump');check(!(await p.locator('#topic-suggestion').isVisible()),'invalid ignored');
   const token=m.encode({v:1,items:[['ohm',4,3]]});
   await p.goto(base+'/docentes/?plantilla=intlin#g='+token);await p.locator('#practice').waitFor();await p.waitForTimeout(450);check(await p.evaluate(()=>document.activeElement?.id!=='topic-title'&&scrollY<5),'shared challenge no invitation jump');check(!(await p.locator('#topic-suggestion').isVisible()),'shared challenge wins');check((await p.locator('#challenge-list').innerText()).includes('4 Ω'),'shared exercise data');
   await p.fill('#ans-0','12');await p.locator('#challenge button[type=submit]').click();check((await p.locator('#result-summary').innerText()).includes(lang==='en'?'1 of 1 correct':'1 de 1 correctas'),'shared answer');
   check(JSON.stringify(await cur())===JSON.stringify(guide),'shared no change to saved guide');await overflow();check(errors.length===0,errors.join(';'));
   console.log('PASS context',width,theme,lang);
  }finally{await ctx.close()}
 }
 // Interaction before the deferred reveal must cancel it. Normal-motion
 // visitor is simulated with an early pointerdown event before the frame.
 {const ctx=await browser.newContext({viewport:{width:320,height:650},reducedMotion:'no-preference',serviceWorkers:'block'});
 try{await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await ctx.addInitScript(()=>window.addEventListener('DOMContentLoaded',()=>window.dispatchEvent(new Event('pointerdown')),{once:true}));
  const p=await ctx.newPage();await p.goto(base+'/docentes/?plantilla=intlin');await p.waitForTimeout(500);
  check(await p.locator('#topic-suggestion').isVisible(),'invitation stays available after interaction');
  check(await p.evaluate(()=>document.activeElement?.id!=='topic-title'&&scrollY<5),'early interaction prevents focus theft');
 }finally{await ctx.close()}}
 console.log(checks+' context assertions; '+scans+' axe configurations; '+browser.version());
 }finally{await browser.close();server.close()}
}
run().catch(e=>{console.error(e);server.close();process.exitCode=1});
