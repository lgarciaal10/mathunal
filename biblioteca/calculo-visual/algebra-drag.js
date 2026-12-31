/* Direct algebraic drag-and-drop: terms are actual KaTeX-rendered math,
   not sliders. Tap-select/tap-target and keyboard provide the same actions. */
window.MUAlgebraDrag=function(api){
'use strict';
const {M,T,E,$,state,current}=api,A=window.MUAlgebraMoves,R=window.MUAlgebraResult,root=$('cv-steps'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const records=new Map();let selected=null,drag=null,suppress=0;
motion.addEventListener?.('change',()=>{if(motion.matches)for(const e of root.querySelectorAll('.al-equation'))e.getAnimations().forEach(a=>a.cancel())});
const rules={
 swap:['Los sumandos cambian de lugar. La suma conserva su valor.','Addends swap places. The sum keeps its value.'],
 combine:['Se suman los coeficientes de los términos semejantes.','The coefficients of like terms are added.'],
 transpose:['El término pasa al otro miembro con el signo opuesto: se suma su opuesto a ambos lados.','The term crosses the equality with opposite sign: its additive inverse is added to both sides.'],
 distribute:['La exponencial multiplica cada sumando. Los exponentes de una misma base se suman.','The exponential multiplies every addend. Exponents of the same base are added.'],
 divideFactor:['Se dividen ambos miembros por la exponencial, que nunca es cero.','Both sides are divided by the exponential, which is never zero.'],
 divideCoefficient:['Se dividen ambos miembros por el coeficiente no nulo.','Both sides are divided by the nonzero coefficient.'],
 reduce:['Numerador y denominador se dividen por su factor común.','Numerator and denominator are divided by their common factor.']
};
const invalid={
 factorFirst:['Primero distribuye la exponencial o divide ambos miembros por ella.','First distribute the exponential or divide both sides by it.'],
 factorTarget:['Lleva la exponencial al paréntesis para distribuirla, o al otro miembro para dividir.','Drag the exponential to the parentheses to distribute, or to the other side to divide.'],
 ratioTarget:['No se pueden cancelar piezas de fracciones distintas. Arrastra sobre el numerador o denominador del mismo término.','Pieces of different fractions cannot cancel. Drag onto the numerator or denominator of the same term.'],
 irreducible:['La fracción ya es irreducible.','The fraction is already reduced.'],
 isolateFirst:['Aísla primero el término; solo entonces se puede dividir por su coeficiente no nulo.','Isolate the term first; only then divide by its nonzero coefficient.'],
 divideTarget:['Lleva el coeficiente al otro miembro para dividir ambos lados.','Move the coefficient to the opposite side to divide both sides.'],
 zero:['No se necesita trasladar un cero.','There is no need to move a zero.'],
 same:['Suelta sobre otro término o al otro lado de la igualdad.','Drop on another term or across the equality.'],
 unknown:['Esa transformación no está definida. La igualdad no cambió.','That transformation is not defined. The equality did not change.']
};
function math(tex){const el=E('span','al-tex');el.dataset.math=tex;try{window.katex.render(tex,el,{displayMode:false,throwOnError:true,strict:'ignore',trust:false})}catch{el.textContent=tex}return el}
const exp=x=>x===0?'':('e^{'+(x===1?'':x===-1?'-':x)+'t}');
function termTex(t,i=0,raw=false){
 const sign=t.n<0?'-':i?'+':'',n=Math.abs(t.n),vars=t.atom+exp(t.expnt);
 if(n===0)return i?'+0':'0';
 let numerator=(n===1&&vars&&t.d===1?'':n)+vars;
 return sign+(t.d!==1?'\\frac{'+numerator+'}{'+t.d+'}':numerator);
}
function tex(e){return ['L','R'].map(side=>{const z=e[side].map((t,i)=>termTex(t,i)).join('')||'0';return e.side===side&&e.factor?exp(e.factor)+'\\left('+z+'\\right)':z}).join('=')}
function piece(key,tex,kind='term',caption=''){
 const b=E('button','al-piece al-'+kind);b.type='button';b.dataset.alKey=key;b.dataset.alKind=kind;b.setAttribute('aria-label',caption||T('Mover término ','Move term ')+tex);b.setAttribute('aria-pressed','false');b.append(math(tex));return b
}
function side(el,e,s){
 const box=E('div','al-side');box.dataset.alTarget='side-'+s;box.setAttribute('role','group');box.setAttribute('aria-label',s==='L'?T('Miembro izquierdo','Left side'):T('Miembro derecho','Right side'));
 const shared=e.side===s&&e.factor;
 if(shared)box.append(piece('factor',exp(e.factor),'factor',T('Mover factor exponencial','Move exponential factor')));
 const list=E('div','al-sum');if(shared){list.dataset.alTarget='group';list.classList.add('al-group');list.append(math('('))}
 if(!e[s].length)list.append(math('0'));
 for(const [i,t] of e[s].entries()){
  const sign=t.n<0?'-':i?'+':'',n=Math.abs(t.n),vars=t.atom+exp(t.expnt);
  const row=E('span','al-term-wrap');
  // Keep an actual stacked fraction with two independently draggable parts.
  if(t.d!==1&&n!==0){
   if(sign)row.append(math(sign));
   const f=E('span','al-frac');
   f.append(piece(t.id,(n===1&&vars?'1':n)+vars,'numerator',T('Mover numerador o término fraccionario ','Move numerator or fractional term ')+termTex(t,i)),piece('den:'+t.id,String(t.d),'denominator',T('Mover denominador ','Move denominator ')+t.d));
   row.append(f);
  }else if(vars&&n!==0&&(n!==1||t.n<0)&&!shared&&e[s].filter(q=>q.n!==0).length===1){
   // A coefficient can be divided across only when the whole product is isolated.
   row.append(piece('coef:'+t.id,sign+(n===1?'1':n),'coefficient',T('Mover coeficiente ','Move coefficient ')+t.n),piece(t.id,vars,'term',T('Mover término completo ','Move entire term ')+termTex(t,i)));
  }else row.append(piece(t.id,termTex(t,i),'term'));
  list.append(row)
 }
 if(shared)list.append(math(')'));
 box.append(list);
 el.append(box);
}
function idFor(model,key){return model+'|'+key}
function specs(model){const r=M[model](state());return (model==='ode2'?['ode2-reduce','ode2']:[model]).map(k=>A.initial(k,r)).filter(Boolean)}
function record(model,e){const key=idFor(model,e.id),sig=JSON.stringify(state());let o=records.get(key);if(!o||o.sig!==sig){o={sig,initial:e,e,history:[],message:null,compareOpen:false,compareInitial:false};records.set(key,o);if(selected?.key===key)selected=null}return o}
function info(p,text){const v=p.querySelector('.al-status');if(v)v.textContent=text}
function clear(){selected=null;for(const p of root.querySelectorAll('.al-active'))p.classList.remove('al-active');for(const b of root.querySelectorAll('.al-side-target'))b.tabIndex=-1;for(const b of root.querySelectorAll('[data-al-key]'))b.setAttribute('aria-pressed','false');for(const a of root.querySelectorAll('.al-valid,.al-hover'))a.classList.remove('al-valid','al-hover')}
function mark(panel,key,source){
 clear();panel.classList.add('al-active');for(const b of panel.querySelectorAll('.al-side-target'))b.tabIndex=0;selected={key,source};const r=records.get(key);for(const b of panel.querySelectorAll('[data-al-key],[data-al-target]')){
  if(b.dataset.alKey===source)b.setAttribute('aria-pressed','true');
  const target=b.dataset.alKey||b.dataset.alTarget;if(target&&A.move(r.e,source,target).ok)b.classList.add('al-valid')
 }
 info(panel,T('Suelta sobre otro término, el paréntesis o el otro miembro.','Drop on another term, the parentheses or the other side.'));
}
function chosen(panel,target){
 const key=panel.dataset.alRecord,o=records.get(key);
 if(!selected||selected.key!==key)return;
 const from=selected.source;const v=A.move(o.e,from,target);clear();
 if(!v.ok){o.message={ok:false,txt:invalid[v.why]||invalid.unknown};paint(panel,o);return}
 o.history.push(o.e);if(o.history.length>30)o.history.shift();o.e=v.e;o.compareOpen=true;o.compareInitial=false;o.message={ok:true,txt:rules[v.rule],rule:v.rule};paint(panel,o);
 const eq=panel.querySelector('.al-equation');if(!motion.matches&&eq.animate)eq.animate([{opacity:.65,transform:'scale(.985)'},{opacity:1,transform:'scale(1)'}],{duration:250,easing:'cubic-bezier(.22,.61,.36,1)'});
 eq.focus({preventScroll:true});
}
function numeric(x){return x===null||!Number.isFinite(x)?'—':new Intl.NumberFormat(document.documentElement.lang==='en'?'en-US':'es-CO',{maximumFractionDigits:6,useGrouping:false}).format(Math.abs(x)<1e-11?0:x)}
function resultLabel(c,v){return v.kind==='finite'?c.label+'\\approx'+Number(v.value.toFixed(6)):T('Sin valor finito','No finite value')}
function resultCard(label,eq,value,c){const card=E('div','al-result-card');card.append(E('h4',null,label));const line=E('div','al-compare-formula');line.setAttribute('role','region');line.setAttribute('aria-label',label+': '+T('ecuación','equation'));line.tabIndex=0;line.append(math(tex(eq)));card.append(line);
 const sol=E('div','al-solved');sol.dataset.value=value.value===null?'none':String(value.value);if(value.kind==='finite')sol.append(math(resultLabel(c,value)));else sol.textContent=T('No hay valor finito','No finite value');card.append(sol);
 if(value.kind==='finite'){const sub=E('dl','al-substitution');for(const [name,x] of [[T('Miembro izq.','Left side'),value.left],[T('Miembro der.','Right side'),value.right],[T('Residuo (izq. − der.)','Residual (left − right)'),value.residual]]){const row=E('div');row.append(E('dt',null,name),E('dd',null,numeric(x)));sub.append(row)}card.append(sub)}
 return card
}
function resultComparison(p,o){
 // Rejected gestures change feedback, never the accepted comparison history.
 const model=current(),r=M[model](state()),c=R.context(o.e.id,r),lastBefore=o.history.at(-1),before=o.compareInitial?o.initial:lastBefore||o.initial,cmp=R.compare(before,o.e,c),section=E('div','al-verify');
 const top=E('div','al-result-head'),label=E('span','al-label',T('Resultado','Result')),val=E('div','al-live-answer');val.dataset.value=cmp.after.value===null?'none':String(cmp.after.value);if(cmp.after.kind==='finite')val.append(math(resultLabel(c,cmp.after)));else val.textContent=T('Tangente vertical · sin y′ finita','Vertical tangent · no finite y′');
 const summary=E('div','al-result-summary');summary.append(label,val);const toggle=E('button','cv-button al-compare-toggle',o.compareOpen?T('Ocultar comparación','Hide comparison'):T('Ver resultado y comparar','View result and compare'));toggle.type='button';toggle.dataset.alAction='compare';toggle.setAttribute('aria-expanded',String(o.compareOpen));toggle.setAttribute('aria-controls',p.id+'-comparison');top.append(summary,toggle);section.append(top);
 const content=E('div','al-compare-content');content.id=p.id+'-comparison';content.hidden=!o.compareOpen;content.setAttribute('role','region');content.setAttribute('aria-label',T('Resultado y comparación','Result and comparison'));
 const head=E('div','al-check-head'),check=E('span','al-check-state',cmp.ok?(c.vertical?T('Mismo caso vertical','Same vertical case'):T('Resultado conservado','Result preserved')):T('No se pudo confirmar numéricamente','Could not confirm numerically'));check.dataset.ok=String(cmp.ok);head.append(check);
 if(lastBefore){const base=E('button','cv-button al-baseline',o.compareInitial?T('Comparar último cambio','Compare last move'):T('Comparar con la original','Compare with original'));base.type='button';base.dataset.alAction='baseline';head.append(base)}
 content.append(head);
 if(c.argument)content.append(E('p','al-context',T('Evaluado en ','Evaluated at ')+c.argument+' = '+numeric(c.point)));
 else if(c.vertical)content.append(E('p','al-context',T('El coeficiente de y′ es cero y el término independiente no lo es: la tangente sigue siendo vertical.','The coefficient of y′ is zero while the constant is nonzero: the tangent remains vertical.')));
 else if(o.e.id==='implicit')content.append(E('p','al-context','P = ('+numeric(c.px)+', '+numeric(c.py)+')'));
 const grid=E('div','al-result-grid');grid.append(resultCard(o.compareInitial||!lastBefore?T('Original','Original'):T('Antes del último cambio','Before last move'),before,cmp.before,c),resultCard(T('Después · ecuación actual','After · current equation'),o.e,cmp.after,c));content.append(grid);
 const note=E('div','al-difference');note.append(E('span','al-label',T('Diferencia del resultado','Difference in result')),E('strong',null,cmp.delta===null?'—':(cmp.ok&&Math.abs(cmp.delta)<1e-11?'≈ 0':numeric(cmp.delta))));content.append(note);
 content.append(E('p','al-context',c.vertical?T('No se evalúa una pendiente infinita como un número.','An infinite slope is not evaluated as a number.'):T('Cada igualdad se resolvió por separado. Se sustituyó el valor del modelo para comprobar ambos miembros. Una transformación válida conserva la solución.','Each equality was solved independently. The model value was substituted to check both sides. A valid transformation preserves the solution.')));
 section.append(content);return section
}
function paint(p,o){
 const old=p.querySelector('.al-content');if(old)old.remove();const c=E('div','al-content'),eq=E('div','al-equation');eq.tabIndex=-1;eq.dataset.equality=tex(o.e);eq.setAttribute('role','group');eq.setAttribute('aria-label',T('Igualdad algebraica manipulable','Manipulable algebraic equality'));
 side(eq,o.e,'L');const equal=E('button','al-equals','=');equal.type='button';equal.dataset.alTarget='equal';equal.setAttribute('aria-label',T('Cruzar la igualdad','Cross the equality'));eq.append(equal);side(eq,o.e,'R');c.append(eq);const drops=E('div','al-droptargets');for(const s of ['L','R']){const target=E('button','al-side-target',s==='L'?T('← Miembro izquierdo','← Left side'):T('Miembro derecho →','Right side →'));target.type='button';target.tabIndex=-1;target.dataset.alTarget='side-'+s;target.setAttribute('aria-label',s==='L'?T('Soltar en miembro izquierdo','Drop on left side'):T('Soltar en miembro derecho','Drop on right side'));drops.append(target)}c.append(drops);
 const live=E('p','al-status',o.message?T(...o.message.txt):T('Arrastra una pieza de la fórmula a otra. Los destinos válidos se iluminan.','Drag a piece of the formula onto another. Valid destinations light up.'));live.setAttribute('role','status');live.setAttribute('aria-live','polite');if(o.message)live.dataset.ok=String(o.message.ok);c.append(live);
 const verify=resultComparison(p,o),details=verify.querySelector('.al-compare-content');c.append(verify);
 const tools=E('div','al-tools'),undo=E('button','cv-button',T('Deshacer','Undo')),reset=E('button','cv-button',T('Reiniciar','Reset'));undo.type=reset.type='button';undo.disabled=reset.disabled=!o.history.length;undo.dataset.alAction='undo';reset.dataset.alAction='reset';tools.append(undo,reset,E('span','al-equivalent',T('Mismo problema · misma solución','Same problem · same solution')));c.append(tools,details);p.insertBefore(c,p.querySelector('.al-reference'))
}
function mount(model,container,shown){
 cancel();const ss=specs(model);
 for(const e of ss){if(e.index>=shown)continue;const step=container.children[e.index];if(!step)continue;const o=record(model,e),p=E('section','al-panel');p.dataset.alRecord=idFor(model,e.id);p.id='cv-algebra-'+e.id;p.setAttribute('aria-label',T('Transforma la ecuación del paso ','Transform equation at step ')+(e.index+1));
 const hd=E('div','al-head');hd.append(E('span','eq-kicker',T('Álgebra por arrastre','Drag-to-transform algebra')),E('span','eq-hint',T('Mueve términos, no solo valores','Move terms, not just values')));p.append(hd);
 if(e.id==='taylor')p.append(E('p','al-context',T('P₂(x) es el polinomio de segundo orden del numerador.','P₂(x) is the second-order polynomial of the numerator.')));
 else if(e.id==='ode2'&&!M.ode2(state()).resonant)p.append(E('p','al-context',T('La particular está desarrollada en sumandos para poder agrupar los términos semejantes.','The particular solution is expanded into addends so like terms can be grouped.')));
 paint(p,o);
 // For the exact equation the user pointed to, the draggable equality is
 // the primary display. The original derivation and boundary data remain on demand.
 if(e.id==='ode2'){const original=step.querySelector('.cv-math');if(original){const ref=E('details','al-reference');ref.append(E('summary',null,T('Ver ecuación original y condiciones iniciales','View original equation and initial conditions')),original);p.append(ref)}}
 const after=step.querySelector('.eq-lab,.wk-panel');if(after)step.insertBefore(p,after);else step.append(p);
 }
}
function targetAt(x,y,panel){const el=document.elementFromPoint(x,y)?.closest('[data-al-key],[data-al-target]');return el&&panel.contains(el)?el:null}
function keyOf(el){return el?.dataset.alKey||el?.dataset.alTarget}
root.addEventListener('pointerdown',e=>{
 const term=e.target.closest('[data-al-key]');if(!term||e.pointerType==='mouse'&&e.button!==0)return;
 const panel=term.closest('.al-panel');if(!panel)return;drag={id:e.pointerId,panel,key:panel.dataset.alRecord,source:term.dataset.alKey,x:e.clientX,y:e.clientY,term,ghost:null,moved:false};try{root.setPointerCapture(e.pointerId)}catch{}
});
root.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;const d=drag;if(!d.panel.isConnected){cancel();return}
 if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>7){d.moved=true;mark(d.panel,d.key,d.source);const ghost=d.term.cloneNode(true);ghost.removeAttribute('id');ghost.removeAttribute('aria-label');ghost.setAttribute('aria-hidden','true');ghost.tabIndex=-1;ghost.classList.add('al-ghost');document.body.append(ghost);d.ghost=ghost}
 if(!d.moved)return;e.preventDefault();d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';for(const x of d.panel.querySelectorAll('.al-hover'))x.classList.remove('al-hover');const dest=targetAt(e.clientX,e.clientY,d.panel);if(dest)dest.classList.add('al-hover');
});
function cancel(){if(drag?.ghost)drag.ghost.remove();drag=null;clear()}
root.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(d.ghost)d.ghost.remove();
 if(!d.moved){suppress=Date.now()+450;activate(d.panel,d.term);return;}
 suppress=Date.now()+450;const target=targetAt(e.clientX,e.clientY,d.panel);if(target&&d.panel.isConnected)chosen(d.panel,keyOf(target));else clear();
});
root.addEventListener('pointercancel',cancel);root.addEventListener('lostpointercapture',()=>{if(drag)cancel()});
root.addEventListener('click',e=>{
 const panel=e.target.closest('.al-panel');if(!panel)return;if(Date.now()<suppress&&e.detail!==0&&e.target.closest('[data-al-key]')){e.preventDefault();return}
 const key=panel.dataset.alRecord,o=records.get(key),button=e.target.closest('[data-al-action]');if(button){clear();const action=button.dataset.alAction;
 if(action==='compare'||action==='baseline'){if(action==='compare')o.compareOpen=!o.compareOpen;else o.compareInitial=!o.compareInitial;paint(panel,o);panel.querySelector('[data-al-action="'+action+'"]')?.focus({preventScroll:true});return}
 if(action==='undo'&&o.history.length)o.e=o.history.pop();else if(action==='reset'){o.e=o.initial;o.history=[];o.compareOpen=false}o.message=null;o.compareInitial=false;paint(panel,o);panel.querySelector('.al-equation').focus({preventScroll:true});return}
 const target=e.target.closest('[data-al-key],[data-al-target]');if(target)activate(panel,target)
});
function activate(panel,target){const key=panel.dataset.alRecord,k=keyOf(target);
 if(selected?.key===key&&selected.source!==k){chosen(panel,k);return}
 if(target.dataset.alKey){if(selected?.key===key&&selected.source===k){clear();info(panel,T('Selección cancelada.','Selection cancelled.'))}else mark(panel,key,k)}
}
root.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected){const p=e.target.closest('.al-panel');clear();if(p)info(p,T('Selección cancelada.','Selection cancelled.'))}});
return {mount,reset(model){for(const key of records.keys())if(key.startsWith(model+'|'))records.delete(key);cancel()},close:cancel,jump(){const p=(current()==='ode2'?$('cv-algebra-ode2'):null)||root.querySelector('.al-panel');if(p){p.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});p.querySelector('.al-piece')?.focus({preventScroll:true})}}};
};
