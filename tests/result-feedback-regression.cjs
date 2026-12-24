// Run from repository root: node tests/result-feedback-regression.cjs
// Executes the actual grade finalization and feedback functions with synthetic data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
function extract(a,b){const i=html.indexOf(a),j=html.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return html.slice(i,j)}
const code=extract('function _finishExam(){','function _renderProgressChart(en){')+
 extract('function _renderPanelExito(',' // primeras N soluciones gratis');
function run(name,answers,grades,expected,lang='es'){
 const qs=[...answers.map(()=>({tipo:'mcq',correcta:1})),...grades.map(()=>({tipo:'open',puntaje:20}))];
 const cells=Object.fromEntries(['r-correct','r-wrong','r-skipped','grade-stamp-n','panel-exito'].map(id=>[id,{textContent:'',style:{},innerHTML:''}]));
 const noop=()=>{};let posts=[],result,screen;
 const ctx={window:{curLang:lang},document:{},_exam:{preguntas:qs,tiempo:90,titulo:'QA',semestre:'QA'},_examKey:'qa',
  _answers:answers,_selfGrades:[...answers.map(()=>null),...grades],_openAns:[...answers.map(()=>''),...grades.map(()=> 'QA')],_numAns:[],
  _qTimes:qs.map((_,i)=>i===0?10:0),_lastQ:-1,_qStartTime:null,_timerInt:null,_timerSec:5390,_hintUsed:[],
  _el:id=>cells[id]||null,clearInterval:noop,_simRecordQuestionStats:noop,_simTrackLocalFails:noop,_simTrackTemaConfusion:noop,
  _simRecordAttemptScore:n=>posts.push(n),_renderSimPercentile:noop,_renderSimPassProb:noop,_renderReview:noop,_renderTopicBreakdown:noop,
  _renderNextStep:noop,_saveResult:r=>{result=r},_renderProgressChart:noop,_clearProgress:noop,_showScreen:s=>{screen=s},
  _getResults:()=>[],_timeUsed:()=>'00:10',muSubjEN:s=>s,muSemEN:s=>s};
 vm.createContext(ctx);vm.runInContext(code,ctx);ctx._finishExam();ctx._finishExam();
 const actual=['r-correct','r-wrong','r-skipped'].map(k=>Number(cells[k].textContent));assert.deepEqual(actual,expected.counts,name);
 assert.equal(actual.reduce((a,b)=>a+b,0),answers.length,'counts balance');
 assert.equal(cells['grade-stamp-n'].textContent,expected.grade.toFixed(2),name+' grade');
 assert.equal(posts.length,1);assert.equal(result.nota,posts[0]);assert.equal(screen,'screen-results');
 const panel=cells['panel-exito'].innerHTML;const [ok,wrong,skipped]=actual;
 const phrase=lang==='en'?'All multiple-choice answers correct':'Todas las de selección correctas';
 assert.equal(panel.includes(phrase),answers.length>0&&ok===answers.length,name+' praise');
 assert.equal(panel.includes(lang==='en'?'Questions left unanswered':'Preguntas sin responder'),skipped>0);
 assert.equal(panel.includes(lang==='en'?'Review incorrect answers':'Revisa las respuestas incorrectas'),wrong>0);
 if(answers.length){const summary=lang==='en'?
  ok+' correct · '+wrong+' incorrect · '+skipped+' unanswered (MCQ).':
  ok+' correctas · '+wrong+' incorrectas · '+skipped+' sin responder (MCQ).';assert(panel.includes(summary),name+' exact summary');}
 if(skipped)assert(!panel.includes('Buen ritmo general'),name+' false pacing praise');
 console.log('PASS',name,actual,'grade',expected.grade.toFixed(2));
}
run('all unanswered',[-1,-1,-1],[],{counts:[0,0,3],grade:0});
run('historical partial reproduction',[1,-1,-1,-1,-1,-1,-1],[0,0],{counts:[1,0,6],grade:3/7});
run('mixed',[1,0,-1],[],{counts:[1,1,1],grade:5/3});
run('all correct',[1,1,1],[],{counts:[3,0,0],grade:5});
run('all wrong',[0,0,0],[],{counts:[0,3,0],grade:0});
run('resume sparse and English',[1,undefined,null,0],[],{counts:[1,1,2],grade:1.25},'en');
run('no multiple-choice',[],[0.5],{counts:[0,0,0],grade:2.5});
console.log('OK 7 scenarios; unchanged grade formula and single write per attempt; no network.');
