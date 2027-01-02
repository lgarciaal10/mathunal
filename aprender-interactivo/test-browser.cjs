'use strict';
// Browser verification against a local exact-main checkout with only this module changed.
// NODE_PATH=/path/to/temp/node_modules CHROMIUM=/usr/bin/chromium node aprender-interactivo/test-browser.cjs
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
let checks=0;function ok(v,msg){checks++;assert.ok(v,msg);}
const srv=http.createServer((req,res)=>{let p=path.join(root,new URL(req.url,'http://local').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||fs.statSync(p).isDirectory())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res);});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 console.log('Chromium',browser.version());
 for(const width of [320,390,1366])for(const lang of ['es','en'])for(const theme of ['dark','gray','black','light']){
  const ctx=await browser.newContext({viewport:{width,height:900},isMobile:width<700,hasTouch:width<700,serviceWorkers:'block',reducedMotion:'reduce'});
  await ctx.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
  await ctx.addInitScript(([l,t])=>{try{if(!sessionStorage.qa){sessionStorage.qa=1;localStorage.setItem('mu-theme',t);localStorage.setItem('mu-lang',l);}}catch{}},[lang,theme]);
  const page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(String(e)));await page.goto(base+'/aprender-interactivo/');await page.waitForSelector('#range-a');
  const results=await page.evaluate(([lang,theme])=>{
    const errors=[],C=window.MUInteractive,$=id=>document.getElementById(id),event=(el,n='change')=>el.dispatchEvent(new Event(n,{bubbles:true,cancelable:true}));
    let count=0;function ok(v,msg){count++;if(!v)errors.push(msg);}
    function checkPage(id){
       const r=document.documentElement;ok(r.scrollWidth<=r.clientWidth+1,id+' overflow '+r.scrollWidth+'/'+r.clientWidth);
       ok($('graphic').querySelector('svg')!==null,id+' missing plot');
       ok(!/NaN|Infinity/.test($('graphic').innerHTML),id+' invalid graph');
       ok($('answer').getBoundingClientRect().width>=44,id+' input too small');
    }
    const key='mu-interactive-v26';ok(document.documentElement.dataset.theme===theme,'theme');
    for(const area of Object.keys(C.areas)){
      document.querySelector('[data-area="'+area+'"]').click();
      for(const model of ['base',...C.conceptOptions(area).map(x=>x.id)]){
        $('concept').value=model;event($('concept'));
        for(const level of [0,1,2]){
         $('difficulty').value=String(level);event($('difficulty'));$('new').click();
         const state=JSON.parse(localStorage.getItem(key)),e=C.exercise(state.current,lang),id=area+'/'+model+'/'+level;
         ok(state.current.area===area&&state.current.level===level&&((state.current.concept||'base')===model),id+' incorrect model');
         ok($('question').textContent===window.MUPracticeLocale.exercise(state.current).title,id+' wrong question');
         checkPage(id);
         ok($('trace').hidden===(model==='base'),id+' trace availability');
         if(model!=='base'){
          ok($('trace-play').hidden,id+' reduced motion');
          const before=JSON.stringify(state),marker=$('trace-dot').getAttribute('cx');
          $('trace-position').value=$('trace-position').max;event($('trace-position'),'input');
          ok($('trace-dot').getAttribute('cx')!==marker,id+' marker movement');
          ok(JSON.stringify(JSON.parse(localStorage.getItem(key)))===before,id+' trace changes attempt');
          ok($('trace-readout').textContent==='100%',id+' premature exact numerical value');
          $('trace-reset').click();ok($('trace-position').value==='0',id+' reset trace');
          const control=$('controls').querySelector('input[type=range]'),param=control.id.slice(6),old=state.current.p[param],next=old<Number(control.max)?old+Number(control.step):old-Number(control.step);
          control.value=String(next);event(control,'input');
          ok(Math.abs(JSON.parse(localStorage.getItem(key)).current.p[param]-next)<1e-8,id+' parameter change');
          const exact=$('controls').querySelector('.parameter-value');exact.value=String(old);event(exact);
          ok(Math.abs(JSON.parse(localStorage.getItem(key)).current.p[param]-old)<1e-8,id+' exact control');
         }
         const now=C.exercise(JSON.parse(localStorage.getItem(key)).current);
         if(now.answer!==0){$('answer').value=String(now.answer*1.005);event($('answer-form'),'submit');ok($('feedback').dataset.status==='wrong',id+' inaccurate accepted');}
         $('hint').click();ok($('steps-list').children[0].dataset.state==='done',id+' hint');
         $('answer').value=C.displayAnswer(now,lang);event($('answer-form'),'submit');ok($('feedback').dataset.status==='correct',id+' correct rejected '+now.answer);ok($('grade').disabled,id+' grading remains open');
         ok($('final-result').querySelector('strong').textContent===C.displayAnswer(now,lang)+' '+window.MUPracticeLocale.exercise(JSON.parse(localStorage.getItem(key)).current).unit,id+' final mismatch');
         if(model!=='base')ok($('trace-readout').textContent.includes('·'),id+' no numeric trace after solution');
        }
      }
    }
    return {count,errors};
  },[lang,theme]);checks+=results.count;assert.deepEqual(results.errors,[],width+'/'+lang+'/'+theme);
  ok(errs.length===0,errs.join('; '));
  if(width===320||width===1366){
    // Return to normal model and capture/check actual keyboard-operable trace.
    await page.locator('[data-area=stats]').click();await page.locator('#concept').selectOption('normal');
    const before=await page.locator('#trace-position').inputValue();await page.locator('#trace-position').focus();await page.keyboard.press('ArrowRight');ok(Number(await page.locator('#trace-position').inputValue())>Number(before),'keyboard trace');
    ok(await page.locator('#trace-play').isHidden(),'reduced motion play hidden');
    if((lang==='es'&&(theme==='dark'||theme==='light'))||(lang==='en'&&theme==='gray')){
      await page.locator('#trace-position').blur();
      if(width===320){await page.locator('#model-title').scrollIntoViewIfNeeded();await page.evaluate(()=>window.scrollBy(0, -120));}
      else await page.evaluate(()=>window.scrollTo(0,0));
      await page.screenshot({path:path.join(__dirname,'capturas','lab-'+width+'-'+theme+'-'+lang+'.jpg'),type:'jpeg',quality:76,fullPage:false});
    }
    if(width===320){await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const a=await page.evaluate(async()=>await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));ok(a.violations.length===0,JSON.stringify(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))));}
  }
  await ctx.close();console.log('PASS '+width+'px '+lang+'/'+theme+' 45 variants · '+results.count+' assertions');
 }
 // Motion on request; pause, manual scrub, change motion setting, no state mutation.
 const ctx=await browser.newContext({viewport:{width:1366,height:900},serviceWorkers:'block',reducedMotion:'no-preference'});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const p=await ctx.newPage();await p.goto(base+'/aprender-interactivo/');
 await p.locator('[data-area=physics]').click();await p.locator('#concept').selectOption('acceleration');
 const old=await p.locator('#trace-position').inputValue();await p.locator('#trace-play').click();await p.waitForTimeout(550);ok(Number(await p.locator('#trace-position').inputValue())>Number(old),'playback did not advance');
 await p.locator('#trace-play').click();await p.locator('#graphic').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(__dirname,'capturas','lab-playback-1366.jpg'),type:'jpeg',quality:76});const pause=await p.locator('#trace-position').inputValue();await p.waitForTimeout(300);ok(await p.locator('#trace-position').inputValue()===pause,'pause did not stop');
 await p.locator('#trace-play').click();await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(100);ok(await p.locator('#trace-play').isHidden(),'live reduced motion');
 const stopped=await p.locator('#trace-position').inputValue();await p.waitForTimeout(350);ok(await p.locator('#trace-position').inputValue()===stopped,'motion still playing');
 await p.locator('#trace-position').focus();await p.keyboard.press('End');ok(await p.locator('#trace-readout').textContent()==='100%','End to scrub');
 await p.locator('#trace-reset').click();await p.reload();ok(await p.locator('#concept').inputValue()==='acceleration','new model persistence');
 await ctx.close();console.log('PASS playback, pause, live reduced motion, keyboard, restore');
 }finally{await browser.close();srv.close();}
 console.log(checks+' browser checks passed, including 8 axe scans.');
})().catch(e=>{console.error(e);srv.close();process.exitCode=1;});
