(()=>{'use strict';
const form=document.querySelector('#mu-mini-quiz');if(!form)return;
const locale=window.BibliotecaLocale;
const t=(es,en)=>locale?locale.t(es,en):es;
const items=Array.from(form.querySelectorAll('.quiz-item')),level=form.querySelector('#quiz-level'),score=form.querySelector('#quiz-score');
const explanations=new Map(items.map(i=>{const f=i.querySelector('.feedback');return [i,locale?locale.originalText(f):f.textContent]}));
const shown=()=>items.filter(i=>!i.hidden);
let state='initial';
function clearFeedback(i){i.classList.remove('right','wrong','omitted');const f=i.querySelector('.feedback');f.hidden=true;f.textContent=t(explanations.get(i));i.querySelectorAll('label').forEach(l=>l.classList.remove('answer-key'));}
function status(){score.textContent=state==='modified'?t('Respuestas modificadas. Vuelve a revisar.','Answers changed. Review again.'):t('Aún no revisado.','Not reviewed yet.')}
function clear(){items.forEach(clearFeedback);state='initial';status();}
level.addEventListener('change',()=>{items.forEach(i=>i.hidden=level.value!=='all'&&i.dataset.level!==level.value);clear();});
form.addEventListener('input',e=>{if(e.target.type==='radio'){clearFeedback(e.target.closest('.quiz-item'));state='modified';status();}});
function grade(){
 let correct=0,wrong=0,blank=0;
 shown().forEach(i=>{
  clearFeedback(i);const chosen=i.querySelector('input:checked'),ans=i.dataset.answer,feedback=i.querySelector('.feedback'),label=i.querySelector('input[value="'+ans+'"]').closest('label').querySelector('span').textContent;
  i.querySelectorAll('input').forEach(o=>{if(o.value===ans)o.closest('label').classList.add('answer-key');});
  if(!chosen){blank++;i.classList.add('omitted');}else if(chosen.value===ans){correct++;i.classList.add('right');}else{wrong++;i.classList.add('wrong');}
  feedback.textContent=(chosen?(chosen.value===ans?t('Correcta. ','Correct. '):t('Incorrecta. ','Incorrect. ')):t('Sin responder. ','Unanswered. '))+t('Respuesta: ','Answer: ')+label+'. '+t(explanations.get(i));
  feedback.hidden=false;
 });
 state='graded';score.textContent=t(correct+' correctas · '+wrong+' incorrectas · '+blank+' sin responder de '+shown().length+'.',correct+' correct · '+wrong+' incorrect · '+blank+' unanswered out of '+shown().length+'.');
}
form.addEventListener('submit',e=>{e.preventDefault();grade()});
form.addEventListener('reset',()=>{setTimeout(()=>{items.forEach(i=>i.hidden=false);clear()},0)});
form.querySelector('#quiz-print').addEventListener('click',()=>window.print());
document.addEventListener('biblioteca:language',()=>{if(state==='graded'){grade()}else{for(const i of items){const f=i.querySelector('.feedback');if(f.hidden)f.textContent=t(explanations.get(i));else{const chosen=i.querySelector('input:checked'),ans=i.dataset.answer,label=i.querySelector('input[value="'+ans+'"]').closest('label').querySelector('span').textContent;f.textContent=(chosen?(chosen.value===ans?t('Correcta. ','Correct. '):t('Incorrecta. ','Incorrect. ')):t('Sin responder. ','Unanswered. '))+t('Respuesta: ','Answer: ')+label+'. '+t(explanations.get(i));}}status()}});
})();
