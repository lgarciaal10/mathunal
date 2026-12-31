(()=>{
'use strict';
const C=window.AtalayaCore,D=window.AtalayaData,L=window.AtalayaI18n,P=window.AtalayaPrefs;
const $=id=>document.getElementById(id),ids=new Set(D.items.map(x=>x.id)),key='atalaya:saved:v1';
let lang=P.lang,view='open',saved=new Set(),storageAvailable=true,expandedFilters=false;
const mobile=matchMedia('(max-width:820px)');
function syncFilters(){const visible=!mobile.matches||expandedFilters;$('advanced').hidden=!visible;$('filter-toggle').setAttribute('aria-expanded',String(visible));$('filter-toggle').textContent=t(visible?'hideFilters':'advancedFilters')}
try{const v=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(v))saved=new Set(v.filter(x=>ids.has(x)))}catch{storageAvailable=false}
const t=k=>L[lang][k]||k;
const ele=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const fmt=(d,compact=false)=>C.validDate(d)?new Intl.DateTimeFormat(lang==='en'?'en-GB':'es-CO',{timeZone:'UTC',day:'numeric',month:compact?'short':'long',year:'numeric'}).format(new Date(d+'T00:00:00Z')):t('dateUnconfirmed');
const persist=()=>{try{localStorage.setItem(key,JSON.stringify([...saved]));storageAvailable=true}catch{storageAvailable=false}};
function options(id,values,text=v=>t(v)){const s=$(id),old=s.value;s.replaceChildren();const first=ele('option',null,t('all'));first.value='';s.append(first);[...new Set(values)].sort((a,b)=>text(a).localeCompare(text(b),lang)).forEach(v=>{const op=ele('option',null,text(v));op.value=v;s.append(op)});s.value=[...s.options].some(x=>x.value===old)?old:''}
function syncSettings(){document.querySelectorAll('[data-lang-value]').forEach(el=>{el.setAttribute('aria-pressed',String(el.dataset.langValue===lang));});document.querySelectorAll('[data-theme-value]').forEach(el=>{el.setAttribute('aria-pressed',String(el.dataset.themeValue===document.documentElement.dataset.theme));});}
function updateClock(){const locale=lang==='en'?'en-GB':'es-CO',now=new Date();const date=new Intl.DateTimeFormat(locale,{timeZone:'America/Bogota',weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(now);$('today-date').textContent=date.charAt(0).toUpperCase()+date.slice(1);$('today-time').textContent=new Intl.DateTimeFormat(locale,{timeZone:'America/Bogota',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);}
function translate(){document.documentElement.lang=lang;document.title=lang==='en'?'Atalaya · Scholarships and student opportunities | MathUNAL':'Atalaya · Becas y oportunidades para estudiantes | MathUNAL';document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));document.querySelectorAll('[data-p]').forEach(e=>e.placeholder=t(e.dataset.p));document.querySelectorAll('[data-a]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.a)));options('type',D.items.map(x=>x.type));options('city',D.items.map(x=>x.city));options('provider',D.items.map(x=>x.provider),v=>v);options('career',D.items.flatMap(x=>x.areas));options('stage',D.items.flatMap(x=>x.stages));$('language').value=lang;syncSettings();updateClock();$('updated').textContent=t('lastCheck')+': '+fmt(D.checked,true);syncFilters()}
function filterState(){return {view,type:$('type').value,city:$('city').value,provider:$('provider').value,career:$('career').value,stage:$('stage').value,query:$('query').value,sort:$('sort').value}}
function link(url,label,cls){const a=ele('a',cls,label);a.href=C.safeUrl(url)||'#';a.target='_blank';a.rel='noopener noreferrer';return a}
const shortDate=d=>C.validDate(d)?new Intl.DateTimeFormat(lang==='en'?'en-GB':'es-CO',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).format(new Date(d+'T00:00:00Z')):t('dateUnconfirmed');
function makeCard(x,now){
 const s=C.status(x,now,D.reviewDays),days=C.daysLeft(x,now),isSaved=saved.has(x.id),card=ele('article','card');card.dataset.id=x.id;card.dataset.status=s;
 const head=ele('div','card-head'),heading=ele('div'),tags=ele('div','tag-group');
 const statusKey={open:'open',upcoming:'upcomingLabel',review:'reviewLabel',closed:'closedLabel'}[s];
 tags.append(ele('span','tag '+(s==='open'?'good':s==='review'||s==='upcoming'?'warn':''),t(statusKey)),ele('span','tag',t(x.type)));
 heading.append(tags,ele('h3',null,x.title[lang]),ele('p','entity',x.provider+' · '+t(x.city)));
 const deadline=ele('div','deadline');
 deadline.append(ele('small',null,t('deadline')),ele('strong',null,shortDate(x.end)),ele('span','days',s==='closed'?t('expired'):s==='review'?t('check'):s==='upcoming'?t('future'):days===0?t('dayToday'):days+' '+t(days===1?'day':'days')));if(x.precision==='date')deadline.append(ele('small','hour',t('hourUnknown')));
 head.append(heading,deadline);card.append(head,ele('p','summary',x.summary[lang]));
 const meta=ele('div','meta');const metaItem=(label,value)=>{const q=ele('span');q.append(ele('strong',null,label+': '),document.createTextNode(value));return q};
 meta.append(metaItem(t('stage'),x.stages.map(t).join(' · ')),metaItem(t('career'),x.areas.map(t).join(' · ')));card.append(meta);
 const det=ele('details','detail');det.append(ele('summary',null,t('details')),ele('p',null,x.requirements[lang]),ele('p',null,t('benefit')+': '+x.support[lang]),ele('p',null,t('opens')+': '+fmt(x.start)+' · '+t('deadline')+': '+fmt(x.end)+' · '+(x.precision==='minute'?x.time+' (Colombia)':t('hourUnknown'))));if(x.related)det.append(link(x.related,t('related')));card.append(det);
 const actions=ele('div','card-actions');actions.append(link(x.url,t('official'),'source'));
 const fav=ele('button',null,t(isSaved?'remove':'save'));fav.type='button';fav.dataset.action='save';fav.setAttribute('aria-pressed',String(isSaved));fav.setAttribute('aria-label',t(isSaved?'remove':'save')+': '+x.title[lang]);fav.addEventListener('click',()=>{if(saved.has(x.id))saved.delete(x.id);else saved.add(x.id);persist();render();const target=document.querySelector('[data-id="'+x.id+'"] [data-action=save]');(target||document.querySelector('[data-view=saved]')).focus({preventScroll:true})});actions.append(fav);
 if(s==='open'||s==='upcoming'){
 const cal=ele('button',null,t('calendar'));cal.type='button';cal.dataset.action='calendar';cal.setAttribute('aria-label',t('calendar')+': '+x.title[lang]);cal.addEventListener('click',()=>{const ics=C.calendar(x,lang,new Date());if(!ics){render();return}const url=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));const a=ele('a');a.href=url;a.download='atalaya-'+x.id+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});actions.append(cal)}
 card.append(actions,ele('p','reviewed',t('itemCheck')+': '+fmt(x.reviewed,true)+(x.published?' · '+t('published')+': '+fmt(x.published,true):'')));
 return card;
}
function render(){
 const now=new Date(),active=D.items.filter(x=>C.status(x,now,D.reviewDays)==='open'),soon=active.filter(x=>{const n=C.daysLeft(x,now);return n>=0&&n<=7});
 $('n-open').textContent=active.length;$('n-soon').textContent=soon.length;$('n-saved').textContent=saved.size;$('badge-open').textContent=active.length;$('badge-saved').textContent=saved.size;
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 const note=({review:'reviewNote',closed:'closedNote',upcoming:'upcomingNote',saved:'savedNote'})[view];
 $('view-note').hidden=!note&&storageAvailable;$('view-note').textContent=[note?t(note):'',storageAvailable?'':t('storageNote')].filter(Boolean).join(' ');
 const data=C.filter(D.items,filterState(),now,saved,L[lang],lang);
 const expanded=new Set([...document.querySelectorAll('.card details[open]')].map(x=>x.closest('.card').dataset.id));$('list').replaceChildren(...data.map(x=>{const c=makeCard(x,now);if(expanded.has(x.id))c.querySelector('details').open=true;return c}));
 $('result-count').textContent=data.length+' '+t(data.length===1?'resultOne':'resultMany');$('empty').hidden=data.length!==0;$('empty-copy').textContent=t(Object.values(filterState()).slice(1,-1).some(Boolean)?'emptyFilters':view==='saved'?'emptySaved':'emptyView');
}
$('filter-toggle').addEventListener('click',()=>{expandedFilters=!expandedFilters;syncFilters()});mobile.addEventListener('change',syncFilters);
function reset(){['type','city','provider','career','stage','query'].forEach(id=>$(id).value='');render();$('query').focus({preventScroll:true})}
$('reset').addEventListener('click',reset);$('empty-reset').addEventListener('click',reset);['type','city','provider','career','stage','sort'].forEach(id=>$(id).addEventListener('change',render));$('query').addEventListener('input',render);
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;render()}));
$('theme').value=P.theme;$('theme').addEventListener('change',()=>{const v=$('theme').value;if(!P.themes.includes(v))return;document.documentElement.dataset.theme=v;try{localStorage.setItem('mu-theme',v)}catch{}syncSettings()});
$('language').addEventListener('change',()=>{lang=$('language').value==='en'?'en':'es';try{localStorage.setItem('mu-lang',lang)}catch{}translate();render()});
window.addEventListener('storage',e=>{if(e.key==='mu-theme'&&P.themes.includes(e.newValue)){document.documentElement.dataset.theme=e.newValue;$('theme').value=e.newValue;syncSettings()}if(e.key==='mu-lang'){lang=e.newValue==='en'?'en':'es';translate();render()}if(e.key===key){try{const v=JSON.parse(e.newValue||'[]');if(Array.isArray(v)){saved=new Set(v.filter(x=>ids.has(x)));render()}}catch{}}});
document.querySelectorAll('[data-theme-value]').forEach(el=>el.addEventListener('click',()=>{$('theme').value=el.dataset.themeValue;$('theme').dispatchEvent(new Event('change'));}));
document.querySelectorAll('[data-lang-value]').forEach(el=>el.addEventListener('click',()=>{$('language').value=el.dataset.langValue;$('language').dispatchEvent(new Event('change'));}));
const menus=[$('more-menu'),$('settings-menu')];
menus.forEach(m=>m.addEventListener('toggle',()=>{if(m.open)menus.filter(x=>x!==m).forEach(x=>x.open=false)}));
document.addEventListener('click',e=>{menus.filter(m=>m.open&&!m.contains(e.target)).forEach(m=>m.open=false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const m=menus.find(x=>x.open);if(m){m.open=false;m.querySelector('summary').focus()}}});
$('nav-search').addEventListener('click',()=>{$('query').scrollIntoView({block:'center',behavior:'auto'});$('query').focus({preventScroll:true})});
$('nav-saved').addEventListener('click',()=>{view='saved';reset();$('list-heading').scrollIntoView({block:'start',behavior:'auto'})});
window.addEventListener('scroll',()=>document.querySelector('.top').classList.toggle('scrolled',window.scrollY>20),{passive:true});setInterval(updateClock,30000);
$('source-list').replaceChildren(...D.sources.map(([n,u])=>{const li=ele('li');li.append(link(u,n));return li}));translate();render();
let last=C.localDate(new Date());setInterval(()=>{const n=C.localDate(new Date());if(n!==last||D.items.some(i=>i.precision==='minute'&&i.end===n)){last=n;render()}},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
})();
