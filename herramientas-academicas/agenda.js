(function(){
"use strict";
const C=window.AgendaCore,P=window.PlanningCore,$=id=>document.getElementById(id),KEY="mu-academic-agenda-v1";
const {t:tr,error:translateError,isEnglish}=window.AcademicI18n;
let tasks=[],editing=null,deleteId=null;
try{const x=JSON.parse(localStorage.getItem(KEY)||"[]");if(Array.isArray(x))tasks=x.filter(t=>{try{C.validate(t);return typeof t.id==="string"}catch{return false}})}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks));}catch{$("agenda-msg").textContent=tr("No se pudo guardar en este navegador; los cambios durarán hasta cerrar la página.")}}
function elt(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function reset(){editing=null;$("agenda-form").reset();$("agenda-date").value=C.bogotaToday();$("agenda-legend").textContent=tr("Nueva actividad");$("agenda-submit").textContent=tr("Agregar actividad");$("agenda-cancel").hidden=true;}
function edit(t){editing=t.id;$("agenda-title").value=t.title;$("agenda-kind").value=t.kind;$("agenda-subject").value=t.subject;$("agenda-priority").value=t.priority;$("agenda-date").value=t.date;$("agenda-time").value=t.time;$("agenda-notes").value=t.notes;$("agenda-legend").textContent=tr("Editar actividad");$("agenda-submit").textContent=tr("Guardar cambios");$("agenda-cancel").hidden=false;$("agenda-msg").textContent="";$("agenda-title").focus();}
function displayDate(v){return new Intl.DateTimeFormat(isEnglish()?"en-US":"es-CO",{dateStyle:"full",timeZone:"UTC"}).format(C.day(v));}
function countdownEnglish(n){if(n.precision==="date")return n.days===0?tr("Hoy · sin hora definida"):n.days===1?tr("Mañana · sin hora definida"):"In "+n.days+" days · no time set";const minutes=Math.ceil(n.delta/60000);if(minutes===0)return tr("Ahora");const days=Math.floor(minutes/1440),hours=Math.floor(minutes%1440/60),remaining=minutes%60;return "In "+[days&&days+" d",hours&&hours+" h",remaining&&remaining+" min"].filter(Boolean).join(" ");}
function renderDeadline(){
 const info=P.nextDeadline(tasks),n=info.next;
 $("deadline-late").hidden=!info.overdue;
 $("deadline-late").textContent=info.overdue?info.overdue+(info.overdue===1?tr(" actividad pendiente con fecha u hora transcurrida."):tr(" actividades pendientes con fecha u hora transcurrida.")):"";
 if(!n){$("deadline-title").textContent=tasks.some(x=>!x.completed)?tr("No hay eventos próximos."):tr("Aún no hay actividades pendientes.");$("deadline-date").textContent=tr("Agrega un parcial o entrega con una fecha real.");$("deadline-count").textContent="";return;}
 $("deadline-title").textContent=n.task.title;
 $("deadline-date").textContent=[tr(C.kinds[n.task.kind]),n.task.subject,displayDate(n.task.date),n.task.time?n.task.time+tr(" · hora de Colombia"):tr("sin hora")].filter(Boolean).join(" · ");
 $("deadline-count").textContent=isEnglish()?countdownEnglish(n):P.countdownLabel(n);
}
function render(){renderDeadline();const state=C.view(tasks),filter=$("agenda-filter").value;
$("agenda-next").textContent=state.due7;$("agenda-late").textContent=state.late;$("agenda-done").textContent=state.completed;$("agenda-export").disabled=!state.pending;
const items=$("agenda-items");items.textContent="";const shown=state.sorted.filter(t=>filter==="all"||filter==="done"&&t.completed||filter==="pending"&&!t.completed||filter==="late"&&!t.completed&&t.date<state.today||filter==="next"&&!t.completed&&t.date>=state.today&&t.date<=state.last);
if(!shown.length){items.append(elt("p",tasks.length?tr("No hay actividades en esta vista."):tr("Tu agenda está vacía. Agrega tu primer parcial o entrega."),"result"));return;}
for(const t of shown){const item=elt("article",undefined,"agenda-item"),late=!t.completed&&t.date<state.today;item.dataset.completed=String(t.completed);item.dataset.late=String(late);
const status=t.completed?tr("Completada"):late?tr("Pendiente vencida"):t.date===state.today?tr("Hoy"):tr("Pendiente");
item.append(elt("div",status+tr(" · Prioridad ")+tr(C.priorities[t.priority]),"status"),elt("h3",t.title),elt("div",[tr(C.kinds[t.kind]),t.subject,displayDate(t.date),t.time].filter(Boolean).join(" · "),"meta"));if(t.notes)item.append(elt("p",t.notes));const actions=elt("div",undefined,"actions");
const toggle=elt("button",t.completed?tr("Reabrir"):tr("Completar"),"secondary");toggle.type="button";toggle.setAttribute("aria-label",(t.completed?tr("Reabrir "):tr("Completar "))+t.title);toggle.onclick=()=>{t.completed=!t.completed;save();render();$("agenda-msg").textContent=t.completed?tr("Actividad completada."):tr("Actividad reabierta.");const target=[...$("agenda-items").querySelectorAll("button")].find(x=>x.getAttribute("aria-label")===(t.completed?tr("Reabrir "):tr("Completar "))+t.title);(target||$("agenda-filter")).focus()};
const change=elt("button",tr("Editar"),"ghost");change.type="button";change.setAttribute("aria-label",tr("Editar actividad ")+t.title);change.onclick=()=>edit(t);
const del=elt("button",tr("Quitar"),"ghost");del.type="button";del.setAttribute("aria-label",tr("Quitar actividad ")+t.title);del.onclick=()=>{deleteId=t.id;$("agenda-delete-title").textContent=t.title;$("agenda-delete").returnValue="cancel";$("agenda-delete").showModal()};
actions.append(toggle,change,del);item.append(actions);items.append(item);}
}
$("agenda-delete").addEventListener("close",()=>{if($("agenda-delete").returnValue==="delete"){tasks=tasks.filter(t=>t.id!==deleteId);if(editing===deleteId)reset();save();render();$("agenda-msg").textContent=tr("Actividad eliminada.");$("agenda-filter").focus()}deleteId=null});
$("agenda-cancel").onclick=()=>{reset();$("agenda-msg").textContent=tr("Edición cancelada.");$("agenda-title").focus()};
$("agenda-form").addEventListener("submit",e=>{e.preventDefault();try{const old=tasks.find(t=>t.id===editing);const t={id:old?.id||globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),title:$("agenda-title").value.trim(),kind:$("agenda-kind").value,subject:$("agenda-subject").value.trim(),priority:$("agenda-priority").value,date:$("agenda-date").value,time:$("agenda-time").value,notes:$("agenda-notes").value.trim(),completed:old?.completed||false};C.validate(t);if(!old&&tasks.length>=300)throw Error(tr("Puedes guardar hasta 300 actividades."));if(old)tasks=tasks.map(x=>x.id===old.id?t:x);else tasks.push(t);reset();$("agenda-filter").value="all";render();$("agenda-msg").textContent=old?tr("Cambios guardados."):tr("Actividad agregada.");save();$("agenda-title").focus()}catch(e){$("agenda-msg").textContent=translateError(e.message)}});
$("agenda-filter").onchange=render;
$("agenda-cta").addEventListener("click",e=>{e.preventDefault();document.querySelector('[data-tab="agenda"]').click();$("agenda").querySelector("h2").scrollIntoView({block:"start"});$("agenda-title").focus({preventScroll:true})});
$("agenda-export").onclick=()=>{try{const r=C.exportICS(tasks),url=URL.createObjectURL(new Blob([r.text],{type:"text/calendar;charset=utf-8"}));const a=elt("a");a.href=url;a.download="MathUNAL-agenda.ics";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$("agenda-export-msg").textContent=r.count+(r.count===1?tr(" actividad exportada."):tr(" actividades exportadas."))}catch(e){$("agenda-export-msg").textContent=translateError(e.message)}};
reset();render();
window.addEventListener("pageshow",render);
setInterval(()=>{if(!document.hidden)renderDeadline()},30000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)render()});
})();
