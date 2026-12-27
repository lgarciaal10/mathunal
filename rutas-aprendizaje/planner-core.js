/* V26: planificación local orientativa. Preguntas originales del banco existente. */
(function(root,factory){const core=factory(typeof module==='object'&&module.exports?require('./bank.js'):root.MathLearningBank);if(typeof module==='object'&&module.exports)module.exports=core;else root.MUStudyPlanner=core;})(globalThis,function(bank){
'use strict';
const {routes}=bank;
const quiz=new Map(routes.flatMap(r=>r.questions.map(q=>[q.id,{route:r,question:q}])));
const DAY=86400000, MINUTES_PER_QUESTION=5, MAX_HORIZON=365;
const own=(obj,k)=>obj!=null&&Object.prototype.hasOwnProperty.call(obj,k);
const dayValid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const stamp=d=>Date.parse(d+'T12:00:00Z');
const dayAdd=(d,n)=>new Date(stamp(d)+n*DAY).toISOString().slice(0,10);
const distance=(a,b)=>(stamp(b)-stamp(a))/DAY;
const dow=d=>new Date(stamp(d)).getUTCDay();
function validateConfig(raw){
 if(!raw||!dayValid(raw.exam)||!Array.isArray(raw.minutes)||raw.minutes.length!==7||!Array.isArray(raw.topics))return null;
 const minutes=raw.minutes.map(n=>Number.isInteger(n)&&n>=0&&n<=180?n:null);
 if(minutes.some(n=>n===null)||minutes.every(n=>n<MINUTES_PER_QUESTION))return null;
 const topics=[...new Set(raw.topics)].filter(id=>routes.some(r=>r.id===id));
 if(!topics.length||topics.length!==new Set(raw.topics).size)return null;
 const name=typeof raw.name==='string'?raw.name.trim().slice(0,80):'';
 if(!name)return null;
 return {name,exam:raw.exam,minutes,topics};
}
function eligibleDates(config,today){
 if(!dayValid(today)||!dayValid(config.exam)||distance(today,config.exam)<1||distance(today,config.exam)>MAX_HORIZON)return [];
 const dates=[];
 for(let d=today;d<config.exam;d=dayAdd(d,1)){const m=config.minutes[dow(d)];if(m>=MINUTES_PER_QUESTION)dates.push({date:d,minutes:m,capacity:Math.floor(m/MINUTES_PER_QUESTION),used:0});}
 return dates;
}
function rankQuestions(config,state,today){
 const questionIds=routes.filter(r=>config.topics.includes(r.id)).flatMap(r=>r.questions.map(q=>q.id));
 return questionIds.sort((a,b)=>{
  const rank=id=>own(state.errors,id)?0:(state.schedule?.[id]?.due<=today?1:(!state.attempted?.[id]?2:3));
  const c=rank(a)-rank(b);if(c)return c;
  if(rank(a)===0)return (state.errors[b]?.count||0)-(state.errors[a]?.count||0);
  if(rank(a)===1)return String(state.schedule[a]?.due||'').localeCompare(String(state.schedule[b]?.due||''));
  return 0;
 });
}
function makePlan(raw,state={},today){
 const config=validateConfig(raw);if(!config)throw new Error('Escribe qué vas a preparar, elige temas y asigna al menos cinco minutos en un día.');
 if(!dayValid(today)||config.exam<=today)throw new Error('La fecha debe ser posterior a hoy. El estudio se programa hasta el día anterior al examen.');
 if(distance(today,config.exam)>MAX_HORIZON)throw new Error('Puedes planificar hasta 365 días.');
 const dates=eligibleDates(config,today);if(!dates.length)throw new Error('No hay un día con tiempo suficiente antes de la fecha del examen.');
 const ordered=rankQuestions(config,state,today),tasks=[],first={};
 let cursor=0;
 const add=(id,date,kind)=>{date.used++;tasks.push({id:date.date+':'+id+':'+kind,qid:id,date:date.date,kind});};
 for(const id of ordered){while(cursor<dates.length&&dates[cursor].used>=dates[cursor].capacity)cursor++;if(cursor===dates.length)break;first[id]=dates[cursor].date;add(id,dates[cursor],'initial');}
 // Coverage is prioritized. Optional second practice at least two calendar days after first.
 const lastFirst=tasks.length?tasks[tasks.length-1].date:today;
 if(Object.keys(first).length===ordered.length)for(const id of ordered){
  const date=dates.find(d=>d.date>=lastFirst&&distance(first[id],d.date)>=2&&d.used<d.capacity);if(date)add(id,date,'review');
 }
 tasks.sort((a,b)=>a.date.localeCompare(b.date));return {version:1,created:today,config,tasks,done:{}};
}
function normalizePlan(raw){
 if(!raw||raw.version!==1||!dayValid(raw.created))return null;
 const config=validateConfig(raw.config);if(!config||!Array.isArray(raw.tasks)||config.exam<=raw.created||distance(raw.created,config.exam)>MAX_HORIZON)return null;
 const tasks=[],seen=new Set(),used={},initial={},allowed=eligibleDates(config,raw.created);
 const byDate=new Map(allowed.map(x=>[x.date,x.capacity]));
 for(const t of raw.tasks.slice(0,quiz.size*2)){
  if(!t||!quiz.has(t.qid)||!config.topics.includes(quiz.get(t.qid).route.id)||!byDate.has(t.date)||!['initial','review'].includes(t.kind))continue;
  const id=t.date+':'+t.qid+':'+t.kind,unique=t.qid+':'+t.kind;
  if(t.id!==id||seen.has(unique)||(used[t.date]||0)>=byDate.get(t.date))continue;
  if(t.kind==='review'&&(!initial[t.qid]||distance(initial[t.qid],t.date)<2))continue;
  if(t.kind==='initial')initial[t.qid]=t.date;
  tasks.push({id,qid:t.qid,date:t.date,kind:t.kind});seen.add(unique);used[t.date]=(used[t.date]||0)+1;
 }
 if(!tasks.length)return null;
 tasks.sort((a,b)=>a.date.localeCompare(b.date));const done={};
 for(const t of tasks){const d=raw.done?.[t.id];if(d&&typeof d.correct==='boolean'&&dayValid(d.day)&&d.day>=raw.created&&(t.kind==='initial'||tasks.some(i=>i.kind==='initial'&&i.qid===t.qid&&own(done,i.id)&&done[i.id].day<=d.day)))done[t.id]={correct:d.correct,day:d.day};}
 return {version:1,created:raw.created,config,tasks,done};
}
function planSummary(plan,today){
 if(!plan)return null;
 const pending=plan.tasks.filter(t=>!own(plan.done,t.id));
 const initial=plan.tasks.filter(t=>t.kind==='initial'),total=routes.filter(r=>plan.config.topics.includes(r.id)).reduce((sum,r)=>sum+r.questions.length,0);
 const initialDone=initial.filter(t=>own(plan.done,t.id));const ready=pending.filter(t=>t.date<=today);
 const groups=[...new Set(plan.tasks.map(t=>t.date))].map(date=>({date,tasks:plan.tasks.filter(t=>t.date===date)}));
 return {pending,ready,groups,done:plan.tasks.length-pending.length,total:plan.tasks.length,initialTotal:total,scheduledUnique:initial.length,initialDone:initialDone.length,notScheduled:total-initial.length,estimated:plan.tasks.length*MINUTES_PER_QUESTION,days:distance(today,plan.config.exam),next:pending[0]||null};
}
function markTask(plan,taskId,qid,correct,day){
 if(!plan||!dayValid(day)||day<plan.created||typeof correct!=='boolean'||!plan.tasks.some(t=>t.id===taskId&&t.qid===qid))return false;
 if(own(plan.done,taskId))return false;
 const task=plan.tasks.find(t=>t.id===taskId);if(task.kind==='review'&&!plan.tasks.some(t=>t.kind==='initial'&&t.qid===qid&&own(plan.done,t.id)))return false;
 plan.done[taskId]={correct,day};return true;
}
function topicProgress(state,route){
 const ids=route.questions.map(q=>q.id),attempted=ids.filter(id=>state.attempted?.[id]===true||own(state.errors,id)||typeof state.questionResults?.[id]?.correct==='boolean').length;
 const known=ids.filter(id=>typeof state.questionResults?.[id]?.correct==='boolean'||own(state.errors,id));
 const correct=known.filter(id=>state.questionResults?.[id]?.correct===true&&!own(state.errors,id)).length;
 const errors=ids.filter(id=>own(state.errors,id)).length;
 return {id:route.id,total:ids.length,attempted,known:known.length,correct,errors,unknown:Math.max(0,attempted-known.length)};
}
function normalizeResume(raw,plan){
 if(!raw||!['route','daily','due','review','plan'].includes(raw.kind)||!Array.isArray(raw.ids)||!raw.ids.length||raw.ids.length>quiz.size||new Set(raw.ids).size!==raw.ids.length||raw.ids.some(id=>!quiz.has(id)))return null;
 const {kind,index,submitted}=raw;
 if(!Number.isInteger(index)||index<0||index>=raw.ids.length||typeof submitted!=='boolean'||!Array.isArray(raw.answers)||raw.answers.length!==index+(submitted?1:0))return null;
 const answers=[];
 for(let i=0;i<raw.answers.length;i++){const a=raw.answers[i],q=quiz.get(raw.ids[i]).question;if(!a||a.id!==q.id||!Number.isInteger(a.selected)||a.selected<0||a.selected>=q.options.length||a.correct!==(a.selected===q.key))return null;answers.push({id:a.id,selected:a.selected,correct:a.correct});}
 const r={kind,ids:[...raw.ids],index,submitted,answers,selected:null};
 if(!submitted&&Number.isInteger(raw.selected)&&raw.selected>=0&&raw.selected<quiz.get(raw.ids[index]).question.options.length)r.selected=raw.selected;
 if(kind==='route'){
  const route=routes.find(x=>x.id===raw.routeId);if(!route||route.questions.map(q=>q.id).join('|')!==r.ids.join('|'))return null;r.routeId=route.id;
 }
 if(kind==='daily'){if(r.ids.length!==1||!dayValid(raw.day)||!['','Colegio','Universidad'].includes(raw.level))return null;r.day=raw.day;r.level=raw.level;}
 if(kind==='plan'){
  if(!plan||!Array.isArray(raw.taskIds)||raw.taskIds.length!==raw.ids.length||new Set(raw.taskIds).size!==raw.taskIds.length)return null;
  for(let i=0;i<raw.taskIds.length;i++){const task=plan.tasks.find(t=>t.id===raw.taskIds[i]);if(!task||task.qid!==raw.ids[i]||(i<answers.length)!==own(plan.done,task.id)||(i<answers.length&&answers[i].correct!==plan.done[task.id].correct))return null;}
  r.taskIds=[...raw.taskIds];
 }
 return r;
}
return {MINUTES_PER_QUESTION,MAX_HORIZON,dayValid,dayAdd,distance,dow,validateConfig,eligibleDates,makePlan,normalizePlan,planSummary,markTask,topicProgress,normalizeResume};
});
