((root,factory)=>{const x=factory();if(typeof module==='object')module.exports=x;else root.VidaCore=x})(typeof window!=='undefined'?window:globalThis,()=>{
'use strict';
const DAY=86400000,ZONE='America/Bogota',DATE=/^\d{4}-\d{2}-\d{2}$/;
const validDate=x=>typeof x==='string'&&DATE.test(x)&&!isNaN(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const day=x=>Date.parse(x+'T00:00:00Z')/DAY;
const localDate=now=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(v=>[v.type,v.value]));return p.year+'-'+p.month+'-'+p.day};
const safeUrl=x=>{try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}};
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const validTime=x=>typeof x==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const stale=(c,today)=>!validDate(c.reviewed)||c.reviewed>today||day(today)-day(c.reviewed)>30;
function disposition(c,e,now=new Date()){
 const today=localDate(now);
 if(!validDate(e.start)||!validDate(e.end)||e.end<e.start||!safeUrl(e.url)||e.time&&!validTime(e.time))return 'review';
 if(e.end<today||e.time&&now.getTime()>=Date.parse(e.end+'T'+e.time+':00-05:00'))return 'past';
 if(c.quality==='reference'||stale(c,today))return 'review';
 return e.start<=today?'ongoing':'next';
}
function applies(c,f){
 return (!f.city||c.cities.includes(f.city))&&(!f.institution||c.institution===f.institution)&&(!f.scope||c.id===f.scope)&&(!f.level||c.level===f.level);
}
function withinMonth(e,m){if(!m)return true;const first=m+'-01';if(!validDate(first))return false;const next=new Date(Date.parse(first+'T00:00:00Z'));next.setUTCMonth(next.getUTCMonth()+1);return e.end>=first&&e.start<next.toISOString().slice(0,10)}
function includesQuery(str,query){return norm(query).split(/\s+/).every(x=>norm(str).includes(x))}
function filtered(data,f,now,lang){
 const profile=new Map(data.institutions.map(p=>[p.id,p]));
 const results=[];
 for(const c of data.calendars){if(!applies(c,f))continue;const p=profile.get(c.institution);
 for(const e of c.events){const s=disposition(c,e,now);if(f.status==='next'&&!['next','ongoing'].includes(s)||f.status==='past'&&s!=='past'||f.status==='reference'&&s!=='review')continue;
 if(f.period&&e.period!==f.period||f.category&&e.category!==f.category||!withinMonth(e,f.month))continue;
 if(!includesQuery([c.uni,c.scope.es,c.scope.en,...c.cities,...p.aliases,e.title.es,e.title.en].join(' '),f.query))continue;
 results.push({calendar:c,event:e,state:s});
 }}
 return results.sort((a,b)=>a.event.start.localeCompare(b.event.start)||a.event.end.localeCompare(b.event.end)||a.calendar.uni.localeCompare(b.calendar.uni,lang)||a.event.id.localeCompare(b.event.id));
}
function directory(data,f,saved,onlySaved=false){
 return data.institutions.filter(p=>(!f.city||p.cities.includes(f.city)||data.calendars.some(c=>c.institution===p.id&&c.cities.includes(f.city)))&&(!f.institution||p.id===f.institution)&&(!onlySaved||saved.has(p.id))&&includesQuery([p.uni,p.region,...p.aliases,...p.cities].join(' '),f.query)).sort((a,b)=>a.uni.localeCompare(b.uni,'es'));
}
const esc=v=>String(v).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
function fold(line){const encoder=new TextEncoder();let out='',bytes=0;for(const ch of line){const n=encoder.encode(ch).length;if(bytes+n>75){out+='\r\n ';bytes=1}out+=ch;bytes+=n}return out}
function exportCalendar(rows,scope,lang,now=new Date()){
 if(!scope||!rows.length||rows.some(r=>r.calendar.id!==scope))return null;
 const allowed=rows.filter(r=>['next','ongoing'].includes(disposition(r.calendar,r.event,now)));
 if(!allowed.length)return null;
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MathUNAL//Vida universitaria//ES','CALSCALE:GREGORIAN'];
 for(const {calendar:c,event:e} of allowed){
 const ts=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const exact=e.time&&e.start===e.end;
 const dt=exact?'DTSTART:'+new Date(e.end+'T'+e.time+':00-05:00').toISOString().replace(/[-:]/g,'').replace('.000',''):'DTSTART;VALUE=DATE:'+e.start.replace(/-/g,'');
 const de=exact?null:'DTEND;VALUE=DATE:'+new Date(Date.parse(e.end+'T00:00:00Z')+DAY).toISOString().slice(0,10).replace(/-/g,'');
 lines.push(...['BEGIN:VEVENT','UID:'+e.id+'@vida.mathunal.com','DTSTAMP:'+ts,dt,de,'SUMMARY:'+esc(c.uni+' · '+e.title[lang]),'DESCRIPTION:'+esc(c.scope[lang]+' · '+e.period+' · '+(lang==='en'?'Verify source before acting. Reviewed ':'Verifica la fuente antes de actuar. Revisado ')+c.reviewed+' · '+e.url),'URL:'+e.url,'END:VEVENT'].filter(Boolean));}
 lines.push('END:VCALENDAR');return lines.map(fold).join('\r\n')+'\r\n';
}
return {validDate,validTime,localDate,safeUrl,norm,stale,disposition,filtered,directory,applies,withinMonth,exportCalendar};
});
