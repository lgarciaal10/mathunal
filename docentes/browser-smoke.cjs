const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
class LocalOnly extends ResourceLoader{
 fetch(url){const u=new URL(url);if(u.origin==='https://test.example'&&u.pathname.startsWith('/docentes/')){const f=path.join(__dirname,u.pathname.slice('/docentes/'.length));if(fs.existsSync(f)&&fs.statSync(f).isFile())return Promise.resolve(fs.readFileSync(f))}return null;}
}
async function test(){
 for(const lang of ['es','en'])for(const theme of ['dark','gray','black','light']){
  const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
  const d=new JSDOM(fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),{url:'https://test.example/docentes/',runScripts:'dangerously',resources:new LocalOnly(),pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.localStorage.setItem('mu-theme',theme);w.localStorage.setItem('mu-lang',lang);w.HTMLElement.prototype.scrollIntoView=function(){};w.HTMLFormElement.prototype.reportValidity=function(){return true}}});
  await new Promise(resolve=>d.window.addEventListener('load',resolve,{once:true}));
  const w=d.window,$=id=>w.document.getElementById(id),submit=id=>$(id).dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  assert.deepEqual(errors,[]);assert.equal(w.document.documentElement.dataset.theme,theme);assert.equal(w.document.documentElement.lang,lang==='en'?'en':'es-CO');
  $('area').value='Matemáticas';$('level').value='Universidad';$('count').value='1';submit('generate');
  assert.ok($('sheet').textContent.includes(lang==='en'?'Let f(x)':'Sea f(x)'));
  const first=$('edit-list').querySelector('input');first.value=5;first.dispatchEvent(new w.Event('change',{bubbles:true}));
  const m=w.MUTeacherWorkspace,guide=m.fromLink($('share-url').value,w.location.href),answer=m.question(guide.items[0]).answer;
  assert.equal(guide.items[0][1],5);
  $('show-key').click();assert.match($('sheet').textContent,new RegExp(String(answer)));
  $('show-student').click();assert.equal($('sheet').querySelector('.key-value'),null);
  $('open-practice').click();assert.equal($('practice').hidden,false);$('ans-0').value=String(answer);submit('challenge');
  assert.match($('result-summary').textContent,lang==='en'?/1 of 1 correct/:/1 de 1 correctas/);
  w.location.hash='g='+m.encode({v:1,items:[['lin',3,5,26]]});await new Promise(r=>setTimeout(r,10));assert.equal($('practice').hidden,false);$('ans-0').value='7';submit('challenge');assert.match($('result-summary').textContent,lang==='en'?/1 of 1 correct/:/1 de 1 correctas/);
  const gray=w.document.querySelector('[data-theme-choice="gray"]');gray.click();assert.equal(w.localStorage.getItem('mu-theme'),'gray');assert.equal(w.document.documentElement.dataset.theme,'gray');
  assert.deepEqual(errors,[]);
  d.window.close();console.log('PASS DOM',lang,theme,'generator, edit, student/key, score, hash challenge, theme');
 }
}
test().catch(e=>{console.error(e);process.exitCode=1});
