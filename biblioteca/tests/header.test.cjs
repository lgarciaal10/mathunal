const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const BASE=path.resolve(__dirname,'../..'),MAIN=process.env.MAIN_REFERENCE||BASE,fonts=process.env.BIB_FONTS_DIR||null,axePath=require.resolve('axe-core/axe.min.js');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.ttf':'font/ttf'};
const server=http.createServer((req,res)=>{let p=new URL(req.url,'http://a').pathname;if(req.method!=='GET'){res.writeHead(405).end();return;}let file=p.startsWith('/qa-fonts/')&&fonts?path.join(fonts,p.slice(10)):path.join(p.startsWith('/biblioteca/')||p.startsWith('/secciones/')?BASE:MAIN,p);if(p.endsWith('/'))file+='index.html';if(!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)});
const routes=['','fisica/','estadistica/','quimica/','materiales/','universidades/','herramientas/'];let n=0;const eq=(a,b,msg)=>{assert.equal(a,b,msg);n++},ok=(a,msg)=>{assert.ok(a,msg);n++};
const style=e=>{const s=getComputedStyle(e);return {radius:s.borderBottomLeftRadius,blur:s.backdropFilter,background:s.backgroundImage,base:s.backgroundColor,shadow:s.boxShadow,color:s.color,font:s.fontFamily,size:s.fontSize,weight:s.fontWeight,letter:s.letterSpacing}};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;let browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try{
  for(const theme of ['dark','gray','black','light'])for(const lang of ['es','en']){
    let c=await browser.newContext({viewport:{width:1366,height:850},reducedMotion:'reduce',serviceWorkers:'block'});
    await c.route('**/*',r=>{let u=r.request().url();if(u.startsWith(url)&&r.request().method()==='GET')return r.continue();if(fonts&&u.startsWith('https://fonts.googleapis.com/css2?'))return r.fulfill({status:200,contentType:'text/css',body:fs.readFileSync(path.join(fonts,'fonts.css'),'utf8').replaceAll('/qa-fonts/',url+'/qa-fonts/'),headers:{'Access-Control-Allow-Origin':'*'}});return r.abort()});
    await c.addInitScript(([theme,lang])=>{localStorage.setItem('mu-theme',theme);localStorage.setItem('mu-lang',lang)},[theme,lang]);const p=await c.newPage();p.setDefaultTimeout(8000);
    let errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url+'/');await p.locator('#nav .logo-m').waitFor();await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);const ref=await p.evaluate(()=>{let a=getComputedStyle(document.querySelector('#nav')),l=getComputedStyle(document.querySelector('#nav .logo-m'));return{radius:a.borderBottomLeftRadius,blur:a.backdropFilter,background:a.backgroundImage,base:a.backgroundColor,shadow:a.boxShadow,font:l.fontFamily,size:l.fontSize,weight:l.fontWeight,color:l.color}});
    errors=[];
    for(const width of [1366,320]){
      await p.setViewportSize({width,height:850});
      for(const route of routes){
        await p.goto(url+'/biblioteca/'+route);await p.locator('[data-mus=barra][data-mus-lang='+lang+']').waitFor({state:'attached'});await p.evaluate(()=>document.fonts.ready);
        let a=await p.locator('.bib-header').evaluate(style),l=await p.locator('.bib-header .logo-m').evaluate(style);
        eq(a.radius,ref.radius,theme+' '+route+' radius');eq(a.blur,ref.blur,theme+' '+route+' blur');eq(a.background,ref.background,theme+' glass gradients');eq(a.base,ref.base,theme+' base color');eq(a.shadow,ref.shadow,theme+' shadow');
        eq(l.font,ref.font,theme+' font');eq(l.weight,ref.weight,theme+' weight');eq(l.color,ref.color,theme+' logo color');if(width===1366)eq(l.size,ref.size,'logo size');
        let bounds=await p.evaluate(()=>({page:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,rects:[...document.querySelectorAll('.bib-header .logo,.bib-header .subnav a,.bib-header select,.bib-header .mus-burger')].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect().toJSON()),anim:document.getAnimations().filter(a=>a.effect?.target?.closest('.bib-header')&&a.playState==='running').length,fonts:[...document.fonts].filter(x=>x.status==='loaded').map(x=>x.family)}));
        eq(bounds.scroll,bounds.page,'document clipping');ok(bounds.rects.every(r=>r.left>=-1&&r.right<=bounds.page+1),'header clipping');eq(bounds.anim,0,'reduced-motion');if(fonts)ok(bounds.fonts.some(x=>x.includes('Literata')),'Literata loaded');
        if(width===320){await p.locator('.mus-burger').click();eq(await p.locator('#mob').evaluate(e=>e.classList.contains('open')),true,'mobile menu');await p.keyboard.press('Escape');eq(await p.locator('#mob').evaluate(e=>e.classList.contains('open')),false);}
        if(route===''){
          if(process.env.BIB_SHOTS){await p.locator(':focus').evaluateAll(els=>els.forEach(e=>e.blur()));await p.screenshot({path:BASE+'/biblioteca/capturas/cabecera-'+width+'-'+theme+'-'+lang+'.jpg',type:'jpeg',quality:85});}
          if(width===320){await p.addScriptTag({path:axePath});const result=await p.evaluate(async()=>{const res=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return res.violations.map(x=>({id:x.id,nodes:x.nodes.map(y=>({target:y.target,summary:y.failureSummary}))}))});console.log('AXE',theme,lang,JSON.stringify(result));eq(result.length,0,'axe '+theme+' '+lang);}
        }
      }
    }
    await p.emulateMedia({reducedMotion:'no-preference'});eq(await p.locator('.bib-header .logo-ico').evaluate(e=>getComputedStyle(e).animationName),'bibLogoFloat','regular-motion animation');await p.emulateMedia({reducedMotion:'reduce'});eq(await p.locator('.bib-header .logo-ico').evaluate(e=>getComputedStyle(e).animationName),'none','reduced-motion disabled');eq(errors.length,0,'runtime errors');await c.close();console.log('PASS HEADER',theme,lang,n)
  }
  console.log('PASS HEADER',n,'assertions (112 route visits; 8 full-page axe A/AA); Chromium',browser.version())
}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exit(1)})
