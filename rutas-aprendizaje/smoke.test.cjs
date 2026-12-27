// Reproducible DOM interaction test; jsdom 26.1.0 (same version as baseline tests).
const {JSDOM}=require('jsdom');
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=['bank.js','bank-en.js','i18n.js','planner-core.js','hub.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8'));
function open(url='https://mathunal.test/rutas-aprendizaje/#rutas',seed={}){
 const dom=new JSDOM(html,{url,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window; w.HTMLElement.prototype.scrollIntoView=function(){};
 w.confirm=()=>true; for(const [k,v] of Object.entries(seed))w.localStorage.setItem(k,v);
 scripts.forEach(s=>w.eval(s)); return dom;
}
const checks=[];
const test=(name,fn)=>{fn();checks.push(name)};
const storeKey='mathunal-learning-routes:v1';
const getState=dom=>JSON.parse(dom.window.localStorage.getItem(storeKey));
const choose=(dom,index)=>{
 const d=dom.window.document;const input=d.querySelector(`input[name="answer"][value="${index}"]`);assert.ok(input);input.click();
 d.querySelector('#practiceContent form button[type=submit]').click();
};
test('Módulo inicia, 12 rutas, cuatro referencias internas verificadas y cuatro temas',()=>{
 const dom=open();try{
 const d=dom.window.document;assert.equal(d.querySelectorAll('#routeList .route').length,12);
 assert.equal(d.querySelectorAll('.mu27-gear [data-theme]').length,4);
 for(const theme of ['black','gray','light','dark']){d.querySelector('.mu27-gear [data-theme="'+theme+'"]').click();assert.equal(d.documentElement.dataset.theme,theme);assert.equal(dom.window.localStorage.getItem('mu-theme'),theme);}
 assert.equal(d.querySelectorAll('a[href*="v11.html"]').length,0);assert.equal(d.querySelectorAll('script[src^="/experiencia/"]').length,0);
 }finally{dom.window.close()}
});
test('Tema original persistido y no modifica idioma global',()=>{
 const dom=open(undefined,{'mu-theme':'black','mu-lang':'en'});try{assert.equal(dom.window.document.documentElement.dataset.theme,'black');assert.equal(dom.window.localStorage.getItem('mu-lang'),'en');assert.equal(dom.window.document.documentElement.lang,'en-US');assert.equal(dom.window.document.querySelector('#routeList h3').textContent,'Algebra foundations');}finally{dom.window.close()}
});
test('Filtro directo por tema y selección persistente',()=>{
 const dom=open('https://mathunal.test/rutas-aprendizaje/?tema=un-cal#rutas');try{
 const d=dom.window.document;assert.equal(d.querySelectorAll('#routeList .route').length,1);assert.equal(d.querySelector('#routeList h3').textContent,'Cálculo diferencial');
 d.querySelector('#routeList button').click();choose(dom,0);assert.equal(getState(dom).errors.uc1.count,1);assert.equal(getState(dom).resume.answers.length,1);
 }finally{dom.window.close()}
});
test('Reinicio del navegador restaura explicación y no duplica el intento',()=>{
 const first=open('https://mathunal.test/rutas-aprendizaje/?tema=un-cal#rutas');let saved;
 try{first.window.document.querySelector('#routeList button').click();choose(first,2);saved=first.window.localStorage.getItem(storeKey);assert.equal(getState(first).questionResults.uc1.correct,true)}finally{first.window.close()}
 const second=open(undefined,{[storeKey]:saved});try{const d=second.window.document;
 const resume=[...d.querySelectorAll('#resumePanel button')].find(x=>x.textContent.startsWith('Continuar'));assert.ok(resume);resume.click();assert.match(d.querySelector('#practiceContent .feedback').textContent,/Correcto/);
 assert.equal(Object.values(getState(second).history).reduce((n,x)=>n+x.total,0),1);
 }finally{second.window.close()}
});
test('Crear y guardar plan personal, simulando días y minutos reales',()=>{
 const dom=open('https://mathunal.test/rutas-aprendizaje/#plan');try{
 const d=dom.window.document,w=dom.window;d.querySelector('#examName').value='Parcial';const tomorrow=new Date();tomorrow.setUTCDate(tomorrow.getUTCDate()+12);d.querySelector('#examDate').value=tomorrow.toISOString().slice(0,10);
 d.querySelector('#weekdayPreset').click();d.querySelector('#topicChoices input[value="un-cal"]').checked=true;
 d.querySelector('#planForm').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
 const p=getState(dom).plan; assert.ok(p);assert.equal(p.config.name,'Parcial');assert.equal(p.tasks.filter(x=>x.kind==='initial').length,3);assert.ok(p.tasks.every(x=>x.date<p.config.exam));assert.match(d.querySelector('#planSummary').textContent,/Parcial/);
 }finally{dom.window.close()}
});
console.log(JSON.stringify({passes:checks.length,checks},null,2));
