/* Local-only Chromium, axe-core and Playwright. No external traffic; synthetic data. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const dir=path.resolve(__dirname,'..','..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://127.0.0.1').pathname;const f=path.resolve(dir,'.'+p+(p.endsWith('/')?'index.html':''));if(req.method!=='GET'||!f.startsWith(dir+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'}).end(fs.readFileSync(f))});
const flags=[],ratios={},results=[];let panels=0,checks=0;
function verify(condition,msg){checks++;if(!condition)flags.push(msg)}
const fonts=process.env.QA_FONTS,axePath=require.resolve('axe-core/axe.min.js');
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,url=origin+'/herramientas-academicas/';const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
try{for(const width of [320,390,1366])for(const theme of ['dark','gray','black','light'])for(const lang of ['es','en']){
const tag=width+' '+theme+' '+lang,ctx=await browser.newContext({viewport:{width,height:850},locale:lang==='en'?'en-US':'es-CO',reducedMotion:'reduce',serviceWorkers:'block'});
await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(origin)&&r.request().method()==='GET')return r.continue();if(fonts&&u.startsWith('https://fonts.googleapis.com/css2?'))return r.fulfill({status:200,contentType:'text/css',body:fs.readFileSync(path.join(fonts,'fonts.css'),'utf8').replaceAll('/qa-fonts/','https://qa.invalid/fonts/'),headers:{'Access-Control-Allow-Origin':'*'}});if(fonts&&u.startsWith('https://qa.invalid/fonts/')){const f=path.join(fonts,path.basename(new URL(u).pathname));if(fs.existsSync(f))return r.fulfill({status:200,contentType:f.endsWith('.ttf')?'font/ttf':'font/woff2',body:fs.readFileSync(f),headers:{'Access-Control-Allow-Origin':'*'}});}return r.abort()});
await ctx.addInitScript(({theme,lang})=>{localStorage.setItem('mu-theme',theme);localStorage.setItem('mu-lang',lang)},{theme,lang});const page=await ctx.newPage();const js=[],bad=[];page.on('pageerror',e=>js.push(e.message));page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)bad.push(r.status()+' '+r.url())});
await page.goto(url);await page.locator('#example-r').waitFor();await page.evaluate(()=>document.fonts.ready);verify(await page.getAttribute('html','lang')===lang,tag+' lang');verify(await page.getAttribute('html','data-theme')===theme,tag+' theme');
await page.addScriptTag({path:axePath});
await page.locator('#example-r').click();
const input=page.locator('#scenario-controls input[type=number]').first();
const measure=async()=>page.evaluate(()=>{const el=document.querySelector('#scenario-status');const fg=getComputedStyle(el).color,bg=getComputedStyle(document.querySelector('#scenario-viz')).backgroundColor;const lum=c=>c.match(/[\d.]+/g).slice(0,3).map(v=>Number(v)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);const a=lum(fg),b=lum(bg);return {fg,bg,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}});
for(const [value,reaches] of [['4','true'],['0','false']]){await input.fill(value);verify(await page.locator('#scenario-status').getAttribute('data-reaches')===reaches,tag+' status '+reaches);const m=await measure();ratios[theme+' '+reaches]=m;verify(m.ratio>=4.5,tag+' '+reaches+' ratio '+m.ratio.toFixed(4));}
await input.fill('4');verify((await page.locator('#scenario-number').textContent()).replace(',','.')==='3.49',tag+' scenario math');
verify(await page.evaluate(()=>['#scenario-fill','#scenario-goal','.v26-heading button'].every(s=>getComputedStyle(document.querySelector(s)).transitionDuration==='0s')),tag+' reduced motion transitions');
await page.locator('[data-tab=required]').focus();await page.keyboard.press('Tab');verify(await page.evaluate(()=>{const e=document.activeElement,cs=getComputedStyle(e);return e.matches(':focus-visible')&&cs.outlineStyle!=='none'&&parseFloat(cs.outlineWidth)>=2}),tag+' keyboard focus');
for(const tab of ['required','average','schedule','science','agenda']){await page.locator('[data-tab='+tab+']').click();await page.locator('#'+tab).waitFor();
if(tab==='average')await page.locator('#example-a').click();
if(tab==='schedule'){await page.locator('#cname').fill('Física I');await page.locator('#class-submit').click()}
if(tab==='science'){for(const s of ['#stats','#quadratic','#trig','#ohm'])await page.locator(s+' button').click()}
if(tab==='agenda'){await page.locator('#agenda-title').fill('Entrega de cálculo');await page.locator('#agenda-date').fill('2026-12-21');await page.locator('#agenda-submit').click()}
const dims=await page.evaluate(()=>({w:document.documentElement.clientWidth,s:document.documentElement.scrollWidth,clipped:[...document.querySelectorAll('main .panel:not([hidden]) *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>document.documentElement.clientWidth+1&&getComputedStyle(e).visibility!=='hidden'}).slice(0,5).map(e=>e.id||e.tagName)}));
verify(dims.s<=dims.w+1&&!dims.clipped.length,tag+' '+tab+' overflow '+JSON.stringify(dims));panels++;
if(width===320||width===1366){const violations=await page.evaluate(async()=>{const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});if(violations.length){results.push({tag,tab,violations});flags.push(tag+' '+tab+' axe: '+violations.map(x=>x.id+'('+x.nodes.length+')').join(','));}}
}
verify(!js.length,tag+' errors '+js);verify(!bad.length,tag+' missing '+bad);
if(process.env.QA_SCREENSHOTS&&lang==='es'&&(width===320||width===1366)){await page.locator('[data-tab=required]').click();await page.locator('#scenario-viz').scrollIntoViewIfNeeded();fs.mkdirSync(process.env.QA_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.QA_SCREENSHOTS,'scenario-'+width+'-'+theme+'.jpg'),type:'jpeg',quality:82})}
await ctx.close();
}
console.log(JSON.stringify({panels,checks,ratios,flags,results},null,2));assert.deepEqual(flags,[]); 
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
