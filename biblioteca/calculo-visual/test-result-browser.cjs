/* Browser regression, real pointer/touch events and keyboard alternatives. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),http=require('http');
const root=process.env.REPO||path.resolve(__dirname,'../../'),fonts=process.env.FONTS||'',out=process.env.OUT||path.join(__dirname,'capturas'),axe=process.env.AXE;fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{let p=new URL(req.url,'http://x').pathname;if(p.endsWith('/'))p+='index.html';const f=path.resolve(root,'.'+p);if(!f.startsWith(path.resolve(root)+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
let n=0,scans=0;const ck=(v,msg)=>{n++;assert(v,msg)},eq=(a,b,msg)=>{n++;assert.equal(a,b,msg)};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
let configs=(process.env.WIDTH?[+process.env.WIDTH]:[320,390,1366]).flatMap(w=>['dark','gray','black','light'].flatMap(t=>['es','en'].map(l=>[w,t,l])));if(process.env.QUICK)configs=[[1366,'dark','es'],[320,'dark','es']];
console.log('Chromium '+b.version());
try{for(const [w,theme,lang] of configs){const tag=w+'-'+theme+'-'+lang,ctx=await b.newContext({viewport:{width:w,height:w===1366?950:844},isMobile:w<700,hasTouch:w<700,reducedMotion:'reduce',serviceWorkers:'block'});let err=[],missing=[],external=[];
 await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(origin)||u.startsWith('data:'))return r.continue();if(u.startsWith('https://fonts.googleapis.com/')&&fonts){let css='';for(const f of fs.readdirSync(fonts).filter(x=>x.endsWith('.woff2'))){const m=f.match(/(.*)-latin-(\d+)-normal/);if(!m)continue;const name={'literata':'Literata','space-grotesk':'Space Grotesk','ibm-plex-mono':'IBM Plex Mono'}[m[1]];if(name)css+='@font-face{font-family:"'+name+'";font-weight:'+m[2]+';src:url(data:font/woff2;base64,'+fs.readFileSync(path.join(fonts,f)).toString('base64')+')}'}return r.fulfill({status:200,contentType:'text/css',body:css})}external.push(u);return r.abort()})
 await ctx.addInitScript(([t,l])=>{localStorage.setItem('mu-theme',t);localStorage.setItem('mu-lang',l)},[theme,lang]);
 const p=await ctx.newPage();p.on('pageerror',e=>err.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin))missing.push(r.url())});const q=s=>p.locator(s).first();let panel='#cv-algebra-ode2';const part=k=>q(panel+' [data-al-key="'+k+'"]'),target=k=>q(panel+' '+(k==='group'?'':'button')+'[data-al-target="'+k+'"]'),formula=()=>q(panel+' .al-equation').getAttribute('data-equality');
 async function goto(model,key){await p.goto(origin+'/biblioteca/calculo-visual/?tema='+model+'&algebra=1');panel='#cv-algebra-'+(key||model);await q(panel+' .al-equation').waitFor();await p.evaluate(()=>document.fonts.ready);eq(await p.evaluate(()=>document.documentElement.lang),lang,'lang');eq(await p.evaluate(()=>document.documentElement.dataset.theme),theme,'theme');await overflow()}
 async function overflow(){ck(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tag+' overflow');eq(await p.locator('.katex-error:visible').count(),0,'TeX')}
 async function move(a,z){const source=part(a),dest=z.startsWith('side-')||z==='equal'||z==='group'?target(z):part(z);await q(panel).scrollIntoViewIfNeeded();await source.scrollIntoViewIfNeeded();const ab=await source.boundingBox();ck(ab,'piece rect');const start={x:ab.x+ab.width/2,y:ab.y+ab.height/2};let cdp;
 if(w<700){cdp=await ctx.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+10,y:start.y}]})}else{await p.mouse.move(start.x,start.y);await p.mouse.down();await p.mouse.move(start.x+10,start.y,{steps:2})}
 await q(panel+'.al-active').waitFor();const bb=await dest.boundingBox();ck(bb,'target rect');const end={x:bb.x+bb.width/2,y:bb.y+bb.height/2};ck(start.y>=0&&end.y>=0&&end.y<=(w===1366?950:844),'drag within viewport');
 if(w<700){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[end]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}else{await p.mouse.move(end.x,end.y,{steps:8});await p.mouse.up()}await p.waitForTimeout(70)}
 async function keyboard(a,z){await part(a).focus();await p.keyboard.press('Enter');const dest=z.startsWith('side-')||z==='equal'||z==='group'?target(z):part(z);await dest.focus();await p.keyboard.press('Enter')}
 async function tap(a,z){await part(a).click();await part(z).click()}
 async function photo(name){await q(panel).scrollIntoViewIfNeeded();await q(panel).screenshot({path:path.join(out,tag+'-'+name+'.jpg'),type:'jpeg',quality:86})}
 try{
 await goto('ode2');const initial=await formula(),graph=await q('#cv-chart path.curve').getAttribute('d');
 const expected=3*Math.exp(2),now=()=>q(panel+' .al-live-answer').getAttribute('data-value'),detail=()=>q(panel+' .al-compare-content'),toggle=()=>q(panel+' [data-al-action=compare]');
 const near=(x,y)=>ck(Math.abs(+x-y)<1e-8*Math.max(1,Math.abs(y)),x+' near '+y);
 async function verified(expected){eq(await detail().isVisible(),true,'comparison expanded');eq(await q(panel+' .al-check-state').getAttribute('data-ok'),'true','verified result');eq(await p.locator(panel+' .al-result-card').count(),2,'before and after cards');for(const f of await p.locator(panel+' .al-solved').all())near(await f.getAttribute('data-value'),expected);near(await now(),expected);await overflow()}
 near(await now(),expected);eq(await detail().isVisible(),false,'compact initial');await toggle().click();await verified(expected);eq(await toggle().getAttribute('aria-expanded'),'true');await toggle().click();eq(await detail().isVisible(),false,'collapse');if(w===1366&&theme==='dark'&&lang==='es')await photo('resultado-inicial');
 // Rejecting a drop is feedback only; it must not erase the accepted history
 // or flip an explicitly selected comparison baseline.
 const baseline=()=>q(panel+' [data-al-action=baseline]');
 const beforeFormula=()=>q(panel+' .al-result-card .al-compare-formula [data-math]').getAttribute('data-math');
 await keyboard('k0','k1');const swapped=await formula();await move('factor','k1');await verified(expected);
 const transformed=await formula(),lastLabel=await q(panel+' .al-result-card h4').textContent();eq(await beforeFormula(),swapped,'last accepted baseline');
 for(const original of [false,true]) {
  if(original)await baseline().click();
  const caption=await baseline().textContent(),label=await q(panel+' .al-result-card h4').textContent(),before=await beforeFormula(),value=await now();
  await move('den:p2','y');
  eq(await q(panel+' .al-status').getAttribute('data-ok'),'false','invalid movement feedback');
  eq(await formula(),transformed,'rejected drop retains equation');eq(await now(),value,'rejected drop retains result');
  eq(await beforeFormula(),before,'rejected drop retains comparison equation');eq(await q(panel+' .al-result-card h4').textContent(),label,'rejected drop retains selected label');
  eq(await baseline().count(),1,'rejected drop retains baseline selector');eq(await baseline().textContent(),caption,'rejected drop retains baseline selection');await verified(expected);
 }
 await baseline().click();eq(await q(panel+' .al-result-card h4').textContent(),lastLabel,'switch back to accepted move');
 if(w===1366&&theme==='dark'&&lang==='es'||w===320&&theme==='gray'&&lang==='en')await photo('resultado-rechazo');
 await q(panel+' [data-al-action=undo]').click();eq(await formula(),swapped,'undo only accepted move');eq(await beforeFormula(),initial,'previous accepted baseline after undo');
 await q(panel+' [data-al-action=undo]').click();eq(await formula(),initial,'second undo');eq(await baseline().count(),0,'no baseline toggle without accepted history');
 await q(panel+' [data-al-action=compare]').click();eq(await detail().isVisible(),false,'comparison closed');
 await move('factor','side-L');await verified(expected);ck((await formula()).includes('e^{-t}'),'division happened');let side=await p.locator(panel+' .al-result-card .al-substitution dd').allTextContents();ck(side[0]!==side[3],'members change values');eq(await q('#cv-chart path.curve').getAttribute('d'),graph,'graph unchanged');if(w===1366&&theme==='dark'&&lang==='es'||w===320&&theme==='gray'&&lang==='en')await photo('resultado-comparacion');
 await move('factor','group');await verified(expected);await q(panel+' [data-al-action=baseline]').click();eq(await q(panel+' .al-result-card h4').textContent(),'Original','initial baseline');await q(panel+' [data-al-action=baseline]').click();ck((await q(panel+' .al-result-card h4').textContent())!=='Original','last baseline');
 await q(panel+' [data-al-action=undo]').click();await verified(expected);await q(panel+' [data-al-action=reset]').click();eq(await formula(),initial,'reset equality');eq(await detail().isVisible(),false,'reset comparison');
 await move('factor','k1');await verified(expected);if(w===320&&theme==='dark'&&lang==='es'||w===320&&theme==='light'&&lang==='en')await photo('resultado-distribucion');
 await q('#cv-b').evaluate(e=>{e.value='2';e.dispatchEvent(new Event('input',{bubbles:true}))});ck(Math.abs(+await now()-expected)>1e-5,'changed parameters update result');eq(await detail().isVisible(),false,'new data resets baseline');eq(await baseline().count(),0,'parameter change clears history');await toggle().click();eq(await q(panel+' .al-check-state').getAttribute('data-ok'),'true');
 panel='#cv-algebra-ode2-reduce';await toggle().click();eq(await q(panel+' .al-check-state').getAttribute('data-ok'),'true');const force=+await now();await keyboard('factor','side-R');await verified(force);
 await goto('taylor');let value=+await now();await move('a','sa');await verified(value);await keyboard('a2','b');await verified(value);
 await goto('fractions');value=+await now();await keyboard('q','ma');await verified(value);await keyboard('coef:dA','side-R');await verified(value);
 await goto('rational');value=+await now();await keyboard('q','ma');await verified(value);await keyboard('coef:dB','side-R');await verified(value);
 await goto('implicit');value=+await now();await keyboard('N','side-R');await verified(value);await keyboard('coef:D','side-R');await verified(value);
 // Force a vertical tangent: h=1.5, p=-2, q=1.5 => D=0.
 for(const [id,v] of [['k',1.5],['p',-2],['q',1.5]])await q('#cv-'+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);
 eq(await now(),'none','vertical result');await toggle().click();eq(await q(panel+' .al-check-state').getAttribute('data-ok'),'true','same vertical case');eq(await p.locator(panel+' .al-result-card .al-substitution').count(),0,'no fake finite substitution');
 if(axe&&w===320){await p.addScriptTag({path:axe});const result=await p.evaluate(()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));scans++;eq(result.violations.length,0,tag+' axe '+JSON.stringify(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))));await goto('ode2');await move('factor','side-L');await p.addScriptTag({path:axe});const a2=await p.evaluate(()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));scans++;eq(a2.violations.length,0,tag+' result axe '+JSON.stringify(a2.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))))}
 await overflow();eq(err.length,0,JSON.stringify(err));eq(missing.length,0,JSON.stringify(missing));eq(external.length,0,JSON.stringify(external));console.log(tag+' OK')
 }catch(e){await p.screenshot({path:path.join(out,tag+'-resultado-error.jpg'),type:'jpeg',quality:85}).catch(()=>{});throw e}finally{await ctx.close()}
 }}finally{await b.close();server.close()}console.log('FINAL '+n+' checks, '+configs.length+' configs, '+scans+' axe scans')})().catch(e=>{console.error(e);server.close();process.exit(1)});
