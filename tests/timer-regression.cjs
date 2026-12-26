// Run from repository root: node tests/timer-regression.cjs [index.html]
// Actual client functions in a VM. Network, DOM and clock effects mocked.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
function extract(start,end){const i=html.indexOf(start),j=html.indexOf(end,i+start.length);assert(i>=0&&j>i,start);return html.slice(i,j);}
const funcs=extract('function startExam(){','function _updateSidexHeader(){')+
  extract('function _startTimer(){','function _updateTimerDisplay(){')+
  extract('function togglePause(){','function _timeUsed(){')+
  extract('function _finishExam(){','function _renderProgressChart(en){');
const routeLine=html.split('\n').find(x=>x.includes("page!=='simulacro' && window.__muTimerInt"));
assert(routeLine,'missing route cleanup');
const callbacks=new Map();let lastId=0,records=[],stats=0,saved=0,displayed=[],prog=null;
const noop=()=>{};
const ctx={window:{curLang:'es'},document:{getElementById:()=>null},_exam:{tiempo:3/60,titulo:'QA',semestre:'QA',preguntas:[{tipo:'mcq',correcta:0}]},_examKey:'qa',_timerInt:null,_timerSec:0,_paused:false,_startTime:null,_numAns:[],
  _el:()=>null,_updateTimerDisplay(){displayed.push(ctx._timerSec)},_updateQTimeChip:noop,_updateSidexHeader:noop,_showScreen:noop,_renderQ:noop,_clearProgress(){prog=null},_loadProgress(){return prog},
  _simRecordQuestionStats(){stats++},_simTrackLocalFails:noop,_simTrackTemaConfusion:noop,_simRecordAttemptScore(n){records.push(n)},_renderSimPercentile:noop,_renderSimPassProb:noop,
  _renderReview:noop,_renderTopicBreakdown:noop,_renderNextStep:noop,_saveResult(){saved++},_renderPanelExito:noop,_renderProgressChart:noop,muSubjEN:s=>s,muSemEN:s=>s,_timeUsed:()=>'-',_getResults:()=>[],
  setInterval(cb){callbacks.set(++lastId,cb);return lastId},clearInterval(i){callbacks.delete(i)}};
vm.createContext(ctx);vm.runInContext(funcs,ctx);
function tick(n=1){for(let t=0;t<n;t++)for(const [id,f] of [...callbacks])if(callbacks.has(id))f();}
function expect(n){assert.equal(records.length,n,'score writes');assert.equal(stats,n,'question statistics');assert.equal(saved,n,'local results');}
ctx.startExam();const stale=callbacks.get(lastId);
ctx._timerInt=null;ctx._startTimer();assert.equal(callbacks.size,1);let prev=ctx._timerSec;stale();assert.equal(ctx._timerSec,prev);
tick(7);expect(1);assert.equal(callbacks.size,0);assert.equal(ctx._timerSec,0);
ctx._finishExam();ctx._finishExam();expect(1);
console.log('PASS: remount, stale timer, expiry and repeated submit produce exactly one result');
ctx.startExam();ctx._finishExam();ctx._finishExam();expect(2);
console.log('PASS: distinct rapid attempts still produce distinct results');
ctx.startExam();tick();assert.equal(ctx._timerSec,2);ctx.togglePause();tick(4);assert.equal(ctx._timerSec,2);ctx.togglePause();tick(2);expect(3);
console.log('PASS: pause does not consume time; resume and expiry finalize once');
ctx.startExam();ctx.page='home';vm.runInContext(routeLine,ctx);tick(6);assert.equal(callbacks.size,0);expect(3);
console.log('PASS: leaving the simulator cancels the running timer');
prog={answers:[0],timerSec:0,flagged:[false],checked:[true],currentQ:0};ctx._paused=true;ctx.resumeExam();assert.equal(ctx._timerSec,0);assert.equal(ctx._paused,false);tick(4);expect(4);assert.equal(ctx._timerSec,0);assert(displayed.every(n=>n>=0));
console.log('PASS: expired saved attempt remains zero, does not restart');
assert(!html.includes('window.__muLastScoreAt'),'global 20s throttle would suppress distinct attempts');
console.log('OK: 5 timer scenarios; no production records, no real clocks');
