// Serve the repository root with this module present. This test compares against
// the original homepage's actual computed styles, not guessed style values.
// Optional ATALAYA_ORIGIN points to an isolated server serving main + this module.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const origin=process.env.ATALAYA_ORIGIN||'http://127.0.0.1:8775';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{let checked=0;
for(const theme of ['dark','gray','black','light']){
 const ctx=await browser.newContext({viewport:{width:1520,height:820},reducedMotion:'reduce',serviceWorkers:'block'});await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());await ctx.addInitScript(t=>{localStorage.setItem('mu-theme',t);localStorage.setItem('mu-lang','es')},theme);
 const values=[];
 for(const [route,src] of [['/#hoy',true],['/atalaya/',false]]){const p=await ctx.newPage();await p.goto(origin+route,{waitUntil:'domcontentloaded'});await p.locator(src?'#hoy-h':'.hero h1').waitFor();if(!src)await p.locator('.card').first().waitFor();const out=await p.evaluate(src=>{const s=q=>getComputedStyle(document.querySelector(q)),h=s(src?'#hoy-h':'.hero h1'),l=s('.logo-m'),u=s('.logo-u'),i=s('.logo-ico'),n=s(src?'#nav':'.top'),b=s(src?'#hoy':'body');return {title:[h.fontFamily,h.fontSize,h.fontWeight,h.color],logo:[l.fontFamily,l.fontSize,l.fontWeight,l.color,i.fontFamily,i.backgroundColor],unal:u.color,nav:n.borderBottomLeftRadius,blur:n.backdropFilter,background:b.backgroundColor};},src);values.push(out);await p.close()}
 for(const key of ['title','logo','nav','blur','background']){assert.deepEqual(values[0][key],values[1][key],theme+' '+key);checked++}
 // Gray uses the lighter original accent token for the wordmark (AA), not a new color.
 if(theme!=='gray'){assert.equal(values[1].unal,values[0].unal);checked++}else{assert.equal(values[1].unal,'rgb(255, 143, 92)');checked++}
 await ctx.close()
}
console.log('Identity parity: '+checked+' assertions across four themes for title, logo, background and rounded glass bar. Gray uses existing lighter accent for contrast.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
