/* Browser checks: run against an isolated local checkout. Environment variables
   CHROMIUM and AXE point to local binaries. FONT_PACKAGES optionally points to an
   installed @fontsource directory for offline exact family loading. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const D=require('./content.js'),C=require('./core.js'),root=process.env.REPO||path.resolve(__dirname,'../../'),out=process.env.OUT||path.join(__dirname,'capturas');fs.mkdirSync(out,{recursive:true});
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
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mu-algebra-lineal-practica:v1')));
 async function overflow(){same(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,tag+' overflow')}
 async function scan(label){if(!axe)return;await p.addScriptTag({path:axe});const a=await p.evaluate(async()=>window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));axeResults.push({tag,label,violations:a.violations.map(x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>n.target)}))});same(a.violations.length,0,tag+' axe '+label+': '+a.violations.map(v=>v.id).join(','))}
 try{
  if(process.env.LINKED_HUB){await p.goto(origin+'/biblioteca/');await q('a[href="/biblioteca/algebra-lineal/"]').waitFor();same(await p.locator('.subjects .subject').count(),4,'preserved four science cards');same(await q('#nueva-algebra-lineal h2').textContent(),lang==='es'?'Álgebra lineal':'Linear algebra','hub translation');await q('a[href="/biblioteca/algebra-lineal/"]').click()}else{await p.goto(origin+'/biblioteca/algebra-lineal/')}await q('#practiceQuestion form').waitFor();same(await p.evaluate(()=>document.documentElement.lang),lang);same(await q('#bib-theme').getAttribute('aria-label'),lang==='es'?'Tema':'Theme','theme label');same(await q('#practiceTopic').evaluate(e=>e.labels[0].childNodes[0].nodeValue.trim()), lang==='es'?'Tema de práctica':'Practice topic','practice label');same(await p.evaluate(()=>document.documentElement.dataset.theme),theme);same(await p.locator('.linear-topic').count(),6);same(await p.locator('.linear-lab').count(),3);same(await q('link[rel=canonical]').getAttribute('href'),'https://mathunal.com/biblioteca/algebra-lineal/');await p.evaluate(()=>document.fonts.ready);await overflow();
  if(width===320){await scan('initial');if(theme==='dark'||theme==='light')await p.screenshot({path:path.join(out,tag+'-inicio.jpg'),type:'jpeg',quality:82})}
  // Navigation uses the real topic link, no direct app state mutation.
  await q('#tema-sistemas').click();await q('[data-practice-topic=sistemas]').click();same(await q('#practiceTopic').inputValue(),'sistemas');same((await state()).current,'lin-sistemas-01');
  await q('#practiceTopic').selectOption('all');
  const pool=D.items;
  for(let i=0;i<(width===1366&&theme==='dark'&&lang==='es'?24:6);i++){
   const row=pool[i];
   same((await state()).current,row.id,'current id');
   same(await p.locator('#questionFeedback').count(),0,'no premature explanation');
   const opt=i===0?(row.key+1)%4:i===1?'skip':row.key;
   await q('#answer-'+opt).check();same((await state()).pending[row.id],opt);
   // Switch language with an unconfirmed selection then return.
   if(i===0){await q('#bib-lang').selectOption(lang==='es'?'en':'es');same(await q('#answer-'+opt).isChecked(),true,'pending survives language');await q('#bib-lang').selectOption(lang);same(await q('#answer-'+opt).isChecked(),true)}
   ck(!(await q('#confirmAnswer').isDisabled()),'confirm enabled');await q('#confirmAnswer').click();await q('#questionFeedback').waitFor();same((await state()).answers[row.id],opt);
   const text=await q('#questionFeedback').textContent();ck(text.includes(row.options[row.key].text[lang]),'correct option shown');
   if(i===0){await q('#whyDetails summary').click();same(await p.locator('#whyDetails li').count(),4,'all options explained');await overflow();if(width===320||width===1366&&theme==='dark'&&lang==='es')await p.screenshot({path:path.join(out,tag+'-practica.jpg'),type:'jpeg',quality:82});if(width===320)await scan('feedback')}
   if(i<pool.length-1)await q('#nextQ').click();
  }
  // Persist both wrong/skip choices and error filter. Return, retry first error.
  await p.reload();await q('#practiceQuestion form').waitFor();ck((await state()).answers['lin-vectores-01']!==undefined,'reload progress');await q('#practiceTopic').selectOption('errors');same((await state()).current,'lin-vectores-01');same(await q('#retryAnswer').isVisible(),true);await q('#retryAnswer').click();await q('#answer-'+pool[0].key).check();await q('#confirmAnswer').click();same((await state()).answers[pool[0].id],pool[0].key,'retry correct');
  // Real sliders, presets and SVG results.
  const set=async(id,value)=>q('#'+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},value);
  ck((await q('#vectorResult').textContent()).includes('(3; 3)'),'initial projection');
  await set('vx',0);await set('vy',0);ck((await q('#vectorResult').textContent()).includes('v = 0'),'zero vector guarded');
  await set('vx',2);ck((await q('#vectorResult').textContent()).includes('(4; 0)'),'horizontal projection');
  for(const [key,det,rank] of [['identity',1,2],['shear',1,2],['reflect',-1,2],['singular',0,1],['eigen',3,2]]){
    await q('[data-preset='+key+']').click();const txt=await q('#matrixResult').textContent();
    ck(txt.includes((lang==='es'?'Determinante: ':'Determinant: ')+det),'det '+key);
    ck(txt.includes((lang==='es'?'Rango: ':'Rank: ')+rank),'rank '+key);
    same(await q('[data-preset='+key+']').getAttribute('aria-pressed'),'true');
  }
  ck((await q('#matrixResult').textContent()).includes('λ = 3'),'eigen direction');
  await q('[data-preset=parallel]').click();ck((await q('#systemsResult').textContent()).includes(lang==='es'?'Ninguna solución':'No solution'));
  await q('[data-preset=same]').click();ck((await q('#systemsResult').textContent()).includes(lang==='es'?'Infinitas soluciones':'Infinitely many solutions'));
  await q('[data-preset=cross]').click();ck((await q('#systemsResult').textContent()).includes('(1; 2)'));
  await set('m1',2);await set('b1',0);await set('m2',-1);await set('b2',1);ck((await q('#systemsResult').textContent()).includes('(1/3; 2/3)'),'exact fractions');
  await overflow();
  if(width===320||width===1366&&theme==='dark'&&lang==='es'){await q('#matrixChart').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,tag+'-laboratorio.jpg'),type:'jpeg',quality:82})}
  if(width===320)await scan('labs');
  const animCount=await p.evaluate(()=>document.getAnimations().length);same(animCount,0,'reduced motion');
  await p.emulateMedia({reducedMotion:'no-preference'});await q('[data-preset=identity]').click();same(await q('#matrixChart').evaluate(e=>e.getAnimations().length),1,'motion after preset');await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(30);same(await q('#matrixChart').evaluate(e=>e.getAnimations().length),0,'live motion cancellation');
  await p.locator('#resetQ').scrollIntoViewIfNeeded();p.once('dialog',d=>d.dismiss());await q('#resetQ').click();ck(Object.keys((await state()).answers).length>0,'cancel reset');p.once('dialog',d=>d.accept());await q('#resetQ').click();same(Object.keys((await state()).answers).length,0,'reset');same(await p.evaluate(()=>localStorage.getItem('mathunal-learning-routes:v1')),'keep','other progress preserved');
  same(errors,[],'page errors');same(missing,[],'missing local assets');same(external,[],'no network other than intercepted fonts');
  results.push({width,theme,lang,pass:true});console.log(tag,'OK');
 }catch(e){failures.push({tag,error:e.message,errors,missing});results.push({width,theme,lang,pass:false,error:e.message});console.error(tag,e.message);await p.screenshot({path:path.join(out,'error-'+tag+'.jpg'),type:'jpeg',quality:75}).catch(()=>{})}
 finally{await ctx.close()}
 fs.writeFileSync(path.join(out,'result'+(process.env.WIDTH?'-'+process.env.WIDTH:'')+'.json'),JSON.stringify({checks,results,axeResults,failures},null,2));
}
console.log('FINAL',checks,results.filter(x=>x.pass).length,results.length,'axe',axeResults.length);if(failures.length)process.exitCode=1;
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
