(function(){
'use strict';
const D=window.MULinearData,C=window.MULinearCore,L=window.BibliotecaLocale;
if(!D||!C||!L||!document.getElementById('practiceTopic'))return;
const $=id=>document.getElementById(id),T=(es,en)=>L.lang==='en'?en:es,copy=o=>o[L.lang==='en'?'en':'es'],byId=new Map(D.items.map(x=>[x.id,x])),topicBy=new Map(D.topics.map(x=>[x.id,x]));
const KEY='mu-algebra-lineal-practica:v1';let storage=true,state;
try{state=C.clean(JSON.parse(localStorage.getItem(KEY)),D.items)}catch{state=C.clean(null,D.items);storage=false}
let errorQueue=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));storage=true}catch{storage=false}};
const el=(name,cls,text)=>{const n=document.createElement(name);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
function group(){
 if(state.selected==='errors'){if(!errorQueue)errorQueue=D.items.filter(q=>state.answers[q.id]!==undefined&&state.answers[q.id]!==q.key).map(q=>q.id);return errorQueue.map(id=>byId.get(id)).filter(Boolean)}
 if(state.selected==='all')return D.items;
 return D.items.filter(x=>x.topic===state.selected);
}
function setTopic(t){state.selected=t;state.current=null;errorQueue=null;save();render(false)}
function status(txt){$('practiceStatus').textContent=txt||(!storage?T('No fue posible guardar. El avance puede perderse al recargar.','Could not save. Your progress may be lost on reload.'):'')}
function render(focus=false){
 const pool=group(),all=C.score(D.items,state),node=$('practiceQuestion');$('practiceTopic').value=state.selected;$('practiceProgress').value=all.answered;$('practiceStats').textContent=T(all.answered+' de '+all.total+' respondidas · '+all.correct+' correctas · '+all.wrong+' errores · '+all.skipped+' omitidas',all.answered+' of '+all.total+' answered · '+all.correct+' correct · '+all.wrong+' errors · '+all.skipped+' skipped');
 if(!pool.length){node.replaceChildren(el('p','linear-feedback',T('No tienes errores u omitidas para revisar. Elige otro tema para seguir practicando.','No errors or skipped items to review. Choose another topic to keep practicing.')));$('prevQ').disabled=$('nextQ').disabled=true;status();return}
 const index=Math.max(0,pool.findIndex(q=>q.id===state.current)),q=pool[index];state.current=q.id;save();
 $('prevQ').disabled=index===0;$('nextQ').disabled=index===pool.length-1;node.replaceChildren();
 const panel=el('div','linear-question');node.append(panel);
 const counter=el('p','muted',T('Pregunta '+(index+1)+' de '+pool.length,'Question '+(index+1)+' of '+pool.length)+' · '+copy(topicBy.get(q.topic).title));
 panel.append(counter);
 const form=el('form');form.id='answerForm';const groupEl=el('fieldset');const legend=el('legend',null,copy(q.stem)+' (MathUNAL)');legend.tabIndex=-1;groupEl.append(legend);
 const checked=Object.hasOwn(state.answers,q.id),picked=checked?state.answers[q.id]:state.pending[q.id];let selected=picked;
 const options=[...q.options.map((o,i)=>({value:i,caption:String.fromCharCode(65+i)+'. '+copy(o.text)})),{value:'skip',caption:T('Todavía no lo sé','I do not know yet')}];
 for(const o of options){
  const label=el('label','linear-option');const inp=el('input');inp.type='radio';inp.name='answer';inp.value=o.value;inp.id='answer-'+o.value;inp.checked=picked===o.value;inp.disabled=checked;
  inp.addEventListener('change',()=>{selected=o.value;state.pending[q.id]=selected;save();confirm.disabled=false;status()});
  label.append(inp,el('span',null,o.caption));groupEl.append(label);
 }
 form.append(groupEl);
 const confirm=el('button','button',T('Confirmar respuesta','Confirm answer'));confirm.type='submit';confirm.disabled=checked||selected===undefined;confirm.id='confirmAnswer';
 const row=el('div','linear-actions');row.append(confirm);form.append(row);panel.append(form);
 form.addEventListener('submit',e=>{e.preventDefault();if(checked||selected===undefined)return;state.answers[q.id]=selected;delete state.pending[q.id];save();render(false);const fb=$('questionFeedback');if(fb)fb.focus({preventScroll:true});});
 if(checked){
  confirm.hidden=true;
  const v=state.answers[q.id],ok=v===q.key,feedback=el('div','linear-feedback '+(ok?'good':'')+' linear-enter');feedback.id='questionFeedback';feedback.tabIndex=-1;feedback.setAttribute('role','status');const h=el('strong',null,ok?T('Correcta','Correct'):v==='skip'?T('Sin resolver','Unanswered'):T('Incorrecta','Incorrect'));feedback.append(h,el('p',null,T('Respuesta correcta: ','Correct answer: ')+String.fromCharCode(65+q.key)+'. '+copy(q.options[q.key].text)),el('p',null,copy(q.options[q.key].why)));
  const details=el('details');details.id='whyDetails';details.append(el('summary',null,T('Por qué las otras opciones no funcionan','Why the other options do not work')));const ol=el('ol');
  q.options.forEach((o,i)=>{const li=el('li');li.append(el('strong',null,String.fromCharCode(65+i)+'. '+copy(o.text)+' — '+(i===q.key?T('Correcta. ','Correct. '):T('Incorrecta. ','Incorrect. '))),document.createTextNode(copy(o.why)));ol.append(li)});details.append(ol);feedback.append(details);
  const retry=el('button','linear-alt',T('Intentar otra vez','Try again'));retry.type='button';retry.id='retryAnswer';retry.addEventListener('click',()=>{delete state.answers[q.id];delete state.pending[q.id];save();render(true)});feedback.append(retry);panel.append(feedback);
 }
 status();if(focus)legend.focus({preventScroll:true});
}
$('practiceTopic').addEventListener('change',e=>setTopic(e.target.value));
document.querySelectorAll('[data-practice-topic]').forEach(a=>a.addEventListener('click',()=>setTopic(a.dataset.practiceTopic)));
function go(delta){const pool=group(),i=pool.findIndex(x=>x.id===state.current),q=pool[i+delta];if(!q)return;state.current=q.id;save();render(true)}
$('prevQ').addEventListener('click',()=>go(-1));$('nextQ').addEventListener('click',()=>go(1));
$('resetQ').addEventListener('click',()=>{if(!confirm(T('¿Borrar todas las respuestas de Álgebra Lineal en este navegador?','Erase all Linear Algebra answers from this browser?')))return;state=C.clean(null,D.items);errorQueue=null;save();render();status(T('Se borró el avance de Álgebra Lineal. Tu otro progreso se conserva.','Linear Algebra progress was erased. Other progress is unchanged.'))});
document.addEventListener('biblioteca:language',()=>{const active=document.activeElement?.id,open=$('whyDetails')?.open;render();if(open&&$('whyDetails'))$('whyDetails').open=true;if(active&&$(active))$(active).focus({preventScroll:true})});
window.addEventListener('storage',e=>{if(e.key===KEY){try{state=C.clean(JSON.parse(e.newValue),D.items)}catch{state=C.clean(null,D.items)}errorQueue=null;render()}});
render();
})();
