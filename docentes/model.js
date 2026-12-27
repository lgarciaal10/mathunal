/* MathUNAL: original numeric practice templates, offline descriptors. */
(function(root,factory){const m=factory();if(typeof module==='object'&&module.exports)module.exports=m;else root.MUTeacherWorkspace=m})(globalThis,function(){
'use strict';
const MAX=16, MAX_TOKEN=2200, MAX_URL=3000;
const f=(n,lang='es')=>new Intl.NumberFormat(lang==='en'?'en-US':'es-CO',{maximumFractionDigits:6,useGrouping:false}).format(n);
// Decide the relation using exact integer arithmetic, not a floating-point
// comparison. f displays at most 6 decimal places. If a reduced denominator
// divides 10⁶, that display represents the original rational value exactly.
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const r=a%b;a=b;b=r}return a};
const relation=(numerator,denominator,lang='es')=>{
 const reduced=Math.abs(denominator)/gcd(numerator,denominator);
 return (1000000%reduced===0?' = ':' ≈ ')+f(numerator/denominator,lang);
};
const varianceNumerator=values=>3*values.reduce((s,x)=>s+x*x,0)-values.reduce((s,x)=>s+x,0)**2;
const p=(name,min,max)=>({name,min,max});
const T=[
{id:'lin',area:'Matemáticas',level:'Colegio',title:'Ecuación lineal',params:[p('Coeficiente a',2,12),p('Término b',1,25),p('Término derecho c',15,160)],calc:([a,b,c])=>({stem:'Resuelve '+a+'x + '+b+' = '+c+'. ¿Cuánto vale x?',answer:(c-b)/a,unit:'',steps:['Resta '+b+' a ambos lados: '+a+'x = '+(c-b)+'.','Divide por '+a+': x'+relation(c-b,a)+'.']})},
{id:'pct',area:'Matemáticas',level:'Colegio',title:'Porcentajes',params:[p('Precio (miles COP)',10,90),p('Descuento (%)',5,40)],calc:([v,d])=>({stem:'Un libro cuesta $'+(v*1000).toLocaleString('es-CO')+' COP y tiene un descuento del '+d+' %. ¿Cuál es el precio final en pesos?',answer:v*1000*(100-d)/100,unit:'COP',steps:['Descuento = '+(v*1000)+' × '+d+'/100 = '+f(v*10*d)+' COP.','Precio final = '+(v*1000)+' − '+f(v*10*d)+' = '+f(v*1000*(100-d)/100)+' COP.']})},
{id:'der',area:'Matemáticas',level:'Universidad',title:'Derivada en un punto',params:[p('Coeficiente a',1,9),p('Coeficiente b',1,12),p('Punto x',1,8)],calc:([a,b,x])=>({stem:'Sea f(x) = '+a+'x² + '+b+'x. Calcula f′('+x+').',answer:2*a*x+b,unit:'',steps:['Deriva término a término: f′(x) = '+(2*a)+'x + '+b+'.','Sustituye x = '+x+': f′('+x+') = '+(2*a*x+b)+'.']})},
{id:'mean',area:'Estadística',level:'Colegio',title:'Media aritmética',params:[p('Dato A',1,20),p('Dato B',1,20),p('Dato C',1,20),p('Dato D',1,20)],calc:a=>{let sum=a.reduce((s,v)=>s+v,0);return {stem:'Encuentra la media aritmética de estos cuatro datos: '+a.join(', ')+'.',answer:sum/4,unit:'',steps:['Suma los datos: '+a.join(' + ')+' = '+sum+'.','Divide entre 4: '+sum+'/4 = '+f(sum/4)+'.']}}},
{id:'prob',area:'Estadística',level:'Colegio',title:'Probabilidad simple',params:[p('Fichas rojas',2,12),p('Fichas azules',3,15)],calc:([r,b])=>({stem:'Una bolsa contiene '+r+' fichas rojas y '+b+' azules. Todas son igual de probables. ¿Qué porcentaje corresponde a sacar una ficha roja?',answer:100*r/(r+b),unit:'%',steps:['Total de fichas: '+r+' + '+b+' = '+(r+b)+'.','Probabilidad porcentual = '+r+'/'+(r+b)+' × 100'+relation(100*r,r+b)+' %.']})},
{id:'var',area:'Estadística',level:'Universidad',title:'Varianza poblacional',params:[p('Dato A',1,15),p('Dato B',1,15),p('Dato C',1,15)],calc:a=>{const m=a.reduce((s,v)=>s+v,0)/3, v=a.reduce((s,x)=>s+(x-m)**2,0)/3;return {stem:'Para la población formada por '+a.join(', ')+', calcula su varianza poblacional (divisor N = 3).',answer:v,unit:'',steps:['Media = ('+a.join(' + ')+')/3'+relation(a.reduce((s,x)=>s+x,0),3)+'.','Promedia las tres desviaciones cuadráticas respecto de la media: σ²'+relation(varianceNumerator(a),9)+'.']}}},
{id:'mr',area:'Física',level:'Colegio',title:'Movimiento uniforme',params:[p('Velocidad (m/s)',2,18),p('Tiempo (s)',3,30)],calc:([v,t])=>({stem:'Un móvil se desplaza en línea recta a velocidad constante de '+v+' m/s durante '+t+' s. ¿Qué distancia recorre?',answer:v*t,unit:'m',steps:['Usa d = vt.','d = '+v+' × '+t+' = '+v*t+' m.']})},
{id:'ohm',area:'Física',level:'Universidad',title:'Ley de Ohm',params:[p('Resistencia (Ω)',2,20),p('Corriente (A)',1,8)],calc:([r,i])=>({stem:'Una resistencia ideal de '+r+' Ω conduce una corriente de '+i+' A. Halla la tensión entre sus terminales.',answer:r*i,unit:'V',steps:['V = RI.','V = '+r+' × '+i+' = '+r*i+' V.']})},
{id:'dens',area:'Química',level:'Colegio',title:'Densidad',params:[p('Masa (g)',10,150),p('Volumen (mL)',5,50)],calc:([m,v])=>({stem:'Una muestra de masa '+m+' g ocupa '+v+' mL. Calcula su densidad.',answer:m/v,unit:'g/mL',steps:['ρ = m/V.','ρ = '+m+'/'+v+relation(m,v)+' g/mL.']})},
{id:'mol',area:'Química',level:'Universidad',title:'Concentración molar',params:[p('Cantidad (mol)',1,10),p('Volumen final (L)',1,8)],calc:([n,v])=>({stem:'Una solución contiene '+n+' mol de soluto en '+v+' L de solución final. Determina la molaridad.',answer:n/v,unit:'mol/L',steps:['Molaridad = cantidad de soluto / volumen de solución.','M = '+n+'/'+v+relation(n,v)+' mol/L.']})},
{id:'stress',area:'Materiales',level:'Universidad',title:'Esfuerzo axial',params:[p('Fuerza (kN)',1,40),p('Área (mm²)',20,200)],calc:([n,a])=>({stem:'Una probeta prismática soporta una carga axial centrada de '+n+' kN sobre una sección de '+a+' mm². Calcula el esfuerzo normal promedio.',answer:1000*n/a,unit:'MPa',steps:['Convierte la carga: '+n+' kN = '+(1000*n)+' N.','σ = F/A = '+(1000*n)+'/'+a+relation(1000*n,a)+' MPa (1 N/mm² = 1 MPa).']})},
{id:'strain',area:'Materiales',level:'Universidad',title:'Deformación unitaria',params:[p('Longitud inicial (cm)',10,40),p('Alargamiento (mm)',1,8)],calc:([l,d])=>({stem:'Una muestra de longitud inicial '+l+' cm se alarga '+d+' mm. Calcula la deformación longitudinal expresada en porcentaje.',answer:100*d/(10*l),unit:'%',steps:['Longitud inicial = '+(10*l)+' mm.','ε (%) = ΔL/L₀ × 100 = '+d+'/'+(10*l)+' × 100'+relation(100*d,10*l)+' %.']})}
];
const byId=new Map(T.map(t=>[t.id,t]));const areas=[...new Set(T.map(t=>t.area))];
const exact=(x,keys)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(x,k));
function validate(x){
 if(!exact(x,['v','items'])||x.v!==1||!Array.isArray(x.items)||x.items.length<1||x.items.length>MAX)throw Error('Guía desconocida o fuera de los límites.');
 return {v:1,items:x.items.map(item=>{
 if(!Array.isArray(item)||typeof item[0]!=='string'||!byId.has(item[0]))throw Error('Plantilla desconocida.');
 const t=byId.get(item[0]);if(item.length!==t.params.length+1||!t.params.every((p,i)=>Number.isInteger(item[i+1])&&item[i+1]>=p.min&&item[i+1]<=p.max))throw Error('Los valores de una pregunta están fuera de los límites.');
 return item.slice();
 })};
}
function rng(seed){let k=seed>>>0;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}}
function generate({area='Todas',level='Ambos',count=6,seed=1}={}){
 if(!Number.isInteger(count)||count<1||count>MAX||!Number.isInteger(seed)||seed<0||seed>999999999)throw Error('Ajusta cantidad y semilla.');
 const candidates=T.filter(t=>(area==='Todas'||t.area===area)&&(level==='Ambos'||t.level===level));if(!candidates.length)throw Error('No hay plantillas para esta combinación.');
 const r=rng(seed),items=[];
 // Seeded Fisher–Yates per cycle: every eligible template occurs at most once
 // before repetition; successive cycles can use a different deterministic order.
 while(items.length<count){
  const cycle=candidates.slice();
  for(let i=cycle.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cycle[i],cycle[j]]=[cycle[j],cycle[i]]}
  for(const t of cycle){if(items.length===count)break;items.push([t.id,...t.params.map(p=>p.min+Math.floor(r()*(p.max-p.min+1)))])}
 }
 return validate({v:1,items});
}
const EN={
lin:{title:'Linear equation',params:['Coefficient a','Term b','Right-hand term c'],text:([a,b,c])=>['Solve '+a+'x + '+b+' = '+c+'. What is x?','Subtract '+b+' from both sides: '+a+'x = '+(c-b)+'.','Divide by '+a+': x'+relation(c-b,a,'en')+'.']},
pct:{title:'Percentages',params:['Price (thousand COP)','Discount (%)'],text:([v,d])=>['A book costs '+(1000*v)+' COP and has a '+d+'% discount. What is its final price in pesos?','Discount = '+(1000*v)+' × '+d+'/100 = '+f(10*v*d,'en')+' COP.','Final price = '+(1000*v)+' − '+f(10*v*d,'en')+' = '+f(10*v*(100-d),'en')+' COP.']},
der:{title:'Derivative at a point',params:['Coefficient a','Coefficient b','Point x'],text:([a,b,x])=>['Let f(x) = '+a+'x² + '+b+'x. Find f′('+x+').','Differentiate term by term: f′(x) = '+(2*a)+'x + '+b+'.','Substitute x = '+x+': f′('+x+') = '+(2*a*x+b)+'.']},
mean:{title:'Arithmetic mean',params:['Value A','Value B','Value C','Value D'],text:a=>{const sum=a.reduce((s,v)=>s+v,0);return ['Find the arithmetic mean of these four values: '+a.join(', ')+'.','Add the values: '+a.join(' + ')+' = '+sum+'.','Divide by 4: '+sum+'/4 = '+f(sum/4,'en')+'.']}},
prob:{title:'Simple probability',params:['Red tokens','Blue tokens'],text:([r,b])=>['A bag contains '+r+' red tokens and '+b+' blue tokens. Each token is equally likely. What is the percentage probability of drawing a red token?','Total tokens: '+r+' + '+b+' = '+(r+b)+'.','Percentage probability = '+r+'/'+(r+b)+' × 100'+relation(100*r,r+b,'en')+'%.']},
var:{title:'Population variance',params:['Value A','Value B','Value C'],text:a=>{return ['For the population '+a.join(', ')+', calculate the population variance (divisor N = 3).','Mean = ('+a.join(' + ')+')/3'+relation(a.reduce((s,x)=>s+x,0),3,'en')+'.','Average the three squared deviations from the mean: σ²'+relation(varianceNumerator(a),9,'en')+'.']}},
mr:{title:'Uniform motion',params:['Speed (m/s)','Time (s)'],text:([v,t])=>['An object moves in a straight line at a constant speed of '+v+' m/s for '+t+' s. What distance does it travel?','Use d = vt.','d = '+v+' × '+t+' = '+v*t+' m.']},
ohm:{title:"Ohm's law",params:['Resistance (Ω)','Current (A)'],text:([r,i])=>['An ideal resistor of '+r+' Ω carries a current of '+i+' A. Find the voltage across its terminals.','V = RI.','V = '+r+' × '+i+' = '+r*i+' V.']},
dens:{title:'Density',params:['Mass (g)','Volume (mL)'],text:([m,v])=>['A sample of mass '+m+' g occupies '+v+' mL. Calculate its density.','ρ = m/V.','ρ = '+m+'/'+v+relation(m,v,'en')+' g/mL.']},
mol:{title:'Molar concentration',params:['Amount (mol)','Final volume (L)'],text:([n,v])=>['A solution contains '+n+' mol of solute in '+v+' L of final solution. Find the molarity.','Molarity = amount of solute / volume of solution.','M = '+n+'/'+v+relation(n,v,'en')+' mol/L.']},
stress:{title:'Axial stress',params:['Force (kN)','Area (mm²)'],text:([n,a])=>['A prismatic specimen supports a centered axial load of '+n+' kN on a cross section of '+a+' mm². Calculate the average normal stress.','Convert the load: '+n+' kN = '+(1000*n)+' N.','σ = F/A = '+(1000*n)+'/'+a+relation(1000*n,a,'en')+' MPa (1 N/mm² = 1 MPa).']},
strain:{title:'Engineering strain',params:['Initial length (cm)','Elongation (mm)'],text:([l,d])=>['A sample with an initial length of '+l+' cm stretches by '+d+' mm. Calculate the longitudinal strain as a percentage.','Initial length = '+(10*l)+' mm.','ε (%) = ΔL/L₀ × 100 = '+d+'/'+(10*l)+' × 100'+relation(100*d,10*l,'en')+'%.']}
};
function labels(id,lang='es'){const t=byId.get(id);if(!t)throw Error('Plantilla desconocida.');return lang==='en'?{title:EN[id].title,params:EN[id].params}:{title:t.title,params:t.params.map(p=>p.name)}}
function question(item,lang='es'){const [row]=validate({v:1,items:[item]}).items;const t=byId.get(row[0]);const q={...t.calc(row.slice(1)),title:t.title,area:t.area,level:t.level};if(lang==='en'){const [stem,...steps]=EN[row[0]].text(row.slice(1));return {...q,stem,steps,title:EN[row[0]].title}}return q}
function numeric(raw){if(typeof raw!=='string'&&typeof raw!=='number')return null;const s=String(raw).trim();if(s.length>50||!/^[-+]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(s))return null;const n=Number(s.replace(',','.'));return Number.isFinite(n)?n:null;}
function score(item,raw){const n=numeric(raw),q=question(item);if(n===null)return {valid:false,correct:false};const tolerance=Number.isInteger(q.answer)?1e-8:0.000500001;return {valid:true,correct:Math.abs(n-q.answer)<=tolerance,answer:q.answer,tolerance}}
function encode(d){const j=JSON.stringify(validate(d));const b=typeof Buffer!=='undefined'?Buffer.from(j,'utf8').toString('base64'):btoa(j);const token=b.replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');if(token.length>MAX_TOKEN)throw Error('Guía demasiado larga.');return token}
function decode(token){if(typeof token!=='string'||token.length<1||token.length>MAX_TOKEN||!/^[A-Za-z0-9_-]+$/.test(token))throw Error('Código de actividad inválido.');
 try{const b=token.replace(/-/g,'+').replace(/_/g,'/');const text=typeof Buffer!=='undefined'?Buffer.from(b,'base64').toString('utf8'):atob(b);const d=validate(JSON.parse(text));if(encode(d)!==token)throw Error();return d;}catch(e){throw Error('Código inválido o incompatible.')}
}
function fromLink(raw,base){if(typeof raw!=='string'||raw.length>MAX_URL)throw Error('Enlace demasiado largo.');
 raw=raw.trim();if(raw.startsWith('#g='))return decode(raw.slice(3));if(/^[A-Za-z0-9_-]+$/.test(raw))return decode(raw);
 const u=new URL(raw,base), b=new URL(base);const path=p=>p.replace(/\/index\.html$/,'/');if(u.origin!==b.origin||path(u.pathname)!==path(b.pathname)||u.search!==''||u.username||u.password||!u.hash.startsWith('#g='))throw Error('El enlace debe ser de esta misma página y no contener datos adicionales.');return decode(u.hash.slice(3));}
function share(d,base){const u=new URL(base);u.hash='g='+encode(d);u.search='';return u.href}
function contribution(x){
 if(!exact(x,['area','level','stem','answer','explanation','original'])||!areas.includes(x.area)||!['Colegio','Universidad'].includes(x.level)||x.original!==true)throw Error('Selecciona asignatura, nivel y confirma que tu aporte es original.');
 const limits={stem:[15,500],answer:[1,100],explanation:[12,700]};const fields={};
 for(const k of Object.keys(limits)){if(typeof x[k]!=='string')throw Error('Campo inválido.');const s=x[k].trim();if(s.length<limits[k][0]||s.length>limits[k][1])throw Error('Completa el enunciado, la respuesta y la explicación dentro de sus límites.');
 if(/https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?57[\s.-]?)?3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}|\b\d{8,}\b/i.test(s))throw Error('Quita enlaces, correos, teléfonos y posibles identificaciones del texto. Usa números de ejemplo sin datos personales.');
 fields[k]=s;}
 return {version:1,status:'borrador-no-enviado',area:x.area,level:x.level,...fields,original:true};
}
return {T,byId,areas,MAX,MAX_TOKEN,MAX_URL,f,validate,generate,question,labels,numeric,score,encode,decode,fromLink,share,contribution};
});
