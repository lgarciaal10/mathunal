'use strict';
const assert=require('node:assert/strict'),C=require('./core.js'),B=require('./connections.js');
let checks=0;const ok=(v,msg)=>{checks++;assert.ok(v,msg);};
const ids=Object.keys(require('./expansion.js').families);
for(const area of Object.keys(C.areas))for(const model of C.conceptOptions(area))for(let level=0;level<3;level++){
 const target=B.invitation('?modelo='+model.id+'&nivel='+level);
 assert.deepEqual(target,{area,concept:model.id,level});checks++;
 ok(B.same(target,C.create(area,level,123,model.id)));ok(!B.same(target,C.create(area,(level+1)%3,123,model.id)));ok(!B.same(target,C.create(area,level,123)));
 for(const lang of ['es','en']){
  const links=B.related(model.id,level,lang);
  ok(links.every(l=>/^\/(rutas-aprendizaje\/\?tema=[a-z-]+#rutas|docentes\/\?plantilla=[a-z]+)$/.test(l.href)));
  ok(links.every(l=>l.label.startsWith(l.type==='route'?(lang==='es'?'Ruta de estudio: ':'Study route: '):(lang==='es'?'Taller docente: ':'Teacher workshop: '))));
  const q=links.find(l=>l.type==='route');
  ok(!!q===(!['binomial','pores'].includes(model.id)||level===0));
  const t=links.find(l=>l.type==='teacher');
  ok(!!t===['linear','acceleration','ohm','normal','gas','heat','expansion'].includes(model.id));
 }
}
for(const q of ['',null,{},'?modelo=ohm','?nivel=1','?modelo=physics&nivel=1','?modelo=base&nivel=0','?modelo=__proto__&nivel=0','?modelo=constructor&nivel=0','?modelo=ohm&nivel=3','?modelo=ohm&nivel=-1','?modelo=ohm&nivel=01','?modelo=ohm&nivel=0.0','?modelo=ohm&nivel=+0','?modelo=ohm&nivel=','?modelo=OHM&nivel=1','?modelo=ohm&nivel=0&nivel=1','?modelo=ohm&modelo=normal&nivel=0','?modelo=javascript%3Aalert(1)&nivel=0','?modelo=%3Cscript%3E&nivel=0','?modelo=ohm&nivel=0&x='+'x'.repeat(2050)])ok(B.invitation(q)===null,JSON.stringify(q));
ok(B.invitation('?modelo=%6Fhm&nivel=0').concept==='ohm');
for(const bad of ['__proto__','constructor','base','javascript:alert(1)',null,undefined])ok(B.related(bad,0).length===0);
ok(B.related('ohm',3).length===0);
ok(ids.length===10);
console.log('PASS '+checks+' checks: all 30 invitations, exact allowlists, duplicate/invalid values, related topics.');
