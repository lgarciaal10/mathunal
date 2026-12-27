"use strict";
const C=window.AcademicCore,P=window.PlanningCore,$=id=>document.getElementById(id),KEY="mu-academic-tools-v21";
const {t,error:translateError,isEnglish}=window.AcademicI18n;
const initial={r:[{name:isEnglish()?"Exam 1":"Parcial 1",weight:"30",grade:""},{name:isEnglish()?"Exam 2":"Parcial 2",weight:"30",grade:""},{name:isEnglish()?"Final exam":"Parcial final",weight:"40",grade:""}],a:[{name:"",credits:"",grade:""},{name:"",credits:"",grade:""}],classes:[],rmin:"0",rmax:"5",target:"3",amin:"0",amax:"5",start:"",end:""};
let s=initial,editing=null;try{let parsed=JSON.parse(localStorage.getItem(KEY)||"null");if(parsed&&Array.isArray(parsed.r)&&Array.isArray(parsed.a)&&Array.isArray(parsed.classes))s={...initial,...parsed};}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(s));}catch{$("storage-info").textContent=t("El navegador no permite guardar los datos. Seguirán disponibles mientras esta página esté abierta.");}}
const themeChoice=$("theme"),themes=window.AcademicPreferences.themes;themeChoice.value=document.documentElement.dataset.theme;
themeChoice.addEventListener("change",()=>{const selected=themeChoice.value;if(!themes.includes(selected))return;document.documentElement.dataset.theme=selected;try{localStorage.setItem("mu-theme",selected);localStorage.setItem("vida-theme",selected)}catch{}});
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-tab]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));document.querySelectorAll(".panel").forEach(x=>x.hidden=x.id!==b.dataset.tab);history.replaceState(null,"","#"+b.dataset.tab)}));
function activateFromHash(){const active=[...document.querySelectorAll("[data-tab]")].find(b=>"#"+b.dataset.tab===location.hash);if(active)active.click()}activateFromHash();window.addEventListener("hashchange",activateFromHash);
["rmin","rmax","target","amin","amax"].forEach(k=>{$(k).value=s[k];$(k).addEventListener("input",()=>{s[k]=$(k).value;save();stale(k.startsWith("a")?"a":"r")})});
function stale(k){const el=$(k+"-result");el.textContent=t("Datos actualizados. Calcula de nuevo para ver el resultado.");el.dataset.error="false";if(k==="r")renderScenario()}
function make(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function renderRows(k,focusIndex=-1){const container=$(k==="r"?"required-rows":"average-rows");container.textContent="";const second=k==="r"?"weight":"credits";
s[k].forEach((row,i)=>{const line=make("div",undefined,"row");
[[ "name",k==="r"?t("Evaluación"):t("Materia"), "text"],[second,k==="r"?t("Peso (%)"):t("Créditos"),"number"],["grade",k==="r"?t("Nota (vacío = pendiente)"):t("Nota"),"number"]].forEach(([key,label,type])=>{const l=make("label",label);const input=make("input");input.type=type;input.value=row[key]??"";input.setAttribute("aria-label",label+" "+(i+1));if(type==="number"){input.step="any";if(key===second)input.min="0";}if(type==="text"){input.placeholder=k==="r"?t("Ej. Parcial"):t("Ej. Cálculo");input.maxLength=100;}input.oninput=()=>{row[key]=input.value;save();stale(k)};l.append(input);line.append(l);});
const rm=make("button",t("Quitar"),"remove");rm.type="button";rm.setAttribute("aria-label",t("Quitar fila ")+(i+1));rm.disabled=s[k].length<=1;rm.onclick=()=>{s[k].splice(i,1);save();renderRows(k,Math.min(i,s[k].length-1));stale(k)};line.append(rm);container.append(line);});
if(focusIndex>=0)container.children[focusIndex]?.querySelector("input")?.focus();}
for(const k of ["r","a"]){renderRows(k);$("add-"+k).onclick=()=>{if(s[k].length>=50){$(k+"-result").textContent=t("Máximo 50 filas.");return;}s[k].push(k==="r"?{name:"",weight:"",grade:""}:{name:"",credits:"",grade:""});save();renderRows(k,s[k].length-1);stale(k)};}
function outcome(id,title,detail,error=false){const el=$(id);el.textContent="";el.dataset.error=String(error);if(title)el.append(make("strong",title));if(detail)el.append(make("p",detail));}
$("required-form").addEventListener("submit",e=>{e.preventDefault();try{const v=C.required(s.rmin,s.rmax,s.target,s.r);let title,detail=t("Peso registrado: ")+C.fmt(v.current)+t("%. Aporte a la nota final: ")+C.fmt(v.earned)+t(". Rango final posible: ")+C.fmt(v.low)+t(" a ")+C.fmt(v.high)+". ";
switch(v.status){case"done":title=t("Meta alcanzada: ")+C.fmt(v.low);break;case"missed":title=t("Nota final: ")+C.fmt(v.low)+t(" (no llega a la meta)");break;case"secured":title=t("Meta asegurada, según los datos ingresados");break;case"impossible":title=t("La meta no es alcanzable con estas notas");detail+=t("Promedio necesario: ")+C.fmt(v.required)+t("; supera el máximo de la escala.");break;default:title=t("Necesitas promediar ")+C.fmt(v.required);detail+=t("Promedio ponderado requerido en el ")+C.fmt(v.pending)+t("% pendiente; no significa que debas obtener esa nota en cada evaluación.");}
outcome("r-result",title,detail,v.status==="impossible"||v.status==="missed");}catch(e){outcome("r-result",null,translateError(e.message),true)}});
$("average-form").addEventListener("submit",e=>{e.preventDefault();try{const v=C.weighted(s.amin,s.amax,s.a);outcome("a-result",t("Promedio: ")+C.fmt(v.average),t("Créditos incluidos: ")+C.fmt(v.credits)+t(". Resultado sin aplicar redondeos académicos."));}catch(e){outcome("a-result",null,translateError(e.message),true)}});
$("example-r").onclick=()=>{if(s.r.some(x=>String(x.grade??"").trim()!=="")&&!window.confirm(t("Este ejemplo reemplaza las notas registradas. ¿Continuar?")))return;s.r=[{name:isEnglish()?"Exam 1":"Parcial 1",weight:"30",grade:"3.5"},{name:isEnglish()?"Exam 2":"Parcial 2",weight:"30",grade:"2.8"},{name:isEnglish()?"Final":"Final",weight:"40",grade:""}];s.rmin="0";s.rmax="5";s.target="3";["rmin","rmax","target"].forEach(k=>$(k).value=s[k]);save();renderRows("r");renderScenario();$("required-form").requestSubmit()};
$("example-a").onclick=()=>{if(s.a.some(x=>String(x.grade??"").trim()!==""||String(x.credits??"").trim()!=="")&&!window.confirm(t("Este ejemplo reemplaza las materias registradas. ¿Continuar?")))return;s.a=[{name:isEnglish()?"Physics":"Física",credits:"4",grade:"4.2"},{name:isEnglish()?"Calculus":"Cálculo",credits:"3",grade:"3.6"},{name:isEnglish()?"Chemistry":"Química",credits:"2",grade:"4.5"}];s.amin="0";s.amax="5";["amin","amax"].forEach(k=>$(k).value=s[k]);save();renderRows("a");$("average-form").requestSubmit()};
// Hypothetical values are separate from the recorded grades and never persisted.
const scenarioValues=new Map();
function scenarioProjection(){
  const values=Object.fromEntries(s.r.flatMap((r,i)=>scenarioValues.has(r)?[[i,scenarioValues.get(r)]]:[]));
  return P.scenario(s.rmin,s.rmax,s.target,s.r,values);
}
function paintScenario(){
  try {
    const v=scenarioProjection(),low=Number(s.rmin),high=Number(s.rmax);
    $("scenario-number").textContent=C.fmt(v.projected);
    const msg=v.reaches?t("Alcanza tu meta"):t("Te faltan ")+C.fmt(Math.max(0,-v.gap))+t(" puntos para tu meta");
    $("scenario-status").textContent=msg;$("scenario-status").dataset.reaches=String(v.reaches);
    $("scenario-fill").style.width=Math.max(0,Math.min(100,v.fraction*100))+"%";
    $("scenario-goal").style.left=Math.max(0,Math.min(100,v.goal*100))+"%";
    $("scenario-min").textContent=C.fmt(low);$("scenario-max").textContent=C.fmt(high);
    $("scenario-target").textContent=t("Meta ")+C.fmt(Number(s.target));
    $("scenario-viz").hidden=false;
  } catch(e){$("scenario-viz").hidden=true;}
}
function renderScenario(){
  const controls=$("scenario-controls");controls.textContent="";
  const low=Number(s.rmin),high=Number(s.rmax);
  for(const [r,n] of scenarioValues){if(!s.r.includes(r)||String(r.grade??"").trim()||n<low||n>high)scenarioValues.delete(r);}
  try {
    const v=scenarioProjection();
    if(v.base.pending<=1e-8){controls.append(make("p",t("No hay evaluaciones pendientes para simular."),"hint"));$("scenario-reset").disabled=true;$("scenario-viz").hidden=true;return;}
    $("scenario-reset").disabled=false;
    s.r.forEach((row,i)=>{
      if(String(row.grade??"").trim())return;
      const title=(row.name||t("Evaluación ")+(i+1))+" · "+C.fmt(Number(row.weight))+"%";
      const item=make("div",undefined,"v26-slider-row");
      const range=make("input"),number=make("input"), label=make("label",title), precise=make("label",t("Nota hipotética"));
      const current=Number(Number(v.chosen[i].grade).toPrecision(12));
      Object.assign(range,{type:"range",min:String(low),max:String(high),step:"any",value:String(current)});
      Object.assign(number,{type:"number",min:String(low),max:String(high),step:"any",value:String(current),inputMode:"decimal"});
      range.setAttribute("aria-label",title+t(" · cambiar nota hipotética"));number.setAttribute("aria-label",title+t(" · ingresar nota hipotética"));
      function setValue(n){scenarioValues.set(row,n);range.value=String(n);number.value=String(n);number.removeAttribute("aria-invalid");paintScenario();}
      range.oninput=()=>setValue(Number(Number(range.value).toPrecision(12)));
      number.oninput=()=>{const n=number.valueAsNumber;if(Number.isFinite(n)&&n>=low&&n<=high){scenarioValues.set(row,n);range.value=String(n);number.removeAttribute("aria-invalid");paintScenario()}else{number.setAttribute("aria-invalid","true");$("scenario-status").textContent=t("Valor fuera de escala o vacío; aún no aplicado.");$("scenario-status").dataset.reaches="false";}};
      number.onchange=()=>{if(number.getAttribute("aria-invalid")==="true"){number.value=range.value;number.removeAttribute("aria-invalid");paintScenario();}};
      label.append(range);precise.append(number);item.append(label,precise);controls.append(item);
    });paintScenario();
  } catch(e){controls.append(make("p",translateError(e.message),"v26-invalid"));$("scenario-reset").disabled=true;$("scenario-viz").hidden=true;}
}
$("scenario-reset").onclick=()=>{scenarioValues.clear();renderScenario()};
renderScenario();

$("semester-start").value=s.start;$("semester-end").value=s.end;
for(const [id,key] of [["semester-start","start"],["semester-end","end"]])$(id).addEventListener("change",()=>{s[key]=$(id).value;save();$("export-result").textContent=""});
function resetForm(){editing=null;$("class-form").reset();$("class-submit").textContent=t("Agregar bloque");$("cancel-edit").hidden=true}
$("cancel-edit").onclick=()=>{resetForm();$("cname").focus()};
$("class-form").addEventListener("submit",e=>{e.preventDefault();try{const c={id:editing||globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),name:$("cname").value.trim(),day:+$("cday").value,start:$("cstart").value,end:$("cend").value,room:$("croom").value.trim()};C.validateClass(c);if(s.classes.length>=100&&!editing)throw Error(t("Máximo 100 bloques."));if(editing){s.classes=s.classes.map(x=>x.id===editing?c:x)}else s.classes.push(c);resetForm();save();renderWeek();$("cname").focus();}catch(e){outcome("schedule-result",null,translateError(e.message),true)}});
let draggingId=null,moveId=null,moveTrigger=null;
function clearDrop(){document.querySelectorAll("#week .day").forEach(d=>d.removeAttribute("data-drop"));draggingId=null}
function focusMoved(id){const target=[...$("week").querySelectorAll("[data-move-id]")].find(b=>b.dataset.moveId===id);(target||$("cname")).focus({preventScroll:true});}
function commitMove(id,day,start){
  const v=P.moveClass(s.classes,id,day,start);s.classes=v.next;if(editing===id)resetForm();
  save();renderWeek();const result=$("schedule-result");result.append(make("p",v.changed.name+" · "+t(C.DAYS[v.changed.day])+" · "+v.changed.start+"–"+v.changed.end+t(". Movimiento guardado.")));
  $("export-result").textContent="";focusMoved(id);
}
function openMove(c,trigger){
  moveId=c.id;moveTrigger=trigger;$("move-class-name").textContent=c.name+" · "+t(C.DAYS[c.day])+" "+c.start+"–"+c.end;
  $("move-class-day").value=String(c.day);$("move-class-start").value=c.start;$("move-class-msg").textContent="";
  $("move-class-dialog").showModal();$("move-class-day").focus();
}
$("move-class-cancel").onclick=()=>$("move-class-dialog").close();
$("move-class-dialog").addEventListener("close",()=>{if(moveTrigger?.isConnected)moveTrigger.focus();else if(moveId)focusMoved(moveId);moveId=null;moveTrigger=null;});
$("move-class-form").addEventListener("submit",e=>{e.preventDefault();try{commitMove(moveId,$("move-class-day").value,$("move-class-start").value);$("move-class-dialog").close()}catch(err){$("move-class-msg").textContent=translateError(err.message)}});
function renderWeek(){const w=$("week");w.textContent="";try{const conflicts=C.conflicts(s.classes),ids=new Set(conflicts.flat().map(x=>x.id));const msg=conflicts.map(([a,b])=>t(C.DAYS[a.day])+": "+a.name+t(" y ")+b.name).join(" · ");outcome("schedule-result",null,conflicts.length?conflicts.length+(conflicts.length===1?t(" cruce: "):t(" cruces: "))+msg:s.classes.length?s.classes.length+(s.classes.length===1?t(" bloque."):t(" bloques."))+t(" No se detectaron cruces."):t("Todavía no tienes bloques en tu horario."),!!conflicts.length);$("export").disabled=!s.classes.length||!!conflicts.length;
for(const d of [1,2,3,4,5,6,0]){const day=make("section",undefined,"day");day.append(make("h3",t(C.DAYS[d])));day.dataset.day=String(d);
day.addEventListener("dragover",e=>{if(!draggingId)return;e.preventDefault();try{P.moveClass(s.classes,draggingId,d);e.dataTransfer.dropEffect="move";day.dataset.drop="true"}catch{e.dataTransfer.dropEffect="move";day.dataset.drop="blocked"}});
day.addEventListener("dragleave",e=>{if(!day.contains(e.relatedTarget))delete day.dataset.drop});
day.addEventListener("drop",e=>{if(!draggingId)return;e.preventDefault();const id=draggingId;clearDrop();try{commitMove(id,d)}catch(err){outcome("schedule-result",null,translateError(err.message),true);focusMoved(id)}});const blocks=s.classes.filter(x=>+x.day===d).sort((a,b)=>a.start.localeCompare(b.start));if(!blocks.length){day.append(make("span",t("Sin clases"),"hint"));}blocks.forEach(c=>{const el=make("div",undefined,"block");el.dataset.conflict=String(ids.has(c.id));el.append(make("strong",c.name),make("span",c.start+"–"+c.end+(c.room?" · "+c.room:"")));if(ids.has(c.id))el.append(make("span",t("Cruce de horario")));const edit=make("button",t("Editar"),"secondary");edit.type="button";edit.setAttribute("aria-label",t("Editar ")+c.name);edit.onclick=()=>{editing=c.id;$("cname").value=c.name;$("cday").value=c.day;$("croom").value=c.room;$("cstart").value=c.start;$("cend").value=c.end;$("class-submit").textContent=t("Guardar cambios");$("cancel-edit").hidden=false;$("cname").focus()};const rm=make("button",t("Quitar"),"ghost");rm.type="button";rm.setAttribute("aria-label",t("Quitar ")+c.name);rm.onclick=()=>{if(editing===c.id)resetForm();s.classes=s.classes.filter(x=>x.id!==c.id);save();renderWeek();$("cname").focus()};const move=make("button",t("Mover"),"secondary v26-move");move.type="button";move.draggable=true;move.dataset.moveId=c.id;
move.setAttribute("aria-label",t("Mover ")+c.name);move.onclick=()=>openMove(c,move);
move.addEventListener("dragstart",e=>{draggingId=c.id;e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",c.id)});
move.addEventListener("dragend",clearDrop);
el.append(edit,move,rm);day.append(el)});w.append(day);}
}catch(e){outcome("schedule-result",null,translateError(e.message),true);$("export").disabled=true}}
renderWeek();
$("export").onclick=()=>{try{const result=C.createICS(s.classes,$("semester-start").value,$("semester-end").value);const blob=new Blob([result.text],{type:"text/calendar;charset=utf-8"});const url=URL.createObjectURL(blob);const a=make("a");a.href=url;a.download="MathUNAL-mi-horario.ics";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$("export-result").textContent=result.count+(result.count===1?t(" bloque semanal exportado."):t(" bloques semanales exportados."))+t(" Importa el archivo en tu calendario.")}catch(e){$("export-result").textContent=translateError(e.message)}};
function scientific(id,fn){const form=$(id);form.addEventListener("submit",e=>{e.preventDefault();const out=form.querySelector("output");try{const v=fn(Array.from(form.querySelectorAll("input,select,textarea"),x=>x.value));out.textContent=v;out.dataset.error="false"}catch(e){out.textContent=translateError(e.message);out.dataset.error="true"}})}
const f=C.fmt;scientific("stats",([a])=>{const v=C.stats(a);return "N = "+v.n+(isEnglish()?"\nMean = ":"\nMedia = ")+f(v.mean)+(isEnglish()?"\nMedian = ":"\nMediana = ")+f(v.median)+(isEnglish()?"\nPopulation σ = ":"\nσ poblacional = ")+f(v.sd)+(isEnglish()?"\nMin = ":"\nMín = ")+f(v.min)+(isEnglish()?" · Max = ":" · Máx = ")+f(v.max)});
scientific("quadratic",([a,b,c])=>{const v=C.quadratic(a,b,c);return "Δ = "+f(v.d)+"\n"+(v.complex?"x₁ = "+f(v.re)+" + "+f(v.im)+"i\nx₂ = "+f(v.re)+" − "+f(v.im)+"i":"x₁ = "+f(v.x1)+"\nx₂ = "+f(v.x2))});
scientific("trig",([a,u])=>{const v=C.trig(a,u);return (isEnglish()?"sin = ":"sen = ")+f(v.sin)+"\ncos = "+f(v.cos)+"\ntan = "+(v.tan===null?t("No definida"):f(v.tan))});
$("ohm-mode").onchange=()=>{const m=$("ohm-mode").value;$("ohm-a-label").textContent=m==="v"?t("Corriente (A)"):t("Voltaje (V)");$("ohm-b-label").textContent=m==="r"?t("Corriente (A)"):t("Resistencia (Ω)");$("ohm").querySelector("output").textContent=""};
scientific("ohm",([m,a,b])=>{const v=C.ohm(m,a,b);if(!Number.isFinite(v.v))throw Error(t("Resultado fuera de rango."));return f(v.v)+" "+v.label});
const menus=[...document.querySelectorAll(".mu27-sitehead details")];menus.forEach(menu=>menu.addEventListener("toggle",()=>{if(menu.open)menus.forEach(x=>{if(x!==menu)x.open=false})}));
document.addEventListener("click",event=>menus.forEach(menu=>{if(!menu.contains(event.target))menu.open=false}));
document.addEventListener("keydown",event=>{if(event.key==="Escape")menus.forEach(menu=>{if(menu.open){menu.open=false;menu.querySelector("summary").focus();}})});
