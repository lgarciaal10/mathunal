// Ejecutar desde la raíz: node tests/trust-audit.cjs [index.html]
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
function decl(name, close) {
  const i = html.indexOf('var ' + name + ' = ');
  assert(i >= 0, name);
  const j = html.indexOf('\n' + close, i);
  assert(j >= 0, name);
  return html.slice(i, j + close.length + 1);
}
const fn1 = html.slice(html.indexOf('function muCatalogData(){'), html.indexOf('/* Mismas fuente-única-de-verdad'));
const fn2 = html.slice(html.indexOf('function muMateriasConContenido(){'), html.indexOf('/* ── GUÍA DE PRIMER USO DEL SIMULACRO'));
const x = {window:{}};
vm.createContext(x);
vm.runInContext(decl('SUBJECTS','];') + decl('MATS','};') + fn1 + fn2, x);
const linked = Object.values(x.MATS).flatMap(m => [...(m.free||[]), ...(m.premium||[])]).filter(f => typeof f.url==='string' && /^https?:\/\//i.test(f.url.trim()));
assert.equal(x.muTotalPdfs(),linked.length);
const subjects=x.SUBJECTS.filter(s=>x.muPdfsDeMateria(s.code)>0).length;
const withExams=x.SUBJECTS.filter(s=>[...x.muAvailableFiles(s.code,'free'),...x.muAvailableFiles(s.code,'premium')].some(f=>f.type==='parcial')).length;
assert.equal(x.muCatalogCountSubjects(),subjects);
assert.equal(x.muMateriasConContenido(),withExams);
const before=x.muPdfsDeMateria('1000004');
x.MATS['1000004'].free.push({type:'parcial',name:'Synthetic QA',sem:'2027-1',url:'https://example.test/test.pdf'},{type:'parcial',name:'Synthetic missing'});
assert.equal(x.muPdfsDeMateria('1000004'),before+1);
assert.equal(x.muTotalPdfs(),linked.length+1);
function el(attrs={}){return {textContent:'—',getAttribute:k=>attrs[k]||null};}
const elements={
 '[data-mu-pdfs]':[el({'data-mu-pdfs-suffix':' PDFs'})],
 '[data-mu-pdfs-n]':[el()],
 '[data-mu-subjects-n]':[el()],
 '[data-mu-linked-exams]':[el()],
 '[data-mu-pdfs-mat]':[el({'data-mu-pdfs-mat':'1000004','data-mu-pdfs-prefix':'□ ','data-mu-pdfs-suffix':' PDFs'})],
 '[data-mu-materias]':[el()]
};
x.muSyncCatalogCounts({querySelectorAll:q=>elements[q]||[]});
assert.equal(elements['[data-mu-pdfs]'][0].textContent,(linked.length+1)+' PDFs');
assert.equal(elements['[data-mu-pdfs-mat]'][0].textContent,'□ '+(before+1)+' PDFs');
assert.equal(elements['[data-mu-subjects-n]'][0].textContent,subjects);
assert.equal(elements['[data-mu-linked-exams]'][0].textContent,linked.filter(f=>f.type==='parcial').length+1);

function readBank(prefix) {
 const start=html.indexOf(prefix)+prefix.length;
 assert(start>=prefix.length);
 // EXAMS is one JSON line; SIM_NEW extends over lines and ends at a semicolon.
 if(prefix==='var EXAMS = '){
  const end=html.indexOf('\n',start);
  return JSON.parse(html.slice(start,end).trim().replace(/;$/,''));
 }
 // Extract balanced JSON object, respecting string escapes.
 let depth=0, quoted=false, esc=false;
 for(let i=start;i<html.length;i++){
  const c=html[i];
  if(quoted){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')quoted=false;continue;}
  if(c==='"')quoted=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0)return JSON.parse(html.slice(start,i+1));
 }
 throw Error('JSON bank not closed');
}
const ex=readBank('var EXAMS = ');
const sim=readBank(html.includes('var SIM_NEW = ')?'var SIM_NEW = ':'window.SIM_NEW = ');
const staticQuestions=Object.values(ex).flatMap(e=>e.preguntas||[]);
const newQuestions=Object.values(sim).flat();
for(const q of [...staticQuestions,...newQuestions]){
 if(Array.isArray(q.opciones)&&q.opciones.length){
  assert(Number.isInteger(q.correcta)&&q.correcta>=0&&q.correcta<q.opciones.length);
  assert.equal(new Set(q.opciones).size,q.opciones.length);
 }
 if(q.tipo==='numerica')assert(q.respuesta!==undefined && q.respuesta!==null);
}
assert.equal(ex.calcdif_p2.preguntas[3].correcta,0);
assert.equal(ex.calcvec_p2.preguntas[7].correcta,3);
assert(ex.calcvec_p1.preguntas[6].opciones[0].includes('-6'));
assert(ex.calcint_p1.preguntas[5].pasos.join(' ').includes('16\\pi/3'));
assert(!html.includes(".ri-ans::after{content:'✓ Solución disponible'"));
assert(html.includes("var c=window.CALENDARIO_ACADEMICO; return c?"));
console.log('OK:',linked.length,'PDFs con enlace;',subjects,'materias;',withExams,'con parciales;',staticQuestions.length,'entradas EXAMS y',newQuestions.length,'SIM_NEW (validación estructural, no corrección matemática exhaustiva).');
