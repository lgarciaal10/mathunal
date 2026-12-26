(()=>{'use strict';
const nf=new Intl.NumberFormat('es-CO',{maximumFractionDigits:8,useGrouping:false});
const fmt=n=>!Number.isFinite(n)?'no representable':Math.abs(n)>1e10||(Math.abs(n)>0&&Math.abs(n)<1e-8)?n.toExponential(5):nf.format(Object.is(n,-0)?0:n);
const val=(f,k)=>{const el=f.elements[k],n=el.valueAsNumber;if(!el.value||!Number.isFinite(n)||Math.abs(n)>1e12)throw new Error('Revisa '+el.closest('label').childNodes[0].textContent.trim()+': debe ser un número finito (magnitud ≤ 10¹²).');return n};
const positive=(v,l)=>{if(!(v>0))throw new Error(l+' debe ser mayor que cero.');return v};
function solve(f){
 const k=f.dataset.tool;
 if(k==='movimiento'){
  const v0=val(f,'v0'),a=val(f,'a'),t=val(f,'t');if(t<0)throw new Error('El tiempo no puede ser negativo.');
  const v=v0+a*t,x=v0*t+.5*a*t*t;
  return 'Velocidad final: '+fmt(v)+' m/s\nDesplazamiento: '+fmt(x)+' m\nv = '+fmt(v0)+' + ('+fmt(a)+')('+fmt(t)+')\nΔx = ('+fmt(v0)+')('+fmt(t)+') + ½('+fmt(a)+')('+fmt(t)+')²';
 }
 if(k==='datos'){
  const raw=f.elements.datos.value.trim();
  if(!raw)throw new Error('Ingresa por lo menos un dato.');
  const toks=raw.split(/[;\s]+/).filter(Boolean);
  if(toks.length>5000)throw new Error('Usa máximo 5.000 datos.');
  const nums=toks.map(x=>{if(!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?$/.test(x))throw new Error('Dato inválido: '+x.slice(0,30)+'. Separa datos con punto y coma o espacio.');const n=Number(x.replace(',','.'));if(!Number.isFinite(n)||Math.abs(n)>1e12)throw new Error('Usa números finitos de magnitud ≤ 10¹².');return n;});
  let mean=0,m2=0;nums.forEach((x,i)=>{const dx=x-mean;mean+=dx/(i+1);m2+=dx*(x-mean);});const n=nums.length,a=nums.slice().sort((a,b)=>a-b),med=n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2, pop=Math.max(0,m2/n);
  return 'n = '+n+'\nMedia: '+fmt(mean)+'\nMediana: '+fmt(med)+'\nMínimo: '+fmt(a[0])+' · Máximo: '+fmt(a[n-1])+' · Rango: '+fmt(a[n-1]-a[0])+'\nVarianza poblacional: '+fmt(pop)+' · Desv. poblacional: '+fmt(Math.sqrt(pop))+'\nVarianza muestral: '+(n>1?fmt(Math.max(0,m2/(n-1))):'no definida (n=1)')+' · Desv. muestral: '+(n>1?fmt(Math.sqrt(Math.max(0,m2/(n-1)))):'no definida')+'\nLa varianza poblacional divide entre n; la muestral entre n − 1.';
 }
 if(k==='molaridad'){
  const n=val(f,'n'),v=positive(val(f,'v'),'El volumen final');if(n<0)throw new Error('La cantidad de soluto no puede ser negativa.');
  const m=n/v;if(!Number.isFinite(m))throw new Error('Resultado fuera del rango numérico.');
  return 'Molaridad: '+fmt(m)+' mol/L\nM = n/V = '+fmt(n)+' mol / '+fmt(v)+' L';
 }
 if(k==='esfuerzo'){
  const F=val(f,'f'),A=positive(val(f,'area'),'El área inicial'),L=positive(val(f,'l'),'La longitud inicial'),dl=val(f,'dl');if(L+dl<=0)throw new Error('La longitud final debe ser positiva.');const sig=F/A,eps=dl/L;if(!Number.isFinite(sig)||!Number.isFinite(eps)||!Number.isFinite(eps*100))throw new Error('Resultado fuera del rango numérico.');
  return 'Esfuerzo nominal: '+fmt(sig)+' MPa\nDeformación nominal: '+fmt(eps)+' ('+fmt(eps*100)+' %)\nσ = '+fmt(F)+' N / '+fmt(A)+' mm²\nε = '+fmt(dl)+' mm / '+fmt(L)+' mm\nSigno positivo: tracción/alargamiento; negativo: compresión/acortamiento.';
 }
 throw new Error('Herramienta no disponible.');
}
for(const f of document.querySelectorAll('form[data-tool]')){
 const o=f.querySelector('output');
 const reset=()=>{o.className='calc-output';o.textContent='Ingresa los datos y calcula.'};
 const run=()=>{try{o.textContent=solve(f);o.className='calc-output valid'}catch(e){o.textContent=e.message;o.className='calc-output error'}};
 f.addEventListener('submit',e=>{e.preventDefault();run()});
 f.addEventListener('input',reset);f.addEventListener('reset',reset);
 f.querySelector('[data-example]').addEventListener('click',e=>{const str=e.currentTarget.dataset.example;if(f.dataset.tool==='datos'){f.elements.datos.value=str.slice(6)}else{str.split(';').forEach(kv=>{const [k,v]=kv.split('=');f.elements[k].value=v})}run()});
}
})();
