const fs=require('fs'),assert=require('assert/strict'),{JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
// Optional dev dependency: jsdom@26.1.0. Run from repo root.
// All resources and HTTP requests are intercepted; no production calls.
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const en=fs.readFileSync('exam-en.json','utf8');
const errors=[];const network=[];const vc=new VirtualConsole();
vc.on('jsdomError',e=>errors.push(e.message));
vc.on('error',(...a)=>errors.push(a.map(String).join(' ')));
class OfflineLoader extends ResourceLoader {fetch(){return null;}}
const dom=new JSDOM(html,{url:'https://mathunal.test/',runScripts:'dangerously',resources:new OfflineLoader(),pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
 w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});
 w.IntersectionObserver=class{constructor(fn){this.fn=fn;}observe(e){this.fn([{target:e,isIntersecting:true,intersectionRatio:1}]);}unobserve(){}disconnect(){}};
 w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};
 w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
 w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({canvas:this,measureText:()=>({width:0}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,k)=>k in t?t[k]:(()=>{})});};
 w.fetch=async(url,opts={})=>{network.push({url:String(url),method:opts.method||'GET'});if(String(url).includes('exam-en.json'))return new Response(en,{status:200,headers:{'Content-Type':'application/json'}});return new Response('[]',{status:200,headers:{'Content-Type':'application/json'}});};
}});
const w=dom.window,d=w.document;
function wait(p,label,ms=5000){return new Promise((resolve,reject)=>{let end=Date.now()+ms;let id=setInterval(()=>{try{if(p()){clearInterval(id);resolve();}else if(Date.now()>end){clearInterval(id);reject(Error('timeout '+label));}}catch(e){clearInterval(id);reject(e)}},40)})}
const click=(match)=>{let el=[...d.querySelectorAll('button,a')].find(e=>match(e));assert(el,'control missing');el.click();return el};
(async()=>{
 try{
 await wait(()=>d.querySelectorAll('#mat-grid-uni .mc').length===12,'catalog');
 await wait(()=>d.querySelector('[data-mu-pdfs-n]')?.textContent==='365','catalog totals');
 assert.equal(d.querySelector('[data-mu-subjects-n]').textContent,'12');
 assert.equal(d.querySelector('[data-mu-materias]').textContent,'9');
 assert.equal(d.querySelector('[data-mu-linked-exams]').textContent,'153');
 assert(d.querySelector('#cal-tag').textContent.includes('2027-1S'));
 console.log('HOME: 365 links, 153 linked exams, 12 subjects, 9 subjects with exams, 2027 calendar label');
 w.location.hash='#materia?s=1000004';await wait(()=>d.querySelector('#mu-chips')?.textContent.includes('56 archivos'),'differential subject');
 assert(![...d.querySelectorAll('#mu-app .file-row, #mu-app .mu-file-row')].some(e=>e.textContent.includes('No disponible')));
 console.log('MATERIA: 56 linked files');
 w.location.hash='#diagnostico';await wait(()=>[...d.querySelectorAll('#mu-app .diag-mat-card')].some(b=>b.textContent.includes('Cálculo Diferencial')),'diagnostic');
 let sel=[...d.querySelectorAll('#mu-app .diag-mat-card')].find(b=>b.textContent.trim().includes('Cálculo Diferencial'));assert(sel);sel.click();
 let start=[...d.querySelectorAll('#mu-app button')].find(b=>b.textContent.includes('Empezar diagnóstico'));assert(start);start.click();
 await wait(()=>d.body.textContent.includes('Pregunta 1 de 6'),'diagnostic first question');
 for(let i=0;i<6;i++){
  const opts=d.querySelector('#diag-q-opts'),num=d.querySelector('#diag-num-input'),next=d.querySelector('#diag-next-btn');
  assert(next && next.disabled);
  if(opts.style.display!=='none'&&opts.querySelector('.diag-opt'))opts.querySelector('.diag-opt').click();
  else { num.value='0';num.dispatchEvent(new w.Event('input',{bubbles:true})); }
  assert(!next.disabled);next.click();
 }
 await wait(()=>d.querySelector('#diag-step-results')?.classList.contains('on')||d.querySelector('#diag-score-n')?.textContent.includes('%'),'diagnostic result');
 console.log('DIAGNÓSTICO: completed 6 questions; result',d.querySelector('#diag-score-n').textContent);
 w.location.hash='#simulacro';await wait(()=>d.querySelector('#sim-card-grid')||d.querySelector('.sc-card')||d.querySelector('.screen.active'),'simulator');
 console.log('SIMULADOR buttons',[...d.querySelectorAll('#mu-app button')].filter(b=>b.textContent.includes('Comenzar')).length);
 const scorePosts=()=>network.filter(x=>x.url.includes('/rest/v1/sim_attempt_scores')&&x.method==='POST').length;
 async function oneSim(){
  await wait(()=>[...d.querySelectorAll('#mu-app button')].some(b=>b.textContent.includes('Comenzar')&&b.parentElement.parentElement.textContent.includes('PARCIAL 1 · 2025-2')),'free exam card');
  const btn=[...d.querySelectorAll('#mu-app button')].find(b=>b.textContent.includes('Comenzar')&&b.parentElement.parentElement.textContent.includes('PARCIAL 1 · 2025-2'));
  btn.click();await wait(()=>d.getElementById('screen-intro')?.classList.contains('active'),'intro');
  d.getElementById('btn-start').click();await wait(()=>d.getElementById('screen-q')?.classList.contains('active'),'exam active');
  assert(Number.isFinite(w._timerSec));w._timerSec=1;
  await wait(()=>d.getElementById('screen-results')?.classList.contains('active'),'timer submit');
 }
 await oneSim();assert.equal(scorePosts(),1);
 w._finishExam();assert.equal(scorePosts(),1);
 console.log('SIMULADOR: mock expiry + repeated finish => 1 score write');
 w.location.hash='#home';await wait(()=>d.querySelector('[data-mu-pdfs-n]')?.textContent==='365','return home');
 w.location.hash='#simulacro';await oneSim();assert.equal(scorePosts(),2);
 console.log('SIMULADOR: second distinct attempt in same session => 2 writes');
 w.location.hash='#home';await wait(()=>d.querySelector('[data-mu-pdfs-n]')?.textContent==='365','return home for EN');
 const enBtn=[...d.querySelectorAll('#mu-app button')].find(b=>b.textContent.trim()==='EN');
 assert(enBtn);enBtn.click();await wait(()=>d.documentElement.lang==='en','language EN');
 assert(d.querySelector('#cal-tag').textContent.includes('2027-1S'));assert.equal(d.querySelector('[data-mu-pdfs-n]').textContent,'365');
 console.log('EN: language switched; calendar label and counters intact');
 console.log('Network calls intercepted',network.length, 'real network 0','jsdom/console messages',errors.slice(0,10));
 }catch(e){console.error('FAIL',e.message,'hash',w.location.hash,'body',d.querySelector('#mu-app').textContent.slice(0,1500),'buttons',[...d.querySelectorAll('#mu-app button')].map(b=>b.textContent.trim()).slice(0,35),'diagInit',typeof w.__diagInit,'errors',errors.slice(0,15));process.exitCode=1}
 finally{w.close();}
})();
