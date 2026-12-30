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
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mu-calculo-universitario:v2')));
 const tex=id=>q('#'+id+' [data-tex]').getAttribute('data-tex');
 async function overflow(){same(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,tag+' overflow')}
 async function scan(label){if(!axe)return;await p.addScriptTag({path:axe});const a=await p.evaluate(async()=>window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));axeResults.push({tag,label,violations:a.violations.map(x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>n.target)}))});same(a.violations.length,0,tag+' axe '+label+': '+a.violations.map(v=>v.id).join(','))}
 async function mathOK(){same(await p.locator('.katex-error:visible').count(),0,'no TeX errors');ck(await p.locator('#cv-expression .katex').count()>0,'KaTeX');same(await p.locator('#cv-steps .cv-step').count(),6);await overflow()}
 async function photo(name,where='#experimento'){await p.locator(where).scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,tag+'-'+name+'.jpg'),type:'jpeg',quality:82})}
 async function set(id,v){await q('#cv-'+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v)}
 async function choose(id){await q('[data-model='+id+']').click();same(await q('[data-model='+id+']').getAttribute('aria-pressed'),'true');same((await state()).current,id);await mathOK()}
 async function compare(key){await q('#cv-error').selectOption(key);same(await q('#cv-mistake').isVisible(),true);await mathOK()}
 async function result(s){ck((await tex('cv-result')).includes(s),'result '+s)}
 async function drag(){await q('#cv-chart .handle').scrollIntoViewIfNeeded();const box=await q('#cv-chart .handle').boundingBox(),sbox=await q('#cv-chart').boundingBox(),start={x:box.x+box.width/2,y:box.y+box.height/2},end={x:Math.max(sbox.x+45,start.x-sbox.width*.18),y:start.y};
  if(width<700){const cdp=await ctx.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[end]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}else{await p.mouse.move(start.x,start.y);await p.mouse.down();await p.mouse.move(end.x,end.y,{steps:5});await p.mouse.up()}}
 try{
 await p.goto(origin+'/biblioteca/calculo-visual/');await q('#cv-chart path.curve').waitFor();same(await p.evaluate(()=>document.documentElement.lang),lang);same(await p.evaluate(()=>document.documentElement.dataset.theme),theme);same(await p.locator('.cv-topic').count(),8);same(await p.locator('.cv-topic:visible').count(),4);same(await q('link[rel=canonical]').getAttribute('href'),'https://mathunal.com/biblioteca/calculo-visual/');await p.evaluate(()=>document.fonts.ready);await mathOK();
 const tokens=await p.locator('.cv-wrap').evaluate(e=>{const s=getComputedStyle(e);return ['--bg','--card','--card2','--acc','--acc-btn'].map(k=>s.getPropertyValue(k).trim().toUpperCase())});
 const expected={dark:['#060B1E','#0E1D3C','#132648','#E8632A','#C2410C'],gray:['#292930','#35353D','#3C3C44','#E8632A','#C2410C'],black:['#000000','#0D0D0D','#141414','#E8632A','#C2410C'],light:['#F5F7FC','#FFFFFF','#F0F2FA','#A63A08','#A63A08']}[theme];
 // var(--acc) may be preserved as a literal or resolved by computed style; actual button background is checked separately.
 same(tokens.slice(0,4),expected.slice(0,4),'original exact palette');
 same(await q('.cv-primary').evaluate(e=>getComputedStyle(e).backgroundColor),theme==='light'?'rgb(166, 58, 8)':'rgb(194, 65, 12)','original button');
 if(width===320){await scan('implicit-initial');if(theme==='dark'||theme==='light')await p.screenshot({path:path.join(out,tag+'-inicio.jpg'),type:'jpeg',quality:82})}
 await choose('implicit');await result('-0.8');await compare('omit');ck((await tex('cv-mistake')).includes('-1'));same(await p.locator('#cv-chart path.wrong').count(),1);
 await compare('sign');ck((await tex('cv-mistake')).includes('0.8'));await q('[data-sign="-1"]').click();await result('approx 0');
 // Exact numeric control, real keyboard; then vertical tangent.
 await q('[data-sign="1"]').click();await q('#cv-value-p').fill('-3');await q('#cv-value-p').press('Enter');same(await q('#cv-p').inputValue(),'-3');await set('q',1.5);await result('x=-3');same(await p.locator('#cv-chart line.good').count(),1);
 await compare('omit');ck((await q('#cv-mistake').textContent()).includes(lang==='es'?'vertical':'vertical'));await mathOK();
 await q('#cv-reset').click();await compare('omit');await drag();ck((await state()).states.implicit.p<1,'real graph drag');
 await q('#cv-reset').click();if(width<700){await q('#cv-q').scrollIntoViewIfNeeded();ck(await q('#cv-chart').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),'pinned plot');await q('#cv-pin').click();same(await q('.cv-graph-panel').evaluate(e=>getComputedStyle(e).position),'static');await q('#cv-pin').click()}
 // Study mode hides answer and all development, then reveals one and all.
 await q('#cv-study').click();same(await p.locator('.cv-step:visible').count(),0);same(await q('#cv-result').isVisible(),false);same(await q('#cv-error').isDisabled(),true);await q('#cv-reveal').click();same(await p.locator('.cv-step:visible').count(),1);await q('#cv-showall').click();same(await p.locator('.cv-step:visible').count(),6);same(await q('#cv-result').isVisible(),true);same(await q('#cv-error').isDisabled(),false);await q('#cv-study').click();await compare('omit');
 if(width===320&&theme==='dark'&&lang==='es'||width===1366&&theme==='dark'&&lang==='es'){await photo('derivadas','#cv-chart');await photo('desarrollo','#cv-steps')}
 await choose('box');await result('3.924');await compare('domain');same(await p.locator('#cv-chart .wrong-dot').count(),1);await compare('factor');ck((await tex('cv-mistake')).includes('-18800'));await set('x',10);await set('b',12);same(await q('#cv-x').inputValue(),'6');same(await q('#cv-value-x').getAttribute('max'),'6');await mathOK();
 if(width===320&&theme==='gray'&&lang==='en'||width===1366&&theme==='dark'&&lang==='es')await photo('optimizacion','#cv-chart');
 await choose('fractions');await result('1.73287');await compare('sign');same(await p.locator('#cv-chart path.wrong').count(),1);ck((await tex('cv-mistake')).includes('3.11916'));await compare('bound');same(await p.locator('#cv-chart path.wrong').count(),0);ck((await tex('cv-mistake')).includes('5.57801'));await q('[data-sign="-1"]').click();await result(M.fractions((await state()).states.fractions).value.toFixed(5).replace(/0+$/,'').replace(/\.$/,''));await mathOK();
 if(width===320&&theme==='black'&&lang==='es'||width===1366&&theme==='dark'&&lang==='es'){await compare('sign');await photo('integrales','#cv-chart')}
 await choose('taylor');await result('=-1');same(await p.locator('#cv-chart .hole').count(),1);await compare('factor');ck((await tex('cv-mistake')).includes('=1'));await compare('twice');await q('[data-sign="1"]').click();await result(lang==='es'?'no existe':'does not exist');same(await p.locator('#cv-chart .hole').count(),0);same(await p.locator('#cv-chart line.wrong').count(),1);await set('h',3);await mathOK();
 if(width===320){await scan('taylor-error');if(theme==='light'||theme==='dark')await photo('limite','#cv-chart')}if(width===1366&&theme==='dark'&&lang==='es'){await photo('limite','#cv-chart');await photo('limite-desarrollo','#cv-steps')}
 await q('#bib-lang').selectOption(lang==='es'?'en':'es');same(await q('#cv-h').inputValue(),'3');same(await q('#cv-error').inputValue(),'twice');await mathOK();await q('#bib-lang').selectOption(lang);
 await p.reload();await q('#cv-chart path.curve').first().waitFor();same(await q('#cv-h').inputValue(),'3');same(await q('[data-sign="1"]').getAttribute('aria-pressed'),'true');same(await q('#cv-error').inputValue(),'none');await q('#cv-reset').click();await result('=-1');same(await p.evaluate(()=>localStorage.getItem('mathunal-learning-routes:v1')),'keep');await mathOK();
 same(await p.evaluate(()=>document.getAnimations().length),0,'reduced motion');await p.emulateMedia({reducedMotion:'no-preference'});await q('#cv-error').selectOption('factor');ck(await q('#cv-chart').evaluate(e=>e.getAnimations().length)>0,'motion');await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(30);same(await q('#cv-chart').evaluate(e=>e.getAnimations().length),0,'live motion cancellation');
 // The four new models use the same entry point and preserve the first block.
 const numeric=n=>Number(n.toFixed(6)).toString();
 await q('[data-block="1"]').click();same((await state()).current,'parts');same(await q('#cv-progress').textContent(),'5 / 8');same(await p.locator('.cv-topic:visible').count(),4);
 await choose('parts');await result('-9.02503');await compare('sign');ck((await tex('cv-mistake')).includes('k^2-b^2=0'),'false zero denominator');same(await p.locator('#cv-chart path.wrong').count(),0);
 await set('b',1.5);await result(numeric(M.parts((await state()).states.parts).value));same(await p.locator('#cv-chart path.wrong').count(),1);
 await compare('bound');same(await p.locator('#cv-chart path.wrong').count(),0);ck((await tex('cv-mistake')).includes(numeric(M.parts((await state()).states.parts).wrongBound)));
 await q('[data-sign="-1"]').click();await result(numeric(M.parts((await state()).states.parts).value));await drag();ck((await state()).states.parts.l<3,'parts drag');
 await q('#cv-reset').click();await compare('sign');if(width===320&&theme==='dark'&&lang==='es'||width===1366&&theme==='dark'&&lang==='es'){await photo('partes','#cv-chart');await photo('partes-desarrollo','#cv-steps')}
 await choose('improper');await result('+\\infty');await compare('exponent');ck((await tex('cv-mistake')).includes('2.5'));same(await p.locator('#cv-chart path.wrong').count(),1);await set('p',2.5);await result('4.666667');same(await p.locator('#cv-chart line.good').count(),1);
 await compare('infinity');await set('p',1);ck((await tex('cv-mistake')).includes(lang==='es'?'División por cero':'Division by zero'));await set('cut',5);same(await q('#cv-value-cut').textContent(),'100');
 await set('p',2);await result('+\\infty');await mathOK();if(width===320&&theme==='gray'&&lang==='en'||width===1366&&theme==='dark'&&lang==='es'){await compare('exponent');await photo('impropia','#cv-chart')}
 await choose('ode');await result('0.676676');await compare('factor');same(await p.locator('#cv-chart path.wrong').count(),1);await set('b',0);await result(numeric(M.ode((await state()).states.ode).value));await compare('initial');await set('y0',0);ck((await q('#cv-mistake').textContent()).includes('y₀=0'));await q('#cv-reset').click();await compare('factor');if(width===320&&theme==='black'&&lang==='es'||width===1366&&theme==='dark'&&lang==='es'){await photo('edo','#cv-chart');await photo('edo-desarrollo','#cv-steps')}
 await choose('lagrange');await result('13.656854');await compare('mixed');same(await p.locator('#cv-chart path.wrong').count(),1);await compare('det');await set('c',3);ck((await tex('cv-mistake')).includes(lang==='es'?'Sin raíces reales':'No real roots'));
 await set('c',0);await set('a',1);await result('4');same(await p.locator('#cv-chart .target').count(),0);await q('[data-sign="-1"]').click();await result('-4');await mathOK();
 await q('#cv-reset').click();await compare('det');await set('c',3);if(width===320){await scan('lagrange-error');if(theme==='light'||theme==='dark')await photo('lagrange','#cv-chart')}if(width===1366&&theme==='dark'&&lang==='es')await photo('lagrange','#cv-chart');
 same(await q('#cv-next').isDisabled(),true);await q('#cv-study').click();same(await p.locator('.cv-step:visible').count(),0);await q('#cv-reveal').click();same(await p.locator('.cv-step:visible').count(),1);await q('#cv-showall').click();same(await p.locator('.cv-step:visible').count(),6);await q('#cv-study').click();
 await q('#bib-lang').selectOption(lang==='es'?'en':'es');await mathOK();same(await q('#cv-error').inputValue(),'none');await q('#bib-lang').selectOption(lang);
 // Deep link must select the right problem and keep the earlier models' state.
 await p.goto(origin+'/biblioteca/calculo-visual/?tema=ode');await q('#cv-chart path.curve').waitFor();same((await state()).current,'ode');same(await q('[data-block="1"]').getAttribute('aria-pressed'),'true');same(await q('#cv-progress').textContent(),'7 / 8');await q('[data-block="0"]').click();same((await state()).current,'implicit');same(await q('#cv-progress').textContent(),'1 / 8');await mathOK();
 same(errors,[],'page errors');same(missing,[],'missing local assets');same(external,[],'no network beyond intercepted fonts');
 results.push({width,theme,lang,pass:true});console.log(tag,'OK');
 }catch(e){failures.push({tag,error:e.message,errors,missing});results.push({width,theme,lang,pass:false,error:e.message});console.error(tag,e.message);await p.screenshot({path:path.join(out,'error-'+tag+'.jpg'),type:'jpeg',quality:75}).catch(()=>{})}
 finally{await ctx.close()}
 fs.writeFileSync(path.join(out,'result'+(process.env.WIDTH?'-'+process.env.WIDTH:'')+'.json'),JSON.stringify({checks,results,axeResults,failures},null,2))
}
console.log('FINAL',checks,results.filter(x=>x.pass).length,results.length,'axe',axeResults.length);if(failures.length)process.exitCode=1;
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exit(1)});
