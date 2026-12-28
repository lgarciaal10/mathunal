(()=>{
'use strict';
const C=window.VidaCore,L=window.VidaI18n,P=window.VidaPrefs,$=id=>document.getElementById(id),key='vida:universities:v1';
let lang=P.lang,data=null,view='calendar',limit=12,saved=new Set(),storageAvailable=true,expanded=false;
const mobile=matchMedia('(max-width:820px)');
const t=k=>L[lang][k]||k;
const ele=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const fmt=(x,opts={day:'numeric',month:'short',year:'numeric'})=>C.validDate(x)?new Intl.DateTimeFormat(lang==='en'?'en-GB':'es-CO',{timeZone:'UTC',...opts}).format(new Date(x+'T00:00:00Z')):t('unknown');
const b=x=>typeof x==='string'?x:x?.[lang]??x?.es??'';
const labelCity=x=>lang==='en'?({'Atlántico (sede sin precisar)':'Atlántico (campus unspecified)','Regionalización (sin ciudad precisa)':'Regional campuses (city unspecified)','Distancia (sede según programa)':'Distance learning (campus depends on programme)','Nacional (sin sede específica)':'National (no specific campus)'}[x]||x):x;
function range(e){if(e.start===e.end)return fmt(e.start);try{const f=new Intl.DateTimeFormat(lang==='en'?'en-GB':'es-CO',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});if(f.formatRange)return f.formatRange(new Date(e.start+'T00:00:00Z'),new Date(e.end+'T00:00:00Z'))}catch{}return fmt(e.start)+' – '+fmt(e.end)}
function syncSettings(){document.querySelectorAll('[data-lang-value]').forEach(el=>{el.setAttribute('aria-pressed',String(el.dataset.langValue===lang));});document.querySelectorAll('[data-theme-value]').forEach(el=>{el.setAttribute('aria-pressed',String(el.dataset.themeValue===document.documentElement.dataset.theme));});}
function updateClock(){const locale=lang==='en'?'en-GB':'es-CO',now=new Date();const date=new Intl.DateTimeFormat(locale,{timeZone:'America/Bogota',weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(now);$('today-date').textContent=date.charAt(0).toUpperCase()+date.slice(1);$('today-time').textContent=new Intl.DateTimeFormat(locale,{timeZone:'America/Bogota',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);}
function syncFilters(){const visible=!mobile.matches||expanded;$('advanced').hidden=!visible;$('filter-toggle').setAttribute('aria-expanded',String(visible));$('filter-toggle').textContent=t(visible?'hideFilters':'moreFilters')}
function setOptions(id,values,label=v=>t(v),allKey='all',preserve=true){const s=$(id),old=preserve?s.value:'';s.replaceChildren();const first=ele('option',null,t(allKey));first.value='';s.append(first);[...new Set(values)].forEach(v=>{const op=ele('option',null,label(v));op.value=v;s.append(op)});s.value=[...s.options].some(o=>o.value===old)?old:''}
function translate(){
 document.documentElement.lang=lang;document.title=lang==='en'?'University life · Colombia 2027 | MathUNAL':'Vida universitaria · Calendario y universidades | MathUNAL';
 document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));document.querySelectorAll('[data-a]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.a)));document.querySelectorAll('[data-p]').forEach(e=>e.placeholder=t(e.dataset.p));$('language').value=lang;syncSettings();updateClock();syncFilters();if(data){genGlobalOptions();genScopeOptions();render()}
}
function persist(){try{localStorage.setItem(key,JSON.stringify([...saved]));storageAvailable=true}catch{storageAvailable=false}}
function genGlobalOptions(){
 const cities=[...new Set([...data.institutions.flatMap(x=>x.cities),...data.calendars.flatMap(x=>x.cities)])].sort((a,b)=>labelCity(a).localeCompare(labelCity(b),lang));
 setOptions('city',cities,labelCity);const allowed=data.institutions.filter(p=>!$('city').value||p.cities.includes($('city').value)||data.calendars.some(c=>c.institution===p.id&&c.cities.includes($('city').value))).sort((a,b)=>a.uni.localeCompare(b.uni,lang));
 setOptions('institution',allowed.map(p=>p.id),id=>data.institutions.find(p=>p.id===id).uni);
 const events=data.calendars.flatMap(c=>c.events);
 setOptions('period',[...new Set(events.map(e=>e.period))].sort(),v=>v);
 setOptions('category',[...new Set(events.map(e=>e.category))].sort((a,b)=>t(a).localeCompare(t(b),lang)));
 const months=[];for(let y=2026;y<=2027;y++)for(let m=1;m<=12;m++){if(y===2026&&m<12)continue;months.push(y+'-'+String(m).padStart(2,'0'))}
 setOptions('month',months,v=>fmt(v+'-01',{month:'long',year:'numeric'}),'monthAll');
}
function genScopeOptions(){
 const city=$('city').value,inst=$('institution').value,level=$('level').value;
 const available=data.calendars.filter(c=>(!city||c.cities.includes(city))&&(!inst||c.institution===inst)&&(!level||c.level===level)).sort((a,b)=>a.uni.localeCompare(b.uni,lang)||b.scope[lang].localeCompare(a.scope[lang],lang));
 setOptions('scope',available.map(c=>c.id),id=>{const c=data.calendars.find(x=>x.id===id);return (inst?'':c.uni+' · ')+b(c.scope)});
}
function fstate(){return {query:$('query').value,city:$('city').value,institution:$('institution').value,scope:$('scope').value,level:$('level').value,period:$('period').value,category:$('category').value,month:$('month').value,status:$('status').value}}
function link(url,label,cls='source-link'){const a=ele('a',cls,label),u=C.safeUrl(url);if(u){a.href=u;a.target='_blank';a.rel='noopener noreferrer'}else a.setAttribute('aria-disabled','true');return a}
function badge(txt,cls){return ele('span','tag '+(cls||''),txt)}
function tagList(c,state){const box=ele('div','tag-group');box.append(badge(t(c.quality),c.quality==='reference'?'warn':''),badge(t({next:'next',ongoing:'ongoing',past:'pastState',review:'reviewState'}[state]),state==='review'?'warn':state==='past'?'':'good'));return box}
function eventCard(row){
 const {calendar:c,event:e,state}=row,card=ele('article','card event');card.dataset.event=e.id;card.dataset.state=state;
 const head=ele('div','card-head'),text=ele('div'),date=ele('div','deadline');text.append(tagList(c,state),ele('h3',null,b(e.title)),ele('p','entity',c.uni),ele('p','scope-line',b(c.scope)+' · '+e.period+' · '+t(e.category)));
 date.append(ele('small',null,t('lastDate')),ele('strong',null,range(e)),ele('small','hour',e.time?t('publishedTime')+': '+e.time:t('dateUnknown')));head.append(text,date);card.append(head);
 if(e.note?.es){card.append(ele('p','result-note',b(e.note)))}
 const det=ele('details','detail');det.append(ele('summary',null,t('sourceNote')));const note=ele('p',null,b(c.note));det.append(note);card.append(det);
 const actions=ele('div','entry-actions');actions.append(link(e.url,t('official')));if(e.url!==c.url)actions.append(link(c.url,t('sourceNote')));const btn=ele('button',null,t('openCalendar'));btn.type='button';btn.addEventListener('click',()=>selectCalendar(c));actions.append(btn);card.append(actions,ele('p','reviewed',t('reviewed')+': '+fmt(c.reviewed)));
 return card
}
function selectCalendar(c){view='calendar';$('query').value='';$('city').value='';$('level').value=c.level;genGlobalOptions();$('institution').value=c.institution;genScopeOptions();$('scope').value=c.id;['period','category','month'].forEach(id=>$(id).value='');$('status').value=c.quality==='reference'||C.stale(c,C.localDate(new Date()))?'reference':'next';limit=12;render();$('list-title').scrollIntoView({block:'start',behavior:'auto'});}
function openUni(id){view='calendar';$('city').value='';$('query').value='';$('level').value='undergrad';genGlobalOptions();$('institution').value=id;genScopeOptions();$('scope').value='';['period','category','month'].forEach(k=>$(k).value='');$('status').value='next';limit=12;render();$('list-title').scrollIntoView({block:'start',behavior:'auto'})}
function uniCard(p){
 const card=ele('article','card uni-card');card.dataset.uni=p.id;const head=ele('div','filter-head'),h=ele('h3',null,p.uni),fav=ele('button',null,t(saved.has(p.id)?'remove':'save'));fav.type='button';fav.dataset.fav=p.id;fav.setAttribute('aria-pressed',String(saved.has(p.id)));fav.setAttribute('aria-label',t(saved.has(p.id)?'remove':'save')+': '+p.uni);fav.addEventListener('click',()=>{if(saved.has(p.id))saved.delete(p.id);else saved.add(p.id);persist();render();const x=document.querySelector('[data-fav="'+p.id+'"]');(x||document.querySelector('[data-view=saved]')).focus({preventScroll:true})});head.append(h,fav);card.append(head,ele('p','entity',p.cities.map(labelCity).join(' · ')));
 const cs=data.calendars.filter(c=>c.institution===p.id);const labels=ele('div','tag-group');labels.append(badge(cs.length+' '+t(cs.length===1?'scopeOne':'scopeMany')),badge(p.links.length+' '+t(p.links.length===1?'linkOne':'linkMany')));card.append(labels);
 if(p.note?.es){const n=ele('p','result-note',b(p.note));card.append(n)}
 if(cs.length){const btn=ele('button',null,t('openCalendar'));btn.type='button';btn.addEventListener('click',()=>openUni(p.id));const a=ele('div','card-actions');a.append(btn);card.append(a)}else card.append(ele('p','result-note',t('unavailable')));
 const details=ele('details','detail');details.append(ele('summary',null,t('seeLinks')),ele('p','mini',lang==='en'?t('sourceLanguage'):t('confirmed')));
 const g=ele('div','link-grid');
 for(const cat of ['admissions','programs','wellbeing','library','other']){const list=p.links.filter(x=>x.category===cat);if(!list.length)continue;const group=ele('div');group.append(ele('h4','section-group',t(cat)));const ul=ele('ul','links-list');for(const l of list){const li=ele('li'),a=link(l.url,l.label,'');a.lang='es';li.append(a);if(l.note){const note=ele('small',null,l.note);note.lang='es';li.append(note)}ul.append(li)}group.append(ul);g.append(group)}
 details.append(g,ele('p','mini',t('reviewed')+': '+fmt(p.reviewed)));card.append(details);return card
}
function pendingCard(p){const a=ele('article','pending-block');const heading=ele('h3',null,b(p.title)),text=ele('p',null,b(p.description));a.append(heading,text,link(p.url,t('official')));return a}
function render(){
 if(!data)return;const now=new Date(),f=fstate();const cur=view==='calendar',pending=view==='pending';
 $('calendar-filters').hidden=!cur;$('city-field').hidden=pending;$('institution-field').hidden=pending; // display:contents is overridden by [hidden] in CSS.
 $('advanced').hidden=mobile.matches&&!expanded;
 $('export').hidden=!cur;$('scope-info').hidden=!cur&&!pending;$('storage-note').hidden=storageAvailable;
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 $('list-title').textContent=t({calendar:'calendarTitle',directory:'directoryTitle',saved:'savedTitle',pending:'pendingTitle'}[view]);$('saved-count').textContent=saved.size;
 $('n-uni').textContent=data.institutions.length;$('n-calendar').textContent=data.calendars.length;$('n-events').textContent=data.calendars.reduce((n,c)=>n+c.events.length,0);
 $('review-summary').textContent=t('dataset')+': '+fmt(data.reviewed)+' · '+t('lastAdded')+': '+fmt(data.latestEditorial);
 let values,make;
 if(cur){
  values=C.filtered(data,f,now,lang);make=eventCard;
  const scope=data.calendars.find(c=>c.id===f.scope),eligible=values.filter(r=>['next','ongoing'].includes(r.state));
  $('export').disabled=!scope||!eligible.length;
  $('scope-info').textContent=scope?(scope.quality==='reference'||C.stale(scope,C.localDate(now))?t('referenceScope'):eligible.length?t('specificScope'):t('nothingExport')):t('chooseScope');
 }else if(pending){values=data.pending.filter(p=>C.norm(p.title.es+' '+p.title.en+' '+p.description.es+' '+p.description.en).includes(C.norm(f.query)));make=pendingCard;$('scope-info').textContent=t('pendingNote');}
 else {values=C.directory(data,f,saved,view==='saved');make=uniCard;}
 // Preserve open disclosure elements across rendering and language changes.
 const open=new Set([...$('list').querySelectorAll('details[open]')].map(x=>x.closest('article')?.dataset.event||x.closest('article')?.dataset.uni));
 const nodes=values.slice(0,limit).map(x=>{const n=make(x);if(open.has(n.dataset.event||n.dataset.uni)&&n.querySelector('details'))n.querySelector('details').open=true;return n});
 $('list').replaceChildren(...nodes);$('result-count').textContent=values.length+' '+t(values.length===1?'oneResult':'results');$('empty').hidden=values.length>0;$('empty-copy').textContent=t(view==='saved'&&saved.size===0?'emptySaved':'emptyCopy');$('more').hidden=values.length<=limit;
}
function reset(){for(const id of ['query','city','institution','scope','period','category','month'])$(id).value='';$('level').value='undergrad';$('status').value='next';limit=12;genGlobalOptions();genScopeOptions();render();$('query').focus({preventScroll:true})}
$('filter-toggle').addEventListener('click',()=>{expanded=!expanded;syncFilters()});mobile.addEventListener('change',syncFilters);
$('theme').value=P.theme;$('theme').addEventListener('change',()=>{const v=$('theme').value;if(!P.themes.includes(v))return;document.documentElement.classList.add('mu-no-tr');document.documentElement.dataset.theme=v;try{localStorage.setItem('mu-theme',v)}catch{}syncSettings();requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('mu-no-tr')))});
$('language').addEventListener('change',()=>{lang=$('language').value==='en'?'en':'es';try{localStorage.setItem('mu-lang',lang)}catch{}translate()});
window.addEventListener('storage',e=>{if(e.key==='mu-theme'&&P.themes.includes(e.newValue)){document.documentElement.dataset.theme=e.newValue;$('theme').value=e.newValue;syncSettings()}if(e.key==='mu-lang'){lang=e.newValue==='en'?'en':'es';translate()}if(e.key===key&&data){try{const x=JSON.parse(e.newValue||'[]');if(Array.isArray(x)){saved=new Set(x.filter(id=>data.institutions.some(p=>p.id===id)));render()}}catch{}}});
document.querySelectorAll('[data-theme-value]').forEach(el=>el.addEventListener('click',()=>{$('theme').value=el.dataset.themeValue;$('theme').dispatchEvent(new Event('change'));}));
document.querySelectorAll('[data-lang-value]').forEach(el=>el.addEventListener('click',()=>{$('language').value=el.dataset.langValue;$('language').dispatchEvent(new Event('change'));}));
const menus=[$('more-menu'),$('settings-menu')];
menus.forEach(m=>m.addEventListener('toggle',()=>{if(m.open)menus.filter(x=>x!==m).forEach(x=>x.open=false)}));
document.addEventListener('click',e=>{menus.filter(m=>m.open&&!m.contains(e.target)).forEach(m=>m.open=false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const m=menus.find(x=>x.open);if(m){m.open=false;m.querySelector('summary').focus()}}});
$('nav-search').addEventListener('click',()=>{if(!data)return;if(view==='pending'){view='calendar';render()}$('query').scrollIntoView({block:'center',behavior:'auto'});$('query').focus({preventScroll:true})});
$('nav-saved').addEventListener('click',()=>{if(!data)return;view='saved';limit=12;$('query').value='';$('city').value='';$('institution').value='';genGlobalOptions();genScopeOptions();render();$('list-title').scrollIntoView({block:'start',behavior:'auto'})});
window.addEventListener('scroll',()=>document.querySelector('.top').classList.toggle('scrolled',window.scrollY>20),{passive:true});setInterval(updateClock,30000);
$('reset').addEventListener('click',reset);$('empty-reset').addEventListener('click',reset);$('more').addEventListener('click',()=>{limit+=12;render()});
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;limit=12;render()}));
$('query').addEventListener('input',()=>{limit=12;render()});['city','institution','level','scope','period','category','month','status'].forEach(id=>$(id).addEventListener('change',()=>{limit=12;if(id==='city'){genGlobalOptions();genScopeOptions()}else if(id==='institution'||id==='level')genScopeOptions();else if(id==='scope'&&$('scope').value){const c=data.calendars.find(c=>c.id===$('scope').value);$('institution').value=c.institution;genScopeOptions()}render()}));
$('export').addEventListener('click',()=>{const f=fstate(),now=new Date(),rows=C.filtered(data,f,now,lang),ics=C.exportCalendar(rows,f.scope,lang,now);if(!ics){render();return}const url=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));const a=ele('a');a.href=url;a.download='mathunal-vida-'+f.scope+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
async function load(){ $('loading').hidden=false;$('error').hidden=true;$('content').hidden=true;
 try{const r=await fetch('data.json?v=1');if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();if(!Array.isArray(d.calendars)||!Array.isArray(d.institutions)||!Array.isArray(d.pending)||!d.calendars.every(c=>d.institutions.some(p=>p.id===c.institution)))throw Error('schema');data=d;
 try{const x=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(x))saved=new Set(x.filter(id=>data.institutions.some(p=>p.id===id)))}catch{storageAvailable=false}
 $('loading').hidden=true;$('content').hidden=false;translate();
 }catch(e){$('loading').hidden=true;$('error').hidden=false;data=null}}
$('retry').addEventListener('click',load);translate();load();
let last=C.localDate(new Date());setInterval(()=>{if(!data)return;const n=C.localDate(new Date());if(n!==last||data.calendars.some(c=>c.events.some(e=>e.time&&e.end===n))){last=n;render()}},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()})
})();
