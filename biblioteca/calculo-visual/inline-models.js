/* Semantic, model-bound equation tokens. No evaluation of arbitrary text.
   Every blue/orange token is an actual existing parameter and all calculations
   are returned by the independently verified model. */
(function(root){
'use strict';
const P=(k)=>({k}),Q=(tex)=>({tex}),row=(...parts)=>parts.map(x=>typeof x==='string'?Q(x):x),N=(n,p=6)=>n===null?'\\text{--}':Number(n.toFixed(p)).toString(),V=n=>N(n,5);
const station=(index,lines,result,noteEs,noteEn)=>({index,lines,result,noteEs,noteEn});
function specs(id,r){
 switch(id){
 case 'implicit':return[
  station(0,[row('C=',P('p'),'^2',P('s'),P('k'),'\\cdot',P('p'),'\\cdot',P('q'),'+',P('q'),'^2')],'C='+V(r.c),'C se recalcula para mantener P sobre la cónica.','C is recomputed so P remains on the conic.'),
  station(3,[row('N=2\\cdot',P('p'),P('s'),P('k'),'\\cdot',P('q')),row('D=',P('s'),P('k'),'\\cdot',P('p'),'+2\\cdot',P('q'))],'N='+V(r.N)+',\\quad D='+V(r.D),'Cambia varios parámetros y busca D=0.','Change multiple parameters and look for D=0.'),
  station(5,[row('P=(',P('p'),',',P('q'),')'),row('h=',P('s'),P('k'))],r.D===0?'x='+V(r.p):'y^{\\prime}(P)\\approx'+V(r.slope),'La recta tangente depende de todos los datos.','The tangent line depends on all values.')
 ];
 case 'box':return[
  station(0,[row('0\\le x\\le\\min(',P('a'),',',P('b'),')/2')],'x_{\\max\\,dom}='+V(r.edge),'El corte nunca supera la mitad del lado menor.','The cut never exceeds half the shorter side.'),
  station(2,[row('V^{\\prime}(x)=',P('a'),'\\cdot',P('b'),'-4(',P('a'),'+',P('b'),')x+12x^2'),row('x=',P('x'))],'V^{\\prime}(x)='+V(r.dV),'Cambia los lados y comprueba la derivada en x.','Change the sides and check the derivative at x.'),
  station(5,[row('V=',P('x'),'(',P('a'),'-2',P('x'),')'),row('\\qquad\\cdot(',P('b'),'-2',P('x'),')')],'V='+V(r.V)+'\\,\\mathrm{cm}^3','Las tres dimensiones y el máximo se sincronizan.','The three dimensions and maximum stay synchronized.')
 ];
 case 'fractions':return[
  station(0,[row('a=',P('a'),',\\ b=',P('a'),'+',P('d')),row('N(x)=',P('m'),'x',P('s'),P('n'))],'b='+V(r.b),'La separación positiva evita que coincidan los polos.','Positive separation prevents coincident poles.'),
  station(2,[row(P('d'),'A=',P('s'),P('n'),'-',P('m'),'\\cdot',P('a'))],'A='+V(r.A)+',\\ B='+V(r.B),'Esta igualdad sale de eliminar B.','This equality comes from eliminating B.'),
  station(5,[row('I=\\int_0^{L}f(x)\\,dx,\\quad L=',P('l')),row('m=',P('m'),',\\ q=',P('s'),P('n'))],'I\\approx'+V(r.value),'Los coeficientes y ambos límites se actualizan.','Coefficients and both bounds update.')
 ];
 case 'taylor':return[
  station(0,[row('a=',P('a'),',\\ b=',P('b')),row('e^{ax}-1',P('s'),P('a'),'x-',P('b'),'x^2')],r.finite?'0/0\\ \\text{(Taylor)}':'0/0\\ \\text{(Taylor)}','El signo lineal controla si se cancela.','The linear sign controls cancellation.'),
  station(2,[row('(1',P('s'),'1)',P('a'),'x'),row('+(',P('a'),'^2/2-',P('b'),')x^2')],r.finite?'L='+V(r.result):'\\lim_{x\\to0^-}f(x)=-\\infty,\\quad\\lim_{x\\to0^+}f(x)=+\\infty','Cambia el signo y compara el orden dominante.','Flip the sign and compare the dominant order.'),
  station(5,[row('\\varepsilon=',P('h'),',\\ a=',P('a'),',\\ b=',P('b'),',\\ s=',P('s'))],'f(-\\varepsilon)\\approx'+V(r.left)+',\\ f(+\\varepsilon)\\approx'+V(r.right),'Acércate al cero sin alcanzarlo.','Approach zero without reaching it.')
 ];
 case 'parts':return[
  station(0,[row('k=',P('s'),P('a'),',\\ b=',P('b')),row('I(L)=\\int_0^L e^{kx}\\cos(bx)\\,dx,\\ L=',P('l'))],'k='+V(r.k),'El signo de k controla crecimiento o decaimiento.','The sign of k controls growth or decay.'),
  station(3,[row('k^2+b^2=',P('a'),'^2+',P('b'),'^2')],'k^2+b^2='+V(r.den),'Iguala ambos valores para contrastar el denominador falso.','Set both values equal to contrast the false denominator.'),
  station(5,[row('L=',P('l'),',\\ k=',P('s'),P('a'),',\\ b=',P('b'))],'I(L)\\approx'+V(r.value),'La integral puede cambiar de signo.','The integral may change sign.')
 ];
 case 'improper':return[
  station(0,[row('I(R)=\\int_1^R (m x+q)/x^p\\,dx'),row('m=',P('m'),',\\ q=',P('s'),P('n'),',\\ p=',P('p'),',\\ R=',P('cut'))],'I(R)\\approx'+V(r.value),'R es finito, aunque estudiamos su límite.','R is finite even though we study its limit.'),
  station(1,[row('f(x)=',P('m'),'x^{1-p}',P('s'),P('n'),'x^{-p}'),row('p=',P('p'))],'2-p='+V(2-r.p)+',\\ 1-p='+V(1-r.p),'Edita p justo donde aparecen las potencias.','Edit p right where the powers appear.'),
  station(5,[row('p=',P('p'),',\\ R=',P('cut'),',\\ m=',P('m'),',\\ q=',P('s'),P('n'))],r.finite?'I_\\infty\\approx'+V(r.limit):'I_\\infty=+\\infty','Cruza p=2 para cambiar el criterio.','Cross p=2 to change the criterion.')
 ];
 case 'ode':return[
  station(0,[row('y^{\\prime}+',P('k'),'y=',P('c'),'e^{bt}'),row('b=',P('b'),',\\ y(0)=',P('y0'))],'d=b+k='+V(r.d),'La condición y₀ elige la respuesta particular.','The initial condition y₀ selects the particular response.'),
  station(2,[row('d=',P('b'),'+',P('k')),row('(e^{kt}y)^{\\prime}=',P('c'),'e^{dt}')],'d='+V(r.d),'Cuando d=0, el integrando se convierte en constante.','When d=0, the integrand becomes constant.'),
  station(5,[row('t=',P('t'),',\\ y_0=',P('y0')),row('k=',P('k'),',\\ b=',P('b'))],'y(t)\\approx'+V(r.value)+',\\ y^{\\prime}(t)\\approx'+V(r.derivative),'Desplaza t para evaluar simultáneamente y y y′.','Move t to evaluate y and y′ together.')
 ];
 case 'lagrange':return[
  station(0,[row('f=',P('a'),'x^2',P('s'),P('b'),'y^2+',P('c'),'xy'),row('x^2+y^2=',P('r'),'^2')],'R^2='+V(r.r*r.r),'El término mixto gira las direcciones críticas.','The mixed term rotates the critical directions.'),
  station(3,[row('D=(',P('a'),'-(',P('s'),P('b'),'))^2+',P('c'),'^2')],'D='+V(r.D),'Busca el caso de discriminante cero.','Look for the zero-discriminant case.'),
  station(5,[row('P=(R\\cos\\theta,R\\sin\\theta)'),row('R=',P('r'),',\\ \\theta=',P('theta'),'^\\circ')],'f(P)\\approx'+V(r.value),'Mueve el ángulo sin dejar el círculo.','Move the angle without leaving the circle.')
 ];
 case 'ode2':return[
  station(0,[row('r=',P('r'),',\\ b=',P('b'),',\\ c=',P('c')),row('y(0)=',P('y0'),',\\ y^{\\prime}(0)=',P('v0'))],'d=b-r='+V(r.d),'r es la raíz doble; b es el exponente forzante.','r is the repeated root; b is the forcing exponent.'),
  station(2,[row('u^{\\prime}(0)=',P('v0'),'-',P('r'),'\\cdot',P('y0')),row('d=',P('b'),'-',P('r'))],'u^{\\prime}(0)='+V(r.u1)+',\\ d='+V(r.d),'La condición transformada y la resonancia cambian juntas.','The transformed initial condition and resonance change together.'),
  station(5,[row('t=',P('t'),',\\ r=',P('r'),',\\ b=',P('b')),row('y_0=',P('y0'),',\\ v_0=',P('v0'))],'y(t)\\approx'+V(r.value)+',\\ y^{\\prime}(t)\\approx'+V(r.derivative),'Si b=r, la particular necesita una potencia doble.','If b=r, the particular solution needs a double power.')
 ];
 case 'rational':return[
  station(0,[row('u=\\ln x,\\quad L=',P('l')),row('a=',P('a'),',\\ b=',P('a'),'+',P('d'))],'b='+V(r.b),'Cambia el límite y los polos sin romper el dominio.','Change the bound and poles without breaking the domain.'),
  station(2,[row(P('d'),'B=',P('s'),P('n'),'-',P('m'),'\\cdot',P('a')),row('d^2C=q-mb,\\quad d=',P('d'))],'B='+V(r.B)+',\\ C='+V(r.C),'Los coeficientes de polos repetidos y simples cambian juntos.','Repeated- and simple-pole coefficients change together.'),
  station(5,[row('L=',P('l'),',\\ m=',P('m'),',\\ q=',P('s'),P('n')),row('a=',P('a'),',\\ b=a+',P('d'))],'I\\approx'+V(r.value),'El resultado incorpora los dos términos logarítmicos y la potencia integrada.','The result includes both logarithmic terms and the integrated power.')
 ];
 default:return[];
 }
}
const common={a:['a','a'],b:['b','b'],c:['c','c'],d:['d (separación)','d (gap)'],k:['k','k'],m:['m','m'],n:['n','n'],s:['signo','sign'],p:['p','p'],q:['q','q'],l:['L (límite)','L (bound)'],x:['x','x'],h:['ε (distancia)','ε (distance)'],cut:['R (corte)','R (cutoff)'],t:['t (tiempo)','t (time)'],y0:['y₀','y₀'],v0:['v₀','v₀'],r:['r','r'],theta:['θ (grados)','θ (degrees)']};
const api={specs,common};root.MUInlineModels=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
