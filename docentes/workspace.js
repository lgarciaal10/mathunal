(function(){
'use strict';
const M=window.MUTeacherWorkspace,$=id=>document.getElementById(id),{lang,t}=window.MULocale;
const en=lang==='en', tr=(es,eng)=>en?eng:es, qFor=row=>M.question(row,lang);
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=t(txt);if(cls)n.className=cls;return n};
const KEY='mu-docentes-parametros-v26', CK='mu-docentes-aporte-v26', base=new URL('./',location.href).href;
let guide=M.generate(), practice=guide, preview='student', view='teacher', undoGuide=null, openItem=0;
try{guide=M.validate(JSON.parse(localStorage.getItem(KEY)||'null'));practice=guide}catch{}
function getStore(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
function saveStore(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}}
function notify(text,canUndo=false){$('toast-text').textContent=t(text);$('undo').hidden=!canUndo;$('toast').hidden=false}
$('dismiss').onclick=()=>$('toast').hidden=true;
function updateGuide(next,note){
 try{const valid=M.validate(next);undoGuide=guide;guide=valid;const ok=saveStore(KEY,guide);renderTeacher();notify(t(note)+(ok?'':t(' No se pudo guardar en este navegador.')),true)}catch(e){notify(e.message);renderTeacher()}
}
$('undo').onclick=()=>{if(!undoGuide)return;guide=undoGuide;undoGuide=null;const ok=saveStore(KEY,guide);renderTeacher();notify(ok?'Cambio deshecho.':'Cambio deshecho para esta sesión.')};
function showView(v){view=v;document.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.view===v)));document.querySelectorAll('.screen').forEach(x=>x.hidden=x.id!==v)}
document.querySelectorAll('[data-view]').forEach(x=>x.onclick=()=>showView(x.dataset.view));
M.areas.forEach(area=>{const a=el('option',area),b=el('option',area);a.value=area;b.value=area;$('area').append(a);$('c-area').append(b)});
function settings(){return {catalog:$('catalog').value,area:$('area').value,level:$('level').value,count:Number($('count').value),seed:Number($('seed').value)}}
function renderScope(){
 const s=settings(),eligible=M.eligible(s).length, reps=Number.isInteger(s.count)&&s.count>eligible;
 $('scope-summary').textContent=eligible+(eligible===1?tr(' plantilla disponible',' template available'):tr(' plantillas disponibles',' templates available'))+(eligible===0?tr('. Cambia los filtros.','. Change the filters.'):reps?tr(' · Las familias se repiten en ciclos.',' · Families repeat in cycles.'):tr(' · Sin repetir familias en esta guía.',' · No repeated families in this worksheet.'));
 $('generate').querySelector('[type=submit]').disabled=eligible===0;$('variant').disabled=eligible===0;
}
for(const name of ['area','level','catalog','count'])$(name).addEventListener('input',renderScope);
renderScope();
function gen(variant=false){try{if(!$('generate').reportValidity())return;const s=settings();if(variant){s.seed=(s.seed+1)%1000000000;$('seed').value=s.seed}openItem=0;updateGuide(M.generate(s),variant?'Nueva variante creada.':'Guía generada.')}catch(e){notify(e.message)}}
$('generate').addEventListener('submit',e=>{e.preventDefault();gen()});$('variant').onclick=()=>gen(true);
function editTemplate(i,id){
 const t=M.byId.get(id);if(!t)return;const next=M.validate(guide);
 next.items[i]=[id,...t.params.map(p=>Math.floor((p.min+p.max)/2))];openItem=i;updateGuide(next,'Plantilla actualizada.');const field=$('edit-list').querySelector('[data-tpl="'+i+'"]');field?.focus();
}
function editParam(i,j,value,input){const next=M.validate(guide);const old=next.items[i][j+1];const n=value.trim()===''?NaN:Number(value);const p=M.byId.get(next.items[i][0]).params[j];if(!Number.isInteger(n)||n<p.min||n>p.max){input.value=old;notify(tr('Usa un entero entre '+p.min+' y '+p.max+'.','Enter an integer between '+p.min+' and '+p.max+'.'));return}if(n===old)return;next.items[i][j+1]=n;openItem=i;
 // Keep editing control focus and open row as the preview and share update in place.
 undoGuide=guide;guide=M.validate(next);const ok=saveStore(KEY,guide);renderPreview();renderShare();notify(t('Datos recalculados.')+(ok?'':t(' No se pudo guardar el cambio.')),true)
}
function renderRelated(id,body){
 const links=M.relatedResources(id);if(!links.length)return;
 const group=el('div',undefined,'related-study');group.append(el('p','Repasar este tema','hint'));
 for(const link of links){const a=el('a',link.kind==='route'?'Ruta de aprendizaje':'Laboratorio interactivo');a.href=link.href;
  a.setAttribute('aria-label',t(link.kind==='route'?'Ruta relacionada:':'Laboratorio relacionado:')+' '+M.labels(id,lang).title);group.append(a)}
 body.append(group);
}
function renderEditor(){
 $('editor-count').textContent=guide.items.length+(guide.items.length===1?tr(' ejercicio',' exercise'):tr(' ejercicios',' exercises'));
 const frag=document.createDocumentFragment();
 guide.items.forEach((row,i)=>{
 const t=M.byId.get(row[0]), details=el('details',undefined,'edit-row'),summary=el('summary');
 details.open=i===openItem;details.addEventListener('toggle',()=>{if(details.open)openItem=i});
 summary.append(el('span',String(i+1).padStart(2,'0'),'qno'),el('span',M.labels(t.id,lang).title));details.append(summary);
 const body=el('div',undefined,'edit-body'),l=el('label','Plantilla'),s=el('select');s.dataset.tpl=i;
 M.areas.forEach(area=>{const group=el('optgroup');group.label=window.MULocale.t(area);M.T.filter(t=>t.area===area).forEach(t=>{const o=el('option',M.labels(t.id,lang).title+' · '+t.level);o.textContent=M.labels(t.id,lang).title+' · '+window.MULocale.t(t.level);o.value=t.id;group.append(o)});s.append(group)});s.value=row[0];s.onchange=()=>editTemplate(i,s.value);l.append(s);body.append(l);
 const params=el('div',undefined,'params');
 t.params.forEach((p,j)=>{const label=el('label',M.labels(row[0],lang).params[j]),input=el('input'),hint=el('small',tr('Entre '+p.min+' y '+p.max,'Between '+p.min+' and '+p.max));
 input.type='number';input.inputMode='numeric';input.min=p.min;input.max=p.max;input.step='1';input.value=row[j+1];input.setAttribute('aria-label',tr('Ejercicio ','Exercise ')+(i+1)+': '+M.labels(row[0],lang).params[j]);input.addEventListener('change',()=>editParam(i,j,input.value,input));label.append(input,hint);params.append(label)});
 body.append(params);renderRelated(row[0],body);details.append(body);frag.append(details)});
 $('edit-list').replaceChildren(frag)
}
function sheetContent(d,key,container){const wrap=el('div');
 wrap.append(el('h4',key?'Clave docente · no distribuir':'Guía de práctica'),el('p','MathUNAL · '+d.items.length+(d.items.length===1?tr(' ejercicio original',' original exercise'):tr(' ejercicios originales',' original exercises'))));
 wrap.append(el('p',tr('Código de cotejo: ','Matching reference: ')+M.reference(d),'sheet-ref'));
 if(!key){const fields=el('div',undefined,'sheet-fields');for(const text of [tr('Nombre:','Name:'),tr('Fecha:','Date:')]){const field=el('span',text,'sheet-field');field.append(el('span',undefined,'field-blank'));fields.append(field)}wrap.append(fields)}
 wrap.append(el('p',key?'Respuestas y pasos de referencia. Verifica la clave antes de usar la guía en clase.':'Responde con procedimiento. Escribe la respuesta numérica y su unidad cuando aplique.'));
 const ol=el('ol');d.items.forEach(row=>{const q=qFor(row),li=el('li');
 li.append(el('p',q.stem+' (MathUNAL)'));if(key){li.append(el('strong',M.f(q.answer,lang)+(q.unit?' '+q.unit:''),'key-value'));const steps=el('ul',undefined,'steps');q.steps.forEach(s=>steps.append(el('li',s)));li.append(steps)}else{
 li.append(el('p',tr('Respuesta: __________________ ','Answer: __________________ ')+q.unit,'blank'),el('p',tr('Procedimiento:','Working:'),'blank work-heading'));
 const lines=el('div',undefined,'work-lines');lines.setAttribute('aria-hidden','true');const count={compact:1,standard:3,wide:5}[$('work-space').value]||3;
 for(let i=0;i<count;i++)lines.append(el('span'));li.append(lines);
 }
 ol.append(li)});wrap.append(ol);container.replaceChildren(wrap);return wrap;
}
function renderPreview(){const key=preview==='key';$('preview-title').textContent=t(key?'Clave docente':'Hoja de estudiantes');$('preview-label').textContent=t(key?'No distribuir':'Sin clave');$('show-student').setAttribute('aria-pressed',String(!key));$('show-key').setAttribute('aria-pressed',String(key));$('work-space').disabled=key;sheetContent(guide,key,$('sheet'));
 $('print').setAttribute('aria-label',t(key?'Imprimir clave docente':'Imprimir hoja de estudiantes'));
 $('download').setAttribute('aria-label',t(key?'Descargar clave docente HTML':'Descargar hoja de estudiantes HTML'));}
function renderShare(){$('share-url').value=M.share(guide,base)}
function renderTeacher(){renderEditor();renderPreview();renderShare()}
$('work-space').addEventListener('change',renderPreview);
$('show-student').onclick=()=>{preview='student';renderPreview()};$('show-key').onclick=()=>{preview='key';renderPreview()};
function preparePrint(){if(view==='contribution'){$('print-area').replaceChildren(el('p','Regresa a Crear guía para imprimir.'));return}sheetContent(view==='practice'?practice:guide,view==='teacher'&&preview==='key',$('print-area'))}
window.addEventListener('beforeprint',preparePrint);
$('print').onclick=()=>{preparePrint();window.print()};
function download(text,name,type){const blob=new Blob([text],{type}),url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
$('download').onclick=()=>{const box=el('div');sheetContent(guide,preview==='key',box);const key=preview==='key';const html='<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+t(key?'Clave docente':'Guía de práctica')+' · MathUNAL</title><style>body{font:11pt/1.5 system-ui,sans-serif;max-width:760px;padding:24px;margin:auto;color:#132648;}h4{font-size:20pt;margin:0 0 12px}li{margin-bottom:12px;break-inside:avoid}li p{margin:5px 0}.key-value{display:block}.blank{color:#444}ul.steps{margin-top:8px}.sheet-ref{font:10pt monospace;border-bottom:1px solid #aaa;padding-bottom:6pt}.work-lines span{display:block;height:18pt;border-bottom:1px solid #aaa}.work-heading{margin-bottom:0}.sheet-fields{margin:9pt 0;display:flex;flex-wrap:wrap;gap:10pt}.sheet-field{display:flex;align-items:baseline;gap:4pt;flex:1;min-width:120pt}.field-blank{flex:1;border-bottom:1px solid #aaa;min-width:60pt}@page{margin:16mm}@media print{body{padding:0}}</style></head><body>'+box.innerHTML+'</body></html>';
 download(html,'mathunal-'+(key?'clave-docente':'guia-estudiantes')+'.html','text/html;charset=utf-8');notify(key?'Archivo de clave solicitado. No distribuyas a estudiantes.':'Archivo de estudiantes solicitado.')};
async function copy(text,fallback){try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(text);notify('Enlace copiado.')}catch{if(fallback){fallback.value=text;fallback.focus();fallback.select();notify('Seleccioné el enlace. Copia con Ctrl+C o mantén pulsado.')}else notify('No se pudo copiar. Usa el campo de enlace en Crear guía.')}}
$('copy').onclick=()=>copy(M.share(guide,base),$('share-url'));
$('open-practice').onclick=()=>{practice=M.validate(guide);renderChallenge();showView('practice');$('practice').scrollIntoView({block:'start',behavior:'instant'})};
$('copy-practice').onclick=()=>copy(M.share(practice,base),$('import-data'));
$('import').addEventListener('submit',e=>{e.preventDefault();try{const d=M.fromLink($('import-data').value,base);practice=d;renderChallenge();$('import-data').value='';notify('Actividad abierta en este navegador.')}catch(e){notify(e.message)}});
function renderChallenge(){
 $('practice-count').textContent=practice.items.length+(practice.items.length===1?tr(' pregunta',' question'):tr(' preguntas',' questions'));$('challenge-id').textContent=t('Actividad local');$('result-summary').replaceChildren();const frag=document.createDocumentFragment();
 practice.items.forEach((item,i)=>{const q=qFor(item),wrap=el('div',undefined,'practice-q'),fs=el('fieldset'),legend=el('legend',(i+1)+'. '+q.title);
 fs.append(legend,el('p',q.stem+' (MathUNAL)'));const label=el('label',t('Valor numérico')+(q.unit?' ('+q.unit+')':''),'answer-wrap'),input=el('input');input.id='ans-'+i;input.type='text';input.inputMode='decimal';input.autocomplete='off';input.maxLength=50;input.setAttribute('aria-describedby','feed-'+i);label.append(input);fs.append(label);const feed=el('div',undefined,'feedback');feed.id='feed-'+i;feed.hidden=true;fs.append(feed);wrap.append(fs);frag.append(wrap)})
 $('challenge-list').replaceChildren(frag);
}
$('challenge').addEventListener('submit',e=>{e.preventDefault();let correct=0,answered=0,invalid=0;
 practice.items.forEach((item,i)=>{const x=$('ans-'+i),feed=$('feed-'+i),r=M.score(item,x.value),q=qFor(item);feed.hidden=false;feed.className='feedback';feed.replaceChildren();
 if(!r.valid){if(x.value.trim())invalid++;feed.append(el('strong',x.value.trim()?'Usa un valor numérico válido.':'Pendiente de respuesta.'));x.setAttribute('aria-invalid',String(!!x.value.trim()));return}
 x.removeAttribute('aria-invalid');answered++;if(r.correct)correct++;
 feed.classList.add(r.correct?'correct':'wrong');feed.append(el('strong',r.correct?'Correcto':'Revisa este procedimiento',r.correct?'good':'bad'),el('p',tr('Respuesta: ','Answer: ')+M.f(q.answer,lang)+(q.unit?' '+q.unit:'')));
 const ol=el('ol',undefined,'steps');q.steps.forEach(s=>ol.append(el('li',s)));feed.append(ol)
 });
 const result=$('result-summary');result.replaceChildren(el('strong',correct+tr(' de ',' of ')+practice.items.length+tr(' correctas',' correct')),el('p',answered+tr(' respondidas · ',' answered · ')+(practice.items.length-answered)+tr(' pendientes o inválidas',' pending or invalid')+(invalid?' ('+invalid+tr(' con formato inválido',' invalid format')+')':'')+tr('. Puedes revisar y volver a intentar.','. Review and try again.')));
 const meter=el('div',undefined,'meter');meter.setAttribute('role','progressbar');meter.setAttribute('aria-label',t('Preguntas correctas'));meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',String(practice.items.length));meter.setAttribute('aria-valuenow',String(correct));const fill=el('span');fill.style.width=(100*correct/practice.items.length)+'%';meter.append(fill);result.append(meter);result.focus();
});
$('reset-practice').onclick=()=>{renderChallenge();notify('Intento reiniciado.');$('ans-0')?.focus()};
function contributionInput(){return {area:$('c-area').value,level:$('c-level').value,stem:$('c-stem').value,answer:$('c-answer').value,explanation:$('c-explanation').value,original:$('c-original').checked}}
function contributionDraft(exportIt){
 try{if(!$('contrib-form').reportValidity())return;const c=M.contribution(contributionInput());if(exportIt){download(JSON.stringify(c,null,2),'mathunal-aporte-borrador.json','application/json');notify('Borrador descargado para revisión; no se envió.');$('contrib-state').textContent=t('Exportación local solicitada. Ningún aporte enviado.')}
 else {const ok=saveStore(CK,c);notify(ok?'Borrador guardado en este dispositivo.':'No se pudo guardar en este navegador. Puedes exportar.');$('contrib-state').textContent=t(ok?'Borrador guardado localmente. Ningún aporte enviado.':'No pudo guardarse el borrador.')}}
 catch(e){notify(e.message)}
}
$('contrib-form').addEventListener('submit',e=>{e.preventDefault();contributionDraft(false)});$('export-contrib').onclick=()=>contributionDraft(true);
const prev=getStore(CK);if(prev)try{const c=M.contribution({area:prev.area,level:prev.level,stem:prev.stem,answer:prev.answer,explanation:prev.explanation,original:prev.original});$('c-area').value=c.area;$('c-level').value=c.level;$('c-stem').value=c.stem;$('c-answer').value=c.answer;$('c-explanation').value=c.explanation;$('c-original').checked=c.original;$('contrib-state').textContent=t('Borrador local recuperado. Ningún aporte enviado.')}catch{}
let topicRequest=null;
function showTopicSuggestion(){
 topicRequest=M.requestedTemplate(location.search,location.hash);
 $('topic-suggestion').hidden=!topicRequest;
 $('topic-title').textContent=topicRequest?M.labels(topicRequest,lang).title:'';
}
function clearTopicSuggestion(){
 topicRequest=null;$('topic-suggestion').hidden=true;
 // Remove only this transient suggestion, keeping unrelated URL state.
 try{const u=new URL(location.href);u.searchParams.delete('plantilla');history.replaceState(history.state,'',u.href)}catch{}
}
$('topic-start').onclick=()=>{
 // Re-validate the live URL; #g always wins, even if changed since load.
 const id=M.requestedTemplate(location.search,location.hash);if(!id||id!==topicRequest){showTopicSuggestion();return}
 const t=M.byId.get(id),item=[id,...t.params.map(p=>Math.floor((p.min+p.max)/2))];
 openItem=0;updateGuide({v:1,items:[item]},'Guía sugerida creada.');
 $('area').value=t.area;$('level').value=t.level;$('count').value='1';$('catalog').value='expanded';renderScope();
 clearTopicSuggestion();$('edit-list').querySelector('summary')?.focus();
};
$('topic-dismiss').onclick=()=>{clearTopicSuggestion();$('area').focus()};
renderTeacher();renderChallenge();
function openSharedHash(){showTopicSuggestion();if(location.hash.startsWith('#g=')){try{practice=M.fromLink(location.hash,base);renderChallenge();showView('practice')}catch(e){notify(tr('No pude abrir la actividad: ','Unable to open activity: ')+t(e.message))}}}
openSharedHash();window.addEventListener('hashchange',openSharedHash);
// A valid initial invitation is a navigation destination, not acceptance.
// Wait briefly for the layout/fonts, then focus/scroll once. If the visitor
// begins interacting (or the URL changes), never steal their focus.
function revealInitialInvitation(){
 const id=M.requestedTemplate(location.search,location.hash);if(!id)return;
 let cancelled=false;const events=['pointerdown','keydown','wheel','touchstart'];
 const cancel=()=>{cancelled=true};
 events.forEach(name=>window.addEventListener(name,cancel,{capture:true,passive:true,once:true}));
 const finish=()=>{events.forEach(name=>window.removeEventListener(name,cancel,true));
  if(cancelled||document.visibilityState==='hidden'||M.requestedTemplate(location.search,location.hash)!==id||topicRequest!==id||$('topic-suggestion').hidden||view!=='teacher')return;
  if(document.activeElement!==document.body&&document.activeElement!==document.documentElement)return;
  // Instant movement for all visitors, including reduced-motion settings.
  $('topic-suggestion').scrollIntoView({block:'start',behavior:'instant'});
  $('topic-title').focus({preventScroll:true});
 };
 const ready=document.fonts?.ready||Promise.resolve();
 Promise.race([ready.catch(()=>{}),new Promise(resolve=>setTimeout(resolve,350))]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(finish)));
}
revealInitialInvitation();
})();
