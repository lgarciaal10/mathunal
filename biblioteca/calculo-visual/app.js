(function(){
'use strict';
const M=window.MUCalcVisualMath,L=window.BibliotecaLocale,$=id=>document.getElementById(id);
if(!M||!L||!$('cv-chart'))return;
const IDS=Object.keys(M.descriptors),KEY='mu-calculo-visual:v1',T=(es,en)=>L.lang==='en'?en:es;
let current='chain',states={},mistakes={},canSave=true;
try{const d=JSON.parse(localStorage.getItem(KEY));if(d?.v===1){if(IDS.includes(d.current))current=d.current;for(const id of IDS)states[id]=M.clean(id,d.states?.[id]);}}catch{canSave=false}
for(const id of IDS)states[id]=M.clean(id,states[id]);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({v:1,current,states}));canSave=true}catch{canSave=false}};
const E=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const fmt=(n,precision=4)=>{let s=new Intl.NumberFormat(L.lang==='en'?'en-US':'es-CO',{maximumFractionDigits:precision,useGrouping:false}).format(Object.is(n,-0)?0:n);return s.replace(/^-/, '−')};
const sym=(n)=>n<0?' − '+fmt(-n):' + '+fmt(n);
const factor=n=>n===1?'':fmt(n);
const sq=n=>n===1?'x²':fmt(n)+'x²';
const pair=(x,y)=>'('+fmt(x)+'; '+fmt(y)+')';
const delta=(x)=>x<0?'−':'+';
const N=(es,en)=>T(es,en);
const modelLabels={chain:['01 · Derivadas','01 · Derivatives'],optimization:['02 · Optimización','02 · Optimization'],area:['03 · Integrales','03 · Integrals'],limit:['04 · Límites','04 · Limits']};
const state=()=>states[current];
function setValue(id,value){states[current]=M.clean(current,{...state(),[id]:value});save();syncControls();render(false)}
const controls=$('cv-inputs');
function makeSlider(id,es,en,hintEs,hintEn,range){
 const wrap=E('div','cv-control'),head=E('div','cv-control-head'),lab=E('label',null,T(es,en)),out=E('output',null);
 lab.htmlFor='cv-'+id;out.id='cv-value-'+id;out.htmlFor='cv-'+id;head.append(lab,out);
 const inp=E('input');inp.type='range';inp.id='cv-'+id;inp.dataset.arg=id;const [min,max,step]=range||M.descriptors[current].limits[id];inp.min=min;inp.max=max;inp.step=step;inp.addEventListener('input',()=>setValue(id,Number(inp.value)));
 wrap.append(head,inp);
 if(hintEs){const hint=E('small',null,T(hintEs,hintEn));hint.id='cv-help-'+id;inp.setAttribute('aria-describedby',hint.id);wrap.append(hint)}
 return wrap;
}
function signControl(es,en,negEs,negEn,posEs,posEn){
 const field=E('div','cv-control'),label=E('div','cv-control-head',T(es,en)),row=E('div','cv-choice-row');
 label.id='cv-sign-label';row.setAttribute('role','group');row.setAttribute('aria-labelledby',label.id);
 for(const [v,l] of [[-1,T(negEs,negEn)],[1,T(posEs,posEn)]]){const b=E('button','cv-choice',l);b.type='button';b.dataset.sign=v;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>setValue('s',v));row.append(b)}
 field.append(label,row);return field;
}
function initControls(){
 controls.replaceChildren();const grid=E('div','cv-fields');controls.append(grid);
 const add=(...args)=>grid.append(makeSlider(...args));
 if(current==='chain'){add('a','Factor interior a','Inner factor a','Multiplica x antes de elevar al cuadrado.','Multiplies x before squaring.');add('b','Desplazamiento b','Shift b');grid.append(signControl('Signo dentro del paréntesis','Sign inside parentheses','− b','− b','+ b','+ b'));add('x','Punto de evaluación x₀','Evaluation point x₀')}
 if(current==='optimization'){add('p','Perímetro P (m)','Perimeter P (m)');add('x','Ancho x (m)','Width x (m)','El otro lado mide P/2 − x.','The other side is P/2 − x.',[0,state().p/2,.25])}
 if(current==='area'){add('c','Cruce con el eje c','Axis crossing c');add('l','Límite superior L','Upper bound L');grid.append(signControl('Orientación de la recta','Line orientation','−(x − c)','−(x − c)','x − c','x − c'))}
 if(current==='limit'){add('a','Valor al que te acercas a','Approach value a');grid.append(signControl('Signo del numerador','Numerator sign','x² − a²','x² − a²','x² + a²','x² + a²'));add('h','Distancia ε','Distance ε','Reduce la distancia a cero sin tocar x = a.','Reduce distance toward zero without reaching x = a.',[0,3,1])}
 syncControls();
}
function syncControls(){
 for(const inp of controls.querySelectorAll('input[data-arg]')){let id=inp.dataset.arg;if(current==='optimization'&&id==='x')inp.max=state().p/2;inp.value=state()[id];const value=current==='limit'&&id==='h'?M.STEPS[state().h]:state()[id];$('cv-value-'+id).textContent=fmt(value);inp.setAttribute('aria-valuetext',fmt(value));}
 for(const b of controls.querySelectorAll('[data-sign]'))b.setAttribute('aria-pressed',String(Number(b.dataset.sign)===state().s));
}
const svg=$('cv-chart'),NS='http://www.w3.org/2000/svg';let mapping=null,dragging=false;
function SN(tag,attrs={},txt){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(txt!==undefined)n.textContent=txt;return n}
function ticks(min,max,n=5){const raw=(max-min)/n,p=10**Math.floor(Math.log10(raw)),q=raw/p,step=(q<=1?1:q<=2?2:q<=5?5:10)*p,out=[];for(let v=Math.ceil((min-1e-9)/step)*step;v<=max+1e-9;v+=step)out.push(Math.abs(v)<1e-10?0:v);return out}
function plot(xmin,xmax,ymin,ymax,title){
 const X0=48,X1=464,Y0=18,Y1=278;const X=x=>X0+(x-xmin)/(xmax-xmin)*(X1-X0),Y=y=>Y1-(y-ymin)/(ymax-ymin)*(Y1-Y0);
 const screen=(x,y)=>[X(x),Y(y)], visible=(x,y)=>x>=xmin-1e-9&&x<=xmax+1e-9&&y>=ymin-1e-9&&y<=ymax+1e-9;
 svg.replaceChildren();svg.setAttribute('aria-label',title);const defs=SN('defs'),clip=SN('clipPath',{id:'cv-plot-clip'});clip.append(SN('rect',{x:X0,y:Y0,width:X1-X0,height:Y1-Y0}));defs.append(clip);svg.append(defs);
 const g=SN('g',{'clip-path':'url(#cv-plot-clip)'});svg.append(g);
 function line(x1,y1,x2,y2,cls){g.append(SN('line',{x1:X(x1),y1:Y(y1),x2:X(x2),y2:Y(y2),class:cls}))}
 for(const x of ticks(xmin,xmax)){line(x,ymin,x,ymax,'grid');svg.append(SN('text',{x:X(x),y:Y1+17,'text-anchor':'middle'},fmt(x,2)))}
 for(const y of ticks(ymin,ymax)){line(xmin,y,xmax,y,'grid');svg.append(SN('text',{x:X0-7,y:Y(y)+4,'text-anchor':'end'},fmt(y,2)))}
 if(ymin<=0&&ymax>=0)line(xmin,0,xmax,0,'axis');if(xmin<=0&&xmax>=0)line(0,ymin,0,ymax,'axis');
 svg.append(SN('text',{x:460,y:309,'text-anchor':'end'},'x'),SN('text',{x:13,y:14},'y'));
 function path(fn,a,b,cls){const points=[];for(let i=0;i<=160;i++){const x=a+(b-a)*i/160,y=fn(x);if(Number.isFinite(y))points.push([X(x),Y(Math.max(ymin-5*(ymax-ymin),Math.min(ymax+5*(ymax-ymin),y)))]);}if(points.length)g.append(SN('path',{d:points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' '),class:cls}))}
 function fill(fn,a,b,cls){if(b<=a)return;const pts=[[X(a),Y(0)]];for(let i=0;i<=50;i++){const x=a+(b-a)*i/50;pts.push([X(x),Y(fn(x))])}pts.push([X(b),Y(0)]);g.append(SN('polygon',{points:pts.map(p=>p.join(',')).join(' '),class:cls}))}
 function point(x,y,cls,handle=false){if(!visible(x,y))return;g.append(SN('circle',{cx:X(x),cy:Y(y),r:handle?8:cls==='wrong-dot'?3:5,class:cls,...(handle?{'data-drag':'true'}:{})}))}
 mapping={fromClient(clientX,clientY){const p=svg.createSVGPoint();p.x=clientX;p.y=clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return xmin+(q.x-X0)/(X1-X0)*(xmax-xmin)},screen,visible};
 return{line,path,fill,point};
}
let dragKey=null;
svg.addEventListener('pointerdown',ev=>{if(!ev.target.closest('[data-drag]'))return;ev.preventDefault();dragging=true;dragKey=current;try{svg.setPointerCapture(ev.pointerId)}catch{};});
svg.addEventListener('pointermove',ev=>{if(!dragging||dragKey!==current||!mapping)return;const x=mapping.fromClient(ev.clientX,ev.clientY);if(current==='chain'||current==='optimization')setValue('x',x);if(current==='area')setValue('l',x);if(current==='limit'){
 const distance=Math.max(.001,Math.abs(x-state().a));let j=0;for(let i=1;i<4;i++)if(Math.abs(Math.log(M.STEPS[i]/distance))<Math.abs(Math.log(M.STEPS[j]/distance)))j=i;setValue('h',j)
}});
for(const name of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(name,()=>{dragging=false;dragKey=null});
function legends(items){$('cv-legend').replaceChildren(...items.map(([cls,es,en])=>E('span','cv-key '+cls,T(es,en))))}
function result(formula,text,extra){const r=$('cv-result');r.replaceChildren(E('strong','cv-formula',formula),E('p',null,text));if(extra)r.append(E('p','muted',extra))}
function steps(items){const root=$('cv-steps');root.replaceChildren(...items.map(([head,formula,explain],i)=>{const row=E('article','cv-step'),v=E('div');row.append(E('span','cv-step-no',String(i+1).padStart(2,'0')),v);v.append(E('h3',null,head),E('p','cv-formula',formula),E('p',null,explain));return row}))}
function mistake(head,formula,explain){const n=$('cv-mistake');n.hidden=!mistakes[current];n.replaceChildren(E('h3',null,head),E('p','cv-formula',formula),E('p',null,explain))}
function text(title,stem,expr,hint){$('cv-kicker').textContent=T(...modelLabels[current])+' · (MathUNAL)';$('cv-title').textContent=title;$('cv-stem').textContent=stem;$('cv-expression').textContent=expr;$('cv-hint').textContent=hint+(canSave?'':' '+T('No se pudo guardar tu progreso local.','Local progress could not be saved.'))}
function renderChain(){
 const r=M.chain(state()),{a,b,s,x,u,y,slope,wrong,vertex}=r,inner=factor(a)+'x'+sym(s*b),show=mistakes.chain;
 text(T('¿Cuánto cambia la función en este punto?','How fast is the function changing here?'),T('Deriva f y encuentra la pendiente de la tangente en x₀. El factor interior no puede desaparecer.','Differentiate f and find the tangent slope at x₀. The inner factor cannot disappear.'),'f(x) = ('+inner+')²; x₀ = '+fmt(x),T('La línea verde es la verdadera tangente; prueba cambiar a o el signo.','The green line is the true tangent; try changing a or the sign.'));
 const f=t=>(a*t+s*b)**2,lo=Math.min(x-1.4,vertex-.45,-2),hi=Math.max(x+1.4,vertex+.45,2),top=Math.max(f(lo),f(hi),y,1)*1.12,low=Math.min(0,y+slope*(lo-x),y+slope*(hi-x),show?y+wrong*(lo-x):0,show?y+wrong*(hi-x):0)*.8;
 const g=plot(lo,hi,low,top,T('Parábola y tangentes; pendiente correcta '+fmt(slope),'Parabola and tangents; correct slope '+fmt(slope)));g.path(f,lo,hi,'curve');g.path(t=>y+slope*(t-x),lo,hi,'good');if(show)g.path(t=>y+wrong*(t-x),lo,hi,'wrong');g.line(x,low,x,y,'guide');g.point(x,y,'handle',true);
 legends([['','Función f','Function f'],['good','Tangente correcta','Correct tangent'],...(show?[['wrong','Tangente del error','Mistaken tangent']]:[])]);
 result("f′(x₀) = "+fmt(slope),T('Punto de contacto: ','Point of contact: ')+pair(x,y),T('Vértice de la parábola: x = ','Parabola vertex: x = ')+fmt(vertex));
 steps([[T('Identifica la función interior','Identify the inner function'),'u = '+inner+'; u′ = '+a,T('Deriva ax + b conservando el factor a.','Differentiate ax + b while keeping the factor a.')],[T('Aplica la regla de la cadena','Apply the chain rule'),"f′(x) = 2u·u′ = 2("+inner+")·"+a,T('Deriva el cuadrado respecto a u y multiplica por la derivada de u respecto a x.','Differentiate the square with respect to u and multiply by the derivative of u with respect to x.')],[T('Evalúa en el punto','Evaluate at the point'),"u(x₀) = "+fmt(u)+"; f′("+fmt(x)+") = 2·("+fmt(u)+")·"+a+" = "+fmt(slope),T('El signo de la pendiente indica si la parábola crece o decrece en ese punto.','The slope sign tells whether the parabola rises or falls at that point.')]]);
 mistake(T('Error típico: olvidar el factor interior','Common mistake: omit the inner factor'),T("f′ errónea = ","Mistaken f′ = ")+"2("+inner+") → "+fmt(wrong),a===1?T('Aquí a=1 y omitir el factor no cambia el resultado. Aumenta a para ver por qué la regla general lo necesita.','Here a=1 and omitting the factor does not change the result. Increase a to see why the general rule needs it.'):u===0?T('Ambas pendientes dan cero en el vértice, pero la regla equivocada falla fuera de este punto. Arrastra x₀.','Both slopes are zero at the vertex, but the mistaken rule fails away from it. Drag x₀.'):T('La pendiente equivocada omite multiplicar por '+a+'. La línea discontinua ya no es tangente.','The mistaken slope fails to multiply by '+a+'. The dashed line is no longer tangent.'));
}
function renderOptimization(){
 const r=M.optimization(state()),{p,x,half,other,area,vertex,maximum,derivative,wrong}=r,show=mistakes.optimization;
 text(T('Encuentra el rectángulo de mayor área','Find the rectangle with maximum area'),T('Un terreno rectangular tiene perímetro fijo P = '+fmt(p)+' m. Elige x y encuentra sus dimensiones de área máxima.','A rectangle has fixed perimeter P = '+fmt(p)+' m. Choose x and find the dimensions of maximum area.'),'2x + 2y = '+p+'; A(x) = '+fmt(half)+'x − x²',T('El punto naranja es tu elección; el verde marca el máximo real.','The orange point is your choice; green marks the true maximum.'));
 const f=t=>t*(half-t),lo=0,hi=half,top=maximum*1.23,g=plot(lo,hi,-maximum*.12,top,T('Área de un rectángulo según su ancho; máximo '+fmt(maximum),'Rectangle area vs width; maximum '+fmt(maximum)));
 g.path(f,lo,hi,'curve');g.path(t=>area+derivative*(t-x),lo,hi,'good');if(show)g.path(t=>area+wrong*(t-x),lo,hi,'wrong');g.line(vertex,0,vertex,maximum,'guide');g.point(vertex,maximum,'target');g.point(x,area,'handle',true);
 legends([['','Área A(x)','Area A(x)'],['good','Pendiente correcta','Correct slope'],...(show?[['wrong','Pendiente errónea','Mistaken slope']]:[])]);
 result(T('Máximo: ','Maximum: ')+fmt(maximum)+' m²',T('Tu rectángulo mide ','Your rectangle measures ')+fmt(x)+' × '+fmt(other)+' m; A = '+fmt(area)+' m²',T('Pendiente en x: ','Slope at x: ')+fmt(derivative));
 const v=$('cv-visual');v.classList.add('active');const box=E('div','cv-rect'),rect=E('span'),scale=84/half;rect.style.width=Math.max(2,x*scale)+'px';rect.style.height=Math.max(2,other*scale)+'px';box.append(rect);v.replaceChildren(box,E('p',null,T('Rectángulo a escala: ','Scaled rectangle: ')+fmt(x)+' × '+fmt(other)+' m'));
 steps([[T('Expresa el área con una variable','Express area with one variable'),'y = '+fmt(half)+' − x; A(x) = x('+fmt(half)+' − x)',T('El perímetro fijo enlaza las dos dimensiones.','The fixed perimeter links both dimensions.')],[T('Deriva y busca el punto crítico','Differentiate and find the critical point'),"A′(x) = "+fmt(half)+" − 2x; A′(x) = 0 ⇒ x = "+fmt(vertex),T('La derivada de −x² es −2x, no +2x.','The derivative of −x² is −2x, not +2x.')],[T('Comprueba que es un máximo','Check that it is a maximum'),"A″(x) = −2 < 0; A("+fmt(vertex)+") = "+fmt(maximum)+' m²',T('La parábola es cóncava hacia abajo. En ambos extremos el área es cero; el máximo ocurre con ambos lados iguales.','The parabola is concave down. At both endpoints the area is zero; the maximum occurs when both sides are equal.')]]);
 mistake(T('Error típico: cambiar −2x por +2x','Common mistake: change −2x to +2x'),T("A′ errónea = ","Mistaken A′ = ")+fmt(half)+" + 2x; "+T("en x actual: ","at current x: ")+fmt(wrong),T('Esa derivada es positiva en todo el intervalo permitido y te llevaría a escoger x = '+fmt(half)+' m, un rectángulo degenerado de área cero. El signo negativo crea el máximo interior.','That derivative is positive throughout the feasible interval and would lead you to choose x = '+fmt(half)+' m, a degenerate rectangle with zero area. The negative sign creates the interior maximum.'));
}
function renderArea(){
 const r=M.area(state()),{c,l,s,signed,geometric,left,right,cross}=r,show=mistakes.area,fx=x=>s*(x-c),fstr=(s<0?'−(':'')+'x'+(c===0?'':sym(-c))+(s<0?')':'');
 text(T('¿Área geométrica o integral con signo?','Geometric area or signed integral?'),T('Calcula la integral definida y el área geométrica entre la recta y el eje x, desde 0 hasta L.','Find the definite integral and geometric area between the line and x-axis, from 0 to L.'),'f(x) = '+fstr+';  ∫₀ᴸ f(x) dx, L = '+fmt(l),T('Mueve c o cambia el signo: observa las regiones sobre y bajo el eje.','Move c or flip the sign: watch the regions above and below the axis.'));
 const lo=Math.min(-.5,c-.5),hi=Math.max(l+.4,c+.5),ys=[fx(lo),fx(hi),0],pad=Math.max(1,Math.abs(ys[0]-ys[1])*.1),g=plot(lo,hi,Math.min(...ys)-pad,Math.max(...ys)+pad,T('Regiones firmadas bajo la recta, integral '+fmt(signed),'Signed regions under the line, integral '+fmt(signed)));
 for(const [a,b] of [[0,cross],[cross,l]])if(b>a)g.fill(fx,a,b,fx((a+b)/2)>=0?'positive':'negative');g.path(fx,lo,hi,'curve');g.line(0,0,0,fx(0),'guide');g.line(l,0,l,fx(l),'guide');g.point(l,fx(l),'handle',true);
 legends([['','Recta f','Line f'],['good','Contribución positiva','Positive contribution'],['wrong','Contribución negativa','Negative contribution']]);
 result(T('Integral = ','Integral = ')+fmt(signed),T('Área geométrica = ','Geometric area = ')+fmt(geometric),T('Cada región bajo el eje resta en la integral; su área geométrica sigue siendo positiva.','Each region below the axis subtracts from the integral; its geometric area remains positive.'));
 const primitive='x²/2'+(c===0?'':sym(-c)+'x'),fterm=s===1?primitive:'−('+primitive+')';
 // Avoid expressions such as +0x and preserve correct multiplication with parentheses.
 steps([[T('Integra la recta','Integrate the line'),'F(x) = '+fterm,T('Integra x como x²/2 y la constante como su producto con x.','Integrate x as x²/2 and the constant as its product with x.')],[T('Evalúa en los límites','Evaluate at the bounds'),'F('+fmt(l)+') − F(0) = '+fmt(signed),T('El signo representa contribuciones orientadas. No tomes valor absoluto todavía.','The sign represents oriented contributions. Do not take absolute value yet.')],[T('Calcula el área geométrica','Find geometric area'),'|'+fmt(left)+'| + |'+fmt(right)+'| = '+fmt(geometric),c>0&&c<l?T('El cruce x = '+fmt(c)+' divide el intervalo en dos regiones. Suma el valor absoluto de cada integral.','The crossing x = '+fmt(c)+' splits the interval into two regions. Add the absolute value of each integral.'):T('No hay cambio de signo dentro del intervalo. El área es el valor absoluto de la integral.','There is no sign change inside the interval. Area is the absolute value of the integral.')]]);
 mistake(T('Error típico: confundir área con integral','Common mistake: confuse area with integral'),T('Área geométrica equivocada = ','Incorrect geometric area = ')+fmt(signed)+'; '+T('correcta = ','correct = ')+fmt(geometric),signed===geometric?T('En este caso los valores coinciden porque no hay contribuciones negativas. Cambia el signo o mueve c dentro del intervalo para ver la diferencia.','Here the values coincide because there are no negative contributions. Flip the sign or move c inside the interval to see the difference.'):T('Una región bajo el eje no tiene área negativa. Además, tomar solo el valor absoluto de la integral completa puede cancelar áreas distintas.','A region below the axis does not have negative geometric area. Also, taking only the absolute value of the entire integral may cancel distinct areas.'));
}
function renderLimit(){
 const r=M.limit(state()),{a,s,h,epsilon,left,right,leftValue,rightValue,finite}=r,show=mistakes.limit;
 text(T('Un signo cambia el comportamiento del límite','One sign changes the limit behavior'),T('Estudia los límites laterales en x = a sin sustituir directamente en el denominador. Cambia un solo signo del numerador.','Study the one-sided limits at x = a without direct substitution into the denominator. Change a single sign in the numerator.'),'limₓ→'+a+'  (x²'+sym(s*a*a)+') / (x − '+a+')',T('El punto naranja sobre el eje marca x = a + ε. Ve acercándote a la línea discontinua.','The orange point on the axis marks x = a + ε. Move toward the dashed line.'));
 const lo=a-1.6,hi=a+1.6,pad=2*a+8,ymin=finite?-1:-pad,ymax=finite?2*a+2:pad,g=plot(lo,hi,ymin,ymax,T('Límite lateral: '+(finite?'hueco':'asíntota vertical'),'One-sided limit: '+(finite?'hole':'vertical asymptote')));
 const f=x=>finite?x+a:(x*x+a*a)/(x-a);g.line(a,ymin,a,ymax,'guide');
 g.path(f,lo,a-.000001,'curve');g.path(f,a+.000001,hi,'curve');if(finite)g.point(a,2*a,'hole');
 if(show&&!finite)g.path(x=>x+a,lo,hi,'wrong');
 if(show&&finite)g.point(a,2*a,'wrong-dot');
 g.point(left,leftValue,'target');g.point(right,rightValue,'target');g.point(right,0,'handle',true);
 legends([['','Función original','Original function'],['good','Puntos laterales','One-sided points'],['guide','x = a','x = a'],...(show?[['wrong',finite?'Punto añadido por error':'Cancelación incorrecta',finite?'Mistaken filled point':'Incorrect cancellation']]:[])]);
 result(finite?T('Límite = ','Limit = ')+fmt(2*a):T('No existe límite bilateral finito','No finite two-sided limit'),T('Por izquierda: ','From left: ')+fmt(leftValue,5)+'; '+T('por derecha: ','from right: ')+fmt(rightValue,5),!finite&&(!mapping.visible(left,leftValue)||!mapping.visible(right,rightValue))?T('Valores fuera de la escala vertical; están escritos arriba.','Values outside the vertical scale are listed above.'):T('ε = ','ε = ')+fmt(epsilon));
 const P='(x − '+a+')';
 if(finite)steps([[T('Comprueba la forma indeterminada','Check the indeterminate form'),'('+a+'² − '+a+'²) / ('+a+' − '+a+') = 0/0',T('No es un resultado; indica que debemos transformar la expresión.','This is not a result; it indicates we must transform the expression.')],[T('Factoriza y simplifica','Factor and simplify'),P+'(x + '+a+') / '+P+' = x + '+a+', x ≠ '+a,T('Solo cancelamos un factor común y mantenemos la restricción del dominio.','We cancel only a common factor and retain the domain restriction.')],[T('Toma el límite','Take the limit'),'limₓ→'+a+' (x + '+a+') = '+2*a,T('La gráfica tiene un hueco en x = a, pero ambos lados se acercan al mismo valor.','The graph has a hole at x = a, but both sides approach the same value.')]]);
 else steps([[T('Revisa el numerador al acercarte','Inspect the numerator when approaching'),'a² + a² = '+2*a*a+' > 0',T('El numerador ya no tiende a cero. No hay diferencia de cuadrados.','The numerator no longer tends to zero. There is no difference of squares.')],[T('Separa las dos aproximaciones','Separate the two approaches'),'x < '+a+' ⇒ x − '+a+' < 0; x > '+a+' ⇒ x − '+a+' > 0',T('El denominador cambia de signo, mientras el numerador es positivo.','The denominator changes sign, while the numerator is positive.')],[T('Compara límites laterales','Compare one-sided limits'),'limₓ→a⁻ f(x) = −∞; limₓ→a⁺ f(x) = +∞',T('Como las aproximaciones divergen en sentidos opuestos, el límite bilateral no existe.','Since the approaches diverge in opposite directions, the two-sided limit does not exist.')]]);
 mistake(finite?T('Error típico: confundir continuidad con existencia del límite','Common mistake: confuse continuity with limit existence'):T('Error típico: factorizar una suma de cuadrados','Common mistake: factor a sum of squares'),finite?'f('+a+') = 0/0 ≠ '+2*a:'x² + '+a*a+' ≠ (x − '+a+')(x + '+a+')',finite?T('La función original no está definida en el hueco. El límite sí existe; no significa que el punto esté incluido.','The original function is undefined at the hole. The limit exists, but that does not mean the point is included.'):T('El producto de los dos factores da una resta de cuadrados, no una suma. La línea roja sería el resultado falso de cancelar; observa la asíntota real.','The product of the two factors gives a difference of squares, not a sum. The red line would be the false result of cancellation; observe the actual asymptote.'));
}
const renderers={chain:renderChain,optimization:renderOptimization,area:renderArea,limit:renderLimit};
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function animate(target){for(const a of target.getAnimations())a.cancel();if(!motion.matches)target.animate([{opacity:.7,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:210,easing:'cubic-bezier(.2,.8,.2,1)'})}
motion.addEventListener?.('change',()=>{if(motion.matches)for(const el of [$('cv-steps'),$('cv-mistake'),svg])el.getAnimations().forEach(a=>a.cancel())});
function render(transition){$('cv-visual').classList.remove('active');$('cv-visual').replaceChildren();for(const b of document.querySelectorAll('[data-model]'))b.setAttribute('aria-pressed',String(b.dataset.model===current));$('cv-error').setAttribute('aria-pressed',String(!!mistakes[current]));$('cv-prev').disabled=IDS.indexOf(current)===0;$('cv-next').disabled=IDS.indexOf(current)===IDS.length-1;renderers[current]();if(transition){animate($('cv-steps'));animate(svg)}}
function select(id,focus=false){if(!IDS.includes(id))return;current=id;save();initControls();render(true);if(focus){$('cv-title').focus({preventScroll:true});$('experimento').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})}}
for(const b of document.querySelectorAll('[data-model]'))b.addEventListener('click',()=>select(b.dataset.model,true));
$('cv-pin').addEventListener('click',()=>{const b=$('cv-pin'),v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(v));document.querySelector('.cv-grid').dataset.pinned=String(v)});
$('cv-reset').addEventListener('click',()=>{states[current]=M.clean(current,null);mistakes[current]=false;save();syncControls();render(true)});
$('cv-error').addEventListener('click',()=>{mistakes[current]=!mistakes[current];render(false);if(mistakes[current]){animate($('cv-mistake'));animate(svg)}});
$('cv-prev').addEventListener('click',()=>select(IDS[IDS.indexOf(current)-1],true));$('cv-next').addEventListener('click',()=>select(IDS[IDS.indexOf(current)+1],true));
document.addEventListener('biblioteca:language',()=>{const active=document.activeElement?.id;initControls();render(false);if(active&&$(active))$(active).focus({preventScroll:true})});
initControls();render(false);
})();
