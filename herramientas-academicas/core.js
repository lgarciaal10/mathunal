(function(root){
"use strict";
const EPS=1e-8;
function num(v,label){if(v===null||v===undefined||String(v).trim()===""||!Number.isFinite(Number(v)))throw Error(label+": escribe un número válido.");return Number(v)}
function scale(min,max){min=num(min,"Mínimo");max=num(max,"Máximo");if(max<=min)throw Error("El máximo debe superar al mínimo.");return {min,max}}
function grade(v,s){const n=num(v,"Nota");if(n<s.min-EPS||n>s.max+EPS)throw Error("Hay notas fuera de la escala definida.");return n}
function required(min,max,target,rows){const s=scale(min,max);target=grade(target,s);if(!rows.length)throw Error("Agrega al menos una evaluación.");let total=0,earned=0,pending=0;
for(const row of rows){const w=num(row.weight,"Peso");if(w<=0||w>100)throw Error("Cada peso debe ser mayor que 0 y máximo 100%.");total+=w;if(String(row.grade??"").trim()==="")pending+=w;else earned+=w*grade(row.grade,s);}
if(Math.abs(total-100)>EPS)throw Error("Los pesos deben sumar 100%. Actualmente suman "+fmt(total)+"%.");
const current=100-pending;const low=(earned+pending*s.min)/100,high=(earned+pending*s.max)/100;
return {total,current,pending,earned:earned/100,knownAverage:current>EPS?earned/current:null,low,high,required:pending>EPS?(100*target-earned)/pending:null,status:pending<EPS?(earned/100+EPS>=target?"done":"missed"):low+EPS>=target?"secured":high+EPS<target?"impossible":"possible"};
}
function weighted(min,max,rows){const s=scale(min,max);let credits=0,sum=0;for(const r of rows){if(!String(r.grade??"").trim()&&!String(r.credits??"").trim())continue;if(!String(r.grade??"").trim()||!String(r.credits??"").trim())throw Error("Completa nota y créditos en cada fila que uses.");const c=num(r.credits,"Créditos");if(c<=0)throw Error("Los créditos deben ser positivos.");credits+=c;sum+=c*grade(r.grade,s)}if(!credits)throw Error("Ingresa al menos una materia con créditos y nota.");return {credits,average:sum/credits}}
const DAYS=["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
function mins(t){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))throw Error("Hora no válida.");return Number(t.slice(0,2))*60+Number(t.slice(3))}
function validateClass(c){if(!String(c.name||"").trim())throw Error("Escribe el nombre de la clase.");if(!Number.isInteger(+c.day)||+c.day<0||+c.day>6)throw Error("Día no válido.");if(mins(c.start)>=mins(c.end))throw Error("La hora final debe ser posterior a la inicial (mismo día).");if(String(c.name).length>100||String(c.room||"").length>100)throw Error("Usa máximo 100 caracteres por campo.");}
function conflicts(classes){classes.forEach(validateClass);const pairs=[];for(let i=0;i<classes.length;i++)for(let j=i+1;j<classes.length;j++){const a=classes[i],b=classes[j];if(+a.day===+b.day&&mins(a.start)<mins(b.end)&&mins(b.start)<mins(a.end))pairs.push([a,b]);}return pairs}
function date(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(v||""))throw Error("Completa las fechas del semestre.");const d=new Date(v+"T00:00:00Z");if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==v)throw Error("Fecha inválida.");return d}
function icsDate(d){return d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z")}
function utc(d,t){const local=new Date(d);local.setUTCHours(0,mins(t)+300);return local}
function escapeICS(v){return String(v).replace(/\\/g,"\\\\").replace(/\r\n|\r|\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,")}
function fold(line){const encoder=new TextEncoder();let out="",current="",len=0;for(const ch of line){const n=encoder.encode(ch).length;if(len+n>75){out+=current+"\r\n";current=" ";len=1}current+=ch;len+=n;}return out+current}
function createICS(classes,start,end,now=new Date()){if(!classes.length)throw Error("Agrega clases antes de exportar.");const a=date(start),b=date(end);if(b<a)throw Error("La fecha final debe ser igual o posterior al inicio.");if((b-a)/86400000>366)throw Error("Elige un intervalo de hasta 367 días.");const clashes=conflicts(classes);if(clashes.length)throw Error("Resuelve los cruces de horario antes de exportar.");const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//MathUNAL//Horario academico//ES","CALSCALE:GREGORIAN","X-WR-CALNAME:Horario académico","X-WR-TIMEZONE:America/Bogota"];let count=0;
for(const c of classes){const first=new Date(a);first.setUTCDate(first.getUTCDate()+(+c.day-first.getUTCDay()+7)%7);if(first>b)continue;const last=new Date(b);last.setUTCDate(last.getUTCDate()-(last.getUTCDay()-c.day+7)%7);const n=1+Math.floor((last-first)/604800000);count++;lines.push("BEGIN:VEVENT","UID:"+escapeICS(c.id||"class-"+count)+"-"+start+"@mathunal.local","DTSTAMP:"+icsDate(now),"DTSTART:"+icsDate(utc(first,c.start)),"DTEND:"+icsDate(utc(first,c.end)),"RRULE:FREQ=WEEKLY;COUNT="+n,"SUMMARY:"+escapeICS(c.name),"LOCATION:"+escapeICS(c.room||""),"DESCRIPTION:Horario de Colombia (America/Bogota). Repite todas las semanas del intervalo. No excluye festivos.","END:VEVENT");}
if(!count)throw Error("Ninguna clase coincide con el intervalo seleccionado.");lines.push("END:VCALENDAR");return {text:lines.map(fold).join("\r\n")+"\r\n",count};}
/* Data grammar: whitespace or semicolon separate values; comma followed by whitespace also separates.
   A dot or comma immediately before decimal digits is a decimal mark. A compact list like 1,2,3
   cannot be distinguished safely; reject it and ask for semicolons/spaces. */
function parseStats(values){const raw=String(values??"").trim();if(!raw)throw Error("Escribe al menos un dato.");
const tokens=raw.split(/\s*;\s*|,\s+|\s+/);
if(tokens.length>3000)throw Error("Máximo 3000 datos.");
return tokens.map(token=>{if(!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?$/.test(token))throw Error("Dato inválido o separador ambiguo. Usa espacios o punto y coma entre valores; conserva la coma decimal dentro de cada número.");
return num(token.replace(",","."),"Dato")})}
function stats(values){const a=parseStats(values).sort((a,b)=>a-b);const n=a.length,mean=a.reduce((s,x)=>s+x,0)/n,median=n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2,sd=Math.sqrt(a.reduce((s,x)=>s+(x-mean)**2,0)/n);if(!Number.isFinite(mean)||!Number.isFinite(sd))throw Error("Los datos producen un resultado fuera de rango.");return {n,mean,median,sd,min:a[0],max:a[n-1]}}
function quadratic(a,b,c){a=num(a,"a");b=num(b,"b");c=num(c,"c");if(a===0)throw Error("a debe ser distinto de 0.");const d=b*b-4*a*c;const center=-b/(2*a);if(!Number.isFinite(d)||!Number.isFinite(center))throw Error("Resultado fuera de rango.");if(d<0){const im=Math.sqrt(-d)/Math.abs(2*a);return {d,complex:true,re:center,im}}const sqrt=Math.sqrt(d),q=-.5*(b+(b>=0?sqrt:-sqrt));const x1=q===0?center:q/a,x2=q===0?center:c/q;if(!Number.isFinite(x1)||!Number.isFinite(x2))throw Error("Resultado fuera de rango.");return {d,x1,x2,complex:false}}
function trig(x,unit){x=num(x,"Ángulo");
if(!["deg","rad"].includes(unit))throw Error("Unidad de ángulo no válida.");
// Return mathematical zeros and vertical asymptotes only for exact quadrantal inputs.
// Do not suppress tiny but genuine values near a quadrant.
if(unit==="deg"&&x%90===0){const quadrant=((x%360+360)%360)/90;return [{sin:0,cos:1,tan:0},{sin:1,cos:0,tan:null},{sin:0,cos:-1,tan:0},{sin:-1,cos:0,tan:null}][quadrant]}
if(unit==="rad"){const quarter=Math.PI/2,k=Math.round(x/quarter);if(Math.abs(k)<=4&&x===k*quarter){const quadrant=(k%4+4)%4;return [{sin:0,cos:1,tan:0},{sin:1,cos:0,tan:null},{sin:0,cos:-1,tan:0},{sin:-1,cos:0,tan:null}][quadrant]}}
if(unit==="deg")x=(x%360)*(Math.PI/180);
if(!Number.isFinite(x))throw Error("Ángulo fuera de rango.");
return {sin:Math.sin(x),cos:Math.cos(x),tan:Math.tan(x)}}
function ohm(mode,a,b){a=num(a,"Valor 1");b=num(b,"Valor 2");if(a<0||b<0)throw Error("Escribe valores no negativos.");if(mode==="v")return {label:"V",v:a*b};if(b===0)throw Error("No se puede dividir entre cero.");if(mode==="i")return {label:"A",v:a/b};if(mode==="r")return {label:"Ω",v:a/b};throw Error("Operación inválida.")}
function fmt(n){if(!Number.isFinite(n))return typeof document!=="undefined"&&document.documentElement.lang==="en"?"Undefined":"No definido";if(n!==0&&(Math.abs(n)<1e-6||Math.abs(n)>=1e9))return n.toExponential(5);return new Intl.NumberFormat(typeof document!=="undefined"&&document.documentElement.lang==="en"?"en-US":"es-CO",{maximumFractionDigits:6}).format(n);}
const api={required,weighted,DAYS,validateClass,conflicts,createICS,stats,quadratic,trig,ohm,fmt};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.AcademicCore=api;
})(typeof globalThis!=="undefined"?globalThis:this);
