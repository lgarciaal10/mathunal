((root,factory)=>{const x=factory();if(typeof module==='object')module.exports=x;else root.AtalayaCore=x})(typeof window!=='undefined'?window:globalThis,()=>{
const DAY=86400000,ZONE='America/Bogota';
const validDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const dayNumber=x=>Date.parse(x+'T00:00:00Z')/DAY;
const localDate=now=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(v=>[v.type,v.value]));return p.year+'-'+p.month+'-'+p.day};
const daysLeft=(item,now)=>validDate(item.end)?dayNumber(item.end)-dayNumber(localDate(now)):null;
const validTime=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const safeUrl=x=>{try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}};
function status(item,now=new Date(),maxAge=14){
 const today=localDate(now);
 if(!validDate(item.end)||!validDate(item.reviewed)||!safeUrl(item.url)||item.reviewed>today||item.start&&!validDate(item.start)||item.start&&item.start>item.end||item.precision!=='date'&&!(item.precision==='minute'&&validTime(item.time)))return 'review';
 if(item.end<today||item.precision==='minute'&&now.getTime()>=Date.parse(item.end+'T'+item.time+':00-05:00'))return 'closed';
 if(item.withdrawn)return 'closed';
 if(item.needsReview||dayNumber(today)-dayNumber(item.reviewed)>maxAge)return 'review';
 if(item.start&&item.start>today)return 'upcoming';
 if(!item.start&&!item.announcedOpen)return 'review';
 return 'open';
}
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function filter(items,f,now,saved,labels,lang){
 return items.filter(x=>{
 const s=status(x,now);
 if(f.view==='saved'?!saved.has(x.id):s!==f.view)return false;
 if(f.type&&x.type!==f.type||f.city&&x.city!==f.city||f.provider&&x.provider!==f.provider||f.career&&!x.areas.includes(f.career)||f.stage&&!x.stages.includes(f.stage))return false;
 const hay=norm([x.provider,x.title[lang],x.title.es,x.title.en,x.summary[lang],x.summary.es,x.requirements[lang],x.support[lang],labels[x.city],labels[x.type],...x.areas.map(a=>labels[a]),...x.stages.map(a=>labels[a])].join(' '));
 if(!norm(f.query).split(/\s+/).every(t=>hay.includes(t)))return false;
 return true;
 }).sort((a,b)=>f.sort==='name'?a.provider.localeCompare(b.provider,lang):f.sort==='recent'?b.reviewed.localeCompare(a.reviewed)||(a.end||'9999').localeCompare(b.end||'9999'):(a.end||'9999').localeCompare(b.end||'9999')||a.id.localeCompare(b.id));
}
const esc=v=>String(v).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
function fold(line){const encoder=new TextEncoder();let out='',bytes=0;for(const ch of line){let n=encoder.encode(ch).length;if(bytes+n>75){out+='\r\n ';bytes=1}out+=ch;bytes+=n}return out}
function calendar(item,lang,now=new Date()){
 const s=status(item,now);if(!['open','upcoming'].includes(s)||!validDate(item.end)||!safeUrl(item.url))return null;
 const d=item.end.replace(/-/g,'');
 const dateLine=item.precision==='minute'?'DTSTART:'+new Date(item.end+'T'+item.time+':00-05:00').toISOString().replace(/[-:]/g,'').replace('.000',''):'DTSTART;VALUE=DATE:'+d;
 // All-day deadline when official hour is unpublished; stable UID, no alarm.
 const endLine=item.precision==='date'?'DTEND;VALUE=DATE:'+new Date(Date.parse(item.end+'T00:00:00Z')+DAY).toISOString().slice(0,10).replace(/-/g,''):null;
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MathUNAL//Atalaya//ES','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+item.id+'@atalaya.mathunal.com','DTSTAMP:'+now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),dateLine,endLine,'SUMMARY:'+esc((lang==='en'?'Deadline: ':'Cierre: ')+item.title[lang]),'DESCRIPTION:'+esc((lang==='en'?'Check official terms and current deadline before applying. ':'Consulta el plazo y las condiciones oficiales antes de postularte. ')+item.url),'URL:'+item.url,'END:VEVENT','END:VCALENDAR'].filter(Boolean).map(fold).join('\r\n')+'\r\n';
}
return {validDate,validTime,localDate,daysLeft,safeUrl,status,filter,calendar,norm};
});
