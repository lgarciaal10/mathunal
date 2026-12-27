/* V26: deterministic what-if, schedule moves and Bogotá deadline calculations. */
(function(root,factory){
  const api=factory(typeof module==='object'&&module.exports?require('./core.js'):root.AcademicCore,typeof module==='object'&&module.exports?require('./agenda-core.js'):root.AgendaCore);
  if(typeof module==='object'&&module.exports)module.exports=api;else root.PlanningCore=api;
})(globalThis,function(C,A){
  'use strict';
  const EPS=1e-8, DAY=86400000;
  const pending=r=>String(r.grade??'').trim()==='';
  function scenario(min,max,target,rows,values={}){
    const base=C.required(min,max,target,rows),low=Number(min),high=Number(max);
    const chosen=rows.map((r,i)=>{
      if(!pending(r))return {...r};
      let n=Object.hasOwn(values,i)?Number(values[i]):Math.max(low,Math.min(high,base.required));
      if(Object.hasOwn(values,i)&&String(values[i]??'').trim()==='')throw Error('Completa la nota hipotética.');
      if(!Number.isFinite(n)||n<low-EPS||n>high+EPS)throw Error('Nota hipotética fuera de la escala.');
      return {...r,grade:String(n)};
    });
    const result=C.required(min,max,target,chosen);
    if(!Number.isFinite(result.earned))throw Error('Resultado fuera de rango.');
    return {base,chosen,projected:result.earned,reaches:result.status==='done',gap:result.earned-Number(target),fraction:(result.earned-low)/(high-low),goal:(Number(target)-low)/(high-low)};
  }
  function mins(t){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))throw Error('Hora no válida.');return +t.slice(0,2)*60+ +t.slice(3);}
  const asTime=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  function moveClass(classes,id,day,start){
    const old=classes.find(x=>x.id===id);if(!old)throw Error('No encontramos ese bloque.');
    C.validateClass(old);
    const from=mins(old.start),duration=mins(old.end)-from,to=mins(start??old.start);
    if(to+duration>=1440)throw Error('El bloque terminaría después de la última hora del día (23:59).');
    if(day===null||day===undefined||String(day).trim()==='')throw Error('Día no válido.');
    const changed={...old,day:Number(day),start:asTime(to),end:asTime(to+duration)};C.validateClass(changed);
    const next=classes.map(x=>x.id===id?changed:x);
    const clashes=C.conflicts(next).filter(pair=>pair.some(x=>x.id===id));
    if(clashes.length)throw Error('Cruce: '+clashes.map(pair=>pair.find(x=>x.id!==id).name).join(' y ')+'. El bloque no se movió.');
    return {next,changed,duration};
  }
  function nextDeadline(tasks,now=new Date()){
    const instant=+now;if(!Number.isFinite(instant))throw Error('Fecha actual inválida.');
    const today=A.bogotaToday(now),todayDay=+A.day(today);
    const candidates=[],overdue=[];
    for(const t of tasks){A.validate(t);if(t.completed)continue;
      const date=+A.day(t.date),days=Math.round((date-todayDay)/DAY);
      if(t.time){const due=date+(mins(t.time)+300)*60000,delta=due-instant;
        if(delta<0){overdue.push(t);continue;}
        candidates.push({task:t,days,delta,order:due,precision:'timed'});
      }else{
        if(days<0){overdue.push(t);continue;}
        candidates.push({task:t,days,delta:null,order:date+5*3600000,precision:'date'});
      }
    }
    candidates.sort((a,b)=>a.order-b.order||a.task.title.localeCompare(b.task.title));
    return {next:candidates[0]||null,overdue:overdue.length};
  }
  function countdownLabel(n){
    if(!n)return '';
    if(n.precision==='date')return n.days===0?'Hoy · sin hora definida':n.days===1?'Mañana · sin hora definida':'En '+n.days+' días · sin hora definida';
    const minutes=Math.ceil(n.delta/60000);
    if(minutes===0)return 'Ahora';
    const days=Math.floor(minutes/1440),hours=Math.floor(minutes%1440/60),remaining=minutes%60;
    return 'En '+[days&&days+' d',hours&&hours+' h',remaining&&remaining+' min'].filter(Boolean).join(' ');
  }
  return {scenario,moveClass,nextDeadline,countdownLabel};
});
