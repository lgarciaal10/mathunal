const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const base=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(base,f),'utf8');
const routes=['','fisica/','estadistica/','quimica/','materiales/','universidades/','herramientas/','discretas/'];
function setup(route){
 const html=read(route+'index.html');
 const dom=new JSDOM(html,{url:'https://mathunal.test/biblioteca/'+route,runScripts:'outside-only'}),w=dom.window,d=w.document;
 w.localStorage.setItem('mu-lang','en');w.localStorage.setItem('mu-theme','gray');
 for(const file of ['preferences-v1.js','i18n-v1.js'])w.eval(read(file));if(route===''||route==='discretas/')w.eval(read('discretas/i18n.js'));w.eval(read('locale-v1.js'));
 return {dom,w,d};
}
(async()=>{
for(const route of routes){
 const {dom,w,d}=setup(route);
 assert.equal(d.documentElement.lang,'en');assert.equal(d.documentElement.dataset.theme,'gray');assert.equal(d.querySelector('#bib-theme').getAttribute('aria-label'),'Theme');
 assert.equal(d.querySelector('.skip').textContent,'Skip to content');assert.equal(d.querySelector('.subnav').getAttribute('aria-label'),'Library');assert.equal(d.querySelector('meta[property="og:locale"]').content,'en_US');
 const links=[...d.querySelectorAll('a[href]')].map(x=>x.getAttribute('href'));const en=d.querySelector('h1').textContent;
 w.BibliotecaLocale.setLang('es');assert.equal(d.documentElement.lang,'es');assert.equal(w.localStorage.getItem('mu-lang'),'es');assert.notEqual(d.querySelector('h1').textContent,en);assert.deepEqual([...d.querySelectorAll('a[href]')].map(x=>x.getAttribute('href')),links);
 w.BibliotecaLocale.setLang('en');assert.equal(d.querySelector('h1').textContent,en);
 if(d.querySelector('#mu-mini-quiz')){
  w.eval(read('practica-v2.js'));const f=d.querySelector('#mu-mini-quiz'),items=[...f.querySelectorAll('fieldset')],level=d.querySelector('#quiz-level'),score=d.querySelector('#quiz-score');
  assert.equal(items.length,8);assert.equal(level.options[1].value,'Colegio');assert.equal(level.options[1].textContent,'School');
  const i=items[0];for(const item of items)assert.equal(new Set([...item.querySelectorAll('.options span')].map(x=>x.textContent)).size,4);
  i.querySelector('input[value="'+i.dataset.answer+'"]').click();f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(score.textContent,'1 correct · 0 incorrect · 7 unanswered out of 8.');assert.match(i.querySelector('.feedback').textContent,/^Correct\. Answer:/);
  w.BibliotecaLocale.setLang('es');assert.equal(score.textContent,'1 correctas · 0 incorrectas · 7 sin responder de 8.');assert.match(i.querySelector('.feedback').textContent,/^Correcta\. Respuesta:/);assert.ok(i.querySelector('input:checked'));
  w.BibliotecaLocale.setLang('en');assert.match(i.querySelector('.feedback').textContent,/^Correct\. Answer:/);assert.ok(!i.querySelector('.feedback').textContent.includes('Respuesta:'));
  level.value='Colegio';level.dispatchEvent(new w.Event('change',{bubbles:true}));assert.equal(items.filter(i=>!i.hidden).length,4);
  let print=0;w.print=()=>print++;d.querySelector('#quiz-print').click();assert.equal(print,1);f.reset();await new Promise(r=>setTimeout(r,5));assert.equal(score.textContent,'Not reviewed yet.');
 }
 if(route==='herramientas/'){
  w.eval(read('herramientas-v1.js'));
  for(const f of d.querySelectorAll('form[data-tool]')){const k=f.dataset.tool,o=f.querySelector('output');f.querySelector('[data-example]').click();assert.ok(o.classList.contains('valid'));const en=o.textContent;w.BibliotecaLocale.setLang('es');assert.notEqual(o.textContent,en);assert.ok(o.classList.contains('valid'));w.BibliotecaLocale.setLang('en');assert.equal(o.textContent,en);f.reset();assert.equal(o.textContent,'Enter the data and calculate.');}
  const f=d.querySelector('[data-tool=datos]');f.elements.datos.value='1,5; 2,5; 3,5';f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.match(f.querySelector('output').textContent,/Mean: 2\.5/);f.elements.datos.value='x';f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.match(f.querySelector('output').textContent,/Invalid value/);
  w.BibliotecaLocale.setLang('es');assert.match(f.querySelector('output').textContent,/Dato inválido/);
 }
 for(const theme of ['dark','gray','black','light']){w.BibliotecaLocale.setTheme(theme);assert.equal(d.documentElement.dataset.theme,theme);assert.equal(w.localStorage.getItem('mu-theme'),theme);}
 console.log('PASS',route||'index','locale, links stable, four themes');dom.window.close();
}
})().catch(e=>{console.error(e);process.exit(1)});
