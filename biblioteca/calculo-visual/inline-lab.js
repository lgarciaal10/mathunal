/* Inline numeric scrubbing and exact editing. Stable pointer capture on the
   step container keeps the drag alive while its equations are reconstructed.
   All changes use existing model validation and redraw the real solution. */
window.MUInlineEquationLab=function(api){
'use strict';
const{M,T,E,fmt,tn,state,current,apply,$}=api,models=window.MUInlineModels;
const root=$('cv-steps'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let open=null,drag=null,frame=0,pending=null,until=0;const history={};
const signKey='s',enumKey=k=>k==='cut'||k==='h';
const textValue=(key,v)=>key===signKey?(v<0?'−':'+'):key==='h'?fmt(M.STEPS[v],4):key==='cut'?String(M.CUTS[v]):fmt(v,4);
const name=key=>T(...(models.common[key]||[key,key]));
function math(tex){const e=E('span','eq-symbol');if(window.katex){try{window.katex.render(tex,e,{displayMode:false,throwOnError:false,strict:'ignore',trust:false});return e}catch{}}e.textContent=tex;return e}
function symbols(tex){const out=[];if(tex.startsWith('^2')){const s=E('sup','eq-power','2');out.push(s);tex=tex.slice(2)}else if(tex.startsWith('^\\circ')){const s=E('sup','eq-power','°');out.push(s);tex=tex.slice(6)}if(tex)out.push(math(tex));return out}
function tokenId(station,line,i){return 'cv-eq-'+station+'-'+line+'-'+i}
function actualRange(id,key){const r=M.descriptors[id].limits[key].slice();if(id==='box'&&key==='x')r[1]=Math.min(state().a,state().b)/2;return r}
function info(){
 let n=$('cv-equation-status');if(!n){n=E('div','eq-live-status');n.id='cv-equation-status';n.setAttribute('role','status');n.setAttribute('aria-live','polite');root.parentNode.insertBefore(n,root)}
 return n
}
function announce(key,value){info().textContent=T('Actualizado: ','Updated: ')+name(key)+' = '+textValue(key,value)}
function highlight(key){if(motion.matches)return;for(const b of root.querySelectorAll('.eq-token[data-key="'+key+'"]'))b.animate([{boxShadow:'0 0 0 2px var(--acc-text)',backgroundColor:'var(--lay3)'},{boxShadow:'0 0 0 0 transparent',backgroundColor:'var(--adim)'}],{duration:220,easing:'ease-out'})}
function focusToken(id){const node=$(id);if(node)node.focus({preventScroll:true})}
function sameOpen(station,key){return open&&open.model===current()&&open.station===station&&open.key===key}
function editFocus(){const n=$('cv-eq-value');if(n)n.focus({preventScroll:true})}
function toggleEditor(station,key,token){open=sameOpen(station,key)?null:{model:current(),station,key,token};rerender();if(open)editFocus();else focusToken(token)}
function rerender(){api.redraw()}
function changeRecord(station,key,value,base=null){const id=current(),before={...state()},after=M.clean(id,{...before,[key]:value});if(JSON.stringify(after)===JSON.stringify(before))return false;if(station!==undefined&&station!==null){const original=base||before,prior=models.specs(id,M[id](original))[station];history[id]={station,key,before:original,after,previous:prior?.result||'',old:original[key]}}return true}
function commit(key,value,focus,animate=true,station=open?.station){const before=state()[key];if(changeRecord(station,key,value))apply(key,value);const actual=state()[key];if(actual!==before){announce(key,actual);if(animate)highlight(key)}if(focus)focus()}
function nextDelta(id,key,d){const[min,max,step]=actualRange(id,key);return Math.min(max,Math.max(min,Math.round((state()[key]+d*step-min)/step)*step+min))}
function editor(id,station){
 const key=open.key,[min,max,step]=actualRange(id,key),val=state()[key],zone=E('div','eq-editor');zone.id='cv-eq-editor';zone.setAttribute('role','group');zone.setAttribute('aria-label',T('Editar en esta ecuación: ','Edit in this equation: ')+name(key));
 const cap=E('label','eq-editor-label',name(key));cap.htmlFor='cv-eq-value';zone.append(cap);
 const row=E('div','eq-editor-row'),minus=E('button','eq-adjust','−'),plus=E('button','eq-adjust','+'),done=E('button','eq-done',T('Cerrar','Done'));
 minus.type=plus.type=done.type='button';minus.id='cv-eq-minus';plus.id='cv-eq-plus';done.id='cv-eq-done';
 minus.setAttribute('aria-label',T('Disminuir ','Decrease ')+name(key));plus.setAttribute('aria-label',T('Aumentar ','Increase ')+name(key));
 minus.disabled=val<=min+1e-9;plus.disabled=val>=max-1e-9;
 minus.addEventListener('click',()=>commit(key,nextDelta(id,key,-1),()=>{const n=$('cv-eq-minus');if(n&&!n.disabled)n.focus({preventScroll:true})}));plus.addEventListener('click',()=>commit(key,nextDelta(id,key,1),()=>{const n=$('cv-eq-plus');if(n&&!n.disabled)n.focus({preventScroll:true})}));
 let input;
 if(enumKey(key)){input=E('select','eq-value');for(let i=min;i<=max;i+=step){const opt=E('option',null,textValue(key,i));opt.value=i;input.append(opt)}input.value=val;input.addEventListener('change',()=>commit(key,+input.value,editFocus))}
 else{input=E('input','eq-value');input.type='number';input.inputMode='decimal';input.min=min;input.max=max;input.step=step;input.value=val;
  const set=()=>{const n=input.valueAsNumber;if(!Number.isFinite(n)){input.value=state()[key];return}commit(key,n,editFocus)};
  input.addEventListener('change',set);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(input.isConnected)set()}});
 }
 input.id='cv-eq-value';input.setAttribute('aria-label',T('Valor exacto de ','Exact value of ')+name(key));row.append(minus,input,plus,done);zone.append(row);
 done.addEventListener('click',()=>{const id=open.token;open=null;rerender();focusToken(id)});
 zone.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();const id=open.token;open=null;rerender();focusToken(id)}});
 const desc=enumKey(key)?T('Elige uno de los valores permitidos.','Choose one of the allowed values.'):T('Intervalo: ','Range: ')+fmt(min)+' – '+fmt(max)+' · '+T('paso ','step ')+fmt(step);zone.append(E('p','eq-editor-range',desc));return zone;
}
function chip(id,station,line,i,key){
 const b=E('button','eq-token');b.type='button';b.id=tokenId(station,line,i);b.dataset.key=key;b.dataset.station=station;b.dataset.model=id;
 b.dataset.value=String(state()[key]);b.dataset.kind=key===signKey?'sign':'number';b.append(math(key===signKey?(state()[key]<0?'-':'+'):key==='h'?tn(M.STEPS[state()[key]],4):key==='cut'?String(M.CUTS[state()[key]]):tn(state()[key],4)));
 b.setAttribute('aria-label',key===signKey?T('Cambiar signo. Actual: ','Flip sign. Current: ')+textValue(key,state()[key]):T('Editar ','Edit ')+name(key)+'. '+T('Valor ','Value ')+textValue(key,state()[key])+'. '+T('Arrastra horizontalmente, usa las flechas o pulsa para editar.','Drag horizontally, use arrow keys or tap to edit.'));
 if(key===signKey){b.setAttribute('aria-pressed',String(state()[key]>0));b.addEventListener('click',()=>{open=null;commit(key,-state()[key],()=>focusToken(b.id),true,station)})}
 else{b.setAttribute('aria-expanded',String(!!sameOpen(station,key)));b.addEventListener('click',e=>{if(e.detail!==0&&Date.now()<until)return;toggleEditor(station,key,b.id)});b.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(e.key)){e.preventDefault();const d=['ArrowRight','ArrowUp'].includes(e.key)?1:-1;commit(key,nextDelta(id,key,d),()=>focusToken(b.id),true,station)}})}
 return b;
}
function mount(id,container,shown){
 if(open&&open.model!==id)open=null;const specs=models.specs(id,M[id](state()));if(history[id]&&JSON.stringify(history[id].after)!==JSON.stringify(state()))delete history[id];
 for(const [j,s] of specs.entries()){const step=container.children[s.index];if(!step)continue;const frame=E('div','eq-lab');frame.id='cv-live-'+j;frame.dataset.station=j;frame.dataset.step=s.index+1;frame.setAttribute('role','group');frame.setAttribute('aria-label',T('Ecuación editable del paso ','Editable equation at step ')+(s.index+1));
  const hd=E('div','eq-lab-head');hd.append(E('span','eq-kicker',T('Ecuación viva','Live equation')),E('span','eq-hint',T('Arrastra las cifras ↔ · toca para editar','Drag numbers ↔ · tap to edit')));frame.append(hd);
  const lines=E('div','eq-lines');for(const [li,line] of s.lines.entries()){const r=E('div','eq-line');for(const [i,part] of line.entries()){if(part.k)r.append(chip(id,j,li,i,part.k));else r.append(...symbols(part.tex))}lines.append(r)}frame.append(lines);
  if(open&&open.model===id&&open.station===j&&shown>s.index&&Object.hasOwn(M.descriptors[id].limits,open.key))frame.append(editor(id,j));
  if(shown>s.index){const h=history[id];if(h?.station===j){const box=E('div','eq-comparison');box.id='cv-eq-comparison';box.setAttribute('aria-label',T('Comparación del último cambio','Comparison of last change'));box.setAttribute('role','group');const top=E('div','eq-comparison-top');top.append(E('span','eq-change',name(h.key)+': '+textValue(h.key,h.old)+' → '+textValue(h.key,state()[h.key])));const undo=E('button','eq-undo',T('Deshacer','Undo'));undo.type='button';undo.id='cv-eq-undo';undo.addEventListener('click',()=>{const before={...h.before};delete history[id];api.restore(before);info().textContent=T('Último cambio deshecho.','Last change undone.');const token=root.querySelector('.eq-lab[data-station="'+j+'"] .eq-token[data-key="'+h.key+'"]');token?.focus({preventScroll:true})});top.append(undo);box.append(top,E('span','eq-before-label',T('Antes','Before')),math(h.previous));frame.append(box)}const out=E('div','eq-result');out.append(E('span','eq-result-label',T('Valor actual','Live value')),math(s.result));frame.append(out,E('p','eq-note',T(s.noteEs,s.noteEn)))}
  // Place directly inside the same numbered step before the transposition workshop, if any.
  const wk=step.querySelector('.wk-panel');if(wk)step.insertBefore(frame,wk);else step.append(frame);
 }
}
function applyPending(){frame=0;if(!pending)return;const q=pending;pending=null;if(q.model!==current()||q.val===state()[q.key])return;if(changeRecord(q.station,q.key,q.val,q.base))apply(q.key,q.val)}
root.addEventListener('pointerdown',e=>{
 const b=e.target.closest('.eq-token[data-kind="number"]');if(!b||e.button!==0&&e.pointerType==='mouse')return;
 e.preventDefault();const id=current(),key=b.dataset.key,range=actualRange(id,key);drag={model:id,key,station:+b.dataset.station,token:b.id,start:e.clientX,initial:state()[key],range,base:{...state()},id:e.pointerId,dragged:false};until=Date.now()+1000;try{root.setPointerCapture(e.pointerId)}catch{}
});
root.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id||current()!==drag.model)return;const delta=e.clientX-drag.start;if(Math.abs(delta)>6)drag.dragged=true;if(!drag.dragged)return;const[min,max,step]=drag.range;const n=Math.min(max,Math.max(min,Math.round((drag.initial+Math.round(delta/12)*step-min)/step)*step+min));pending={model:drag.model,key:drag.key,val:n,station:drag.station,base:drag.base};if(!frame)frame=requestAnimationFrame(applyPending);
});
root.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;until=Date.now()+400;if(frame)cancelAnimationFrame(frame);frame=0;applyPending();if(current()!==d.model)return;
 if(d.dragged){announce(d.key,state()[d.key]);highlight(d.key);focusToken(d.token)}else toggleEditor(d.station,d.key,d.token);
});
root.addEventListener('pointercancel',e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;until=Date.now()+400;if(frame)cancelAnimationFrame(frame);frame=0;pending=null;if(current()===d.model&&state()[d.key]!==d.initial){delete history[d.model];api.restore(d.base);announce(d.key,d.initial)}});
root.addEventListener('lostpointercapture',e=>{if(drag&&e.pointerId===drag.id){const d=drag;drag=null;if(frame)cancelAnimationFrame(frame);frame=0;pending=null;if(current()===d.model&&state()[d.key]!==d.initial){delete history[d.model];api.restore(d.base);announce(d.key,d.initial)}}});
return{mount,close(){open=null},reset(id){if(open?.model===id)open=null;delete history[id]},jump(){const v=root.querySelector('.eq-lab:not([hidden])');if(v&&!v.closest('.cv-step').hidden){v.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});v.querySelector('.eq-token')?.focus({preventScroll:true})}}};
};
