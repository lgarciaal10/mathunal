'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom'),bank=require('./bank.js'),en=require('./bank-en.js'),I=require('./i18n.js');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),script=fs.readFileSync(path.join(__dirname,'hub.js'),'utf8');
const scripts=['bank.js','bank-en.js','i18n.js','planner-core.js','hub.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8'));
const key='mathunal-learning-routes:v1',checks=[];
function test(name,f){f();checks.push(name)}
function open(hash='rutas',lang='es',seed){const dom=new JSDOM(html,{url:'https://mathunal.test/rutas-aprendizaje/#'+hash,runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window;w.HTMLElement.prototype.scrollIntoView=function(){};w.localStorage.setItem('mu-lang',lang);if(seed)w.localStorage.setItem(key,JSON.stringify(seed));w.confirm=()=>true;scripts.forEach(s=>w.eval(s));return dom}
function state(dom){return JSON.parse(dom.window.localStorage.getItem(key))}
function click(d,sel){const b=d.querySelector(sel);assert.ok(b,sel);b.click()}
function switchLang(d,lang){click(d,'[data-language="'+lang+'"]')}
function answer(dom,index){const d=dom.window.document;click(d,`input[name="answer"][value="${index}"]`);click(d,'#practiceContent form button[type=submit]')}
function next(d){const b=[...d.querySelectorAll('#practiceContent .action-row button')].find(b=>b.type==='button'&&!b.hidden);assert.ok(b);b.click()}
function plan(dom){const d=dom.window.document,w=dom.window;click(d,'[data-screen="plan"]');d.querySelector('#examName').value='Mi parcial personal';const date=new Date();date.setUTCDate(date.getUTCDate()+12);d.querySelector('#examDate').value=date.toISOString().slice(0,10);click(d,'#weekdayPreset');d.querySelector('#topicChoices input[value="un-cal"]').checked=true;d.querySelector('#planForm').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.ok(state(dom).plan);}
test('Cobertura de textos estáticos y atributos accesibles, sin claves faltantes',()=>{
 const d=new JSDOM(html).window.document;const tr=I.make(bank,en,'en'),walker=d.createTreeWalker(d.body,4),missing=new Set(),neutral=/^(?:[\d\s]+|[?∫⚙]|MATH|UNAL)$/;let n;
 // El menú compartido (data-mus) lo traduce secciones/secciones.js y lo revisa tests/secciones.cjs.
 while((n=walker.nextNode())){const s=n.textContent.trim();if(s&&!n.parentElement.closest('[data-mus]')&&!neutral.test(s)&&!Object.hasOwn(I.ui,s))missing.add(s)}
 for(const el of d.querySelectorAll('[aria-label],[placeholder],[title]'))for(const a of ['aria-label','placeholder','title']){const s=el.getAttribute(a);if(s&&!Object.hasOwn(I.ui,s))missing.add(s)}
 assert.deepEqual([...missing],[]);
 const keys=[...script.matchAll(/tr\('([^'\\]*(?:\\.[^'\\]*)*)'\)/g)].map(m=>m[1]);for(const s of keys)assert.ok(Object.hasOwn(I.ui,s),s);
 // Every error actually shown by the planner has an English translation.
 const core=fs.readFileSync(path.join(__dirname,'planner-core.js'),'utf8');for(const m of core.matchAll(/throw new Error\('([^']+)'\)/g))assert.ok(Object.hasOwn(I.ui,m[1]),m[1]);
});
test('SEO canónica, Open Graph y versión vigente de todos los recursos propios',()=>{
 const d=new JSDOM(html).window.document;assert.equal(d.querySelector('link[rel=canonical]').href,'https://mathunal.com/rutas-aprendizaje/');assert.equal(d.querySelector('meta[property="og:url"]').content,'https://mathunal.com/rutas-aprendizaje/');
 for(const p of ['title','description','type','locale'])assert.ok(d.querySelector('meta[property="og:'+p+'"]').content);
 const assets=[...d.querySelectorAll('script[src],link[rel=stylesheet]')].map(x=>x.getAttribute('src')||x.getAttribute('href')).filter(x=>x.startsWith('./'));
 assert.equal(assets.length,7);for(const asset of assets){const versions={'./hub.css':2,'./identity.css':1,'./bank.js':2,'./bank-en.js':2,'./i18n.js':3,'./planner-core.js':1,'./hub.js':3};const name=asset.split('?')[0];assert.equal(asset,name+'?v='+versions[name]);assert.ok(fs.existsSync(path.join(__dirname,asset.split('?')[0])))}
});
test('84 claves, 28 rutas y cuatro fuentes en inglés, sin cambios en estructura ni índices',()=>{
 const ids=bank.routes.flatMap(r=>r.questions.map(q=>q.id));assert.deepEqual(Object.keys(en.questions).sort(),ids.sort());assert.deepEqual(Object.keys(en.routes).sort(),bank.routes.map(r=>r.id).sort());assert.equal(en.sources.length,bank.sources.length);
 for(const route of bank.routes){const [title,context,sequence]=en.routes[route.id];assert.ok(title&&context&&sequence.length===route.sequence.length&&sequence.every(x=>x));for(const q of route.questions){const [skill,stem,options,notes,study]=en.questions[q.id];assert.ok(skill&&stem&&study);assert.equal(options.length,4);assert.equal(new Set(options).size,4);assert.equal(notes.length,4);assert.ok(notes.every(Boolean));assert.ok(notes[q.key].startsWith('Correct:'));assert.equal(notes.filter(n=>n.startsWith('Correct:')).length,1);assert.notEqual(stem,q.stem);}}
});
for(const lang of ['es','en'])for(const route of bank.routes)test(lang+' '+route.id+' · tres preguntas, opciones, explicaciones y claves',()=>{
 const dom=open('rutas',lang);try{const d=dom.window.document;const card=[...d.querySelectorAll('#routeList .route')][bank.routes.indexOf(route)];assert.equal(card.querySelector('h3').textContent,lang==='en'?en.routes[route.id][0]:route.title);card.querySelector('button').click();
 for(const q of route.questions){const entry=lang==='en'?en.questions[q.id]:[q.skill,q.stem,q.options,q.notes,q.study];assert.equal(d.querySelector('#question-title').textContent,entry[1]+' (MathUNAL)');const labels=[...d.querySelectorAll('.option')];labels.forEach((l,i)=>assert.equal(l.querySelectorAll('span')[1].textContent,entry[2][i]));assert.equal(d.querySelector('progress').getAttribute('aria-label'),lang==='en'?'Questions answered':'Preguntas respondidas');
 answer(dom,q.key);assert.equal(state(dom).questionResults[q.id].correct,true);assert.equal(d.querySelectorAll('.option.correct').length,1);assert.equal(d.querySelector('.option.correct input').value,String(q.key));labels.forEach((l,i)=>assert.ok(l.querySelector('.opt-note').textContent.endsWith(entry[3][i])));assert.ok(d.querySelector('.feedback').textContent.includes(entry[4]));next(d)}
 assert.equal(d.querySelector('.result-stat').textContent,'3 / 3');assert.equal(state(dom).latest[route.id].correct,3);
 }finally{dom.window.close()}
});
test('Cambio ES/EN en una respuesta sin enviar y después de enviar; conserva estado y resultado',()=>{
 const dom=open();try{const d=dom.window.document;click(d,'#routeList button');click(d,'input[name="answer"][value="0"]');const before=state(dom);switchLang(d,'en');assert.equal(d.documentElement.lang,'en-US');assert.equal(d.querySelector('input[name="answer"]:checked').value,'0');assert.deepEqual(state(dom),before);
 click(d,'#practiceContent form button[type=submit]');const answered=state(dom);assert.equal(d.querySelector('.feedback strong').textContent,'Correct!');switchLang(d,'es');assert.equal(d.querySelector('.feedback strong').textContent,'¡Correcto!');assert.deepEqual(state(dom),answered);next(d);answer(dom,1);next(d);answer(dom,2);next(d);const completed=state(dom);switchLang(d,'en');assert.equal(d.querySelector('.result-stat').textContent,'3 / 3');assert.equal(d.querySelector('#practiceContent h2').textContent,'Diagnostic complete');assert.deepEqual(state(dom),completed)
 }finally{dom.window.close()}
});
test('Filtro en inglés mantiene los valores internos; plan sin guardar conserva campos y localiza fecha/estado',()=>{
 const dom=open('rutas','en');try{const d=dom.window.document,w=dom.window;d.querySelector('#level').value='Universidad';d.querySelector('#level').dispatchEvent(new w.Event('change'));d.querySelector('#query').value='calculus';d.querySelector('#query').dispatchEvent(new w.Event('input'));assert.equal(d.querySelectorAll('#routeList .route').length,2);assert.equal(d.querySelector('#routeList h3').textContent,'Differential calculus');assert.equal(d.querySelector('#level option:checked').textContent,'University');switchLang(d,'es');assert.equal(d.querySelectorAll('#routeList .route').length,2);assert.equal(d.querySelector('#routeList h3').textContent,'Cálculo diferencial');switchLang(d,'en');
 click(d,'[data-screen=plan]');d.querySelector('#examName').value='Exam name';d.querySelector('#minutes-1').value='25';d.querySelector('#topicChoices input[value="un-cal"]').checked=true;switchLang(d,'es');assert.equal(d.querySelector('#examName').value,'Exam name');assert.equal(d.querySelector('#minutes-1').value,'25');assert.ok(d.querySelector('#topicChoices input[value="un-cal"]').checked);assert.match(d.querySelector('#weekdayFields').textContent,/Lunes/);switchLang(d,'en');assert.match(d.querySelector('#weekdayFields').textContent,/Monday/);assert.match(d.querySelector('#topicChoices').textContent,/Differential calculus/);plan(dom);assert.match(d.querySelector('#planSummary').textContent,/activities answered/);assert.match(d.querySelector('#planDays').textContent,/Practice schedule/);assert.ok(d.querySelector('#planSummary progress').getAttribute('aria-label').includes('Plan activities answered'));
 }finally{dom.window.close()}
});
for(const lang of ['es','en'])test(lang+' borrado explícito: cancelar conserva todo; confirmar borra plan, pausa e historial',()=>{
 const dom=open('rutas',lang);try{const d=dom.window.document,w=dom.window;plan(dom);click(d,'[data-screen=routes]');click(d,'#routeList button');answer(dom,1);click(d,'[data-screen=routes]');const before=state(dom);assert.ok(before.plan&&before.resume&&Object.keys(before.history).length);
 let prompt='';w.confirm=s=>{prompt=s;return false};click(d,'#reset');assert.deepEqual(state(dom),before);assert.match(prompt,lang==='en'?/study plan.*paused practice.*Cancel/:/plan de estudio.*práctica pausada.*Cancelar/);
 w.confirm=()=>true;click(d,'#reset');const after=state(dom);assert.equal(after.plan,null);assert.equal(after.resume,null);assert.deepEqual(after.history,{});assert.deepEqual(after.errors,{});assert.match(d.querySelector('#resetMessage').textContent,lang==='en'?/erased/:/Borraste/);assert.ok(d.querySelector('#resumePanel').hidden);
 }finally{dom.window.close()}
});
test('Quitar plan cancela sin pérdida y confirma conservando historial preexistente',()=>{
 const dom=open('plan','en');try{const d=dom.window.document,w=dom.window;plan(dom);
 click(d,'[data-screen=routes]');click(d,'#routeList button');answer(dom,1);click(d,'[data-screen=plan]');const before=state(dom);assert.ok(before.plan);assert.equal(before.resume.kind,'route');
 let prompt='';w.confirm=s=>{prompt=s;return false};click(d,'#clearPlan');assert.deepEqual(state(dom),before);assert.match(prompt,/this plan and its paused practice/);
 w.confirm=()=>true;click(d,'#clearPlan');let after=state(dom);assert.equal(after.plan,null);assert.deepEqual(after.resume,before.resume);assert.deepEqual(after.history,before.history);assert.deepEqual(after.errors,before.errors);
 }finally{dom.window.close()}
});
test('Today, review and sources switch without changing saved progress',()=>{
 const dom=open('hoy','en');try{const d=dom.window.document;assert.match(d.querySelector('#today h2').textContent,/Study at your own pace/);assert.ok(d.querySelector('#todayDate').textContent.includes(','));click(d,'#dailyStart');assert.match(d.querySelector('#question-title').textContent,/\(MathUNAL\)$/);const q=bank.routes.flatMap(r=>r.questions).find(q=>en.questions[q.id][1]+' (MathUNAL)'===d.querySelector('#question-title').textContent);answer(dom,(q.key+1)%4);click(d,'[data-screen=review]');assert.match(d.querySelector('#reviewList').textContent,/Incorrect attempts:/);click(d,'[data-screen=today]');assert.match([...d.querySelectorAll('#historyList li')].at(-1).title,/1 answer \(0 correct\)/);click(d,'[data-screen=review]');switchLang(d,'es');assert.match(d.querySelector('#reviewList').textContent,/Intentos incorrectos:/);click(d,'[data-screen=sources]');assert.match(d.querySelector('#sourceList').textContent,/Fuente oficial/);switchLang(d,'en');assert.match(d.querySelector('#sourceList').textContent,/Official source/);assert.equal(state(dom).errors[q.id].count,1);
 }finally{dom.window.close()}
});
console.log(JSON.stringify({passes:checks.length,checks},null,2));
