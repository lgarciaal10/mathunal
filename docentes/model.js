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
// Catalog v2: each new family has one mathematical model and separately written
// Spanish and English teaching prompts. Values are exact rational numerators / denominators.
const makeExtra=(id,area,level,titles,params,formula,describe)=>{
 const evaluate=(a,lang='es')=>{
  const [num,den,unit]=formula(a);
  const [stem,...steps]=describe(a,lang,num,den);
  return {stem,steps,answer:num/den,unit};
 };
 return {entry:{id,area,level,title:titles[0],params:params.map(([es,en,min,max])=>p(es,min,max)),calc:a=>evaluate(a)},
 en:{title:titles[1],params:params.map(x=>x[1]),text:a=>{const q=evaluate(a,'en');return [q.stem,...q.steps]}}};
};
const bilingual=(lang,es,en)=>lang==='en'?en:es;
const EXTRA=[
makeExtra('disc','Matemáticas','Colegio',['Discriminante cuadrático','Quadratic discriminant'],
 [['Coeficiente a','Coefficient a',1,5],['Coeficiente b','Coefficient b',2,15],['Coeficiente c','Coefficient c',1,12]],
 ([a,b,c])=>[b*b-4*a*c,1,''],
 ([a,b,c],l,n)=>bilingual(l,
 [`Para la ecuación ${a}x² + ${b}x + ${c} = 0, calcula el discriminante Δ.`,
 'Identifica Δ = b² − 4ac.',`Δ = ${b}² − 4 × ${a} × ${c} = ${n}. Un discriminante negativo indica que no hay raíces reales.`],
 [`For the equation ${a}x² + ${b}x + ${c} = 0, calculate the discriminant Δ.`,
 'Identify Δ = b² − 4ac.',`Δ = ${b}² − 4 × ${a} × ${c} = ${n}. A negative discriminant means there are no real roots.`])),
makeExtra('arithsum','Matemáticas','Colegio',['Suma de sucesión aritmética','Arithmetic series sum'],
 [['Primer término','First term',2,20],['Diferencia común','Common difference',1,8],['Cantidad de términos','Number of terms',4,16]],
 ([a,d,k])=>[k*(2*a+(k-1)*d),2,''],
 ([a,d,k],l,n,den)=>bilingual(l,
 [`Una sucesión empieza en ${a}, aumenta ${d} unidades cada vez y tiene ${k} términos. Halla la suma de todos los términos.`,
 `El término final es ${a} + (${k} − 1) × ${d} = ${a+(k-1)*d}.`,`S = n(a₁ + aₙ)/2 = ${k} × (${a} + ${a+(k-1)*d})/2${relation(n,den,l)}.`],
 [`A sequence starts at ${a}, increases by ${d} each time and contains ${k} terms. Find the sum of all terms.`,
 `The final term is ${a} + (${k} − 1) × ${d} = ${a+(k-1)*d}.`,`S = n(a₁ + aₙ)/2 = ${k} × (${a} + ${a+(k-1)*d})/2${relation(n,den,l)}.`])),
makeExtra('intlin','Matemáticas','Universidad',['Integral definida lineal','Definite integral of a linear function'],
 [['Pendiente a','Slope a',1,12],['Constante b','Constant b',1,10],['Límite superior x','Upper limit x',1,8]],
 ([a,b,x])=>[a*x*x+2*b*x,2,''],
 ([a,b,x],l,n,den)=>bilingual(l,
 [`Calcula la integral definida de f(t) = ${a}t + ${b} entre t = 0 y t = ${x}.`,
 `Una primitiva es F(t) = (${a}/2)t² + ${b}t.`,`F(${x}) − F(0) = (${a}/2) × ${x}² + ${b} × ${x}${relation(n,den,l)}.`],
 [`Calculate the definite integral of f(t) = ${a}t + ${b} from t = 0 to t = ${x}.`,
 `An antiderivative is F(t) = (${a}/2)t² + ${b}t.`,`F(${x}) − F(0) = (${a}/2) × ${x}² + ${b} × ${x}${relation(n,den,l)}.`])),
makeExtra('median','Estadística','Colegio',['Mediana de cinco datos','Median of five observations'],
 [['Dato A','Value A',1,30],['Dato B','Value B',1,30],['Dato C','Value C',1,30],['Dato D','Value D',1,30],['Dato E','Value E',1,30]],
 a=>[a.slice().sort((x,y)=>x-y)[2],1,''],
 (a,l,n)=>{const sorted=a.slice().sort((x,y)=>x-y).join('; ');return bilingual(l,
 [`Calcula la mediana de estos cinco resultados: ${a.join('; ')}.`,`Ordena de menor a mayor: ${sorted}.`,`Con cinco datos, la posición central es (5 + 1)/2 = 3. La mediana es ${n}.`],
 [`Find the median of these five results: ${a.join('; ')}.`,`Sort from smallest to largest: ${sorted}.`,`With five values, the center position is (5 + 1)/2 = 3. The median is ${n}.`]);}),
makeExtra('probpair','Estadística','Colegio',['Probabilidad sin reemplazo','Probability without replacement'],
 [['Fichas verdes','Green tokens',3,15],['Fichas amarillas','Yellow tokens',2,12]],
 ([g,y])=>[100*g*(g-1),(g+y)*(g+y-1),'%'],
 ([g,y],l,n,den)=>bilingual(l,
 [`Hay ${g} fichas verdes y ${y} amarillas. Se extraen dos al azar, sin devolver la primera. ¿Qué probabilidad porcentual hay de que ambas sean verdes?`,
 `La primera probabilidad es ${g}/${g+y}; tras retirar una verde, la segunda es ${g-1}/${g+y-1}.`,`P(%) = ${g}/${g+y} × ${g-1}/${g+y-1} × 100${relation(n,den,l)} %.`],
 [`There are ${g} green and ${y} yellow tokens. Two are drawn randomly without replacing the first. What percentage probability is there that both are green?`,
 `The first probability is ${g}/${g+y}; after removing one green token, the second is ${g-1}/${g+y-1}.`,`P(%) = ${g}/${g+y} × ${g-1}/${g+y-1} × 100${relation(n,den,l)}%.`])),
makeExtra('zscore','Estadística','Universidad',['Puntuación estándar z','Standard z-score'],
 [['Valor observado','Observed value',30,100],['Media poblacional','Population mean',30,100],['Desviación estándar','Standard deviation',4,20]],
 ([x,m,s])=>[x-m,s,''],
 ([x,m,s],l,n,den)=>bilingual(l,
 [`Una variable tiene media μ = ${m} y desviación estándar σ = ${s}. Para una observación x = ${x}, calcula su puntuación z.`,
 `La desviación respecto de la media es x − μ = ${x-m}.`,`z = (x − μ)/σ = (${x} − ${m})/${s}${relation(n,den,l)}. El signo indica el lado de la media.`],
 [`A variable has mean μ = ${m} and standard deviation σ = ${s}. For observation x = ${x}, calculate its z-score.`,
 `The deviation from the mean is x − μ = ${x-m}.`,`z = (x − μ)/σ = (${x} − ${m})/${s}${relation(n,den,l)}. The sign indicates which side of the mean.`])),
makeExtra('mrua','Física','Colegio',['Movimiento con aceleración','Uniformly accelerated motion'],
 [['Velocidad inicial (m/s)','Initial speed (m/s)',0,12],['Aceleración (m/s²)','Acceleration (m/s²)',1,6],['Tiempo (s)','Time (s)',2,15]],
 ([v,a,t])=>[2*v*t+a*t*t,2,'m'],
 ([v,a,t],l,n,den)=>bilingual(l,
 [`Un carrito se mueve en línea recta con rapidez inicial ${v} m/s y aceleración constante ${a} m/s² en el sentido del movimiento durante ${t} s. Calcula su distancia recorrida.`,
 'Como no cambia el sentido, d = v₀t + at²/2.',`d = ${v} × ${t} + ${a} × ${t}²/2${relation(n,den,l)} m.`],
 [`A cart travels in a straight line at initial speed ${v} m/s, with constant acceleration ${a} m/s² in the direction of motion for ${t} s. Find the distance traveled.`,
 'Since direction does not change, d = v₀t + at²/2.',`d = ${v} × ${t} + ${a} × ${t}²/2${relation(n,den,l)} m.`])),
makeExtra('seriesi','Física','Universidad',['Circuito resistivo en serie','Series resistor circuit'],
 [['Tensión ideal (V)','Ideal voltage (V)',6,48],['Resistencia R₁ (Ω)','Resistance R₁ (Ω)',2,20],['Resistencia R₂ (Ω)','Resistance R₂ (Ω)',2,20]],
 ([v,r,s])=>[v,r+s,'A'],
 ([v,r,s],l,n,den)=>bilingual(l,
 [`Dos resistencias ideales de ${r} Ω y ${s} Ω se conectan en serie a una fuente ideal de ${v} V. Halla la corriente de la rama.`,
 `En serie, Rₑq = R₁ + R₂ = ${r+s} Ω.`,`I = V/Rₑq = ${v}/${r+s}${relation(n,den,l)} A.`],
 [`Two ideal resistors, ${r} Ω and ${s} Ω, are connected in series to an ideal ${v} V source. Find the branch current.`,
 `In series, Rₑq = R₁ + R₂ = ${r+s} Ω.`,`I = V/Rₑq = ${v}/${r+s}${relation(n,den,l)} A.`])),
makeExtra('elecenergy','Física','Colegio',['Energía eléctrica','Electrical energy'],
 [['Potencia (W)','Power (W)',20,300],['Tiempo (min)','Time (min)',1,30]],
 ([w,t])=>[60*w*t,1000,'kJ'],
 ([w,t],l,n,den)=>bilingual(l,
 [`Una lámpara consume potencia constante de ${w} W durante ${t} minutos. Calcula la energía eléctrica consumida en kJ.`,
 `Convierte ${t} min = ${60*t} s. E = Pt.`,`E = ${w} × ${60*t} = ${60*w*t} J; divide por 1000${relation(n,den,l)} kJ.`],
 [`A lamp consumes constant power of ${w} W for ${t} minutes. Calculate the electrical energy consumed, in kJ.`,
 `Convert ${t} min = ${60*t} s. E = Pt.`,`E = ${w} × ${60*t} = ${60*w*t} J; divide by 1000${relation(n,den,l)} kJ.`])),
makeExtra('sensibleheat','Física','Universidad',['Calor sensible','Sensible heat'],
 [['Masa de agua (g)','Water mass (g)',100,700],['Aumento térmico (°C)','Temperature rise (°C)',5,35]],
 ([m,dt])=>[418*m*dt,100000,'kJ'],
 ([m,dt],l,n,den)=>bilingual(l,
 [`Calienta ${m} g de agua líquida, elevando su temperatura ${dt} °C sin cambio de fase. Supón c = 4,18 J/(g·°C), sin pérdidas. Calcula el calor recibido en kJ.`,
 'Para calor sensible, Q = mcΔT.',`Q = ${m} × 4,18 × ${dt} J; divide por 1000${relation(n,den,l)} kJ.`],
 [`Heat ${m} g of liquid water, raising its temperature by ${dt} °C without a phase change. Assume c = 4.18 J/(g·°C) and no losses. Find heat received in kJ.`,
 'For sensible heat, Q = mcΔT.',`Q = ${m} × 4.18 × ${dt} J; divide by 1000${relation(n,den,l)} kJ.`])),
makeExtra('dilute','Química','Universidad',['Dilución de solución','Solution dilution'],
 [['Concentración inicial (mol/L)','Initial concentration (mol/L)',1,8],['Volumen inicial (mL)','Initial volume (mL)',20,100],['Factor de volumen final','Final-volume factor',2,8]],
 ([c,v,k])=>[c*v,v*k,'mol/L'],
 ([c,v,k],l,n,den)=>bilingual(l,
 [`Se toman ${v} mL de solución de ${c} mol/L y se añade solvente hasta un volumen final de ${v*k} mL. Sin pérdida ni reacción del soluto, halla la concentración final.`,
 'Los moles de soluto se conservan: C₁V₁ = C₂V₂. Se pueden usar mL en ambos volúmenes.',`C₂ = ${c} × ${v}/${v*k}${relation(n,den,l)} mol/L.`],
 [`Take ${v} mL of a ${c} mol/L solution and add solvent until the final volume is ${v*k} mL. With no solute loss or reaction, find the final concentration.`,
 'Solute moles are conserved: C₁V₁ = C₂V₂. Both volumes may be expressed in mL.',`C₂ = ${c} × ${v}/${v*k}${relation(n,den,l)} mol/L.`])),
makeExtra('idealgas','Química','Universidad',['Presión de gas ideal','Ideal gas pressure'],
 [['Cantidad de gas (mol)','Gas amount (mol)',1,4],['Temperatura (K)','Temperature (K)',260,380],['Volumen (L)','Volume (L)',10,60]],
 ([n,t,v])=>[8314*n*t,1000*v,'kPa'],
 ([a,t,v],l,n,den)=>bilingual(l,
 [`En un modelo de gas ideal hay ${a} mol a ${t} K dentro de ${v} L. Usa R = 8,314 kPa·L/(mol·K). Halla la presión absoluta en kPa.`,
 'Despeja la ley del gas ideal: P = nRT/V.',`P = ${a} × 8,314 × ${t}/${v}${relation(n,den,l)} kPa.`],
 [`In an ideal-gas model, ${a} mol at ${t} K occupy ${v} L. Use R = 8.314 kPa·L/(mol·K). Find the absolute pressure in kPa.`,
 'Rearrange the ideal gas law: P = nRT/V.',`P = ${a} × 8.314 × ${t}/${v}${relation(n,den,l)} kPa.`])),
makeExtra('masspct','Química','Colegio',['Porcentaje en masa','Mass percent'],
 [['Masa de soluto (g)','Solute mass (g)',5,30],['Masa de solvente (g)','Solvent mass (g)',40,150]],
 ([a,b])=>[100*a,a+b,'%'],
 ([a,b],l,n,den)=>bilingual(l,
 [`Se disuelven por completo ${a} g de soluto en ${b} g de solvente, sin pérdidas. Halla el porcentaje en masa del soluto.`,
 `Masa de solución = ${a} + ${b} = ${a+b} g.`,`% m/m = ${a}/${a+b} × 100${relation(n,den,l)} %.`],
 [`Completely dissolve ${a} g of solute in ${b} g of solvent, with no losses. Find the solute mass percentage.`,
 `Solution mass = ${a} + ${b} = ${a+b} g.`,`mass % = ${a}/${a+b} × 100${relation(n,den,l)}%.`])),
makeExtra('young','Materiales','Universidad',['Módulo de Young','Young’s modulus'],
 [['Esfuerzo (MPa)','Stress (MPa)',20,150],['Deformación (µε)','Strain (µε)',250,1000]],
 ([s,e])=>[1000*s,e,'GPa'],
 ([s,e],l,n,den)=>bilingual(l,
 [`En régimen elástico lineal, una probeta tiene esfuerzo axial de ${s} MPa y deformación de ${e} microdeformaciones (µε). Halla el módulo de Young en GPa.`,
 `1 µε = 10⁻⁶; 1 MPa = 10⁶ Pa; 1 GPa = 10⁹ Pa. Usa E = σ/ε.`,`E = 1000 × ${s}/${e}${relation(n,den,l)} GPa.`],
 [`In the linear elastic range, a specimen has axial stress ${s} MPa and strain ${e} microstrain (µε). Find Young’s modulus in GPa.`,
 '1 µε = 10⁻⁶; 1 MPa = 10⁶ Pa; 1 GPa = 10⁹ Pa. Use E = σ/ε.',`E = 1000 × ${s}/${e}${relation(n,den,l)} GPa.`])),
makeExtra('thermalexp','Materiales','Universidad',['Dilatación térmica lineal','Linear thermal expansion'],
 [['Coeficiente α (µm/m·K)','Coefficient α (µm/m·K)',8,24],['Longitud (m)','Length (m)',1,5],['Aumento térmico (K)','Temperature rise (K)',15,70]],
 ([a,l,t])=>[a*l*t,1000,'mm'],
 ([a,x,t],l,n,den)=>bilingual(l,
 [`Una barra libre de ${x} m tiene coeficiente lineal constante α = ${a} µm/(m·K). Su temperatura aumenta ${t} K. Calcula su alargamiento en mm.`,
 'ΔL = αL₀ΔT; con estas unidades se obtiene µm. La expansión es libre, no hay esfuerzos por restricción.',`ΔL = ${a} × ${x} × ${t}/1000${relation(n,den,l)} mm.`],
 [`An unrestrained bar of length ${x} m has a constant linear coefficient α = ${a} µm/(m·K). Its temperature rises by ${t} K. Calculate its elongation in mm.`,
 'ΔL = αL₀ΔT; these units give µm. Free expansion creates no restraint stress.',`ΔL = ${a} × ${x} × ${t}/1000${relation(n,den,l)} mm.`])),
makeExtra('plateweight','Materiales','Colegio',['Masa de placa rectangular','Mass of rectangular plate'],
 [['Longitud (cm)','Length (cm)',4,20],['Ancho (cm)','Width (cm)',2,15],['Espesor (cm)','Thickness (cm)',1,4],['Densidad (g/cm³)','Density (g/cm³)',1,8]],
 ([l,w,t,d])=>[l*w*t*d,1,'g'],
 ([x,w,t,d],l,n)=>bilingual(l,
 [`Una placa rectangular maciza de material homogéneo mide ${x} cm × ${w} cm × ${t} cm y su densidad es ${d} g/cm³. ¿Cuál es su masa?`,
 `Volumen = ${x} × ${w} × ${t} = ${x*w*t} cm³.`,`m = ρV = ${d} × ${x*w*t} = ${n} g.`],
 [`A solid rectangular plate of homogeneous material measures ${x} cm × ${w} cm × ${t} cm and has density ${d} g/cm³. What is its mass?`,
 `Volume = ${x} × ${w} × ${t} = ${x*w*t} cm³.`,`m = ρV = ${d} × ${x*w*t} = ${n} g.`]))
];
const CLASSIC_LENGTH=T.length;
T.push(...EXTRA.map(e=>e.entry));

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
function eligible({area='Todas',level='Ambos',catalog='expanded'}={}){
 if(!['classic','expanded'].includes(catalog))throw Error('Catálogo desconocido.');
 return (catalog==='classic'?T.slice(0,CLASSIC_LENGTH):T).filter(t=>(area==='Todas'||t.area===area)&&(level==='Ambos'||t.level===level));
}
function generate({area='Todas',level='Ambos',count=6,seed=1,catalog='expanded'}={}){
 if(!Number.isInteger(count)||count<1||count>MAX||!Number.isInteger(seed)||seed<0||seed>999999999)throw Error('Ajusta cantidad y semilla.');
 const candidates=eligible({area,level,catalog});if(!candidates.length)throw Error('No hay plantillas para esta combinación.');
 const r=rng(seed),items=[],seen=new Set();
 // Seeded Fisher–Yates per cycle: every eligible template occurs at most once
 // before repetition; successive cycles can use a different deterministic order.
 while(items.length<count){
  const cycle=candidates.slice();
  for(let i=cycle.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cycle[i],cycle[j]]=[cycle[j],cycle[i]]}
  for(const t of cycle){
   if(items.length===count)break;
   const draw=()=>[t.id,...t.params.map(p=>p.min+Math.floor(r()*(p.max-p.min+1)))];
   let item=draw(),key=JSON.stringify(item);
   // Keep classic seed sequences exactly as before. In the expanded catalog,
   // avoid printing identical exercises even when the teacher requests cycles.
   if(catalog==='expanded'&&seen.has(key)){
    for(let i=0;i<32&&seen.has(key);i++){item=draw();key=JSON.stringify(item)}
    // Finite lexicographic fallback: every current template has > MAX combinations.
    if(seen.has(key)){item=[t.id,...t.params.map(p=>p.min)];key=JSON.stringify(item);
     while(seen.has(key)){let j=1;while(j<item.length&&item[j]===t.params[j-1].max){item[j]=t.params[j-1].min;j++}
      if(j===item.length)throw Error('No hay suficientes combinaciones distintas.');item[j]++;key=JSON.stringify(item)}
    }
   }
   items.push(item);seen.add(key)
  }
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
Object.assign(EN,Object.fromEntries(EXTRA.map(e=>[e.entry.id,e.en])));
// Only explicitly related topics. Fixed local paths; never use the incoming
// value as a URL. Routes/labs may be on the previous version: their ordinary
// landing page remains available if the deep-link support is not yet deployed.
const routeLinks={
 lin:'es-mat',pct:'es-mat',mean:'es-est',median:'es-est',prob:'es-est',
 der:'un-cal',mrua:'un-mec',ohm:'un-ele',mol:'un-qui',stress:'un-mat',
 young:'un-res',dens:'un-mat',intlin:'un-int',seriesi:'un-circ',
 elecenergy:'un-circ',sensibleheat:'un-termo',idealgas:'un-termo',
 masspct:'es-reac',dilute:'un-acid',zscore:'un-normal',thermalexp:'un-res'
};
const labLinks={
 lin:['linear',0],intlin:['linear',2],mrua:['acceleration',1],
 ohm:['ohm',0],elecenergy:['ohm',2],zscore:['normal',0],
 sensibleheat:['heat',0],idealgas:['gas',0],thermalexp:['expansion',0]
};
function requestedTemplate(search='',hash=''){
 if(typeof search!=='string'||search.length>2048||typeof hash!=='string'||hash.startsWith('#g='))return null;
 const ids=new URLSearchParams(search).getAll('plantilla');
 return ids.length===1&&byId.has(ids[0])?ids[0]:null;
}
function relatedResources(id){
 if(!byId.has(id))return [];
 const items=[];
 if(Object.hasOwn(routeLinks,id))items.push({kind:'route',href:'/rutas-aprendizaje/?tema='+routeLinks[id]+'#rutas'});
 if(Object.hasOwn(labLinks,id)){const [model,level]=labLinks[id];items.push({kind:'lab',href:'/aprender-interactivo/?modelo='+model+'&nivel='+level})}
 return items;
}
function labels(id,lang='es'){const t=byId.get(id);if(!t)throw Error('Plantilla desconocida.');return lang==='en'?{title:EN[id].title,params:EN[id].params}:{title:t.title,params:t.params.map(p=>p.name)}}
function question(item,lang='es'){const [row]=validate({v:1,items:[item]}).items;const t=byId.get(row[0]);const q={...t.calc(row.slice(1)),title:t.title,area:t.area,level:t.level};if(lang==='en'){const [stem,...steps]=EN[row[0]].text(row.slice(1));return {...q,stem,steps,title:EN[row[0]].title}}return q}
function numeric(raw){if(typeof raw!=='string'&&typeof raw!=='number')return null;const s=String(raw).trim();if(s.length>50||!/^[-+]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(s))return null;const n=Number(s.replace(',','.'));return Number.isFinite(n)?n:null;}
function score(item,raw){const n=numeric(raw),q=question(item);if(n===null)return {valid:false,correct:false};const tolerance=Number.isInteger(q.answer)?1e-8:0.000500001;return {valid:true,correct:Math.abs(n-q.answer)<=tolerance,answer:q.answer,tolerance}}
function encode(d){const j=JSON.stringify(validate(d));const b=typeof Buffer!=='undefined'?Buffer.from(j,'utf8').toString('base64'):btoa(j);const token=b.replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');if(token.length>MAX_TOKEN)throw Error('Guía demasiado larga.');return token}
// Short matching reference on both sheets; not a security token.
function reference(d){let h=2166136261;for(const c of encode(d)){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0}return h.toString(16).toUpperCase().padStart(8,'0')}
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
return {T,byId,areas,MAX,MAX_TOKEN,MAX_URL,CLASSIC_LENGTH,f,validate,eligible,generate,reference,requestedTemplate,relatedResources,question,labels,numeric,score,encode,decode,fromLink,share,contribution};
});
