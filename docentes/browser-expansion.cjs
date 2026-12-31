/* Real Chromium, local-only: expanded exercises, guide and key download/print, reduced motion.
 Usage: NODE_PATH=/tmp/deps/node_modules CHROMIUM_PATH=/path/chromium node docentes/browser-expansion.cjs
 Optional DOCENTES_CAPTURE_DIR=/tmp/capturas to save screenshots and PDFs. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),m=require('./model.js');
const ROOT=path.resolve(__dirname,'..'),OUT=process.env.DOCENTES_CAPTURE_DIR;
const MIME={'.js':'application/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const server=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(new URL(q.url,'http://x').pathname));if(f.endsWith('/'))f+='index.html';
 if(!f.startsWith(ROOT+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404).end();return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const check=(v,desc)=>{assert.ok(v,desc);checks++};let checks=0,scans=0;
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{
  for(const width of [320,390,1366])for(const theme of ['dark','gray','black','light'])for(const lang of ['es','en']){
   const ctx=await browser.newContext({viewport:{width,height:920},deviceScaleFactor:1,serviceWorkers:'block',acceptDownloads:true,reducedMotion:'reduce',isMobile:width<700,hasTouch:width<700});
   try{
    const errors=[];await ctx.addInitScript(({theme,lang})=>{localStorage.setItem('mu-theme',theme);localStorage.setItem('mu-lang',lang)},{theme,lang});
    // Fonts are already in main under malla/fuentes. Serve them locally rather than
    // contacting Google. No changes to malla nor to the live Google stylesheet.
    await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();if(u.startsWith('https://fonts.googleapis.com/')){
      const fonts=[['Literata','literata-900',900],['Space Grotesk','space-grotesk-400',400],['Space Grotesk','space-grotesk-500',500],['Space Grotesk','space-grotesk-700',700],['IBM Plex Mono','ibm-plex-mono-400',400],['IBM Plex Mono','ibm-plex-mono-500',500]];
      return r.fulfill({status:200,contentType:'text/css',body:fonts.map(([family,file,weight])=>`@font-face{font-family:"${family}";font-weight:${weight};src:url("${base}/malla/fuentes/${file}.woff2") format("woff2")}`).join('\n')})};
      return r.abort()});
    const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',msg=>{if(msg.type()==='error'&&!/net::ERR_BLOCKED_BY_CLIENT|Failed to load resource/.test(msg.text()))errors.push(msg.text())});
    await p.goto(base+'/docentes/');await p.waitForFunction(()=>document.querySelectorAll('#edit-list .edit-row').length===6);
    await p.evaluate(()=>document.fonts.ready);check(await p.locator('html').getAttribute('data-theme')===theme,'theme');check(await p.locator('html').getAttribute('lang')===(lang==='en'?'en':'es-CO'),'locale');
    check(await p.locator('.intro-meta').innerText().then(t=>t.includes('28')),'catalog count');
    const shot=async name=>{if(await p.locator('#toast').isVisible())await p.locator('#dismiss').click();await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.screenshot({path:path.join(OUT,name),fullPage:true,type:'jpeg',quality:82})};
    const noOverflow=async()=>check(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'overflow '+[width,theme,lang]);
    await noOverflow();
    const student=async()=>check(await p.locator('#sheet .key-value,#sheet .steps').count()===0,'student answer leakage');
    await student();
    if(OUT&&width===1366&&theme==='dark'&&lang==='es')await shot('1366-azul-catalogo.jpg');
    check(await p.locator('#edit-list .qno').first().evaluate(e=>getComputedStyle(e).whiteSpace)==='nowrap','exercise number not split');
    check(await p.locator('#catalog').inputValue()==='expanded','expanded default');
    await p.selectOption('#area','Materiales');await p.selectOption('#level','Colegio');await p.fill('#count','2');
    check((await p.locator('#scope-summary').innerText()).includes('1'),'scope count');
    await p.locator('#generate button[type=submit]').click();
    const link=await p.locator('#share-url').inputValue(),d=m.fromLink(link,base+'/docentes/');check(d.items.length===2&&d.items.every(i=>i[0]==='plateweight'),'school material');
    const ref=m.reference(d);
    check((await p.locator('#sheet').innerText()).includes(ref),'student matching reference');
    await p.selectOption('#work-space','wide');check(await p.locator('#sheet .work-lines span').count()===10,'five lines per exercise');
    check(await p.locator('#sheet>div').evaluate(e=>getComputedStyle(e).animationName)==='none','reduced motion');
    await p.locator('#show-key').click();check(await p.locator('#sheet .key-value').count()===2,'key separation');
    check((await p.locator('#sheet').innerText()).includes(ref),'same key reference');
    await noOverflow();
    if(OUT&&width===1366&&theme==='dark'&&lang==='es')await shot('1366-azul-clave.jpg');
    // Verify actual downloaded files, not merely their names.
    const save=async name=>{const event=p.waitForEvent('download');await p.locator('#download').click();const download=await event;check(download.suggestedFilename()===name,'download name');return fs.readFileSync(await download.path(),'utf8')};
    const key=await save('mathunal-clave-docente.html');check(key.includes('class="key-value"')&&key.includes(ref),'key export');
    await p.locator('#show-student').click();await student();const sheet=await save('mathunal-guia-estudiantes.html');check(!sheet.includes('class="key-value"')&&!sheet.includes('class="steps"')&&sheet.includes(ref)&&sheet.includes('class="work-lines"'),'student export');
    await p.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));check(await p.locator('#print-area .key-value').count()===0,'direct print safe');
    check(await p.locator('#print-area .work-lines span').count()===10,'print lines');
    if(OUT&&theme==='dark'&&lang==='es'){
     if(width===1366){await shot('1366-azul-guia.jpg');await p.pdf({path:path.join(OUT,'guia-estudiantes.pdf'),format:'A4',printBackground:false});await p.locator('#show-key').click();await p.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await p.pdf({path:path.join(OUT,'clave-docente.pdf'),format:'A4',printBackground:false});await p.locator('#show-student').click()}
     if(width===320)await shot('320-azul-es.jpg');
    }
    if(OUT&&width===390)await shot('390-'+theme+'-'+lang+'.jpg');
    await noOverflow();
    await p.locator('#open-practice').click();check(await p.locator('#practice').isVisible(),'practice opened');
    for(let i=0;i<d.items.length;i++)await p.fill('#ans-'+i,m.question(d.items[i]).answer.toFixed(3));
    await p.locator('#challenge button[type=submit]').click();check((await p.locator('#result-summary').innerText()).includes(lang==='en'?'2 of 2 correct':'2 de 2 correctas'),'scoring');
    check(await p.locator('#result-summary [role=progressbar]').getAttribute('aria-valuenow')==='2','progress semantics');
    await p.locator('[data-view=teacher]').click();
    if(width===390){
     await p.addScriptTag({path:require.resolve('axe-core')});const findings=await p.evaluate(async()=>await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
     check(findings.violations.length===0,'axe '+JSON.stringify(findings.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))));scans++;
    }
    check(errors.length===0,'console '+errors.join(';'));await noOverflow();
    console.log('PASS Chromium',width,theme,lang);
   }finally{await ctx.close()}
  }
  // Normal motion and keyboard: transition is enabled, tab/space can switch sheet.
  const ctx=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'no-preference',serviceWorkers:'block'});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const p=await ctx.newPage();await p.goto(base+'/docentes/');await p.locator('#show-key').focus();await p.keyboard.press('Space');
  check(await p.locator('#sheet .key-value').count()===6,'keyboard key switch');
  check(await p.locator('#sheet>div').evaluate(e=>getComputedStyle(e).animationName)==='sheet-in','purposeful animation');await ctx.close();
  console.log(checks+' assertions; '+scans+' axe configurations; '+browser.version());
 }finally{await browser.close();server.close()}
}
run().catch(e=>{console.error(e);server.close();process.exitCode=1});
