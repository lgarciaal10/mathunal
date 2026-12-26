const fs=require('fs'),assert=require('assert/strict'),{JSDOM}=require('jsdom');
const dom=new JSDOM(fs.readFileSync('biblioteca/herramientas/index.html','utf8'),{url:'https://mathunal.test/biblioteca/herramientas/',runScripts:'outside-only'});const w=dom.window,d=w.document;
w.eval(fs.readFileSync('biblioteca/herramientas-v1.js','utf8'));
const forms=Object.fromEntries([...d.querySelectorAll('form[data-tool]')].map(f=>[f.dataset.tool,f]));
function submit(k,values,expected,err=false){let f=forms[k];for(let [n,v] of Object.entries(values))f.elements[n].value=v;f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));let o=f.querySelector('output');assert(o.classList.contains(err?'error':'valid'),o.textContent);for(let x of expected)assert(o.textContent.includes(x),x+' in '+o.textContent);}
function example(k,expected){forms[k].querySelector('[data-example]').click();let o=forms[k].querySelector('output');assert(o.classList.contains('valid'),o.textContent);for(let x of expected)assert(o.textContent.includes(x),x+' in '+o.textContent);}
example('movimiento',['13 m/s','40 m']);submit('movimiento',{v0:3,a:-2,t:5},['-7 m/s','-10 m']);submit('movimiento',{t:-1},['negativo'],true);
example('datos',['14,75','14,5','4,6875','6,25']);submit('datos',{datos:'1,5; 2,5; 3,5'},['Media: 2,5','Mediana: 2,5']);submit('datos',{datos:'7'},['n = 1','no definida']);submit('datos',{datos:'x;3'},['Dato inválido'],true);
example('molaridad',['0,4 mol/L']);submit('molaridad',{n:0,v:1},['0 mol/L']);submit('molaridad',{n:1,v:0},['mayor que cero'],true);
example('esfuerzo',['40 MPa','0,001 (0,1 %)']);submit('esfuerzo',{f:-100,area:50,l:100,dl:-1},['-2 MPa','-0,01 (-1 %)']);submit('esfuerzo',{area:0},['mayor que cero'],true);
forms.molaridad.reset();assert(forms.molaridad.querySelector('output').textContent.includes('Ingresa'));
console.log('PASS 13 escenarios en cuatro herramientas y reinicio');dom.window.close();
