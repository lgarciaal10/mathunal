(function(root){
'use strict';
const bank=root.MathLearningBank || (typeof require==='function'?require('./bank.js'):null);
const {routes,sources}=bank;
const planner=root.MUStudyPlanner || (typeof require==='function'?require('./planner-core.js'):null);
const lookup=new Map(routes.flatMap(route=>route.questions.map(question=>[question.id,{route,question}])));
const PERIODS=[1,3,7,14,30];
const fresh=()=>({version:1,latest:{},errors:{},attempted:{},schedule:{},history:{},daily:{},dailyLevel:'',questionResults:{},plan:null,resume:null});
const dayFmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'});
function validDay(day){if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false; const d=new Date(day+'T12:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===day;}
function bogotaDay(value=new Date()){if(validDay(value))return value;let d=new Date(value);if(isNaN(d))d=new Date();const parts=Object.fromEntries(dayFmt.formatToParts(d).map(p=>[p.type,p.value]));return [parts.year,parts.month,parts.day].join('-');}
function addDays(day,n){if(!validDay(day)||!Number.isInteger(n))throw new Error('Fecha inválida');const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
const daysSince=day=>Math.floor((Date.parse(day+'T00:00:00Z')-Date.UTC(2026,0,1))/86400000);
// Daily v1 rotation stays reproducible; v2 alternates new and legacy prompts.
const EXPANDED_FROM='2026-12-30';
const legacyIds=new Set(bank.legacyQuestionIds||[...lookup.keys()]);
function dailyPool(level,legacyOnly=false){
 const items=[...lookup.values()].filter(x=>!level||x.route.level===level);
 const old=items.filter(x=>legacyIds.has(x.question.id));if(!old.length)throw new Error('Nivel inválido');
 if(legacyOnly)return old;
 const added=items.filter(x=>!legacyIds.has(x.question.id));
 return Array.from({length:Math.max(added.length,old.length)},(_,i)=>[added[i],old[i]]).flat().filter(Boolean);
}
const rotate=(items,i)=>items[((i%items.length)+items.length)%items.length];
function legacyDailyItem(day,level=''){if(!validDay(day))throw new Error('Fecha inválida');return rotate(dailyPool(level,true),daysSince(day));}
function scheduledDaily(day,level=''){if(!validDay(day))throw new Error('Fecha inválida');return day<EXPANDED_FROM?legacyDailyItem(day,level):rotate(dailyPool(level),daysSince(day)-daysSince(EXPANDED_FROM));}
function dailyCandidate(day,level,id){return id===scheduledDaily(day,level).question.id||id===legacyDailyItem(day,level).question.id;}
function dailyItem(day,level='',state=null){
 const assigned=state?.daily?.[day]?.[level||'Todas']?.id;
 if(assigned&&dailyCandidate(day,level,assigned))return lookup.get(assigned);
 const pause=state?.resume;
 if(pause?.kind==='daily'&&pause.day===day&&pause.level===level&&dailyCandidate(day,level,pause.ids?.[0]))return lookup.get(pause.ids[0]);
 return scheduledDaily(day,level);
}
function dueItems(state,day=bogotaDay()){return Object.keys(state.schedule).filter(id=>lookup.has(id)&&state.schedule[id].due<=day).sort((a,b)=>state.schedule[a].due.localeCompare(state.schedule[b].due)||a.localeCompare(b));}
function historyDays(state,day=bogotaDay(),n=7){return Array.from({length:n},(_,i)=>{const date=addDays(day,i-n+1);return {date,correct:state.history[date]?.correct||0,total:state.history[date]?.total||0};});}
function markDaily(state,day,level,id,correct){const item=dailyItem(day,level,state);if(item.question.id!==id)throw new Error('Pregunta del día inválida');const key=level||'Todas';const record=state.daily[day]||(state.daily[day]={});if(!record[key])record[key]={id,correct:Boolean(correct)};return record[key];}
function updateSchedule(state,id,correct,day){
 const prev=state.schedule[id];
 if(!correct||!prev){state.schedule[id]={due:addDays(day,1),stage:0};}
 else if(prev.due<=day){const stage=Math.min(PERIODS.length-1,prev.stage+1);state.schedule[id]={due:addDays(day,PERIODS[stage]),stage};}
 // Early correct response or correction after a mistake: keep the due date. No forced acceleration.
 const entry=state.history[day]||(state.history[day]={correct:0,total:0});
 if(entry.total<999999){entry.total++;if(correct)entry.correct++;}
}

function normalize(raw){
 const out=fresh(); if(!raw || raw.version!==1)return out;
 for(const r of routes){const rec=raw.latest?.[r.id];if(rec && Number.isInteger(rec.correct) && rec.correct>=0 && rec.correct<=r.questions.length && rec.total===r.questions.length)out.latest[r.id]={correct:rec.correct,total:rec.total,at:typeof rec.at==='string'?rec.at:''};}
 for(const [id,{question}] of lookup){
  const error=raw.errors?.[id]; if(error && Number.isInteger(error.choice)&&error.choice>=0&&error.choice<question.options.length&&error.choice!==question.key)out.errors[id]={choice:error.choice,count:Math.max(1,Math.min(999,Number.isInteger(error.count)?error.count:1)),at:typeof error.at==='string'?error.at:''};
  if(raw.attempted?.[id]===true)out.attempted[id]=true;
  const schedule=raw.schedule?.[id];if(schedule&&validDay(schedule.due)&&Number.isInteger(schedule.stage)&&schedule.stage>=0&&schedule.stage<PERIODS.length)out.schedule[id]={stage:schedule.stage,due:schedule.due};
 }
 for(const [day,e] of Object.entries(raw.history||{})){if(validDay(day)&&e&&Number.isInteger(e.correct)&&Number.isInteger(e.total)&&e.total>=1&&e.total<=999999&&e.correct>=0&&e.correct<=e.total)out.history[day]={correct:e.correct,total:e.total};}
 for(const [day,record] of Object.entries(raw.daily||{})){if(!validDay(day)||!record||typeof record!=='object')continue;for(const level of ['','Colegio','Universidad']){const rec=record[level||'Todas'];if(rec&&typeof rec.correct==='boolean'&&dailyCandidate(day,level,rec.id)){const saved=out.daily[day]||(out.daily[day]={});saved[level||'Todas']={id:rec.id,correct:rec.correct};}}}
 if(['','Colegio','Universidad'].includes(raw.dailyLevel))out.dailyLevel=raw.dailyLevel;
 for(const id of lookup.keys()){const rec=raw.questionResults?.[id];if(out.attempted[id]&&rec&&typeof rec.correct==='boolean'&&validDay(rec.day)&&rec.correct===!Boolean(out.errors[id]))out.questionResults[id]={correct:rec.correct,day:rec.day};}
 out.plan=planner.normalizePlan(raw.plan);out.resume=planner.normalizeResume(raw.resume,out.plan);
 if(out.resume?.kind==='daily'){const r=out.resume,record=out.daily[r.day]?.[r.level||'Todas'];if(!dailyCandidate(r.day,r.level,r.ids[0])||Boolean(record)!==r.submitted||(record&&(record.id!==r.ids[0]||record.correct!==r.answers[0]?.correct)))out.resume=null;}
 return out;
}
function recordAnswer(state,id,choice,at=''){
 const item=lookup.get(id);
 if(!item || !Number.isInteger(choice) || choice<0 || choice>=item.question.options.length) throw new Error('Respuesta inválida');
 state.attempted[id]=true;
 const date=bogotaDay(at||new Date());
 state.questionResults[id]={correct:choice===item.question.key,day:date};
 updateSchedule(state,id,choice===item.question.key,date);
 if(choice===item.question.key){delete state.errors[id];return true;}
 state.errors[id]={choice,count:Math.min(999,(state.errors[id]?.count||0)+1),at}; return false;
}
function suggestion(state){
 const missed=Object.keys(state.errors).filter(id=>lookup.has(id)).sort((a,b)=>state.errors[b].count-state.errors[a].count||String(state.errors[b].at).localeCompare(String(state.errors[a].at)));
 if(missed.length)return {kind:'review',id:missed[0],skill:lookup.get(missed[0]).question.skill};
 const next=routes.find(r=>!state.latest[r.id]);return next?{kind:'route',id:next.id}:{kind:'done'};
}
function filtered(level,subject,query){
 const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const needle=norm(query);return routes.filter(r=>(!level||r.level===level)&&(!subject||r.subject===subject)&&norm([r.title,r.context,r.level,r.subject,...r.sequence].join(' ')).includes(needle));
}
// Curated local cross-module links. Only direct topic matches; no remote data or state transfer.
const lab=(id,es,en,level=0)=>Object.freeze({kind:'lab',href:'/aprender-interactivo/?modelo='+id+'&nivel='+level,es,en});
const teacher=(id,es,en)=>Object.freeze({kind:'teacher',href:'/docentes/?plantilla='+id,es,en});
const RES=Object.freeze({
 linear:lab('linear','Rectas y cambio acumulado','Lines and accumulated change'),
 growth:lab('growth','Crecimiento compuesto','Compound growth'),
 acceleration:lab('acceleration','Aceleración constante','Constant acceleration'),
 ohm:lab('ohm','Circuito resistivo (Ohm)','Resistive circuit (Ohm)'),
 normal:lab('normal','Probabilidad normal','Normal probability'),
 binomial:lab('binomial','Esperanza binomial','Binomial expectation'),
 gas:lab('gas','Gas ideal','Ideal gas'),
 heat:lab('heat','Calor sensible','Sensible heat'),
 expansion:lab('expansion','Dilatación térmica','Thermal expansion'),
 pores:lab('pores','Densidad y porosidad','Density and porosity'),
 tPct:teacher('pct','Porcentajes','Percentages'),
 tLin:teacher('lin','Ecuación lineal','Linear equation'),
 tMean:teacher('mean','Media','Mean'),
 tMedian:teacher('median','Mediana','Median'),
 tProb:teacher('prob','Probabilidad simple','Simple probability'),
 tDer:teacher('der','Derivadas','Derivatives'),
 tMrua:teacher('mrua','Movimiento uniformemente acelerado','Constant acceleration'),
 tOhm:teacher('ohm','Ley de Ohm','Ohm’s law'),
 tMol:teacher('mol','Moles','Moles'),
 tStress:teacher('stress','Esfuerzo normal','Normal stress'),
 tYoung:teacher('young','Módulo de Young','Young’s modulus'),
 tDens:teacher('dens','Densidad','Density'),
 tInt:teacher('intlin','Integral definida lineal','Definite integral of a linear function'),
 tSeries:teacher('seriesi','Resistencias en serie','Series resistors'),
 tHeat:teacher('sensibleheat','Calor sensible','Sensible heat'),
 tGas:teacher('idealgas','Gas ideal','Ideal gas'),
 tMass:teacher('masspct','Porcentaje en masa','Mass percentage'),
 tDilute:teacher('dilute','Diluciones','Dilution'),
 tZ:teacher('zscore','Puntuación z','z score'),
 tTherm:teacher('thermalexp','Dilatación térmica','Thermal expansion')
});
const relatedByQuestion=Object.freeze({
 em1:['tPct'],em2:['tLin'],em3:['linear'],
 ee1:['tMean'],ee2:['tMedian'],ee3:['tProb'],
 uc2:['tDer'],uc3:['tDer'],
 um1:['acceleration','tMrua'],
 ue1:['ohm','tOhm'],uq1:['tMol'],us1:['binomial'],
 ut1:['tStress'],ut2:['tYoung'],ut3:['pores','tDens'],
 xp2:['tPct'],
 'es-reac-2':['tMass'],
 'un-int-1':['tInt'],'un-int-2':['tInt'],
 'un-edo-2':['growth'],
 'un-termo-1':['gas','tGas'],'un-termo-3':['heat','tHeat'],
 'un-circ-1':['ohm','tSeries'],'un-circ-2':['ohm','tSeries'],
 'un-acid-1':['tDilute'],
 'un-normal-1':['normal','tZ'],'un-normal-2':['normal'],'un-normal-3':['normal'],
 'un-res-1':['tYoung'],'un-res-2':['expansion','tTherm']
});
function chooseRelated(items){
 // Keep a predictable, compact one-of-each display. First match retains priority.
 return ['lab','teacher'].flatMap(kind=>{const chosen=items.find(x=>x.kind===kind);return chosen?[chosen]:[]});
}
function relatedLinks(routeId,questionId=null){
 const route=routes.find(r=>r.id===routeId);
 if(!route)return [];
 const items=questionId===null?route.questions:route.questions.filter(q=>q.id===questionId);
 return chooseRelated(items.flatMap(q=>(relatedByQuestion[q.id]||[]).map(id=>RES[id])));
}
function resultRelated(items,answers){
 // A missed topic is prioritized within each resource type; for a mixed session use
 // only the questions actually answered, never recommend an unrelated full route.
 const answered=new Set(answers.map(a=>a.id)),missed=new Set(answers.filter(a=>!a.correct).map(a=>a.id));
 const attempted=items.filter(x=>answered.has(x.question.id));
 return chooseRelated([...attempted.filter(x=>missed.has(x.question.id)),...attempted.filter(x=>!missed.has(x.question.id))]
 .flatMap(x=>relatedLinks(x.route.id,x.question.id)));
}

const model={relatedLinks,resultRelated,fresh,normalize,recordAnswer,suggestion,filtered,lookup,bogotaDay,addDays,dailyItem,legacyDailyItem,EXPANDED_FROM,dueItems,historyDays,markDaily,PERIODS};
if(typeof module!=='undefined')module.exports=model;
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),key='mathunal-learning-routes:v1';
let st=fresh(), storageOK=true;
try{st=normalize(JSON.parse(localStorage.getItem(key)||'null'));}catch(e){storageOK=false;}
let session=null, resultSession=null, screen='routes', exactRoute='', planMessage='', resetMessage='', storageNotice='';
try{const id=new URL(location.href).searchParams.get('tema');if(routes.some(r=>r.id===id))exactRoute=id;}catch{}
const langKey='mu-lang';
function currentLanguage(){try{return localStorage.getItem(langKey)==='en'?'en':'es'}catch{return 'es'}}
const i18n=root.MUStudyI18n.make(bank,root.MUStudyEnglish,currentLanguage()),tr=s=>i18n.t(s),B=s=>i18n.b(s);
const applyStatic=root.MUStudyI18n.captureStatic(document,i18n);
function setPlanMessage(s){planMessage=s;$('planMessage').textContent=tr(s)}
function setResetMessage(s){resetMessage=s;$('resetMessage').textContent=tr(s)}
function paintStorageNote(){const normal=storageOK?tr('Sin inicio de sesión ni envío de respuestas. El plan y su título, el progreso y las pausas se guardan solo en este navegador: otras personas que lo usen pueden verlos. Si cambias de dispositivo no se sincroniza. No se penalizan los días sin estudiar. Los diagnósticos breves son orientativos, no certificaciones de dominio.'):tr('El navegador no permite guardar el avance ahora. Podrás practicar, pero se perderá el progreso al recargar. Los diagnósticos son orientativos.');$('storageNote').textContent=storageNotice?tr(storageNotice):normal}
function R(r){if(i18n.lang!=='en')return r;const [title,context,sequence]=root.MUStudyEnglish.routes[r.id];return {...r,title,context,sequence,level:B(r.level),subject:B(r.subject)}}
function Q(q){if(i18n.lang!=='en')return q;const [skill,stem,options,notes,study]=root.MUStudyEnglish.questions[q.id];return {...q,skill,stem,options,notes,study}}
const iso=()=>new Date().toISOString();
function save(){try{localStorage.setItem(key,JSON.stringify(st));}catch(e){storageOK=false;}storageNotice='';paintStorageNote();}
const E=(tag,text,cls)=>{let el=document.createElement(tag);if(text!==null&&text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
function btn(text,fn,cls='secondary'){let b=E('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;}
function renderRelated(parent,items,heading=false){if(!items.length)return false;const wrap=E('div',null,'related-resources');wrap.setAttribute('role','group');wrap.setAttribute('aria-label',tr('Recursos relacionados'));if(heading)wrap.append(E('strong',tr('Recursos relacionados'),'related-heading'));for(const item of items){const a=E('a',(item.kind==='lab'?tr('Laboratorio: '):tr('Taller docente: '))+(i18n.lang==='en'?item.en:item.es),'related-link');a.href=item.href;wrap.append(a);}parent.append(wrap);return true;}
function empty(parent,text){parent.replaceChildren(E('div',text,'empty'));}
function show(id,focus=true){screen=id;if(focus&&id!=='practice'){const hash={today:'#hoy',routes:'#rutas',review:'#errores',sources:'#icfes',plan:'#plan'}[id];if(hash&&location.hash!==hash)history.replaceState(null,'',location.pathname+location.search+hash);}['today','routes','practice','review','sources','plan'].forEach(x=>$(x).hidden=x!==id);document.querySelectorAll('[data-screen]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.screen===id)));if(id==='today')renderToday();if(id==='routes')renderRoutes();if(id==='review')renderReview();if(id==='sources')renderSources();if(id==='plan')renderPlan();renderResume();if(focus){const h=$(id).querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'start'});}}}
function stats(){ $('dueCount').textContent=dueItems(st).length; $('routeTotal').textContent=routes.length; $('questionTotal').textContent=lookup.size; $('completedCount').textContent=Object.keys(st.latest).length; $('reviewCount').textContent=Object.keys(st.errors).length; }
function updateSubjects(){let select=$('subject'),cur=select.value;select.replaceChildren(new Option(tr('Todas'),''));[...new Set(routes.filter(r=>!$('level').value||r.level===$('level').value).map(r=>r.subject))].sort((a,b)=>a.localeCompare(b,i18n.locale)).forEach(s=>select.add(new Option(B(s),s)));if([...select.options].some(o=>o.value===cur))select.value=cur;}
function renderRecommendation(){let target=$('continuePanel');target.replaceChildren();if(exactRoute){target.hidden=true;return;}let next=suggestion(st);if(next.kind==='done'){target.hidden=false;target.append(E('div',tr('Exploraste todas las rutas y aclaraste tus errores pendientes. Puedes repetir cualquier diagnóstico.')));return;}if(next.kind==='route'&&!Object.keys(st.attempted).length){target.hidden=true;return;}target.hidden=false;let wrap=E('div');if(next.kind==='review'){const {question}=lookup.get(next.id);wrap.append(E('strong',tr('Tu siguiente repaso: ')+Q(question).skill),E('p',Q(question).study));target.append(wrap,btn(tr('Repasar mis errores'),()=>startReview(),'primary'));}else{let r=routes.find(x=>x.id===next.id);wrap.append(E('strong',tr('Sigue explorando: ')+R(r).title),E('p',R(r).context));target.append(wrap,btn(tr('Practicar'),()=>startRoute(r.id),'primary'));}}
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function renderRoutes(){stats();renderRecommendation();let list=$('routeList'),shown=exactRoute?routes.filter(r=>r.id===exactRoute):filtered($('level').value,$('subject').value,'').filter(r=>{const term=fold($('query').value),[title,context,sequence]=root.MUStudyEnglish.routes[r.id],labels=root.MUStudyEnglish.labels;return fold([r.title,r.context,r.level,r.subject,...r.sequence,title,context,labels[r.level],labels[r.subject],...sequence].join(' ')).includes(term)});$('exactFilter').hidden=!exactRoute;if(exactRoute)$('exactName').textContent=R(routes.find(r=>r.id===exactRoute)).title;$('listCount').textContent=shown.length+' '+(shown.length===1?tr('ruta disponible'):tr('rutas disponibles'));if(!shown.length){empty(list,tr('No encontré rutas con estos filtros. Prueba otra materia o borra la búsqueda.'));return;}list.replaceChildren();for(const r of shown){let row=E('article',null,'route'),detail=E('div'),actions=E('div',null,'route-actions'),latest=st.latest[r.id];detail.append(E('div',R(r).level+' · '+R(r).subject,'tag'),E('h3',R(r).title),E('p',R(r).context),E('p',R(r).sequence.join(' · '),'small'));actions.append(E('span',latest?tr('Último diagnóstico: ')+latest.correct+'/'+latest.total:tr('3 preguntas · sin nota'),'score'),btn(latest?tr('Volver a practicar'):tr('Iniciar diagnóstico'),()=>startRoute(r.id),'primary'));const coverage=planner.topicProgress(st,r);
 if(coverage.attempted){const meter=E('progress',null,'route-progress');meter.max=coverage.total;meter.value=coverage.attempted;
 const label=coverage.attempted+'/'+coverage.total+tr(' preguntas practicadas');meter.setAttribute('aria-label',label);const wrap=E('div',null,'route-coverage');wrap.append(E('span',label,'score'),meter);detail.append(wrap);}
 renderRelated(detail,relatedLinks(r.id));row.append(detail,actions);list.append(row);}}
function renderToday(){
 renderResume();renderTodayPlan();stats();const day=bogotaDay(),lvl=st.dailyLevel,item=dailyItem(day,lvl,st),done=st.daily[day]?.[lvl||'Todas'],due=dueItems(st,day);
 $('dailyLevel').value=lvl;$('todayDate').dataset.day=day;$('todayDate').textContent=new Intl.DateTimeFormat(i18n.locale,{dateStyle:'full',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));
 $('dailyTopic').textContent=R(item.route).title+' · '+Q(item.question).skill;
 $('dailyDesc').textContent=done?(done.correct?tr('Terminaste esta pregunta correctamente. Puedes practicar otra ruta.'):tr('Terminaste esta pregunta. Encontrarás el tema en tus errores para repasarlo después.')):tr('Una pregunta original para practicar, sin límite de tiempo y sin competir.');
 $('dailyStart').disabled=Boolean(done);$('dailyStart').textContent=done?tr('Práctica del día realizada'):tr('Resolver pregunta del día');
 $('dueTitle').textContent=due.length?(due.length===1?tr('1 tema para revisar hoy'):due.length+tr(' preguntas disponibles para repasar')):tr('No tienes repasos programados para hoy');
 const future=Object.values(st.schedule).map(x=>x.due).filter(x=>x>day).sort();
 $('dueDesc').textContent=due.length?tr('Puedes resolver hasta cinco preguntas en cada sesión. Si hoy no tienes tiempo, quedarán disponibles.'):future.length?tr('Próximo repaso sugerido: ')+formatDay(future[0])+'.':tr('Resuelve una pregunta para generar tu primer repaso sugerido.');
 $('dueStart').disabled=!due.length;
 const hist=historyDays(st,day),list=$('historyList');list.replaceChildren();
 hist.forEach(h=>{let row=E('li'),label=E('span',new Intl.DateTimeFormat(i18n.locale,{weekday:'short',day:'numeric',timeZone:'UTC'}).format(new Date(h.date+'T12:00:00Z'))),value=E('strong',h.total?String(h.total):'—');row.append(label,value);row.title=h.total?h.total+(h.total===1?tr(' respuesta ('):tr(' respuestas ('))+h.correct+(h.correct===1?tr(' correcta)'):tr(' correctas)')):tr('Sin actividad registrada');list.append(row);});
 const all=Object.values(st.history);const activeDays=all.length,total=all.reduce((n,h)=>n+h.total,0);
 $('historySummary').textContent=activeDays+' '+(activeDays===1?tr('día con práctica'):tr('días con práctica'))+' · '+total+' '+(total===1?tr('respuesta registrada'):tr('respuestas registradas'))+tr(' en este navegador.');
 $('nextAction').replaceChildren();const next=suggestion(st);
 if(due.length)$('nextAction').append(E('p',tr('Si tienes unos minutos, vuelve sobre lo que ya estudiaste.')),btn(tr('Iniciar repaso programado'),()=>startDue(),'primary'));
 else if(next.kind==='review')$('nextAction').append(E('p',tr('¿Prefieres aclarar un error? Puedes volver a resolverlo ahora.')),btn(tr('Ver mis errores'),()=>show('review'),'primary'));
 else if(!done)$('nextAction').append(E('p',tr('Empieza con una sola pregunta. No hay una meta diaria obligatoria.')),btn(tr('Resolver la pregunta'),()=>startDaily(),'primary'));
 else $('nextAction').append(E('p',tr('Puedes explorar otra materia, o dejarlo por hoy.')),btn(tr('Ver rutas'),()=>show('routes'),'secondary'));
}
function snapshot(){
 if(!session)return;
 st.resume={kind:session.kind,ids:session.items.map(item=>item.question.id),index:session.index,submitted:session.submitted,answers:session.answers.map(a=>({...a})),selected:session.selected??null};
 if(session.kind==='route')st.resume.routeId=session.route.id;
 if(session.kind==='daily'){st.resume.day=session.day;st.resume.level=session.level;}
 if(session.kind==='plan')st.resume.taskIds=[...session.taskIds];
}
function sessionTitle(s){return s.kind==='route'?R(s.route).title:s.kind==='daily'?tr('Práctica del día · ')+formatDay(s.day,{day:'numeric',month:'long',year:'numeric'}):s.kind==='due'?tr('Repaso programado'):s.kind==='plan'?tr('Plan de estudio · ')+st.plan.config.name:tr('Repaso de mis errores')}
function resumeTitle(r){return r.kind==='route'?R(routes.find(x=>x.id===r.routeId)).title:r.kind==='daily'?tr('Práctica del día · ')+formatDay(r.day,{day:'numeric',month:'long',year:'numeric'}):r.kind==='due'?tr('Repaso programado'):r.kind==='plan'?tr('Plan de estudio · ')+st.plan.config.name:tr('Repaso de mis errores');}
function renderResume(){
 const target=$('resumePanel');target.replaceChildren();target.hidden=!st.resume||screen==='practice';if(target.hidden)return;const r=st.resume,wrap=E('div');
 wrap.append(E('strong',tr('Continúa donde quedaste')),E('p',resumeTitle(r)+' · '+r.answers.length+'/'+r.ids.length+tr(' respondidas')+(r.submitted?tr(' · respuesta ya registrada'):'')+'.'));
 const buttons=E('div',null,'resume-actions');buttons.append(btn(tr('Continuar práctica'),resumeSession,'primary'),btn(tr('Descartar pausa'),()=>{if(!confirm(tr('¿Descartar la práctica pausada? Conservaremos las respuestas ya registradas.')))return;st.resume=null;session=null;save();renderResume();renderTodayPlan();}));target.append(wrap,buttons);
}
function resumeSession(){
 const r=planner.normalizeResume(st.resume,st.plan);if(!r){st.resume=null;save();renderResume();return;}
 session={kind:r.kind,title:resumeTitle(r),items:r.ids.map(id=>lookup.get(id)),index:r.index,answers:r.answers,submitted:r.submitted,selected:r.selected};
 if(r.kind==='route')session.route=routes.find(x=>x.id===r.routeId);
 if(r.kind==='daily'){session.day=r.day;session.level=r.level;}
 if(r.kind==='plan')session.taskIds=r.taskIds;
 renderQuestion();
}
function begin(newSession){
 resultSession=null;
 if(st.resume&&!confirm(tr('Hay una práctica pausada. ¿Empezar otra? Las respuestas que ya registraste se conservan.')))return;
 session={...newSession,index:0,answers:[],submitted:false,selected:null};snapshot();save();renderQuestion();
}
function startDaily(){const day=bogotaDay(),level=st.dailyLevel;if(st.daily[day]?.[level||'Todas'])return;const item=dailyItem(day,level,st);begin({kind:'daily',day,level,title:tr('Práctica del día · ')+day,items:[item]});}
function startDue(){const items=dueItems(st).slice(0,5).map(id=>lookup.get(id));if(!items.length){show('today');return;}begin({kind:'due',title:tr('Repaso programado'),items});}
function returnScreen(kind){return kind==='plan'?'plan':kind==='review'?'review':(kind==='daily'||kind==='due')?'today':'routes';}
function leaveSession(id){session=null;resultSession=null;show(id);}
function startRoute(id){const route=routes.find(r=>r.id===id);if(!route)return;begin({kind:'route',route,title:route.title,items:route.questions.map(question=>({route,question}))});}
function startReview(onlyId){const ids=typeof onlyId==='string'?[onlyId]:Object.keys(st.errors);const items=ids.filter(id=>st.errors[id]).map(id=>lookup.get(id)).filter(Boolean);if(!items.length){show('review');return;}begin({kind:'review',title:tr('Repaso de mis errores'),items});}
function startPlanTasks(tasks){
 const unique=new Set(),safe=tasks.filter(t=>!st.plan.done[t.id]&&canStartTask(t)&&!unique.has(t.qid)&&unique.add(t.qid)).slice(0,5);
 if(!safe.length){show('plan');return;}
 begin({kind:'plan',title:tr('Plan de estudio · ')+st.plan.config.name,items:safe.map(t=>lookup.get(t.qid)),taskIds:safe.map(t=>t.id)});
}
function renderQuestion(){
 if(!session)return;
 const {route,question}=session.items[session.index],count=session.items.length;
 const target=$('practiceContent');target.replaceChildren();const ex=E('article',null,'exercise');
 let top=E('div',null,'practice-top');top.append(E('span',sessionTitle(session)+' · '+(session.index+1)+'/'+count,'tag'),btn(tr('Pausar y salir'),()=>leaveSession(returnScreen(session.kind))));ex.append(top);
 const progress=E('progress',null,'progress');progress.max=count;progress.value=session.index;progress.setAttribute('aria-label',tr('Preguntas respondidas'));ex.append(progress,E('div',R(route).subject+' · '+Q(question).skill,'skill'));
 const title=E('h2',Q(question).stem+' (MathUNAL)','question-title');title.id='question-title';title.tabIndex=-1;ex.append(title);
 let form=E('form'),answers=E('fieldset',null,'answers');answers.append(E('legend',tr('Selecciona una opción')));
 const inputs=[],labels=[];
 Q(question).options.forEach((option,i)=>{let label=E('label',null,'option'), input=E('input');input.type='radio';input.name='answer';input.value=String(i);input.required=true;label.append(input,E('span','ABCD'[i]+'.','opt-letter'),E('span',option));answers.append(label);inputs.push(input);labels.push(label);});
 form.append(answers);const feedback=E('div',null,'feedback');feedback.hidden=true;feedback.setAttribute('role','status');form.append(feedback);
 const actions=E('div',null,'action-row'),check=E('button',tr('Comprobar'),'primary'),next=btn(session.index===count-1?tr('Ver resultado'):tr('Siguiente pregunta'),()=>{if(!session?.submitted)return;session.index++;session.submitted=false;session.selected=null;if(session.index>=count)renderResult();else{snapshot();save();renderQuestion();}},'primary');check.type='submit';check.disabled=true;next.hidden=true;actions.append(check,next);form.append(actions);ex.append(form);const resources=E('div',null,'question-related');resources.hidden=true;ex.append(resources);target.append(ex);
 function reveal(selected,correct,focus=true){
  inputs.forEach((i,n)=>{i.checked=n===selected;i.disabled=true;});
  labels.forEach((label,i)=>{if(i===question.key)label.classList.add('correct');if(i===selected&&!correct)label.classList.add('wrong');label.append(E('span',(i===question.key?tr('Respuesta correcta. '):'')+Q(question).notes[i],'opt-note'));});
  feedback.hidden=false;feedback.classList.add(correct?'good':'bad');feedback.append(E('strong',correct?tr('¡Correcto!'):tr('Revisa este paso.'),correct?'good-text':'bad-text'),E('p',Q(question).notes[selected]),E('p',tr('Para reforzar: ')+Q(question).study));progress.value=session.index+1;check.hidden=true;next.hidden=false;resources.replaceChildren();resources.hidden=!renderRelated(resources,relatedLinks(route.id,question.id),true);if(focus){feedback.classList.add('feedback-enter');next.focus({preventScroll:true});}
 }
 if(session.submitted){const saved=session.answers[session.index];reveal(saved.selected,saved.correct,false);}
 else if(Number.isInteger(session.selected)&&inputs[session.selected]){inputs[session.selected].checked=true;check.disabled=false;}
 form.addEventListener('change',()=>{check.disabled=!inputs.some(input=>input.checked);if(session&&!session.submitted){session.selected=inputs.findIndex(x=>x.checked);snapshot();save();}});
 form.addEventListener('submit',ev=>{ev.preventDefault();if(!session||session.submitted)return;const selected=inputs.findIndex(x=>x.checked);if(selected<0)return;session.submitted=true;const correct=recordAnswer(st,question.id,selected,iso());session.answers.push({id:question.id,selected,correct});if(session.kind==='daily')markDaily(st,session.day,session.level,question.id,correct);
 if(session.kind==='plan')planner.markTask(st.plan,session.taskIds[session.index],question.id,correct,bogotaDay());
 snapshot();save();stats();reveal(selected,correct);
 });
 show('practice',false);title.focus({preventScroll:true});title.scrollIntoView({block:'start'});
}
function renderResult(repaint=false){
 if(!session&&!resultSession)return;const s=repaint?resultSession:session,correct=s.answers.filter(a=>a.correct).length,wrong=s.answers.length-correct;
 if(!repaint){st.resume=null;resultSession=s;if(s.kind==='route')st.latest[s.route.id]={correct,total:s.items.length,at:iso()};save();stats();}let target=$('practiceContent'),ex=E('article',null,'exercise'),h=E('h2',s.kind==='daily'?tr('Práctica terminada'):(s.kind==='review'||s.kind==='due')?tr('Repaso terminado'):tr('Diagnóstico terminado'));h.tabIndex=-1;target.replaceChildren(ex);ex.append(E('div',sessionTitle(s)+' · MathUNAL','tag'),h,E('div',correct+' / '+s.items.length,'result-stat'),E('p',wrong===0?tr('Respondiste bien todas las preguntas de esta práctica. Sigue con otro tema.'):(wrong===1?tr('Hay 1 tema pendiente de reforzar.'):tr('Hay ')+wrong+' '+tr('respuestas pendientes de reforzar.')),'muted'));
 const misses=s.answers.filter(a=>!a.correct);if(misses.length){const list=E('div',null,'review-list');misses.forEach(a=>{const {question}=lookup.get(a.id),row=E('div',null,'review-entry');row.append(E('h3',Q(question).skill),E('p',Q(question).study));list.append(row);});ex.append(list);}
 renderRelated(ex,resultRelated(s.items,s.answers),true);const controls=E('div',null,'action-row');controls.style.marginTop='18px';if(Object.keys(st.errors).length)controls.append(btn(tr('Repasar errores pendientes'),()=>{session=null;show('review');},'primary'));if(s.kind==='plan')controls.append(btn(tr('Volver a mi plan'),()=>leaveSession('plan'),'primary'));else if(s.kind==='daily'||s.kind==='due')controls.append(btn(tr('Volver a mi práctica de hoy'),()=>leaveSession('today'),'primary'));else controls.append(btn(tr('Ver todas las rutas'),()=>leaveSession('routes')));ex.append(controls);if(!repaint)ex.querySelector('.result-stat').classList.add('result-enter');session=null;h.focus({preventScroll:true});h.scrollIntoView({block:'start'});
}
function renderReview(){stats();const ids=Object.keys(st.errors).filter(id=>lookup.has(id));$('reviewStart').disabled=!ids.length;const list=$('reviewList');if(!ids.length){empty(list,tr('Todavía no hay errores pendientes. Responde un diagnóstico para descubrir qué temas conviene reforzar.'));return;}const box=E('div',null,'review-list');for(const id of ids){const {route,question}=lookup.get(id),row=E('article',null,'review-entry');row.append(E('div',R(route).title+' · '+R(route).level,'tag'),E('h3',Q(question).skill),E('p',Q(question).study),E('p',tr('Intentos incorrectos: ')+st.errors[id].count,'small'),btn(tr('Practicar este tema'),()=>startReview(id),'secondary'));renderRelated(row,relatedLinks(route.id,question.id));box.append(row);}list.replaceChildren(box);}
function renderSources(){const list=$('sourceList');list.replaceChildren();for(const src of sources){let row=E('article',null,'route'),detail=E('div'),link=E('a',tr('Consultar en ICFES'),'secondary');detail.append(E('div',B(src.level)+tr(' · Fuente oficial'),'tag'),E('h3',B(src.title)),E('p',B(src.desc)));link.href=src.url;link.target='_blank';link.rel='noopener noreferrer';row.append(detail,link);list.append(row);}}
const formatDay=(day,options={day:'numeric',month:'short',weekday:'short'})=>new Intl.DateTimeFormat(i18n.locale,{...options,timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));
function clearExact(){exactRoute='';const url=new URL(location.href);url.searchParams.delete('tema');history.replaceState(null,'',url.pathname+url.search+url.hash);renderRoutes();}
function readPlannerForm(){return {name:$('examName').value,exam:$('examDate').value,minutes:[0,1,2,3,4,5,6].map(i=>Number($('minutes-'+i).value)),topics:[...$('topicChoices').querySelectorAll('input:checked')].map(x=>x.value)};}
function fillPlannerForm(){
 const p=st.plan?.config;$('examName').value=p?.name||'';$('examDate').value=p?.exam||'';for(let i=0;i<7;i++)$('minutes-'+i).value=String(p?.minutes[i]||0);
 $('topicChoices').querySelectorAll('input').forEach(x=>x.checked=p?.topics.includes(x.value)||(!p&&x.value===exactRoute));
}
function setupPlanner(){
 const weekdays=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
 for(const day of [1,2,3,4,5,6,0]){const lbl=E('label',null,'weekday-label'),text=E('span',tr(weekdays[day])),input=E('input');text.dataset.uiCopy=weekdays[day];lbl.append(text);input.id='minutes-'+day;input.type='number';input.min='0';input.max='180';input.step='1';input.value='0';input.required=true;input.inputMode='numeric';lbl.append(input);$('weekdayFields').append(lbl);}
 for(const level of ['Colegio','Universidad']){let field=E('fieldset',null,'topic-group');const legend=E('legend',B(level));legend.dataset.bankCopy=level;field.append(legend);for(const r of routes.filter(x=>x.level===level)){let lbl=E('label',null,'topic-option'),input=E('input');input.type='checkbox';input.value=r.id;const text=E('span',R(r).title);text.dataset.bankCopy=r.title;lbl.append(input,text);field.append(lbl);}$('topicChoices').append(field);}
 fillPlannerForm();
 $('examDate').min=addDays(bogotaDay(),1);$('examDate').max=addDays(bogotaDay(),planner.MAX_HORIZON);
 $('weekdayPreset').addEventListener('click',()=>{for(let i=1;i<=5;i++)$('minutes-'+i).value='20';});
 $('planForm').addEventListener('submit',ev=>{
  ev.preventDefault();setPlanMessage('');
  let proposed;try{proposed=planner.makePlan(readPlannerForm(),st,bogotaDay());}catch(e){setPlanMessage(e.message);return;}
  if(st.plan&&!confirm(tr('¿Reemplazar el calendario anterior por este? Se quitarán las tareas del plan anterior y su práctica pausada, si existe. Las respuestas y los errores registrados seguirán guardados.')))return;
  if(st.resume?.kind==='plan'){st.resume=null;session=null;}
  st.plan=proposed;save();$('planEditor').open=false;renderPlan();renderResume();setPlanMessage('Plan guardado en este navegador.');
 });
 $('clearPlan').addEventListener('click',()=>{if(!st.plan||!confirm(tr('¿Quitar únicamente este plan y su práctica pausada, si existe? Tu historial y las respuestas registradas se conservan.')))return;st.plan=null;if(st.resume?.kind==='plan')st.resume=null;save();fillPlannerForm();$('planEditor').open=true;renderPlan();renderResume();setPlanMessage('Quitaste este plan. Tu historial sigue guardado.');});
 $('exactClear').addEventListener('click',clearExact);
 ['level','subject','query'].forEach(id=>$(id).addEventListener(id==='query'?'input':'change',()=>{if(exactRoute)clearExact();}));
 const steps=$('topicProgress');steps.addEventListener('click',ev=>{const b=ev.target.closest('[data-progress-route]');if(b)startRoute(b.dataset.progressRoute);});
}
function canStartTask(task){return task.kind==='initial'||st.plan.tasks.some(t=>t.kind==='initial'&&t.qid===task.qid&&st.plan.done[t.id]);}
function nextPlanTasks(summary,today){
 const start=summary.ready[0]||summary.next;if(!start)return [];
 return summary.pending.filter(t=>t.date===start.date&&canStartTask(t)).slice(0,5);
}
function renderTodayPlan(){
 const p=st.plan,el=$('todayPlan');el.replaceChildren();el.hidden=!p;if(!p)return;const day=bogotaDay(),s=planner.planSummary(p,day),next=nextPlanTasks(s,day),d=E('div');
 let line=s.days>0?(s.days===1?tr('Tu examen es mañana.'):tr('Faltan ')+s.days+tr(' días para el examen.')):s.days===0?tr('Tu examen es hoy.'):tr('La fecha que elegiste ya pasó.');
 d.append(E('div',tr('PLAN PERSONAL'),'tag'),E('strong',p.config.name),E('p',line+' '+s.done+'/'+s.total+tr(' actividades respondidas.')));
 if(next.length)d.append(E('p',next[0].date<=day?next.length+tr(' pendientes de tu próxima sesión.'):tr('Próxima sesión: ')+formatDay(next[0].date)+'.'));
 const actions=E('div',null,'resume-actions');if(next.length&&next[0].date<=day&&s.days>0)actions.append(btn(tr('Practicar plan'),()=>startPlanTasks(next),'primary'));actions.append(btn(tr('Ver plan y avance'),()=>show('plan')));el.append(d,actions);
}
function renderPlan(){
 const p=st.plan,today=bogotaDay(),summary=$('planSummary'),days=$('planDays');summary.replaceChildren();days.replaceChildren();$('clearPlan').hidden=!p;
 $('planEditor').querySelector('summary').textContent=p?tr('Editar datos del plan'):tr('Crear mi plan de estudio');
 if(!p){$('planEditor').open=true;empty(summary,tr('Todavía no has creado un plan. Elige los temas y el tiempo que realmente tienes disponible.'));}
 else {
  const s=planner.planSummary(p,today),count=s.days>0?(s.days===1?tr('1 día'):' '+s.days+tr(' días')):s.days===0?tr('Hoy es el examen'):tr('Fecha pasada'),head=E('div',null,'plan-summary-head'),copy=E('div');
  copy.append(E('div',tr('TU FECHA · ')+formatDay(p.config.exam,{day:'numeric',month:'long',year:'numeric'}),'tag'),E('h3',p.config.name),E('p',s.days<0?tr('No hay penalización por no terminarlo. Puedes seguir practicando o crear otro plan.'):tr('Plan orientativo de práctica; no predice ninguna nota.')));
  head.append(copy,E('div',count.trim(),'plan-countdown'));summary.append(head);
  const bar=E('progress',null,'progress');bar.max=s.total;bar.value=s.done;bar.setAttribute('aria-label',tr('Actividades respondidas del plan'));summary.append(E('div',s.done+tr(' de ')+s.total+tr(' actividades respondidas'),'plan-meter-label'),bar);
  const metrics=E('div',null,'plan-metrics');
  for(const [n,label] of [[s.scheduledUnique+'/'+s.initialTotal,tr('preguntas únicas programadas')],[s.initialDone,tr('primeras prácticas respondidas')],[s.estimated+' min',tr('tiempo estimado total')]]){let metric=E('div');metric.append(E('strong',n),E('span',label));metrics.append(metric);}
  summary.append(metrics);
  if(s.notScheduled)summary.append(E('p',tr('Con el tiempo disponible, ')+s.notScheduled+tr(' preguntas seleccionadas quedan fuera del calendario. Añade días, minutos o reduce temas si quieres cubrirlas todas.'),'plan-warning'));
  const next=nextPlanTasks(s,today);
  if(next.length){const pendingDate=next[0].date,action=E('div',null,'recommendation'),info=E('div');info.append(E('strong',pendingDate<today?tr('Tienes una práctica pendiente'):pendingDate===today?tr('Tu práctica de hoy'):tr('Siguiente práctica · ')+formatDay(pendingDate)),E('p',next.length+tr(' preguntas · aprox. ')+next.length*planner.MINUTES_PER_QUESTION+' min'+(pendingDate<today?tr(' · hazlas cuando puedas.'):'.')));action.append(info,btn(pendingDate>today?tr('Practicar por adelantado'):tr('Empezar práctica'),()=>startPlanTasks(next),'primary'));summary.append(action);}
  else summary.append(E('p',tr('Ya respondiste todas las actividades programadas. No significa que domines todos los temas: consulta tus resultados y errores.'),'plan-finished'));
  const list=E('div',null,'plan-days');
  for(const group of s.groups){
   const open=E('details',null,'plan-day');open.open=group.date===s.next?.date;const completed=group.tasks.filter(t=>p.done[t.id]).length,summaryTag=E('summary');summaryTag.append(E('span',formatDay(group.date,{weekday:'long',day:'numeric',month:'long'})),E('span',completed+'/'+group.tasks.length+' · '+group.tasks.length*planner.MINUTES_PER_QUESTION+' min','small muted'));open.append(summaryTag);
   const content=E('div',null,'plan-day-content');const ol=E('ol');
   for(const task of group.tasks){const row=E('li'),q=lookup.get(task.qid),state=p.done[task.id];row.append(E('span',Q(q.question).skill+' · '+R(q.route).title),E('span',state?(state.correct?tr('Respondida correcta'):tr('Respondida · por reforzar')):(task.kind==='review'?tr('Repaso'):tr('Primera práctica')),state?(state.correct?'status-good':'status-bad'):'small muted'));ol.append(row);}
   content.append(ol);const remaining=group.tasks.filter(t=>!p.done[t.id]);const playable=remaining.filter(canStartTask);if(playable.length)content.append(btn(tr('Practicar estas preguntas'),()=>startPlanTasks(playable),'secondary'));if(remaining.length>playable.length)content.append(E('p',tr('Antes de estos repasos, realiza la primera práctica de esas preguntas.'),'small muted'));open.append(content);list.append(open);
  }
  days.append(E('h3',tr('Calendario de prácticas')),E('p',tr('Cada pregunta tiene una estimación de cinco minutos. Programamos primero una vuelta al banco limitado y, si hay tiempo, una segunda práctica desde dos días después. No es una promesa de preparación completa. Las fechas pasadas no se borran.'),'muted small'),list);
 }
 renderTopicProgress();
}
function renderTopicProgress(){
 const list=$('topicProgress');list.replaceChildren();const sorted=routes.slice().sort((a,b)=>Number(st.plan?.config.topics.includes(b.id)||false)-Number(st.plan?.config.topics.includes(a.id)||false));
 for(const r of sorted){const v=planner.topicProgress(st,r),row=E('article',null,'topic-progress'),name=E('div'),result=E('div'),meter=E('div',null,'topic-meter');name.append(E('div',R(r).level+' · '+R(r).subject,'tag'),E('h4',R(r).title));
  for(const q of r.questions){const known=st.questionResults[q.id],error=st.errors[q.id],old=st.attempted[q.id],label=error?tr('Por reforzar'):known?.correct?tr('Última respuesta correcta'):old?tr('Intento previo, resultado individual no disponible'):tr('Sin responder');const cell=E('span',null,error?'seg error':known?.correct?'seg good':old?'seg unknown':'seg');cell.setAttribute('aria-label',Q(q).skill+': '+label);cell.title=Q(q).skill+': '+label;cell.setAttribute('role','img');meter.append(cell);}
  name.append(meter,E('p',v.attempted+'/'+v.total+tr(' preguntas intentadas · ')+(v.known?v.correct+'/'+v.known+tr(' últimos resultados conocidos correctos'):tr('Sin resultados individuales confirmados'))+(v.unknown?' · '+v.unknown+' '+(v.unknown===1?tr('resultado antiguo sin detalle'):tr('resultados antiguos sin detalle'))+'.':'.'),'small muted'));
  if(v.errors)name.append(E('p',v.errors+' '+(v.errors===1?tr('tema por reforzar'):tr('temas por reforzar')),'status-bad small'));
  const practice=btn(tr('Practicar'),()=>{},'secondary');practice.dataset.progressRoute=r.id;practice.setAttribute('aria-label',tr('Practicar ')+R(r).title);result.append(practice);row.append(name,result);list.append(row);
 }
}

document.querySelectorAll('[data-screen]').forEach(b=>b.addEventListener('click',()=>leaveSession(b.dataset.screen)));
$('level').addEventListener('change',()=>{updateSubjects();renderRoutes();});$('subject').addEventListener('change',renderRoutes);$('query').addEventListener('input',renderRoutes);$('reviewStart').addEventListener('click',()=>startReview());$('dailyStart').addEventListener('click',startDaily);$('dueStart').addEventListener('click',startDue);$('dailyLevel').addEventListener('change',()=>{st.dailyLevel=$('dailyLevel').value;save();renderToday();});$('reset').addEventListener('click',()=>{
 if(!confirm(tr('¿Borrar de este navegador todas las respuestas, errores, repasos, historial, el plan de estudio (incluidas sus tareas) y la práctica pausada? No podrás recuperarlos. Pulsa Cancelar para conservarlo todo.')))return;
 st=fresh();session=null;resultSession=null;save();fillPlannerForm();renderRoutes();renderResume();setPlanMessage('');setResetMessage('Borraste todo el avance, el plan y la pausa de este navegador.');
});
window.addEventListener('storage',event=>{if(event.key!==key)return;try{if(event.newValue===null)st=fresh();else st=normalize(JSON.parse(event.newValue));session=null;resultSession=null;fillPlannerForm();show(screen==='practice'?'today':screen,false);stats();storageNotice='Se actualizó el avance desde otra pestaña. Puedes retomar la práctica guardada aquí; usa una sola pestaña para evitar conflictos.';paintStorageNote();}catch{}});
const themeKey='mu-theme',themes=['dark','gray','black','light'],themeButtons=[...document.querySelectorAll('.mu27-gear [data-theme]')];
function currentTheme(){try{const pref=localStorage.getItem(themeKey)||localStorage.getItem('vida-theme')||localStorage.getItem('mathunal-learning-theme:v1');return themes.includes(pref)?pref:'dark'}catch{return 'dark'}}
function theme(t){document.documentElement.dataset.theme=themes.includes(t)?t:'dark';themeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===t)));}
theme(currentTheme());
const languageButtons=[...document.querySelectorAll('[data-language]')];
function localize(next,refresh=true){
 i18n.setLang(next);applyStatic();languageButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===i18n.lang)));
 document.querySelectorAll('[data-ui-copy]').forEach(n=>n.textContent=tr(n.dataset.uiCopy));
 document.querySelectorAll('[data-bank-copy]').forEach(n=>n.textContent=B(n.dataset.bankCopy));
 paintStorageNote();setPlanMessage(planMessage);setResetMessage(resetMessage);
 if(!refresh)return;
 updateSubjects();if(screen==='practice'&&session)renderQuestion();else if(screen==='practice'&&resultSession)renderResult(true);else show(screen,false);
}
const navMenu=document.querySelector('.mu27-menu'),navGear=document.querySelector('.mu27-gear');
themeButtons.forEach(b=>b.addEventListener('click',()=>{const t=b.dataset.theme;theme(t);try{localStorage.setItem(themeKey,t)}catch{}navGear.open=false;navGear.querySelector('summary').focus()}));
languageButtons.forEach(b=>b.addEventListener('click',()=>{const lang=b.dataset.language;try{localStorage.setItem(langKey,lang)}catch{}localize(lang);navGear.open=false;navGear.querySelector('summary').focus()}));
window.addEventListener('storage',e=>{if(e.key===themeKey)theme(currentTheme());if(e.key===langKey)localize(currentLanguage())});
for(const item of [navMenu,navGear])item.addEventListener('toggle',()=>{if(item.open)(item===navMenu?navGear:navMenu).open=false});
document.addEventListener('click',e=>{if(!navMenu.contains(e.target))navMenu.open=false;if(!navGear.contains(e.target))navGear.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){for(const item of [navMenu,navGear])if(item.open){item.open=false;item.querySelector('summary').focus()}}});
setupPlanner();localize(currentLanguage(),false);updateSubjects();save();const deepLinks={'#hoy':'today','#rutas':'routes','#errores':'review','#icfes':'sources','#plan':'plan'};show(deepLinks[location.hash]||'today',false);window.addEventListener('hashchange',()=>{const destination=deepLinks[location.hash];if(destination)leaveSession(destination);});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&screen==='today')renderToday();else if(!document.hidden&&screen==='plan'){const today=bogotaDay();$('examDate').min=addDays(today,1);$('examDate').max=addDays(today,planner.MAX_HORIZON);renderPlan();}});setInterval(()=>{if(screen==='today'&&$('todayDate').dataset.day!==bogotaDay()){renderToday();$('todayDate').dataset.day=bogotaDay();}},30000);
})(typeof globalThis!=='undefined'?globalThis:this);
