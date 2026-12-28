// node fuentes/ecuaciones.js  → regenera ecuaciones.json (SVG vectorial, sin fuentes ni librerías en la página).
// Solo se corre si cambia una ecuación. Requiere: npm i mathjax-full
const fs=require('fs'),mj=n=>require('mathjax-full/js/'+n);
const {mathjax}=mj('mathjax.js'),{TeX}=mj('input/tex.js'),{SVG}=mj('output/svg.js'),{liteAdaptor}=mj('adaptors/liteAdaptor.js'),{RegisterHTMLHandler}=mj('handlers/html.js'),{AllPackages}=mj('input/tex/AllPackages.js');
const ad=liteAdaptor();RegisterHTMLHandler(ad);const doc=mathjax.document('',{InputJax:new TeX({packages:AllPackages.filter(p=>p!=='bussproofs')}),OutputJax:new SVG({fontCache:'none'})});
// [TeX, texto para lectores de pantalla]
const E={
'cuatro-barras':['s+l\\le p+q','s más l menor o igual que p más q'],
'biela-manivela':['x=r\\cos\\theta+\\sqrt{l^2-r^2\\sin^2\\theta}','x igual a r coseno de theta más raíz de l cuadrado menos r cuadrado seno cuadrado de theta'],
'yugo-escoces':['x=r\\cos\\theta\\qquad v=-r\\,\\omega\\sin\\theta','x igual a r coseno de theta, v igual a menos r omega seno de theta'],
'retorno-rapido':['Q=\\frac{180^\\circ+\\beta}{180^\\circ-\\beta}\\qquad \\beta=2\\arcsin\\frac{r}{d}','Q igual a 180 más beta sobre 180 menos beta, con beta igual a 2 arcoseno de r sobre d'],
'limadora':['Q=\\frac{180^\\circ+\\beta}{180^\\circ-\\beta}\\qquad \\beta=2\\arcsin\\frac{r}{d}','Q igual a 180 más beta sobre 180 menos beta, con beta igual a 2 arcoseno de r sobre d'],
'ginebra':['a=C\\sin\\frac{\\pi}{n}\\qquad \\text{reposo}=\\frac12+\\frac1n','a igual a C seno de pi sobre n, reposo igual a un medio más uno sobre n'],
'leva':['s(\\theta)=h\\left(\\frac{\\theta}{\\beta}-\\frac{1}{2\\pi}\\sin\\frac{2\\pi\\theta}{\\beta}\\right)','s de theta igual a h por, theta sobre beta menos seno de 2 pi theta sobre beta dividido entre 2 pi'],
'engranajes':['\\frac{\\omega_2}{\\omega_1}=-\\frac{z_1}{z_2}','omega 2 sobre omega 1 igual a menos z 1 sobre z 2'],
'cremallera':['x=r\\,\\theta','x igual a r por theta'],
'planetario':['\\frac{\\omega_s-\\omega_c}{\\omega_a-\\omega_c}=-\\frac{Z_a}{Z_s}','omega s menos omega c sobre omega a menos omega c, igual a menos Z a sobre Z s'],
'peaucellier':['\\overline{OM}\\cdot\\overline{OP}=l^2-s^2','OM por OP igual a l cuadrado menos s cuadrado'],
'pantografo':['\\overrightarrow{OT}=2\\,\\overrightarrow{OI}','vector OT igual a 2 veces el vector OI'],
'recta-aproximada':['P=A+p\\,(\\cos\\theta_3,\\ \\sin\\theta_3)','P igual a A más p por coseno y seno de theta 3'],
'cinco-barras':['\\left\\lVert E-M_k-r\\,(\\cos q_k,\\ \\sin q_k)\\right\\rVert=l','la distancia entre E y la punta de cada brazo proximal es igual a l'],
'ackermann':['\\cot\\delta_{\\mathrm{ext}}-\\cot\\delta_{\\mathrm{int}}=\\frac{w}{L}','cotangente de delta exterior menos cotangente de delta interior igual a w sobre L'],
'tijera':['H=2\\,n\\,l\\sin\\theta\\qquad \\left|\\frac{dH}{dw}\\right|=n\\cot\\theta','H igual a 2 n l seno de theta, y la subida por unidad de cierre es n cotangente de theta'],
'jansen':['M=3\\,(8-1)-2\\cdot 10=1','M igual a 3 por 8 menos 1, menos 2 por 10, igual a 1'],
'freudenstein':['K_1\\cos\\theta_4-K_2\\cos\\theta_2+K_3=\\cos(\\theta_4-\\theta_2)','K 1 coseno de theta 4 menos K 2 coseno de theta 2 más K 3 igual a coseno de theta 4 menos theta 2'],
'burmester':['\\overline{O_2A_1}=\\overline{O_2A_2}=\\overline{O_2A_3}','las distancias de O 2 a A 1, A 2 y A 3 son iguales'],
'editor':['M=3\\,(n-1)-2\\,j_1-j_2','M igual a 3 por n menos 1, menos 2 j 1 menos j 2']};
const out={};for(const[k,[tex,alt]]of Object.entries(E)){let s=ad.innerHTML(doc.convert(tex,{display:true,em:16,ex:8}));if(/merror|data-mjx-error/.test(s))throw new Error(k);
 s=s.replace(/ (data-[\w-]+|xmlns:xlink|focusable|role|style)="[^"]*"/g,'').replace('<svg','<svg role="img" aria-label="'+alt+'"').replace(/(\d+\.\d\d)\d+/g,'$1');out[k]=s}
// los trazos de cada letra se guardan una sola vez y se reutilizan con <use>
const ids=new Map();for(const k in out)out[k]=out[k].replace(/<path d="([^"]+)"/g,(_,d)=>{if(!ids.has(d))ids.set(d,'e'+ids.size);return'<use href="#'+ids.get(d)+'"'}).replace(/<\/path>/g,'</use>');
out._defs=[...ids].map(([d,i])=>'<path id="'+i+'" d="'+d+'"/>').join('');
fs.writeFileSync(__dirname+'/ecuaciones.json',JSON.stringify(out,null,0));console.log(Object.keys(out).length-1,'ecuaciones',JSON.stringify(out).length,'bytes');
