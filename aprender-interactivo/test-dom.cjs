'use strict';
// Run with Node + jsdom 26.1.0. No network or account data is used.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const html=read('index.html');
for (const lang of ['es','en']) for(const theme of ['dark','gray','black','light']){
 const dom=new JSDOM(html,{runScripts:'outside-only',url:'https://mathunal.example/aprender-interactivo/'});
 const w=dom.window,d=w.document;
 d.documentElement.lang=lang;d.documentElement.dataset.theme=theme;
 w.localStorage.setItem('mu-lang',lang);w.localStorage.setItem('mu-theme',theme);
 for(const f of ['core.js','locale.js','app.js']) w.eval(read(f));
 const $=id=>d.getElementById(id),C=w.MUInteractive,key='mu-interactive-v26';
 const checkEvent=(el,event='change')=>el.dispatchEvent(new w.Event(event,{bubbles:true,cancelable:true}));
 assert.equal(d.documentElement.dataset.theme,theme);
 assert.equal($('language').textContent,lang==='en'?'Español':'English');
 for(const area of Object.keys(C.areas)) for(let level=0;level<3;level++){
  const b=d.querySelector('button[data-area="'+area+'"]');
  b.click();
  $('difficulty').value=String(level);checkEvent($('difficulty'));
  $('new').click();
  const state=JSON.parse(w.localStorage.getItem(key)),e=C.exercise(state.current),translated=w.MUPracticeLocale.exercise(state.current);
  assert.equal(state.current.area,area);assert.equal(state.current.level,level);
  assert.equal($('question').textContent,translated.title);
  assert.ok($('graphic').querySelector('svg'));
  assert.ok($('rounding').textContent.includes(e.precision.exact?(lang==='en'?'exact':'exacto'):String(e.precision.decimals)));
  if(e.answer!==0){$('answer').value=String(e.answer*1.2);checkEvent($('answer-form'),'submit');assert.equal($('feedback').dataset.status,'wrong');}
  $('hint').click();assert.equal($('steps-list').children[0].dataset.state,'done');
  $('answer').value=C.displayAnswer(e,lang);checkEvent($('answer-form'),'submit');
  assert.equal($('feedback').dataset.status,'correct');assert.ok($('grade').disabled);
  assert.equal($('final-result').querySelector('strong').textContent,C.displayAnswer(e,lang)+' '+translated.unit);
  assert.equal(JSON.parse(w.localStorage.getItem(key)).session.result,'correct');
 }
 const saved=JSON.parse(w.localStorage.getItem(key));
 assert.equal(saved.history.length,15);
 d.querySelector('.mu27-gear [data-theme=light]').click();assert.equal(d.documentElement.dataset.theme,'light');assert.equal(w.localStorage.getItem('mu-theme'),'light');
 for(const a of d.querySelectorAll('a[href]')) assert.ok(['/','#main','/#home','/#formulas','/#simulacros','/#diagnostico','/biblioteca/','/#materias','/#promedio','/#calendario','/aprender-interactivo/'].includes(a.getAttribute('href')),a.href);
 dom.window.close();
 console.log('PASS DOM: '+lang+'/'+theme+' (15 familias, estado, pistas, corrección y precisión)');
}
