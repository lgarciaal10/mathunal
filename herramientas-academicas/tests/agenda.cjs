const assert=require('node:assert/strict'),C=require('../agenda-core.js');let n=0;function test(name,fn){fn();console.log("PASS "+name);n++}
const task={id:"t1",title:"Parcial cálculo",kind:"exam",priority:"high",date:"2027-01-01",time:"",subject:"Cálculo",notes:"",completed:false};
test("Bogotá anterior a medianoche UTC",()=>assert.equal(C.bogotaToday(new Date("2027-01-01T04:59:59Z")),"2026-12-31"));
test("Bogotá medianoche inclusiva",()=>assert.equal(C.bogotaToday(new Date("2027-01-01T05:00:00Z")),"2027-01-01"));
test("ventana hoy + 6 cruza año",()=>{const v=C.view([task,{...task,id:"2",date:"2026-12-30"},{...task,id:"3",date:"2027-01-06"},{...task,id:"4",date:"2027-01-07"},{...task,id:"5",completed:true}],"2026-12-31");assert.equal(v.due7,2);assert.equal(v.late,1);assert.equal(v.completed,1);assert.equal(v.last,"2027-01-06")});
test("fecha año bisiesto",()=>assert.equal(C.plusDays("2028-02-28",1),"2028-02-29"));
test("valida fecha y tarea incompleta",()=>{assert.throws(()=>C.validate({...task,date:"2027-02-29"}));assert.throws(()=>C.validate({...task,title:"  "}));assert.throws(()=>C.validate({...task,time:"24:00"}));assert.throws(()=>C.validate({...task,priority:"foo"}));});
test("ICS día completo hasta siguiente día exclusivo",()=>{const x=C.exportICS([task]);assert.ok(x.text.includes("DTSTART;VALUE=DATE:20270101"));assert.ok(x.text.includes("DTEND;VALUE=DATE:20270102"));assert.equal(x.count,1)});
test("ICS con hora cruza siguiente fecha UTC",()=>{const x=C.exportICS([{...task,time:"23:45"}]);assert.ok(x.text.includes("DTSTART:20270102T044500Z"));assert.ok(x.text.includes("DTEND:20270102T051500Z"))});
test("ICS omite completadas y sin notificaciones",()=>{const x=C.exportICS([task,{...task,id:"t2",completed:true}]);assert.equal(x.count,1);assert.equal(x.text.includes("VALARM"),false);assert.throws(()=>C.exportICS([{...task,completed:true}]))});
test("ICS CRLF y límite UTF8/escape",()=>{const x=C.exportICS([{...task,title:"Física é; ".repeat(8),notes:"uno,dos; tres\ncuatro"}]).text;assert.ok(x.split("\r\n").every(l=>Buffer.byteLength(l)<=75));assert.ok(x.includes("uno\\,dos\\; tres\\ncuatro"));assert.ok(x.endsWith("\r\n"))});
console.log(n+" pruebas pasaron");
