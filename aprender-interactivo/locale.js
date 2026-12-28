/* English content for the original Spanish practice. No network requests. */
(function(root){
'use strict';
const C=root.MUInteractive;
let lang=document.documentElement.lang==='en'?'en':'es';
const en=()=>lang==='en';
const t=(es,english)=>en()?english:es;
const num=(n,p=3)=>n.toLocaleString(en()?'en-US':'es-CO',{maximumFractionDigits:p,useGrouping:false});
const areaNames={math:['Mathematics','Functions and change','Derivatives and integrals of a parabola.'],physics:['Physics','Vehicle braking','Rectilinear motion with constant deceleration.'],stats:['Statistics','Distance from the mean','Standardization and distribution of sample means.'],chemistry:['Chemistry','Solution dilution','Conservation of the amount of solute.'],materials:['Materials','Bar under tension','Axial stress and elastic strain.']};
const fieldNames={math:['Coefficient a','Coefficient b','Point x','Constant term c'],physics:['Initial velocity (m/s)','Deceleration magnitude (m/s²)','Reaction time (s)'],stats:['Reference mean','Standard deviation','Observed value','Given z-score','Sample size'],chemistry:['Stock concentration (mol/L)','Stock volume (mL)','Final volume (mL)','Target concentration (mol/L)'],materials:['Axial force (kN)','Cross-sectional area (mm²)','Young’s modulus (GPa)','Length (mm)']};
function area(key){const a=C.areas[key];return en()?{...a,name:areaNames[key][0],label:areaNames[key][1],desc:areaNames[key][2]}:a;}
function exercise(c){
 let e=C.exercise(c);if(!en())return e;
 const {area,level,p}=c;let x={};const f=num;
 const choose=(story,title,unit,hints,error,assume)=>({story,title,unit,hints,error,assume});
 if(area==='math'){
  const {a,b,x:point,c:k}=p,expr=`${f(a)}x² ${b>=0?'+':'−'} ${f(Math.abs(b))}x ${k>=0?'+':'−'} ${f(Math.abs(k))}`,story='Consider the function f(x) = '+expr+'.',assume='Real polynomial function. The integral is signed; it is not the absolute geometric area.';
  if(level===0)x=choose(story,`Find the slope of f at x = ${f(point)}.`,'unitless',['Differentiate each term separately. The derivative of a constant is zero.',`f′(x) = 2(${f(a)})x ${b>=0?'+':'−'} ${f(Math.abs(b))}.`,`Substitute: 2 × ${f(a)} × ${f(point)} + (${f(b)}).`],'Do not confuse the value of the function with its slope. The constant term does not occur in f′.',assume);
  if(level===1)x=choose(story,'At which value of x is the tangent horizontal?','unitless',['A horizontal line has zero slope. Use f′(x), not f(x).',`0 = 2 × ${f(a)} × x + (${f(b)}).`,`Solve for x: −(${f(b)}) / (2 × ${f(a)}).`],'A root of f(x) need not be a point where f′(x)=0. Check the sign when rearranging.',assume);
  if(level===2)x=choose(story,`Calculate the definite integral of f(x) from 0 to ${f(point)}.`,'unitless',['Find an antiderivative by raising each exponent by one and dividing by the new exponent.',`F(t) = (${f(a)}/3)t³ + (${f(b)}/2)t² + (${f(k)})t.`,`Evaluate F(${f(point)}) and subtract F(0). Keep the sign of each term.`],'The definite integral is not generally f(x) × x. Check the linear term and the sign of b.',assume);
 }
 if(area==='physics'){
  const {v,a,r}=p,story=`A vehicle moves in a straight line at ${f(v)} m/s. When braking, it maintains a deceleration of magnitude ${f(a)} m/s² until it stops.`,assume='Ideal model with uniform deceleration on level ground. Reaction time is included only if stated. Not road safety advice.';
  if(level===0)x=choose(story,'How long does braking take?','s',['At rest the final velocity is zero.','Use v_f = v_i − a × t.',`Solve: t = ${f(v)} / ${f(a)}.`],'Use a as a positive magnitude: velocity decreases. Distance and time have different units.',assume);
  if(level===1)x=choose(story,'How far does it travel after braking starts?','m',['The area under the velocity-time curve is distance. During braking it is a triangle.','Combine t = v/a with distance = v × t / 2.',`Substitute d = ${f(v)}² / (2 × ${f(a)}).`],'Do not use v × t without dividing by two: velocity falls linearly to zero.',assume);
  if(level===2)x=choose(story+` Before braking, ${f(r)} s of reaction time pass at constant velocity.`,'What is the total distance between detecting the situation and stopping?','m',['Distinguish the reaction phase from the braking phase.','Add the rectangular area during reaction and the triangular area during braking.',`D = (${f(v)} × ${f(r)}) + ${f(v)}² / (2 × ${f(a)}).`],'Include distance traveled before braking begins. Do not add times to distances.',assume);
 }
 if(area==='stats'){
  const {mu,sigma,x:obs,z,n}=p,assume='Known population standard deviation. For a sample mean, independent and identically distributed observations; a normal distribution is an illustrative model for the mean.';
  if(level===0)x=choose(`The reference distribution has mean ${f(mu)} and standard deviation ${f(sigma)}. An observation is ${f(obs)}.`,'Calculate its z-score.','unitless',['z measures relative position in standard deviations.','Use z = (x − μ) / σ.',`Substitute (${f(obs)} − ${f(mu)}) / ${f(sigma)}.`],'Do not divide by the mean. Below μ, z is negative.',assume);
  if(level===1)x=choose(`A distribution has mean ${f(mu)} and standard deviation ${f(sigma)}. A value has z-score ${f(z)}.`,'Find the original value x.','variable units',['The equation z = (x − μ)/σ transforms the original scale.','Rearrange x = μ + zσ.',`Substitute ${f(mu)} + (${f(z)}) × ${f(sigma)}.`],'Multiply z by σ and then add μ. z is not the value on the original scale.',assume);
  if(level===2)x=choose(`A population has mean ${f(mu)} and standard deviation ${f(sigma)}. An independent sample of ${n} observations has mean ${f(obs)}.`,'Calculate the z-score of the sample mean.','unitless',['Variability of sample means differs from that of single observations.','Standard error is σ/√n. Use that denominator for z.',`z = (${f(obs)} − ${f(mu)}) / (${f(sigma)} / √${n}).`],'Do not divide by σ or σ/n. Standardize a sample mean using σ/√n.',assume);
 }
 if(area==='chemistry'){
  const {c:stock,v,V,target}=p,assume='Ideal dilution without reaction or loss of solute; volumes are treated as additive. Calculation exercise, not a laboratory protocol.';
  if(level===0)x=choose(`You have ${f(v)} mL of a ${f(stock)} mol/L solution and dilute it to ${f(V)} mL.`,'Calculate the final concentration.','mol/L',['The amount of solute remains constant.','C₁V₁ = C₂V₂. Use the same units for both volumes.',`C₂ = ${f(stock)} × ${f(v)} / ${f(V)}.`],'Do not confuse final volume with added volume. Both volumes must be in the same unit.',assume);
  if(level===1)x=choose(`You need ${f(V)} mL of a ${f(target)} mol/L solution from a stock of ${f(stock)} mol/L.`,'What stock volume do you need?','mL',['Conserve the amount of solute: C₁V₁=C₂V₂.','Rearrange V₁ = C₂V₂/C₁.',`V₁ = ${f(target)} × ${f(V)} / ${f(stock)}.`],'Do not multiply by C₁. A more dilute solution needs less stock than the final volume.',assume);
  if(level===2)x=choose(`Start with ${f(v)} mL at ${f(stock)} mol/L and aim for ${f(target)} mol/L.`,'How many mL of solvent are added?','mL',['First calculate the final volume, conserving solute.','V₂ = C₁V₁/C₂. Added solvent is V₂ − V₁.',`Added V = ${f(stock)} × ${f(v)} / ${f(target)} − ${f(v)}.`],'The volume calculated by the dilution equation is the final volume, not the added volume.',assume);
 }
 if(area==='materials'){
  const {f:force,A,E,L}=p,story=`A straight bar with cross-sectional area ${f(A)} mm² is under an axial tensile force of ${f(force)} kN.`,assume='Ideal uniaxial model, constant cross-section, hypothetical material in the linear elastic regime. Does not assess strength, fatigue or structural safety.';
  if(level===0)x=choose(story,'Calculate the average normal stress.','MPa',['Average normal stress is force divided by area.','Convert kN to N; 1 N/mm² = 1 MPa.',`σ = ${f(force)} × 1000 / ${f(A)}.`],'A kN equals 1000 N. Using N/mm² gives MPa directly.',assume);
  if(level===1)x=choose(story+` Young's modulus is ${f(E)} GPa.`,'Calculate strain in microstrain (µε).','µε',['In linear elasticity, ε=σ/E.','Convert E from GPa to MPa to match σ; then multiply by 10⁶.',`ε (µε) = [(${f(force)} × 1000 / ${f(A)}) / (${f(E)} × 1000)] × 10⁶.`],'Match the units of σ and E. Multiply by one million to convert dimensionless strain to µε.',assume);
  if(level===2)x=choose(story+` Young's modulus is ${f(E)} GPa and initial length is ${f(L)} mm.`,'Calculate the elongation of the bar.','mm',['First calculate axial stress and strain.','Strain is ΔL/L, so ΔL = εL.',`ΔL = [(${f(force)} × 1000 / ${f(A)}) / (${f(E)} × 1000)] × ${f(L)}.`],'Strain is not a distance. Multiply by length and match the modulus units.',assume);
 }
 const givens=e.givens.map(row=>[row[0],fieldNames[area][C.fields[area].findIndex(r=>r[0]===row[0])],...row.slice(2)]);
 return {...e,...x,givens};
}
const staticPairs=[['.skip','Skip to content'],['.mu27-menu summary','More ▾'],['.mu27-gear .mu27-menu-kicker','MathUNAL theme'],['.mu27-gear [data-theme=dark]','Dark blue'],['.mu27-gear [data-theme=gray]','Gray'],['.mu27-gear [data-theme=black]','OLED black'],['.mu27-gear [data-theme=light]','Light'],['.language-kicker','Language'],['.mu27-context a','Home'],['.mu27-context span','Interactive practice'],['.intro .eyebrow','PARAMETRIC PRACTICE · MATHUNAL'],['.lede','Change the data, predict the result and compare your method with the model. Learn to solve the problem when conditions change, instead of memorizing an answer.'],['.intro-stats>div:first-child span','solved'],['.intro-stats>div:nth-child(2) span','on the first try, without hints'],['.module-actions label','Level'],['#difficulty option:nth-child(1)','Beginner'],['#difficulty option:nth-child(2)','Intermediate'],['#difficulty option:nth-child(3)','Advanced'],['#new','New exercise'],['.problem .eyebrow','THE CHALLENGE'],['label[for=answer]','Your answer'],['#grade','Check'],['#steps-title','Solution guide'],['#hint','Show hint'],['#reveal','Show full solution'],['.graph-head .eyebrow','INTERACTIVE MODEL'],['#model-title','Observe the behavior'],['.live-indicator','Live'],['#parameters-title','Change the conditions'],['#reset','Reset data'],['.parameters>p','The controls update the exercise and graph. Changing a value starts a new attempt.'],['.assumptions summary','Model assumptions and scope'],['.progress .eyebrow','YOUR REVIEW'],['#progress-heading','Progress by area'],['.next-link','Explore MathUNAL subjects'],['.next-link + a','National library'],['footer p','Original educational exercises and models · MathUNAL. Generated values for practice; not official exams. Practice is not synchronized or used to award grades.']];
function applyStatic(){
 if(!en())return;
 document.title='Experiment and solve · MathUNAL';
 document.querySelector('.intro h1').firstChild.nodeValue='Experiment and solve';
 for(const [selector,value] of staticPairs){const el=document.querySelector(selector);if(!el)continue;if(el.firstChild?.nodeType===3)el.firstChild.nodeValue=value;else if(selector==='.live-indicator')el.lastChild.nodeValue=value;else el.textContent=value;}
 const links={'/#formulas':'Formulas','/#simulacros':'Mock exams','/#diagnostico':'Diagnostic','/biblioteca/':'Library','/#materias':'Subjects','/#promedio':'Grade average','/#calendario':'Calendar','/aprender-interactivo/':'Interactive practice'};for(const nav of document.querySelectorAll('header nav a')){const label=links[nav.getAttribute('href')];if(label)nav.textContent=label;}
 for(const [selector,label] of [['.mu27-logo','MathUNAL home'],['.mu27-menu summary','More sections'],['.mu27-gear summary','Theme and language settings'],['#language','Change language'],['#areas','Exercise area'],['#steps-list','Progressive hints'],['.intro-stats','Local practice progress']])document.querySelector(selector)?.setAttribute('aria-label',label);
 document.getElementById('answer').placeholder='E.g. 12.50';
}
root.MUPracticeLocale={en,t,num,area,exercise,applyStatic};
})(globalThis);
