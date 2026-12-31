'use strict';
const assert=require('node:assert/strict'),{routes,legacyQuestionIds}=require('./bank.js'),en=require('./bank-en.js'),H=require('./hub.js'),P=require('./planner-core.js');
const results=[];
function test(name,f){f();results.push(name)}
// Independent calculations from the printed stems, not the keyed answer or notes.
// Values are checked against every option in both languages, including units.
const expected={
'es-geo-1':[14*9/2,'m²'],'es-geo-2':[Math.hypot(9,12),'cm'],'es-geo-3':[8/10,''],
'es-model-1':[8*250/100,'m'],'es-model-2':[54*1000/3600,'m/s'],'es-model-3':[3*8/6,'h'],
'es-ondas-1':[18/6,'Hz'],'es-ondas-2':[5*2.4,'m/s'],'es-ondas-3':[35,'°'],
'es-reac-1':[9+16,'g'],'es-reac-2':[12/(12+108)*100,'%'],'es-reac-3':[3*2,''],
'es-disp-1':[Math.max(17,11,14,20,18)-Math.min(17,11,14,20,18),'min'],'es-disp-2':[14/40*100,'%'],'es-disp-3':[(4*6+6*11)/(4+6),''],
'un-int-1':[2*3**2+2*3-(2*0**2+2*0),''],'un-int-2':[(3*5**2-3*1**2)/(5-1),'W'],'un-int-3':[2**4/2+2**2,''],
'un-lin-1':[3*4-2*5,''],'un-lin-3':[4*3-1*2,''],
'un-edo-1':[2**3+4,''],'un-edo-2':[12*Math.exp(Math.log(2)*9/3),''],'un-edo-3':[20/4,''],
'un-termo-1':[180*450/300,'kPa'],'un-termo-2':[520-180,'J'],'un-termo-3':[.75*400*20,'J'],
'un-fluido-1':[12*2/4,'m/s'],'un-fluido-2':[1000*10*3.5/1000,'kPa'],'un-fluido-3':[.003*1000*10,'N'],
'un-circ-1':[20**2/(2+8),'W'],'un-circ-2':[18*6/(3+6),'V'],'un-circ-3':[4*9,'µC'],
'un-acid-1':[.60*40/240,'mol/L'],'un-acid-2':[-Math.log10(1e-3),''],'un-acid-3':[.002**2/.020,''],
'un-cinet-1':[Math.log(.016/.004)/Math.log(.20/.10),''],'un-cinet-2':[.8*Math.pow(.5,36/12),'mol/L'],'un-cinet-3':[-48*2.5,'kJ'],
'un-normal-1':[(81-72)/6,''],'un-normal-2':[1/2,''],'un-normal-3':[100+12*1,''],
'un-reg-1':[18+2.5*6,'L'],'un-reg-2':[41-46,''],
'un-res-1':[5e3*2/(200e9*100e-6)*1e3,'mm'],'un-res-2':[12e-6*1.5*50*1e3,'mm']
};
const supers={ '⁻':'-', '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9' };
function readOption(s,lang){
 const m=s.match(/^([−-]?\d+(?:[.,]\d+)*)(?:×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?\s*(.*)$/);
 if(!m)return null;
 let n=Number((lang==='es'?m[1].replace(/\./g,'').replace(',','.'):m[1].replace(/,/g,'')).replace('−','-'));
 if(m[2])n*=10**Number([...m[2]].map(c=>supers[c]).join(''));
 return {n,unit:m[3]};
}
function countCorrect(options,lang,id){
 const x=expected[id];
 if(x)return options.flatMap((s,i)=>{const o=readOption(s,lang);return o&&o.unit===x[1]&&Math.abs(o.n-x[0])<1e-9*Math.max(1,Math.abs(x[0]))?[i]:[]});
 if(id==='un-lin-2')return options.flatMap((s,i)=>{const m=s.match(/^\((\d+),(\d+)\)$/);if(!m)return [];const a=Number(m[1]),b=Number(m[2]);return a+b===11&&2*a+5*b===37?[i]:[]});
 if(id==='un-reg-3'){// r>0 implies a positive sample association, not causation, percent, or negative association.
  const supported=lang==='es'?'Hay asociación lineal positiva en la muestra.':'There is a positive linear association in the sample.';
  return options.flatMap((s,i)=>s===supported?[i]:[]);
 }
 if(id==='un-res-3'){// F,L,A cancel in the ratio of FL/(EA).
  const ratio=210/70,relations={'δ_A=3δ_B':3,'δ_B=3δ_A':1/3,'δ_A=δ_B':1,'δ_A=9δ_B':9};
  return options.flatMap((s,i)=>relations[s]===ratio?[i]:[]);
 }
 throw Error('No check for '+id);
}
const added=routes.filter(r=>r.questions.some(q=>!legacyQuestionIds.includes(q.id))),questions=added.flatMap(r=>r.questions);
test('16 rutas nuevas y 48 preguntas, 36 IDs previos únicos',()=>{assert.equal(added.length,16);assert.equal(questions.length,48);assert.equal(legacyQuestionIds.length,36);assert.equal(new Set(routes.map(r=>r.id)).size,28);assert.equal(new Set(routes.flatMap(r=>r.questions.map(q=>q.id))).size,84);assert.equal(Object.keys(expected).length+3,48)});
for(const q of questions)test(q.id+' · cálculo y unicidad ES/EN',()=>{
 for(const lang of ['es','en']){
  const opts=lang==='es'?q.options:en.questions[q.id][2],notes=lang==='es'?q.notes:en.questions[q.id][3],prefix=lang==='es'?'Correcto:':'Correct:';
  assert.deepEqual(countCorrect(opts,lang,q.id),[q.key]);assert.equal(new Set(opts).size,4);assert.equal(notes.length,4);assert.equal(notes.filter(x=>x.startsWith(prefix)).length,1);assert.ok(notes[q.key].startsWith(prefix));
 }
});
test('Rotación ampliada 84/30/54 cubre todas las preguntas sin repetir',()=>{
 for(const [level,n] of [['',84],['Colegio',30],['Universidad',54]]){const day=H.EXPANDED_FROM,ids=Array.from({length:n},(_,i)=>H.dailyItem(H.addDays(day,i),level));assert.equal(new Set(ids.map(x=>x.question.id)).size,n);assert.ok(ids.every(x=>!level||x.route.level===level));assert.ok(!legacyQuestionIds.includes(ids[0].question.id));assert.equal(H.dailyItem(H.addDays(day,n),level).question.id,ids[0].question.id)}
});
test('Rotación histórica anterior a expansión sigue idéntica con datos reales v1',()=>{for(const level of ['','Colegio','Universidad'])for(let i=0;i<90;i++){const day=H.addDays('2026-09-30',i);assert.equal(H.dailyItem(day,level).question.id,H.legacyDailyItem(day,level).question.id)}});
test('Una asignación completada antes de desplegar v2 sigue intacta y no se reemplaza',()=>{
 const s=H.fresh(),day='2027-01-10',level='Colegio',id=H.legacyDailyItem(day,level).question.id;
 assert.notEqual(H.dailyItem(day,level).question.id,id);
 s.daily[day]={[level]:{id,correct:true}};s.history[day]={correct:1,total:1};const n=H.normalize(s);assert.deepEqual(n.daily,s.daily);assert.equal(H.dailyItem(day,level,n).question.id,id);assert.equal(n.history[day].total,1);assert.equal(H.markDaily(n,day,level,id,false).correct,true);
});
test('Pausa diaria v1 no contestada luego del corte: restaura ID y registra una sola respuesta',()=>{
 const s=H.fresh(),day='2027-01-12',level='Universidad',id=H.legacyDailyItem(day,level).question.id,q=H.lookup.get(id).question;
 s.resume={kind:'daily',ids:[id],index:0,answers:[],submitted:false,selected:q.key,day,level};
 const n=H.normalize(s);assert.equal(n.resume.ids[0],id);assert.equal(H.dailyItem(day,level,n).question.id,id);
 const correct=H.recordAnswer(n,id,q.key,day);H.markDaily(n,day,level,id,correct);n.resume.answers=[{id,selected:q.key,correct}];n.resume.submitted=true;
 const next=H.normalize(n);assert.equal(next.resume.ids[0],id);assert.equal(next.history[day].total,1);assert.equal(next.daily[day][level].id,id);
});
test('Registro diario con ID inválido o nivel ajeno sigue rechazándose',()=>{const s=H.fresh(),day='2027-01-12';s.daily[day]={Universidad:{id:'em1',correct:true}};assert.deepEqual(H.normalize(s).daily,{});assert.throws(()=>H.markDaily(s,day,'Universidad','em1',true))});
test('Plan existente conserva tareas, y plan nuevo incluye las rutas añadidas',()=>{
 const s=H.fresh(),day='2026-12-29'; const cfg={name:'Parcial',exam:'2027-01-20',minutes:[20,20,20,20,20,20,20],topics:['un-cal']};
 s.plan=P.makePlan(cfg,s,day);const id=s.plan.tasks[0].id,qid=s.plan.tasks[0].qid;assert.ok(P.markTask(s.plan,id,qid,true,day));assert.deepEqual(H.normalize(s).plan,s.plan);
 const plan=P.makePlan({...cfg,topics:['un-termo','un-normal','un-res']},s,day);assert.equal(plan.tasks.filter(t=>t.kind==='initial').length,9);assert.deepEqual(new Set(plan.tasks.map(t=>H.lookup.get(t.qid).route.id)),new Set(['un-termo','un-normal','un-res']));
});
console.log(JSON.stringify({passes:results.length,checks:results},null,2));
