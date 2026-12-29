const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
class LocalOnly extends ResourceLoader{
 fetch(url){const u=new URL(url);if(u.origin==='https://mathunal.com'&&u.pathname.startsWith('/docentes/')){const f=path.join(__dirname,u.pathname.slice('/docentes/'.length));if(fs.existsSync(f)&&fs.statSync(f).isFile())return Promise.resolve(fs.readFileSync(f))}return null;}
}
async function test(){
 for(const lang of ['es','en'])for(const theme of ['dark','gray','black','light']){
  const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
  const d=new JSDOM(fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),{url:'https://mathunal.com/docentes/',runScripts:'dangerously',resources:new LocalOnly(),pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.localStorage.setItem('mu-theme',theme);w.localStorage.setItem('mu-lang',lang);w.HTMLElement.prototype.scrollIntoView=function(){};w.HTMLFormElement.prototype.reportValidity=function(){return true}}});
  await new Promise(resolve=>d.window.addEventListener('load',resolve,{once:true}));
  const w=d.window,$=id=>w.document.getElementById(id),submit=id=>$(id).dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  assert.deepEqual(errors,[]);assert.equal(w.document.documentElement.dataset.theme,theme);assert.equal(w.document.documentElement.lang,lang==='en'?'en':'es-CO');
  const model=w.MUTeacherWorkspace,ids=()=>Array.from(model.fromLink($('share-url').value,w.location.href).items,x=>x[0]).sort().join(',');
  const initialIds=ids();
  $('variant').click();assert.equal($('seed').value,'2');assert.notEqual(ids(),initialIds);
  const oldLink='https://mathunal.com/docentes/#g=eyJ2IjoxLCJpdGVtcyI6W1siZGVyIiw0LDcsNl0sWyJtZWFuIiwyLDgsMTYsMTJdLFsicHJvYiIsMiwxMV0sWyJ2YXIiLDQsNyw5XSxbIm1yIiwxNiw5XSxbIm9obSIsMjAsN11dfQ';
  w.location.hash=new URL(oldLink).hash;await new Promise(r=>setTimeout(r,10));
  assert.equal($('practice').hidden,false);$('ans-0').value='55';submit('challenge');
  assert.match($('result-summary').textContent,lang==='en'?/1 of 6 correct/:/1 de 6 correctas/);
  // Open the legacy link by paste as well as by URL hash; the same existing answer remains valid.
  $('import-data').value=oldLink;submit('import');$('ans-0').value='55';submit('challenge');
  assert.match($('result-summary').textContent,lang==='en'?/1 of 6 correct/:/1 de 6 correctas/);
  w.document.querySelector('[data-view="teacher"]').click();
  $('catalog').value='classic';$('area').value='Matemáticas';$('level').value='Universidad';$('count').value='1';submit('generate');
  assert.ok($('sheet').textContent.includes(lang==='en'?'Let f(x)':'Sea f(x)'));
  const first=$('edit-list').querySelector('input');first.value=5;first.dispatchEvent(new w.Event('change',{bubbles:true}));
  const m=w.MUTeacherWorkspace,guide=m.fromLink($('share-url').value,w.location.href),answer=m.question(guide.items[0]).answer;
  assert.equal(guide.items[0][1],5);
  $('show-key').click();assert.match($('sheet').textContent,new RegExp(String(answer)));
  const select=$('edit-list').querySelector('select');select.value='mol';select.dispatchEvent(new w.Event('change',{bubbles:true}));
  assert.ok($('sheet').textContent.includes(lang==='en'?'M = ':'M = '));
  const [mol,vol]=$('edit-list').querySelectorAll('input');
  mol.value=3;mol.dispatchEvent(new w.Event('change',{bubbles:true}));vol.value=3;vol.dispatchEvent(new w.Event('change',{bubbles:true}));
  assert.match($('sheet').textContent,/3\/3 = 1 mol\/L/);
  mol.value=1;mol.dispatchEvent(new w.Event('change',{bubbles:true}));
  assert.match($('sheet').textContent,/1\/3 ≈ 0[.,]333333 mol\/L/);
  // Return to the original derivative guide with a known expected answer.
  submit('generate');
  const der=$('edit-list').querySelector('input');der.value=5;der.dispatchEvent(new w.Event('change',{bubbles:true}));
  $('show-student').click();assert.equal($('sheet').querySelector('.key-value'),null);
  $('open-practice').click();assert.equal($('practice').hidden,false);$('ans-0').value=String(answer);submit('challenge');
  assert.match($('result-summary').textContent,lang==='en'?/1 of 1 correct/:/1 de 1 correctas/);
  w.location.hash='g='+m.encode({v:1,items:[['lin',3,5,26]]});await new Promise(r=>setTimeout(r,10));assert.equal($('practice').hidden,false);$('ans-0').value='7';submit('challenge');assert.match($('result-summary').textContent,lang==='en'?/1 of 1 correct/:/1 de 1 correctas/);
  w.document.querySelector('[data-view="teacher"]').click();
  $('catalog').value='expanded';$('area').value='Materiales';$('level').value='Colegio';$('count').value='2';$('catalog').dispatchEvent(new w.Event('input',{bubbles:true}));submit('generate');
  const newGuide=m.fromLink($('share-url').value,w.location.href);assert.ok(newGuide.items.every(row=>row[0]==='plateweight'));
  $('show-student').click();const ref=m.reference(newGuide);assert.ok($('sheet').textContent.includes(ref));assert.equal($('sheet').querySelectorAll('.work-lines span').length,6);
  $('work-space').value='wide';$('work-space').dispatchEvent(new w.Event('change',{bubbles:true}));assert.equal($('sheet').querySelectorAll('.work-lines span').length,10);
  $('show-key').click();assert.ok($('sheet').textContent.includes(ref));assert.equal($('sheet').querySelectorAll('.key-value').length,2);assert.ok($('work-space').disabled);
  $('show-student').click();w.dispatchEvent(new w.Event('beforeprint'));assert.equal($('print-area').querySelectorAll('.key-value').length,0);assert.equal($('print-area').querySelectorAll('.work-lines span').length,10);
  const gray=w.document.querySelector('[data-theme-choice="gray"]');gray.click();assert.equal(w.localStorage.getItem('mu-theme'),'gray');assert.equal(w.document.documentElement.dataset.theme,'gray');
  assert.deepEqual(errors,[]);
  d.window.close();console.log('PASS DOM',lang,theme,'generator, variant topics, legacy link/hash, exact/rounded relations, edit, student/key, score, theme');
 }
}
test().catch(e=>{console.error(e);process.exitCode=1});
