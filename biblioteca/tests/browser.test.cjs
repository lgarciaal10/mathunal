const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const url=process.env.BIB_URL||'http://127.0.0.1:8778/biblioteca/',shots=path.join(__dirname,'../capturas'),routes=['','fisica/','estadistica/','quimica/','materiales/','universidades/','herramientas/'];
let count=0;const eq=(a,b,msg)=>{assert.equal(a,b,msg);count++};
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
let errors=[];
try{
for(const width of [320,390,1366])for(const theme of ['dark','gray','black','light'])for(const lang of ['es','en']){
 const c=await b.newContext({viewport:{width,height:width>800?900:844},reducedMotion:'reduce',locale:lang==='en'?'en-US':'es-CO'});
 await c.route('**/*',r=>r.request().url().startsWith(url.replace(/biblioteca\/$/,''))?r.continue():r.abort());
 const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_BLOCKED_BY_CLIENT|ERR_FAILED/.test(m.text()))errors.push(m.text())});
 await p.addInitScript(({theme,lang})=>{localStorage.setItem('mu-theme',theme);localStorage.setItem('mu-lang',lang)},{theme,lang});
 for(const route of routes){
  await p.goto(url+route);await p.locator('#bib-lang').waitFor();await p.waitForFunction(()=>window.MuSecciones);
  eq(await p.locator('html').getAttribute('lang'),lang,'language '+route);eq(await p.locator('html').getAttribute('data-theme'),theme);
  eq(await p.locator('#bib-lang').inputValue(),lang);eq(await p.locator('#bib-theme').inputValue(),theme);
  eq(await p.locator('.skip').textContent(),lang==='en'?'Skip to content':'Saltar al contenido');eq(await p.locator('[data-mus=barra]').getAttribute('data-mus-lang'),lang);
  const dims=await p.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);eq(dims[0],dims[1],'overflow '+route+' '+width+' '+theme+' '+lang);
  const old=await p.locator('h1').textContent();await p.locator('#bib-lang').selectOption(lang==='en'?'es':'en');assert.notEqual(await p.locator('h1').textContent(),old);count++;await p.locator('#bib-lang').selectOption(lang);eq(await p.locator('h1').textContent(),old);eq(await p.locator('[data-mus=barra]').getAttribute('data-mus-lang'),lang);if(width<=390){await p.locator('.mus-burger').click();eq(await p.locator('#mob').evaluate(e=>e.classList.contains('open')),true);eq(await p.locator('#mob .mus-h').first().textContent(),lang==='en'?'Learn':'Aprender');await p.keyboard.press('Escape');eq(await p.locator('#mob').evaluate(e=>e.classList.contains('open')),false);}
  if(route==='fisica/'&&width===390){
   const first=p.locator('.quiz-item').first();await first.locator('input[value="1"]').check();await p.locator('#mu-mini-quiz button[type=submit]').click();
   eq(await p.locator('#quiz-score').textContent(),lang==='en'?'1 correct · 0 incorrect · 7 unanswered out of 8.':'1 correctas · 0 incorrectas · 7 sin responder de 8.');await p.locator('#bib-lang').selectOption(lang==='en'?'es':'en');eq(await first.locator('input[value="1"]').isChecked(),true);eq(await p.locator('#quiz-score').textContent(),lang==='es'?'1 correct · 0 incorrect · 7 unanswered out of 8.':'1 correctas · 0 incorrectas · 7 sin responder de 8.');await p.locator('#bib-lang').selectOption(lang);
  }
  if(route==='herramientas/'&&width===390){let f=p.locator('[data-tool=datos]');await f.locator('[data-example]').click();assert.match(await f.locator('output').textContent(),lang==='en'?/Mean: 14\.75/:/Media: 14,75/);count++;await p.locator('#bib-lang').selectOption(lang==='en'?'es':'en');assert.match(await f.locator('output').textContent(),lang==='es'?/Mean: 14\.75/:/Media: 14,75/);count++;await p.locator('#bib-lang').selectOption(lang)}
  if(route===''&&((width===1366&&theme==='dark')||(width===390&&lang==='en'))){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(shots,'hub-'+width+'-'+theme+'-'+lang+'.jpg'),type:'jpeg',quality:83});}
  if(route==='fisica/'&&width===390&&theme==='dark'&&lang==='en'){await p.locator('#quiz').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(shots,'quiz-mobile-en.jpg'),type:'jpeg',quality:83})}
  if(route==='herramientas/'&&width===390&&theme==='light'&&lang==='en'){await p.locator('#datos').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(shots,'tools-mobile-en.jpg'),type:'jpeg',quality:83})}
 }
 await c.close();console.log('PASS',width,theme,lang);
}
eq(errors.length,0,errors.join('\n'));console.log('PASS Chromium',b.version(),count,'assertions; 168 page paths');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
