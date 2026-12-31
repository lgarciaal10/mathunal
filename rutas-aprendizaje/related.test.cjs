'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const bank=require('./bank.js'),H=require('./hub.js'),keys=Object.keys;
const expected={
em1:['teacher:pct'],em2:['teacher:lin'],em3:['lab:linear'],
ee1:['teacher:mean'],ee2:['teacher:median'],ee3:['teacher:prob'],
uc2:['teacher:der'],uc3:['teacher:der'],
um1:['lab:acceleration','teacher:mrua'],ue1:['lab:ohm','teacher:ohm'],uq1:['teacher:mol'],us1:['lab:binomial'],
ut1:['teacher:stress'],ut2:['teacher:young'],ut3:['lab:pores','teacher:dens'],xp2:['teacher:pct'],
'es-reac-2':['teacher:masspct'],'un-int-1':['teacher:intlin'],'un-int-2':['teacher:intlin'],'un-edo-2':['lab:growth'],
'un-termo-1':['lab:gas','teacher:idealgas'],'un-termo-3':['lab:heat','teacher:sensibleheat'],
'un-circ-1':['lab:ohm','teacher:seriesi'],'un-circ-2':['lab:ohm','teacher:seriesi'],'un-acid-1':['teacher:dilute'],
'un-normal-1':['lab:normal','teacher:zscore'],'un-normal-2':['lab:normal'],'un-normal-3':['lab:normal'],
'un-res-1':['teacher:young'],'un-res-2':['lab:expansion','teacher:thermalexp']
};
const tuple=item=>{const u=new URL(item.href,'https://mathunal.test');assert.equal(u.origin,'https://mathunal.test');assert.ok(item.es&&item.en);if(item.kind==='lab'){assert.equal(u.pathname,'/aprender-interactivo/');assert.deepEqual([...u.searchParams.keys()],['modelo','nivel']);assert.equal(u.searchParams.get('nivel'),'0');return 'lab:'+u.searchParams.get('modelo');}assert.equal(item.kind,'teacher');assert.equal(u.pathname,'/docentes/');assert.deepEqual([...u.searchParams.keys()],['plantilla']);return 'teacher:'+u.searchParams.get('plantilla')};
const signature=xs=>xs.map(tuple);
const chosen=arr=>['lab','teacher'].flatMap(k=>{const match=arr.find(x=>x.startsWith(k+':'));return match?[match]:[]});
let passes=0;const check=(title,fn)=>{fn();passes++;console.log('PASS',title)};
for(const r of bank.routes)for(const q of r.questions)check(q.id+' · strict topic link contract',()=>{assert.deepEqual(signature(H.relatedLinks(r.id,q.id)),expected[q.id]||[]);assert.equal(H.relatedLinks('invalid',q.id).length,0);assert.equal(H.relatedLinks(r.id,'absent').length,0)});
for(const r of bank.routes)check(r.id+' · maximum one link per tool on card',()=>{assert.deepEqual(signature(H.relatedLinks(r.id)),chosen(r.questions.flatMap(q=>expected[q.id]||[])))});
check('exact new lab and teacher IDs; no arbitrary links',()=>{const all=Object.values(expected).flat(),labs=new Set(all.filter(x=>x.startsWith('lab:'))),teachers=new Set(all.filter(x=>x.startsWith('teacher:')));assert.equal(labs.size,10);assert.equal(teachers.size,20);assert.equal(keys(expected).length,30);assert.equal(bank.routes.filter(r=>H.relatedLinks(r.id).length).length,17)});
check('result prioritizes errors and excludes questions not answered',()=>{const gas=H.lookup.get('un-termo-1'),heat=H.lookup.get('un-termo-3'),geom=H.lookup.get('es-geo-1');assert.deepEqual(signature(H.resultRelated([gas,heat,geom],[{id:gas.question.id,correct:true},{id:heat.question.id,correct:false}])),['lab:heat','teacher:sensibleheat']);assert.deepEqual(H.resultRelated([gas,heat,geom],[{id:geom.question.id,correct:true}]),[]);assert.deepEqual(signature(H.resultRelated([gas,heat],[{id:gas.question.id,correct:true}])),['lab:gas','teacher:idealgas'])});
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),scripts=['bank.js','bank-en.js','i18n.js','planner-core.js','hub.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8'));
const open=(lang,url='https://mathunal.test/rutas-aprendizaje/#rutas')=>{const dom=new JSDOM(html,{url,runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window;w.HTMLElement.prototype.scrollIntoView=function(){};w.localStorage.setItem('mu-lang',lang);w.confirm=()=>true;scripts.forEach(s=>w.eval(s));return dom};
const hrefs=(d,sel)=>[...d.querySelectorAll(sel)].map(a=>a.getAttribute('href'));
const expectedHrefs=items=>items.map(x=>x.href);
const state=dom=>JSON.parse(dom.window.localStorage.getItem('mathunal-learning-routes:v1'));
const answer=(d,key)=>{d.querySelector('input[value="'+key+'"]').click();d.querySelector('#practiceContent form button[type=submit]').click()};
const next=d=>d.querySelector('#practiceContent .action-row button[type=button]:not([hidden])').click();
for(const lang of ['es','en']){
 check(lang+' · all 28 cards and localized group labels',()=>{const dom=open(lang);try{const d=dom.window.document;const cards=[...d.querySelectorAll('#routeList .route')];assert.equal(cards.length,28);bank.routes.forEach((r,i)=>{const linked=H.relatedLinks(r.id);assert.deepEqual(hrefs(cards[i],'.related-link'),expectedHrefs(linked));assert.equal(cards[i].querySelectorAll('.related-resources').length,linked.length?1:0);if(linked.length){assert.equal(cards[i].querySelector('.related-resources').getAttribute('aria-label'),lang==='en'?'Related resources':'Recursos relacionados');for(const a of cards[i].querySelectorAll('.related-link'))assert.ok(a.textContent.startsWith(lang==='en'?(a.href.includes('modelo=')?'Lab: ':'Teacher workshop: '):(a.href.includes('modelo=')?'Laboratorio: ':'Taller docente: ')))}})}finally{dom.window.close()}});
 check(lang+' · feedback and result links, state and language continuity',()=>{const dom=open(lang,'https://mathunal.test/rutas-aprendizaje/?tema=un-termo#rutas');try{const d=dom.window.document,w=dom.window,r=bank.routes.find(r=>r.id==='un-termo'),gas=r.questions[0],work=r.questions[1],heat=r.questions[2];d.querySelector('#routeList button').click();assert.equal(d.querySelector('.question-related').hidden,true);answer(d,gas.key);assert.deepEqual(hrefs(d,'.question-related .related-link'),expectedHrefs(H.relatedLinks(r.id,gas.id)));const snapshot=state(dom);d.querySelector('.question-related a').addEventListener('click',ev=>ev.preventDefault(),{once:true});d.querySelector('.question-related a').click();assert.deepEqual(state(dom),snapshot);d.querySelector('[data-language="'+(lang==='es'?'en':'es')+'"]').click();assert.deepEqual(state(dom),snapshot);assert.equal(hrefs(d,'.question-related .related-link').length,2);next(d);answer(d,work.key);assert.equal(d.querySelector('.question-related').hidden,true);next(d);answer(d,(heat.key+1)%4);assert.deepEqual(hrefs(d,'.question-related .related-link'),expectedHrefs(H.relatedLinks(r.id,heat.id)));next(d);assert.deepEqual(hrefs(d,'#practiceContent .related-link'),expectedHrefs(H.relatedLinks(r.id,heat.id)));assert.equal(state(dom).latest[r.id].correct,2);assert.equal(state(dom).resume,null);assert.equal(Object.values(state(dom).history).reduce((n,x)=>n+x.total,0),3)}finally{dom.window.close()}});
}
console.log('TOTAL',passes);
