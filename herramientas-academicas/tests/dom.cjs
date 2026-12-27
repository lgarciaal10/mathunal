/* Offline DOM integration check. Requires jsdom@26.1.0. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const dir=path.join(__dirname,'..');let count=0;const raw=fs.readFileSync(path.join(dir,'index.html'),'utf8').replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/g,'');const scripts=['preferences.js','i18n.js','core.js','agenda-core.js','planning-core.js','app.js','agenda.js'];
const load=(theme,lang)=>{const d=new JSDOM(raw,{url:'https://example.invalid/herramientas-academicas/',runScripts:'outside-only'}),w=d.window;w.localStorage.setItem('mu-theme',theme);w.localStorage.setItem('mu-lang',lang);w.TextEncoder=TextEncoder;w.HTMLElement.prototype.scrollIntoView=()=>{};w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(v){this.open=false;if(v!==undefined)this.returnValue=v;this.dispatchEvent(new w.Event('close'))};for(const f of scripts)w.eval(fs.readFileSync(path.join(dir,f),'utf8'));return d};
for(const theme of ['dark','gray','black','light'])for(const lang of ['es','en']){
 const d=load(theme,lang),w=d.window,$=id=>w.document.getElementById(id),click=id=>$(id).click(),input=(id,value)=>{$(id).value=value;$(id).dispatchEvent(new w.Event('input',{bubbles:true}))};
 try {
 assert.equal(w.document.documentElement.dataset.theme,theme);assert.equal(w.document.documentElement.lang,lang);assert.equal($('theme').value,theme);assert.equal(w.document.querySelector('h1').textContent,lang==='en'?'Organize your studies.':'Organiza tu estudio.');
 for(const tab of ['required','average','schedule','science','agenda']){w.document.querySelector('[data-tab="'+tab+'"]').click();assert.equal($(tab).hidden,false)}
 w.document.querySelector('[data-tab=required]').click();click('example-r');assert.match($('r-result').textContent,lang==='en'?/You need an average of 2.775/:/Necesitas promediar 2,775/);
 const hyp=$('scenario-controls').querySelector('input[type=number]');hyp.value='4';hyp.dispatchEvent(new w.Event('input'));assert.match($('scenario-number').textContent,lang==='en'?/^3.49$/:/^3,49$/);assert.equal(JSON.parse(w.localStorage.getItem('mu-academic-tools-v21')).r[2].grade,'');
 w.document.querySelector('[data-tab=average]').click();click('example-a');assert.match($('a-result').textContent,lang==='en'?/Average: 4.066667/:/Promedio: 4,066667/);
 w.document.querySelector('[data-tab=schedule]').click();input('cname','Synthetic');click('class-submit');assert.match($('week').textContent,/Synthetic/);const btn=$('week').querySelector('[data-move-id]');btn.click();input('move-class-day','3');input('move-class-start','15:30');$('move-class-form').dispatchEvent(new w.Event('submit',{cancelable:true,bubbles:true}));assert.match($('week').querySelector('[data-day="3"]').textContent,/15:30–17:30/);
 w.document.querySelector('[data-tab=science]').click();$('stats').querySelector('button').click();assert.match($('stats').querySelector('output').textContent,lang==='en'?/Mean = 14.75/:/Media = 14,75/);
 w.document.querySelector('[data-tab=agenda]').click();input('agenda-title','Synthetic agenda');input('agenda-date','2027-01-06');click('agenda-submit');assert.match($('agenda-items').textContent,/Synthetic agenda/);assert.match(w.localStorage.getItem('mu-academic-agenda-v1'),/Synthetic agenda/);$('agenda-items').querySelector('button').click();assert.equal($('agenda-export').disabled,true);$('agenda-items').querySelector('button').click();assert.equal($('agenda-export').disabled,false);
 $('theme').value='light';$('theme').dispatchEvent(new w.Event('change'));assert.equal(w.localStorage.getItem('mu-theme'),'light');assert.equal(w.localStorage.getItem('vida-theme'),'light');
 count++;console.log('PASS '+theme+' '+lang+' grade/scenario, weighted average, schedule/move, stats, agenda/local persistence, theme');
 }finally{w.close()}
}
console.log(count+' / '+count+' DOM configurations passed');
