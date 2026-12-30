/* Browser checks: run against an isolated local checkout. Environment variables
   CHROMIUM and AXE point to local binaries. FONT_PACKAGES optionally points to an
   installed @fontsource directory for offline exact family loading. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const M=require('./math.js'),root=process.env.REPO||path.resolve(__dirname,'../../'),out=process.env.OUT||path.join(__dirname,'capturas');fs.mkdirSync(out,{recursive:true});
const fonts=process.env.FONT_PACKAGES,axe=process.env.AXE;
let fontCss='';
if(fonts){for(const [family,folder,weights] of [['Literata','literata',[700,900]],['Space Grotesk','space-grotesk',[400,500,600,700]],['IBM Plex Mono','ibm-plex-mono',[400,500,600]]])for(const w of weights){const f=path.join(fonts,folder,'files',folder+'-latin-'+w+'-normal.woff2');if(fs.existsSync(f))fontCss+='@font-face{font-family:"'+family+'";font-weight:'+w+';font-style:normal;font-display:swap;src:url(data:font/woff2;base64,'+fs.readFileSync(f).toString('base64')+') format("woff2")}'}}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{let p=new URL(req.url,'http://x').pathname;if(p.endsWith('/'))p+='index.html';const f=path.resolve(root,'.'+p);if(!f.startsWith(path.resolve(root)+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
let checks=0,results=[],axeResults=[],failures=[];
function ck(x,description){checks++;assert.ok(x,description)}
function same(a,b,description){checks++;assert.deepEqual(a,b,description)}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});console.log('Chromium',b.version());
const widths=process.env.WIDTH?[+process.env.WIDTH]:[320,390,1366],configs=process.env.QUICK?[[320,'dark','es'],[1366,'light','en']]:widths.flatMap(w=>['dark','gray','black','light'].flatMap(t=>['es','en'].map(l=>[w,t,l])));
try{
for(const [width,theme,lang] of configs){
 const tag=width+'-'+theme+'-'+lang,ctx=await b.newContext({viewport:{width,height:width===1366?950:844},isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce',serviceWorkers:'block',timezoneId:'America/Bogota'});
 let external=[],missing=[],errors=[];
 await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(origin)||u.startsWith('data:'))return r.continue();if(u.startsWith('https://fonts.googleapis.com/'))return r.fulfill({status:200,contentType:'text/css',body:fontCss});external.push(u);return r.abort()});
 await ctx.addInitScript(([t,l])=>{if(!sessionStorage.qa){sessionStorage.qa='1';localStorage.setItem('mu-theme',t);localStorage.setItem('mu-lang',l);localStorage.setItem('mathunal-learning-routes:v1','keep')}},[theme,lang]);
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)missing.push(r.url())});const q=s=>p.locator(s).first();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mu-calculo-visual:v1')));
 async function overflow(){same(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,tag+' overflow')}
 async function scan(label){if(!axe)return;await p.addScriptTag({path:axe});const a=await p.evaluate(async()=>window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));axeResults.push({tag,label,violations:a.violations.map(x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>n.target)}))});same(a.violations.length,0,tag+' axe '+label+': '+a.violations.map(v=>v.id).join(','))}
 async function photo(name){await p.locator('#experimento').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,tag+'-'+name+'.jpg'),type:'jpeg',quality:82})}
 async function set(id,value){await q('#cv-'+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},value)}
 async function result(fragment){ck((await q('#cv-result').textContent()).includes(fragment),tag+' '+fragment)}
 async function choose(id){await q('[data-model='+id+']').click();same(await q('[data-model='+id+']').getAttribute('aria-pressed'),'true');same((await state()).current,id);same(await p.locator('.cv-step').count(),3);await overflow()}
 try{
 await p.goto(origin+'/biblioteca/calculo-visual/');await q('#cv-chart path.curve').waitFor();same(await p.evaluate(()=>document.documentElement.lang),lang);same(await p.evaluate(()=>document.documentElement.dataset.theme),theme);same(await p.locator('.cv-topic').count(),4);same(await q('link[rel=canonical]').getAttribute('href'),'https://mathunal.com/biblioteca/calculo-visual/');await p.evaluate(()=>document.fonts.ready);await overflow();
 if(width===320){await scan('chain-initial');if(theme==='dark'||theme==='light')await p.screenshot({path:path.join(out,tag+'-inicio.jpg'),type:'jpeg',quality:82})}
 // Chain rule: sign change and missing interior factor. A real keyboard adjustment.
 await choose('chain');await result("f′(x₀) = 30");same(await q('#cv-mistake').isVisible(),false);await q('#cv-error').click();same(await q('#cv-mistake').isVisible(),true);same(await p.locator('#cv-chart path.wrong').count(),1);ck((await q('#cv-mistake').textContent()).includes('10'));
 await q('[data-sign="-1"]').click();await result("f′(x₀) = 6");ck((await q('#cv-mistake').textContent()).includes('2'));
 if(width<700){await q('#cv-x').scrollIntoViewIfNeeded();ck(await q('#cv-chart').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),'graph remains visible during slider');await q('#cv-pin').click();same(await q('#cv-pin').getAttribute('aria-pressed'),'false');same(await q('.cv-graph-panel').evaluate(e=>getComputedStyle(e).position),'static');await q('#cv-pin').click();same(await q('#cv-pin').getAttribute('aria-pressed'),'true')}
 await q('#cv-a').focus();await q('#cv-a').press('ArrowRight');await result("f′(x₀) = 16");
 await set('x',.5);await result("f′(x₀) = 0");ck((await q('#cv-mistake').textContent()).includes(lang==='es'?'vértice':'vertex'));
 await set('a',1);await set('x',1);await result("f′(x₀) = −2");ck((await q('#cv-mistake').textContent()).includes('a=1'));
 // Drag actual orange point. Touch on mobile, mouse on desktop.
 await q('#cv-chart .handle').scrollIntoViewIfNeeded();const box=await q('#cv-chart .handle').boundingBox(),sbox=await q('#cv-chart').boundingBox(),start={x:box.x+box.width/2,y:box.y+box.height/2},end={x:Math.max(sbox.x+60,start.x-sbox.width*.18),y:start.y};
 if(width<700){const cdp=await ctx.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[end]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}else{await p.mouse.move(start.x,start.y);await p.mouse.down();await p.mouse.move(end.x,end.y,{steps:5});await p.mouse.up()}
 ck(Number(await q('#cv-x').inputValue())<1,'drag updates native parameter');
 await q('#cv-reset').click();await result("f′(x₀) = 30");same(await q('#cv-mistake').isVisible(),false);
 if(width===320&&theme==='dark'&&lang==='es'||width===1366&&theme==='dark'&&lang==='es'){await q('#cv-error').click();await photo('derivadas')}
 // Optimization: change width and perimeter; sign error changes slope.
 await choose('optimization');await result('36 m²');await set('x',6);await result('A = 36 m²');await q('#cv-error').click();ck((await q('#cv-mistake').textContent()).includes('24'));same(await p.locator('#cv-chart path.wrong').count(),1);await set('p',12);same(await q('#cv-x').getAttribute('max'),'6');await result('9 m²');await result('A = 0 m²');await q('#cv-reset').click();await result('36 m²');await overflow();
 if(width===320&&theme==='gray'&&lang==='en'||width===1366&&theme==='dark'&&lang==='es')await photo('optimizacion');
 // Integral: signed cancellation; move crossing and flip orientation.
 await choose('area');await result(lang==='es'?'Integral = 0':'Integral = 0');await result('= 4');same(await p.locator('#cv-chart polygon.positive').count(),1);same(await p.locator('#cv-chart polygon.negative').count(),1);await q('#cv-error').click();ck((await q('#cv-mistake').textContent()).includes(lang==='es'?'cancelar':'cancel'));await set('c',1);await result('Integral = 4');await result('= 5');await q('[data-sign="-1"]').click();await result('Integral = −4');await result('= 5');await overflow();if(width===320&&theme==='black'&&lang==='es'||width===1366&&theme==='dark'&&lang==='es')await photo('integrales');
 // Finite hole becomes vertical asymptote after just one sign.
 await choose('limit');await result(lang==='es'?'Límite = 4':'Limit = 4');same(await p.locator('#cv-chart .hole').count(),1);await q('#cv-error').click();same(await p.locator('#cv-chart .wrong-dot').count(),1);await q('[data-sign="1"]').click();await result(lang==='es'?'No existe límite bilateral finito':'No finite two-sided limit');same(await p.locator('#cv-chart .hole').count(),0);same(await p.locator('#cv-chart path.wrong').count(),1);
 await set('h',3);await result('−7996,001'.replace(',',lang==='es'?',':'.'));await result('8004,001'.replace(',',lang==='es'?',':'.'));await overflow();
 if(width===320){await scan('limit-mistake');if(theme==='light'||theme==='dark')await photo('limite')}
 if(width===1366&&theme==='dark'&&lang==='es')await photo('limite');
 // Exact saved controls survive language switch and refresh; isolated storage.
 await q('#bib-lang').selectOption(lang==='es'?'en':'es');same(await q('#cv-h').inputValue(),'3');same(await q('[data-sign="1"]').getAttribute('aria-pressed'),'true');same(await q('#cv-error').getAttribute('aria-pressed'),'true');await q('#bib-lang').selectOption(lang);
 await p.reload();await q('#cv-chart path.curve').first().waitFor();same(await q('#cv-h').inputValue(),'3');same(await q('[data-sign="1"]').getAttribute('aria-pressed'),'true');same(await q('#cv-error').getAttribute('aria-pressed'),'false');
 await q('#cv-reset').click();await result(lang==='es'?'Límite = 4':'Limit = 4');same(await p.evaluate(()=>localStorage.getItem('mathunal-learning-routes:v1')),'keep');
 same(await p.evaluate(()=>document.getAnimations().length),0,'reduced motion');await p.emulateMedia({reducedMotion:'no-preference'});await q('#cv-error').click();ck(await q('#cv-chart').evaluate(e=>e.getAnimations().length)>0,'motion');await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(30);same(await q('#cv-chart').evaluate(e=>e.getAnimations().length),0,'live reduced-motion cancellation');
 same(errors,[],'page errors');same(missing,[],'missing local assets');same(external,[],'no network other than intercepted fonts');results.push({width,theme,lang,pass:true});console.log(tag,'OK');
 }catch(e){failures.push({tag,error:e.message,errors,missing});results.push({width,theme,lang,pass:false,error:e.message});console.error(tag,e.message);await p.screenshot({path:path.join(out,'error-'+tag+'.jpg'),type:'jpeg',quality:75}).catch(()=>{})}
 finally{await ctx.close()}
 fs.writeFileSync(path.join(out,'result'+(process.env.WIDTH?'-'+process.env.WIDTH:'')+'.json'),JSON.stringify({checks,results,axeResults,failures},null,2))
}
console.log('FINAL',checks,results.filter(x=>x.pass).length,results.length,'axe',axeResults.length);if(failures.length)process.exitCode=1;
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exit(1)});
