const fs=require('fs'),assert=require('assert/strict'),{JSDOM}=require('jsdom');
const root=fs.existsSync('release/biblioteca/practica-v2.js')?'release/':'';
const js=fs.readFileSync(root+'biblioteca/practica-v2.js','utf8');
(async()=>{
for (const [k,n] of Object.entries({fisica:10,estadistica:8,quimica:6,materiales:5})){
  const dom=new JSDOM(fs.readFileSync(root+'biblioteca/'+k+'/index.html','utf8'),{runScripts:'outside-only',url:'https://mathunal.test/biblioteca/'+k+'/'});
  const w=dom.window,d=w.document; w.eval(js);const f=d.querySelector('form'),items=[...f.querySelectorAll('fieldset')],stat=d.querySelector('#quiz-score'),lvl=d.querySelector('#quiz-level');
  assert.equal(items.length,8);assert.equal(d.querySelectorAll('details').length,4);assert.equal(d.querySelectorAll('.resource').length,n);
  for(const i of items){const opts=[...i.querySelectorAll('input')];assert.equal(opts.length,4);assert.equal(new Set(opts.map(o=>o.closest('label').textContent.trim())).size,4);assert(opts.some(o=>o.value===i.dataset.answer));}
  // mixed all levels: one correct, one incorrect, 6 blank
  items[0].querySelector('input[value="'+items[0].dataset.answer+'"]').click();
  items[1].querySelector('input[value="'+((Number(items[1].dataset.answer)+1)%4)+'"]').click();
  f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.equal(stat.textContent,'1 correctas · 1 incorrectas · 6 sin responder de 8.');
  assert(items[0].querySelector('.feedback').textContent.startsWith('Correcta.'));assert(items[1].querySelector('.feedback').textContent.startsWith('Incorrecta.'));assert(items[2].querySelector('.feedback').textContent.startsWith('Sin responder.'));
  // filter, choose every school question correctly and verify only visible cards counted
  lvl.value='Colegio';lvl.dispatchEvent(new w.Event('change',{bubbles:true}));assert.equal(items.filter(i=>!i.hidden).length,4);
  items.filter(i=>!i.hidden).forEach(i=>i.querySelector('input[value="'+i.dataset.answer+'"]').click());
  f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.equal(stat.textContent,'4 correctas · 0 incorrectas · 0 sin responder de 4.');
  assert(items.filter(i=>i.hidden).every(i=>i.querySelector('.feedback').hidden));
  let printed=0;w.print=()=>printed++;d.querySelector('#quiz-print').click();assert.equal(printed,1);
  f.reset();await new Promise(r=>setTimeout(r,5));assert.equal(items.filter(i=>!i.hidden).length,8);assert.equal(f.querySelectorAll('input:checked').length,0);assert.equal(stat.textContent,'Aún no revisado.');
  console.log('PASS',k, '8 preguntas · conteo mixto · filtro · respuesta visible · impresión · reinicio');dom.window.close();
}
const hub=new JSDOM(fs.readFileSync(root+'biblioteca/index.html','utf8'));assert.equal(hub.window.document.querySelectorAll('.subject').length,4);assert(hub.window.document.body.textContent.includes('48 ejercicios'));hub.window.close();
const unis=new JSDOM(fs.readFileSync(root+'biblioteca/universidades/index.html','utf8'));assert.equal(unis.window.document.querySelectorAll('.resource').length,17);unis.window.close();console.log('PASS 48 ejercicios, 29 referencias, 17 instituciones');
})().catch(e=>{console.error(e);process.exit(1)});
