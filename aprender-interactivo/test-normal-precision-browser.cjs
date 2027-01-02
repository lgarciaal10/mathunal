'use strict';
// Local, isolated QA of the exact normal-distribution text/grade path.
// NODE_PATH=/path/to/node_modules CHROMIUM=/path/to/chromium FONT_DIR=/path/to/fonts node test-normal-precision-browser.cjs
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..'),out=process.env.OUT||path.join(__dirname,'capturas');
fs.mkdirSync(out,{recursive:true});
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml'};
const s=http.createServer((req,res)=>{let p=path.join(root,new URL(req.url,'http://local').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res);});
let fontCss='';
if(process.env.FONT_DIR)for(const [family,slug,weights] of [['Literata','literata',[700,900]],['Space Grotesk','space-grotesk',[400,500,600,700]],['IBM Plex Mono','ibm-plex-mono',[400,500,600]]])for(const w of weights){
 const f=path.join(process.env.FONT_DIR,slug+'-latin-'+w+'-normal.woff2');
 if(fs.existsSync(f))fontCss+='@font-face{font-family:"'+family+'";font-weight:'+w+';font-style:normal;src:url(data:font/woff2;base64,'+fs.readFileSync(f).toString('base64')+') format("woff2")}';
}
let checks=0,results=[],axeScans=0;const ck=(x,m)=>{assert.ok(x,m);checks++;};
(async()=>{
 await new Promise(r=>s.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+s.address().port;
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(const width of [320,390,1366])for(const lang of ['es','en'])for(const theme of ['dark','gray','black','light']){
  const tag=width+'-'+lang+'-'+theme,ctx=await b.newContext({viewport:{width,height:900},isMobile:width<700,hasTouch:width<700,serviceWorkers:'block',reducedMotion:'reduce'});
  const page=await ctx.newPage(),errs=[],missing=[];
  page.on('pageerror',e=>errs.push(String(e)));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push(r.url());});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)||r.request().url().startsWith('data:')?r.continue():r.request().url().startsWith('https://fonts.googleapis.com/')?r.fulfill({status:200,contentType:'text/css',body:fontCss}):r.abort());
  await ctx.addInitScript(([l,t])=>{if(!sessionStorage.qa){sessionStorage.qa='1';localStorage.setItem('mu-theme',t);localStorage.setItem('mu-lang',l);}},[lang,theme]);
  try{
   await page.goto(base+'/aprender-interactivo/');await page.locator('#range-a').waitFor();
   await page.locator('[data-area=stats]').click();await page.locator('#concept').selectOption('normal');await page.locator('#difficulty').selectOption('1');
   await page.locator('#range-k').evaluate(el=>{el.value='2.5';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await page.evaluate(()=>document.fonts.ready);
   const story=await page.locator('#story').textContent();
   ck(await page.locator('#story').isVisible(),'visible precision');
   ck(story.includes(lang==='es'?'al menos 7 decimales':'at least 7 decimal places'),'precision before answer');
   ck(story.includes(lang==='es'?'Supuestos':'Model assumptions'),'reference signpost');
   ck((await page.locator('#rounding').textContent()).includes(lang==='es'?'4 cifras significativas':'4 significant digits'),'final precision unchanged');
   ck(await page.locator('#graphic svg').count()===1,'graph present');ck(await page.locator('#hint').isEnabled(),'hint available');
   ck(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
   if(width===320&&(theme==='dark'&&lang==='es'||theme==='light'&&lang==='en'))await page.locator('.problem').screenshot({path:path.join(out,'normal-precision-'+tag+'.jpg'),type:'jpeg',quality:83});
   await page.locator('#answer').fill(lang==='es'?'0,6200':'0.6200');await page.locator('#grade').click();
   ck(await page.locator('#feedback').getAttribute('data-status')==='wrong','four decimals intentionally insufficient');
   ck((await page.locator('#feedback').textContent()).includes(lang==='es'?'precisión de Φ':'precision of Φ'),'feedback explains precision');
   await page.locator('.assumptions summary').click();
   const ref=await page.locator('#assumptions').textContent(),m=ref.match(/≈\s*(0[.,]\d{7})(?!\d)/);
   ck(!!m&&await page.locator('#assumptions').isVisible(),'seven-decimal reference');
   ck(await page.evaluate(()=>JSON.parse(localStorage.getItem('mu-interactive-v26')).session.hints)===0,'lookup is not a hint');
   if(width===320&&(theme==='dark'&&lang==='es'||theme==='light'&&lang==='en'))await page.locator('.assumptions').screenshot({path:path.join(out,'normal-reference-'+tag+'.jpg'),type:'jpeg',quality:83});
   const val=100*(1-Number(m[1].replace(',','.'))),raw=val.toPrecision(4).replace('.',lang==='es'?',':'.');
   ck(raw===(lang==='es'?'0,6210':'0.6210'),'calculation from reference');
   await page.locator('#answer').fill(raw);await page.locator('#grade').click();
   ck(await page.locator('#feedback').getAttribute('data-status')==='correct','accepted reference answer');
   ck((await page.locator('#final-result').textContent()).includes(raw+' %'),'correct result shown');
   ck(await page.locator('#grade').isDisabled(),'completed; no repeat grading');
   ck(await page.evaluate(()=>JSON.parse(localStorage.getItem('mu-interactive-v26')).session.hints)===0,'completed without using counted hints');
   ck(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'feedback overflow');
   ck(errs.length===0&&missing.length===0,'no page errors or missing local files: '+JSON.stringify({errs,missing}));
   if(width===320){await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const a=await page.evaluate(()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));ck(a.violations.length===0,tag+': '+JSON.stringify(a.violations.map(v=>v.id)));axeScans++;}
   results.push({width,lang,theme,accepted:raw});console.log(tag,'PASS',raw);
  }finally{await ctx.close();}
 }
 }finally{await b.close();s.close();}
 fs.writeFileSync(path.join(out,'normal-precision-result.json'),JSON.stringify({checks,axeScans,results},null,2));console.log('PASS',checks,'checks',results.length,'contexts',axeScans,'axe scans');
})().catch(e=>{console.error(e);s.close();process.exitCode=1});
