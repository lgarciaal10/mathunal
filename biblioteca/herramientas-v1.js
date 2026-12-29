(()=>{'use strict';
const locale=window.BibliotecaLocale,t=(es,en)=>locale?locale.t(es,en):es;
const formats={es:new Intl.NumberFormat('es-CO',{maximumFractionDigits:8,useGrouping:false}),en:new Intl.NumberFormat('en-US',{maximumFractionDigits:8,useGrouping:false})};
const fmt=n=>!Number.isFinite(n)?t('no representable','not representable'):Math.abs(n)>1e10||(Math.abs(n)>0&&Math.abs(n)<1e-8)?n.toExponential(5):formats[locale?.lang||'es'].format(Object.is(n,-0)?0:n);
const val=(f,k)=>{const el=f.elements[k],n=el.valueAsNumber;if(!el.value||!Number.isFinite(n)||Math.abs(n)>1e12){const label=el.closest('label').childNodes[0].textContent.trim();throw new Error(t('Revisa '+label+': debe ser un número finito (magnitud ≤ 10¹²).','Check '+label+': use a finite number (magnitude ≤ 10¹²).'))}return n};
const positive=(v,es,en)=>{if(!(v>0))throw new Error(t(es+' debe ser mayor que cero.',en+' must be greater than zero.'));return v};
function solve(f){
 const k=f.dataset.tool;
 if(k==='movimiento'){
  const v0=val(f,'v0'),a=val(f,'a'),time=val(f,'t');if(time<0)throw new Error(t('El tiempo no puede ser negativo.','Time cannot be negative.'));
  const v=v0+a*time,x=v0*time+.5*a*time*time;
  return t('Velocidad final: ','Final velocity: ')+fmt(v)+' m/s\n'+t('Desplazamiento: ','Displacement: ')+fmt(x)+' m\nv = '+fmt(v0)+' + ('+fmt(a)+')('+fmt(time)+')\nΔx = ('+fmt(v0)+')('+fmt(time)+') + ½('+fmt(a)+')('+fmt(time)+')²';
 }
 if(k==='datos'){
  const raw=f.elements.datos.value.trim();
  if(!raw)throw new Error(t('Ingresa por lo menos un dato.','Enter at least one value.'));
  const toks=raw.split(/[;\s]+/).filter(Boolean);
  if(toks.length>5000)throw new Error(t('Usa máximo 5.000 datos.','Use no more than 5,000 values.'));
  const nums=toks.map(x=>{if(!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?$/.test(x))throw new Error(t('Dato inválido: '+x.slice(0,30)+'. Separa datos con punto y coma o espacio.','Invalid value: '+x.slice(0,30)+'. Separate values with a semicolon or space.'));const n=Number(x.replace(',','.'));if(!Number.isFinite(n)||Math.abs(n)>1e12)throw new Error(t('Usa números finitos de magnitud ≤ 10¹².','Use finite numbers of magnitude ≤ 10¹².'));return n;});
  let mean=0,m2=0;nums.forEach((x,i)=>{const dx=x-mean;mean+=dx/(i+1);m2+=dx*(x-mean);});const n=nums.length,a=nums.slice().sort((a,b)=>a-b),med=n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2,pop=Math.max(0,m2/n);
  return 'n = '+n+'\n'+t('Media: ','Mean: ')+fmt(mean)+'\n'+t('Mediana: ','Median: ')+fmt(med)+'\n'+t('Mínimo: ','Minimum: ')+fmt(a[0])+t(' · Máximo: ',' · Maximum: ')+fmt(a[n-1])+t(' · Rango: ',' · Range: ')+fmt(a[n-1]-a[0])+'\n'+t('Varianza poblacional: ','Population variance: ')+fmt(pop)+t(' · Desv. poblacional: ',' · Population SD: ')+fmt(Math.sqrt(pop))+'\n'+t('Varianza muestral: ','Sample variance: ')+(n>1?fmt(Math.max(0,m2/(n-1))):t('no definida (n=1)','undefined (n=1)'))+t(' · Desv. muestral: ',' · Sample SD: ')+(n>1?fmt(Math.sqrt(Math.max(0,m2/(n-1)))):t('no definida','undefined'))+'\n'+t('La varianza poblacional divide entre n; la muestral entre n − 1.','Population variance divides by n; sample variance divides by n − 1.');
 }
 if(k==='molaridad'){
  const n=val(f,'n'),v=positive(val(f,'v'),'El volumen final','Final volume');if(n<0)throw new Error(t('La cantidad de soluto no puede ser negativa.','The amount of solute cannot be negative.'));
  const m=n/v;if(!Number.isFinite(m))throw new Error(t('Resultado fuera del rango numérico.','Result outside the numeric range.'));
  return t('Molaridad: ','Molarity: ')+fmt(m)+' mol/L\nM = n/V = '+fmt(n)+' mol / '+fmt(v)+' L';
 }
 if(k==='esfuerzo'){
  const F=val(f,'f'),A=positive(val(f,'area'),'El área inicial','Initial area'),L=positive(val(f,'l'),'La longitud inicial','Initial length'),dl=val(f,'dl');if(L+dl<=0)throw new Error(t('La longitud final debe ser positiva.','Final length must be positive.'));const sig=F/A,eps=dl/L;if(!Number.isFinite(sig)||!Number.isFinite(eps)||!Number.isFinite(eps*100))throw new Error(t('Resultado fuera del rango numérico.','Result outside the numeric range.'));
  return t('Esfuerzo nominal: ','Engineering stress: ')+fmt(sig)+' MPa\n'+t('Deformación nominal: ','Engineering strain: ')+fmt(eps)+' ('+fmt(eps*100)+' %)\nσ = '+fmt(F)+' N / '+fmt(A)+' mm²\nε = '+fmt(dl)+' mm / '+fmt(L)+' mm\n'+t('Signo positivo: tracción/alargamiento; negativo: compresión/acortamiento.','Positive sign: tension/extension; negative: compression/shortening.');
 }
 throw new Error(t('Herramienta no disponible.','Tool unavailable.'));
}
for(const f of document.querySelectorAll('form[data-tool]')){
 const o=f.querySelector('output');let submitted=false;
 const reset=()=>{submitted=false;o.className='calc-output';o.textContent=t('Ingresa los datos y calcula.','Enter the data and calculate.')};
 const run=()=>{submitted=true;try{o.textContent=solve(f);o.className='calc-output valid'}catch(e){o.textContent=e.message;o.className='calc-output error'}};
 f.addEventListener('submit',e=>{e.preventDefault();run()});
 f.addEventListener('input',reset);f.addEventListener('reset',reset);
 f.querySelector('[data-example]').addEventListener('click',e=>{const str=e.currentTarget.dataset.example;if(f.dataset.tool==='datos'){f.elements.datos.value=str.slice(6)}else{str.split(';').forEach(kv=>{const [k,v]=kv.split('=');f.elements[k].value=v})}run()});
 document.addEventListener('biblioteca:language',()=>{if(submitted)run();else reset()});
}
})();
