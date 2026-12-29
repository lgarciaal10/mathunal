(function(){
'use strict';const C=globalThis.MUInteractive,B=globalThis.MULabConnections,$=id=>document.getElementById(id),KEY='mu-interactive-v26',L=globalThis.MUPracticeLocale,f=L.num,t=L.t;
L.applyStatic();
let s=C.fresh(),storage=true;
try{s=C.normalizeState(JSON.parse(localStorage.getItem(KEY)||'null'));}catch{storage=false}
if(!s.current){C.start(s,C.create('math',0));}
else if(!s.session)C.start(s,s.current);
let e=L.exercise(s.current),suggested=B.invitation(location.search);
function make(tag,txt,cls){const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(s));storage=true;}catch{storage=false;}
 $('storage-info').textContent=storage?t('Progreso guardado en este navegador, sin cuenta. Se conservan hasta 300 ejercicios distintos.',"Progress is saved in this browser, without an account. Up to 300 distinct exercises."):t('El almacenamiento local no está disponible; el avance se conserva únicamente mientras esta página siga abierta.',"Local storage is unavailable; progress lasts only while this page is open.");}
const themes=['dark','gray','black','light'],themeButtons=[...document.querySelectorAll('.mu27-gear button[data-theme]')];
function theme(value){const th=themes.includes(value)?value:'dark';document.documentElement.dataset.theme=th;for(const b of themeButtons)b.setAttribute('aria-pressed',String(b.dataset.theme===th));}
theme(document.documentElement.dataset.theme);
const gear=document.querySelector('.mu27-gear'),menu=document.querySelector('.mu27-menu');
for(const button of themeButtons)button.addEventListener('click',()=>{const th=button.dataset.theme;theme(th);try{localStorage.setItem('mu-theme',th)}catch{};gear.open=false;gear.querySelector('summary').focus();});
$('language').textContent=L.en()?'Español':'English';
$('language').onclick=()=>{try{localStorage.setItem('mu-lang',L.en()?'es':'en');location.reload()}catch{}};
for(const details of [gear,menu])details.addEventListener('toggle',()=>{if(details.open)(details===gear?menu:gear).open=false});
document.addEventListener('click',e=>{for(const d of [gear,menu])if(!d.contains(e.target))d.open=false;});
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const d of document.querySelectorAll('header details[open]')){d.open=false;d.querySelector('summary').focus()}});
window.addEventListener('storage',e=>{if(e.key==='mu-theme')theme(e.newValue)});
function setFeedback(t='',state=''){const node=$('feedback');if(node.textContent!==t)node.textContent=t;node.dataset.status=state;}
function change(c,note){stopTrace();C.start(s,c);e=L.exercise(c);$('answer').value='';setFeedback(note||'');render();save();}
const nav=$('areas');
Object.entries(C.areas).forEach(([area])=>{const o=L.area(area);const b=make('button',undefined);b.type='button';b.dataset.area=area;const icon=make('span',o.symbol,'area-symbol');icon.setAttribute('aria-hidden','true');b.append(icon,document.createTextNode(o.name));b.onclick=()=>{if(s.current.area!==area)change(C.create(area,s.current.level));};nav.append(b);});
let model=$('concept');
function conceptId(){return s.current.concept||'base';}
model.onchange=()=>change(C.create(s.current.area,s.current.level,Date.now()>>>0,model.value));
$('difficulty').onchange=()=>change(C.create(s.current.area,Number($('difficulty').value),Date.now()>>>0,conceptId()));
$('new').onclick=()=>change(C.create(s.current.area,s.current.level,(Date.now()+Math.floor(Math.random()*1000000))>>>0,conceptId()),t('Ejercicio nuevo. Los datos han cambiado.',"New exercise. The data have changed."));
$('reset').onclick=()=>{const c=C.create(s.current.area,s.current.level,s.current.seed,conceptId());change(c,t('Se restauraron los datos iniciales del ejercicio.',"The initial exercise data were restored."));};
function renderControls(){
 const controls=$('controls');controls.replaceChildren();
 for(const [key,label,min,max,step] of e.givens){
  const item=make('div',undefined,'control'),head=make('div',undefined,'control-head'),id='range-'+key,tag=make('label',label),precise=make('input');tag.htmlFor=id;precise.type='number';precise.className='parameter-value';precise.inputMode='decimal';precise.min=min;precise.max=max;precise.step=step;precise.value=s.current.p[key];precise.setAttribute('aria-label',label+t(' · valor exacto'," · exact value"));head.append(tag,precise);
  const input=make('input');input.type='range';input.id=id;input.min=min;input.max=max;input.step=step;input.value=s.current.p[key];input.setAttribute('aria-valuetext',f(s.current.p[key]));
  const ends=make('div',undefined,'range-ends');ends.setAttribute('aria-hidden','true');ends.append(make('span',f(min)),make('span',f(max)));item.append(head,input,ends);controls.append(item);
  function apply(n){if(n===s.current.p[key])return;const p={...s.current.p,[key]:n},c={...s.current,p};stopTrace();C.start(s,c);e=L.exercise(c);input.value=s.current.p[key];precise.value=s.current.p[key];input.setAttribute('aria-valuetext',f(s.current.p[key]));$('answer').value='';setFeedback(t('Datos modificados; prueba de nuevo.',"Data updated; try again."));renderProblem();renderSteps();renderVisual();renderInvitation();save();}
  input.addEventListener('input',()=>apply(Number(input.value)));
  precise.addEventListener('change',()=>{const n=precise.valueAsNumber;if(!precise.checkValidity()||!Number.isFinite(n)){precise.value=s.current.p[key];setFeedback(t('Usa un valor de ','Use a value from ')+f(min)+t(' a ',' to ')+f(max)+t(', en incrementos de ', ', in increments of ')+f(step)+t('. Se conservó el valor anterior.','. The previous value was kept.'),'invalid');return;}apply(n);});
 }
}
function roundingInstruction(p){
 const scale=p.decimals>=0?t(p.decimals+' '+(p.decimals===1?'decimal':'decimales'),p.decimals+' decimal '+(p.decimals===1?'place':'places')):t('al múltiplo de '+f(10**(-p.decimals))+' más cercano','to the nearest multiple of '+f(10**(-p.decimals)));
 return t('Redondea a 4 cifras significativas ('+scale+'); se acepta mayor precisión. Usa coma o punto decimal.','Round to 4 significant digits ('+scale+'); more precision is accepted. Use a decimal point or comma.');
}
function renderProblem(){ $('story').textContent=e.story;$('question').textContent=e.title;$('unit').textContent=e.unit;$('assumptions').textContent=e.assume;const p=e.precision;$('rounding').textContent=p.exact?t('Escribe el entero exacto (incluido cero). Usa coma o punto decimal, sin separador de miles.','Enter the exact integer (including zero). Use a decimal point or comma, no thousands separator.'):roundingInstruction(p);$('answer').readOnly=s.session.result!=='open';$('grade').disabled=s.session.result!=='open';}
const stepNames=[t('Identifica el concepto',"Identify the concept"),t('Aplica la relación',"Apply the relationship"),t('Sustituye las condiciones',"Substitute the values")];
function renderSteps(){
 const count=s.session.result==='open'?s.session.hints:3;
 $('step-count').textContent=count+t(' de 3'," of 3");const ol=$('steps-list');ol.replaceChildren();
 stepNames.forEach((title,i)=>{const li=make('li',undefined,'step-item'),done=i<count;li.dataset.state=done?'done':i===count?'current':'locked';if(i===count)li.setAttribute('aria-current','step');const n=make('span',String(i+1),'step-number');n.setAttribute('aria-hidden','true');const p=make('p',done?e.hints[i]:title+t(' · por descubrir'," · to discover"));li.append(n,p);ol.append(li);});
 $('hint').disabled=count>=3||s.session.result!=='open';$('hint').textContent=count===0?t('Mostrar primera pista',"Show first hint"):t('Mostrar siguiente pista',"Show next hint");$('reveal').disabled=s.session.result!=='open';
 const result=$('final-result');result.hidden=s.session.result==='open';result.replaceChildren();
 if(!result.hidden){result.append(make('div',s.session.result==='correct'?t('Resultado correcto',"Correct result"):t('Solución consultada',"Solution viewed")),make('strong',C.displayAnswer(e,L.en()?'en':'es')+' '+e.unit),make('p',e.error));}
}
$('hint').onclick=()=>{if(s.session.result==='open'&&s.session.hints<3){s.session.hints++;renderSteps();save();if($('hint').disabled)$('reveal').focus();}};
$('reveal').onclick=()=>{if(C.complete(s,e,'revealed')){s.session.hints=3;setFeedback(t('Solución consultada. Este intento no cuenta como resuelto.',"Solution viewed. This attempt does not count as solved."));renderSteps();renderProblem();renderVisual();renderProgress();save();$('final-result').tabIndex=-1;$('final-result').focus();}};
$('answer-form').addEventListener('submit',event=>{event.preventDefault();if(s.session.result!=='open')return;const g=C.grade(e,$('answer').value);if(!g.valid){setFeedback(t('Escribe solo un número finito, sin unidades; la unidad ya está indicada.',"Enter a finite number only; the unit is already shown."),'invalid');$('answer').focus();return;}s.session.tries=Math.min(9999,s.session.tries+1);if(g.correct){C.complete(s,e,'correct');setFeedback(t('¡Correcto! Compara el procedimiento para consolidar el concepto.',"Correct! Compare the steps to consolidate the concept."),'correct');renderProblem();renderSteps();renderVisual();renderProgress();$('final-result').tabIndex=-1;$('final-result').focus();}else{setFeedback(t('Aún no coincide. ',"Not quite. ")+e.error,'wrong');$('answer').focus();}save();});
function renderInvitation(){
 const card=$('invitation');card.hidden=!suggested;if(!suggested)return;
 const match=B.same(suggested,s.current),m=C.conceptOptions(suggested.area,L.en()?'en':'es').find(o=>o.id===suggested.concept);
 const level=L.en()?['Beginner','Intermediate','Advanced'][suggested.level]:C.levels[suggested.level];
 $('invitation-kicker').textContent=t('DESDE OTRO MÓDULO','FROM ANOTHER MODULE');
 $('invitation-heading').textContent=m.name+' · '+level;
 $('invitation-detail').textContent=match?t('Este modelo y nivel ya están abiertos. Continúa tu intento existente, sin reiniciarlo.','This model and level are already open. Continue your existing attempt without resetting it.'):s.session.result==='open'?t('Tu reto actual sigue intacto. Solo al iniciar el sugerido se sustituye el intento abierto; el historial completado no cambia.','Your current challenge is unchanged. Starting the suggested challenge replaces the open attempt only; completed history stays intact.'):t('Abre este reto cuando estés listo. Tu historial completado se conserva.','Open this challenge when ready. Your completed history stays intact.');
 $('invitation-start').textContent=match?t('Continuar este reto','Continue this challenge'):t('Iniciar reto sugerido','Start suggested challenge');
 $('invitation-dismiss').textContent=t('Ahora no','Not now');
}
function clearInvitation(){suggested=null;renderInvitation();}
$('invitation-start').onclick=()=>{
 if(!suggested)return;
 const target=suggested,match=B.same(target,s.current);clearInvitation();
 if(!match)change(C.create(target.area,target.level,Date.now()>>>0,target.concept),t('Reto sugerido abierto. Tu historial se conserva.','Suggested challenge opened. Your history is preserved.'));
 $('module-heading').focus();
};
$('invitation-dismiss').onclick=()=>{clearInvitation();$('concept').focus();};
function renderRelated(){
 const links=B.related(s.current.concept,s.current.level,L.en()?'en':'es'),card=$('related');
 card.hidden=!links.length;$('related-heading').textContent=t('Sigue con este concepto','Keep exploring this concept');
 $('related-links').replaceChildren(...links.map(link=>{const a=make('a',link.label);a.href=link.href;return a;}));
}
function renderProgress(){
 renderInvitation();
 const history=s.history,correct=history.filter(x=>x.result==='correct');$('totalSolved').textContent=correct.length;$('totalFirst').textContent=correct.filter(x=>x.first).length;
 const box=$('area-progress');box.replaceChildren();
 for(const area of Object.keys(C.areas)){const obj=L.area(area),rows=history.filter(x=>x.area===area),solved=rows.filter(x=>x.result==='correct').length,card=make('div',undefined,'progress-card');const head=make('span',obj.name),count=make('strong',solved+' / '+rows.length),m=make('meter');m.min=0;m.max=Math.max(rows.length,1);m.value=solved;m.setAttribute('aria-label',obj.name+': '+solved+t(' de '," of ")+rows.length+t(' completados correctamente'," completed correctly"));card.append(head,count,m,make('span',rows.length?t('resueltos de cerrados',"solved of completed"):t('Sin intentos cerrados',"No completed attempts")));box.append(card);}
}
const svgOpen=(label,desc)=>`<svg viewBox="0 0 440 254" role="img" aria-labelledby="fig-title fig-desc"><title id="fig-title">${label}</title><desc id="fig-desc">${desc}</desc>`;
const line=(x1,y1,x2,y2,c='axis')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;
const label=(x,y,t,anchor='middle',c='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" class="${c}">${t}</text>`;
const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="4.5" class="point"/>`;
function plot(cfg){
 const L=51,R=420,T=22,B=214,[xmin,xmax]=cfg.x,[ymin,ymax]=cfg.y,X=x=>L+(R-L)*(x-xmin)/(xmax-xmin),Y=y=>B-(B-T)*(y-ymin)/(ymax-ymin);
 let txt=svgOpen(cfg.title,cfg.description);txt+='<defs><clipPath id="plot-clip"><rect x="51" y="22" width="369" height="192"/></clipPath></defs>';
 const tick=(v,scale)=>f(v,Math.min(6,Math.max(0,2-Math.floor(Math.log10(Math.abs(scale))))));
 const ticksX=cfg.ticksX||Array.from({length:5},(_,i)=>xmin+(xmax-xmin)*i/4);
 for(const x of ticksX)txt+=line(X(x),T,X(x),B,'grid')+label(X(x),B+17,tick(x,(xmax-xmin)/4));
 for(let i=0;i<=4;i++){const y=ymin+(ymax-ymin)*i/4;txt+=line(L,Y(y),R,Y(y),'grid')+label(L-6,Y(y)+4,cfg.hideY?'':tick(y,(ymax-ymin)/4),'end');}
 txt+=line(L,B,R,B)+line(L,T,L,B)+label(R,246,cfg.xlabel,'end')+label(L,13,cfg.ylabel,'start');if(xmin<0&&xmax>0)txt+=line(X(0),T,X(0),B,'axis');if(ymin<0&&ymax>0)txt+=line(L,Y(0),R,Y(0),'axis');
 const path=(p,close=false)=>p.map(([x,y],i)=>(i?'L':'M')+X(x).toFixed(2)+','+Y(y).toFixed(2)).join(' ')+(close?' Z':'');
 txt+='<g clip-path="url(#plot-clip)">';for(const poly of cfg.areas||[])txt+=`<path d="${path(poly,true)}" class="zone"/>`;
 for(const points of cfg.lines||[])txt+=`<path d="${path(points)}" class="curve"/>`;
 for(const points of cfg.secondary||[])txt+=`<path d="${path(points)}" class="secondary-line"/>`;
 for(const [x,y] of cfg.points||[])txt+=dot(X(x),Y(y));if(cfg.trace)txt+='<g id="trace-marker" aria-hidden="true"><line id="trace-guide" class="trace-cursor" x1="0" x2="0" y1="22" y2="214"/><circle id="trace-dot" class="trace-point" cx="0" cy="0" r="5"/></g>';txt+='</g></svg>';return txt;
}
const range=(min,max,n,fn)=>Array.from({length:n+1},(_,i)=>{const t=min+(max-min)*i/n;return [t,fn(t)];});
// Trace playback is optional, user-initiated and cancelled on edits, hiding or motion preference.
const traceSlider=$('trace-position'),tracePlay=$('trace-play'),motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
let traceFrame=null,traceAt=0,traceGraph=null,traceBase=null;
function stopTrace(){if(traceFrame!==null&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(traceFrame);traceFrame=null;traceBase=null;tracePlay.textContent=t('Reproducir','Play');}
function setTrace(n){if(!traceGraph)return;
 const {trace:points,x:[xmin,xmax],y:[ymin,ymax]}=traceGraph;const pos=Math.max(0,Math.min(points.length-1,Math.round(n)));traceAt=pos;traceSlider.value=String(pos);
 const [x,y]=points[pos],X=51+369*(x-xmin)/(xmax-xmin),Y=214-192*(y-ymin)/(ymax-ymin);
 const dot=$('trace-dot'),guide=$('trace-guide');if(!dot||!guide)return;
 dot.setAttribute('cx',String(X));dot.setAttribute('cy',String(Y));guide.setAttribute('x1',String(X));guide.setAttribute('x2',String(X));
 const pc=Math.round(100*pos/Math.max(1,points.length-1)),done=s.session.result!=='open';
 $('trace-readout').textContent=done?traceGraph.xlabel+': '+f(x,4)+' · '+traceGraph.ylabel+': '+f(y,5):pc+'%';
 traceSlider.setAttribute('aria-valuetext',done?$('trace-readout').textContent:t('Recorrido: ','Trace: ')+pc+'%');
}
function configureTraceMotion(){tracePlay.hidden=!!motion?.matches||typeof requestAnimationFrame!=='function';$('trace-note').textContent=tracePlay.hidden?t('El movimiento reducido está activo. Usa las flechas o el tacto para mover el marcador.','Reduced motion is active. Use arrow keys or touch to move the marker.'):t('Mueve el marcador con las flechas o con el tacto. La reproducción es opcional.','Move the marker with arrow keys or touch. Playback is optional.');}
function prepareTrace(m){stopTrace();traceGraph=m?.trace?.length>1?m:null;
 $('trace').hidden=!traceGraph;configureTraceMotion();
 if(traceGraph){traceSlider.max=String(traceGraph.trace.length-1);setTrace(0);}
}
traceSlider.addEventListener('input',()=>{stopTrace();setTrace(Number(traceSlider.value));});
$('trace-reset').onclick=()=>{stopTrace();setTrace(0);};
tracePlay.onclick=()=>{if(!traceGraph||motion?.matches||typeof requestAnimationFrame!=='function')return;if(traceFrame!==null){stopTrace();return;}
 if(traceAt>=traceGraph.trace.length-1)setTrace(0);
 let start=traceAt;tracePlay.textContent=t('Pausar','Pause');
 const step=now=>{if(traceBase===null)traceBase=now;
  const next=Math.min(traceGraph.trace.length-1,start+(now-traceBase)/3600*(traceGraph.trace.length-1));
  setTrace(next);if(next>=traceGraph.trace.length-1){stopTrace();return;}traceFrame=requestAnimationFrame(step);
 };traceFrame=requestAnimationFrame(step);
};
motion?.addEventListener('change',()=>{if(motion.matches)stopTrace();configureTraceMotion();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTrace();});
window.addEventListener('pagehide',stopTrace);
function renderVisual(){
 const m=e.visual,done=s.session.result!=='open';let svg='',desc='';
 if(m.kind==='extension'){const cfg={...m,points:[...(m.points||[]),...(done&&m.point?[m.point]:[])]};desc=m.description+(done?t(' Puedes recorrer la gráfica y consultar valores aproximados.',' You can trace the graph and inspect approximate values.'):t(' Predice el resultado antes de consultar los valores numéricos del recorrido.',' Predict the result before inspecting numeric trace values.'));cfg.description=desc;svg=plot(cfg);}
 if(m.kind==='math'){
  const lo=Math.min(-4,m.point-2),hi=Math.max(5,m.point+2),pts=range(lo,hi,96,m.fn),values=pts.map(p=>p[1]),y0=Math.min(0,...values),y1=Math.max(0,...values),pad=Math.max(1,(y1-y0)*.08);
  let secondary=[],areas=[],points=[];
  if(m.level===2){const fill=range(0,m.point,40,m.fn);areas=[[[0,0],...fill,[m.point,0]]];}
  else{const x=m.point,y=m.fn(x);points=m.level===0||done?[[x,y]]:[];if(done){const sl=2*m.a*x+m.b;secondary=[[[lo,y+sl*(lo-x)],[hi,y+sl*(hi-x)]]];}}
  desc=m.level===2?t('La zona coloreada muestra la región entre la curva y el eje horizontal, incluyendo las partes bajo el eje.',"The shaded region lies between the curve and the horizontal axis, including areas below the axis."):m.level===1&&!done?t('La parábola muestra su punto extremo; busca el valor de x donde la tangente sería horizontal.',"The parabola has an extremum; find x where the tangent is horizontal."):done?t('La recta discontinua representa la tangente en el punto de interés.',"The dashed line is the tangent at the point of interest."):t('El punto marcado ubica el valor de x indicado. Predice la pendiente antes de ver la tangente.',"The marked point shows the given x. Predict the slope before seeing the tangent.");
  svg=plot({title:t('Gráfica de la función cuadrática',"Quadratic function graph"),description:desc,x:[lo,hi],y:[y0-pad,y1+pad],xlabel:'x',ylabel:'f(x)',lines:[pts],points,secondary,areas});}
 if(m.kind==='physics'){
  const end=m.reaction+m.t,maxT=Math.ceil(end*1.12),pts=[[0,m.v],[m.reaction,m.v],[end,0],[maxT,0]],areas=[[[0,0],[0,m.v],[m.reaction,m.v],[end,0]]];
  desc=t('La altura representa velocidad; el área coloreada bajo la curva representa distancia. ',"Height is velocity; shaded area under the curve is distance. ")+(m.reaction?t('La zona inicial es reacción a velocidad constante. ',"The initial region is reaction at constant velocity. "):'')+(done?t('El frenado dura ',"Braking lasts ")+f(m.t)+' s.':t('La velocidad cae linealmente a cero.',"Velocity falls linearly to zero."));
  svg=plot({title:t('Velocidad frente al tiempo',"Velocity versus time"),description:desc,x:[0,maxT],y:[0,Math.ceil(m.v*1.1)],xlabel:t('tiempo (s)',"time (s)"),ylabel:'v (m/s)',lines:[pts],areas,points:done?[[end,0]]:[]});
 }
 if(m.kind==='stats'){
  const lo=m.mu-4*m.sigma,hi=m.mu+4*m.sigma,nd=x=>Math.exp(-.5*((x-m.mu)/m.sigma)**2),inside=m.x>=lo&&m.x<=hi,marker=Math.max(lo,Math.min(hi,m.x));
  desc=t('Campana normal ilustrativa, centrada en la media de referencia. ',"Illustrative normal curve centered on the reference mean. ")+(inside?t('La línea discontinua ubica ',"The dashed line marks ")+(s.current.level===2?t('la media muestral',"the sample mean"):t('el valor observado',"the observed value"))+'.':t('El valor observado queda fuera del rango gráfico de cuatro desviaciones estándar; se indica en el borde.',"The observed value falls outside the plotted range of four standard deviations; it is marked at the boundary."))+(done?t(' La posición relativa se interpreta en la escala de desviaciones estándar.'," Relative position is interpreted in standard deviations."):'');
  svg=plot({title:t('Distribución normal de referencia',"Reference normal distribution"),description:desc,x:[lo,hi],y:[0,1.15],xlabel:t('valor',"value"),ylabel:t('densidad relativa',"relative density"),hideY:true,lines:[range(lo,hi,120,nd)],secondary:[[ [m.mu,0],[m.mu,1] ],[[marker,0],[marker,nd(marker)]]],points:inside?[[marker,nd(marker)]]:[]});
 }
 if(m.kind==='chemistry'){
  const max=Math.max(m.pre,m.post),h1=120*m.pre/max,h2=120*m.post/max;
  // Equal count of dots in both diagrams represents conserved solute, not actual molecule count.
  const dots=(x,h)=>Array.from({length:18},(_,i)=>{const col=i%6,row=Math.floor(i/6);return `<circle cx="${x+13+col*12}" cy="${197-h+(row+.5)*h/3}" r="${Math.min(2.3,h/8)}" class="point"/>`;}).join('');
  const tank=(x,h,txt,vol)=>`<rect x="${x}" y="66" width="100" height="132" rx="5" class="shape"/><rect x="${x+2}" y="${198-h}" width="96" height="${h-2>0?h-2:1}" class="accent-shape" opacity=".64"/>${dots(x,h)}`+label(x+50,53,txt)+label(x+50,224,vol);
  let beforeVol=s.current.level===1&&!done?t('V₁ por hallar',"Find V₁"):f(m.pre,2)+' mL',afterVol=s.current.level===2&&!done?t('V₂ por hallar',"Find V₂"):f(m.post,2)+' mL';
  desc=t('Los puntos representan la misma cantidad de soluto antes y después (esquema, no moléculas reales). El nivel de líquido cambia, por lo que cambia la concentración.',"Dots represent the same amount of solute before and after (schematic, not actual molecules). Liquid level changes, so concentration changes.");
  svg=svgOpen(t('Representación de la dilución',"Dilution representation"),desc)+tank(55,h1,t('Antes',"Before"),beforeVol)+tank(285,h2,t('Después',"After"),afterVol)+line(173,132,267,132,'secondary-line')+'<path d="M257 126L267 132L257 138" class="secondary-line"/>'+label(220,119,t('solvente',"solvent"))+label(220,150,t('soluto fijo',"fixed solute"))+'</svg>';
 }
 if(m.kind==='materials'){
  desc=t('Barra esquemática sometida a tracción; las flechas indican fuerzas opuestas. La sección transversal es constante. ',"Schematic bar under tension; arrows show opposing forces. Cross-section is constant. ")+(done&&s.current.level===2?t('El alargamiento calculado es ',"Calculated elongation is ")+C.displayAnswer(e,L.en()?'en':'es')+t(' mm; no se representa a escala.'," mm; not to scale."):t('La figura no representa deformaciones a escala.',"The figure does not show deformation to scale."));
  const force=Math.min(50,20+m.force),radius=16+((m.A-100)/300)*18;
  svg=svgOpen(t('Esquema de barra en tracción',"Bar under tension"),desc)+`<rect x="100" y="95" width="226" height="${radius*2}" rx="5" class="shape"/>`+line(100,95+radius,100-force,95+radius,'curve')+`<path d="M${110-force},${87+radius} L${100-force},${95+radius} L${110-force},${103+radius}" class="curve"/>`+line(326,95+radius,326+force,95+radius,'curve')+`<path d="M${316+force},${87+radius} L${326+force},${95+radius} L${316+force},${103+radius}" class="curve"/>`+label(100-force/2,79,f(m.force)+' kN')+label(326+force/2,79,f(m.force)+' kN')+line(100,180,326,180,'secondary-line')+line(100,171,100,189)+line(326,171,326,189)+label(213,201,s.current.level===2?'L = '+f(m.L)+' mm':t('Longitud de referencia',"Reference length"))+label(220,45,t('Área transversal: ',"Cross-sectional area: ")+f(m.A)+' mm²')+'</svg>';
 }
 $('graphic').innerHTML=svg;$('visual-description').textContent=desc;prepareTrace(m.kind==='extension'?m:null);
}
function render(){const area=L.area(s.current.area),opts=[{id:'base',name:area.label},...C.conceptOptions(s.current.area,L.en()?'en':'es')];
 if(model.dataset.area!==s.current.area){model.replaceChildren(...opts.map(o=>{const option=make('option',o.name);option.value=o.id;return option;}));model.dataset.area=s.current.area;}
 model.value=conceptId();$('module-area').textContent=area.name.toUpperCase();$('module-heading').textContent=e.conceptName||area.label;$('module-description').textContent=e.conceptDesc||area.desc;$('difficulty').value=s.current.level;nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.area===s.current.area)));renderProblem();renderSteps();renderControls();renderVisual();renderRelated();renderProgress();}
if(s.session.result==='correct')setFeedback(t('Último ejercicio resuelto. Puedes generar uno nuevo.',"Last exercise solved. You can generate a new one."),'correct');if(s.session.result==='revealed')setFeedback(t('Solución consultada. Genera otro ejercicio para comprobar lo aprendido.',"Solution viewed. Generate another exercise to check your understanding."));
render();save();
// Only the validated entry invitation can request this one initial focus/scroll.
// Subsequent changes, invalid links, and ordinary reloads do not move the page.
if(suggested&&typeof requestAnimationFrame==='function'){
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(!suggested||$('invitation').hidden)return;
  const active=document.activeElement;
  // Respect any control that the learner has already focused.
  if(active&&active!==document.body&&active!==document.documentElement)return;
  const card=$('invitation'),box=card.getBoundingClientRect(),header=document.querySelector('header');
  const top=Math.max(0,header?.getBoundingClientRect().bottom||0)+8,view=window.visualViewport?.height||window.innerHeight;
  $('invitation-heading').focus({preventScroll:true});
  if(box.top<top||box.bottom>view-8)card.scrollIntoView({block:'start',inline:'nearest',behavior:motion?.matches?'instant':'smooth'});
 }));
}
})();
