// Ensure all original mechanisms and educational text are retained in both languages,
// and versioned output is reproducible from source files.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),src=n=>fs.readFileSync(path.join(root,'fuentes',n),'utf8');
const {MECH,INFO,FAMS,FUENTES,EN_CONTENT,EN_LABELS,EN_EQ,textEN}=new Function(['matematica.js','contenido.js','idioma.js'].map(src).join('\n')+';return {MECH,INFO,FAMS,FUENTES,EN_CONTENT,EN_LABELS,EN_EQ,textEN};')();
let checks=0;const ck=(c,s)=>{assert.ok(c,s);checks++};
const ids=['cuatro-barras','biela-manivela','yugo-escoces','retorno-rapido','limadora','ginebra','leva','engranajes','cremallera','planetario','peaucellier','pantografo','recta-aproximada','cinco-barras','ackermann','tijera','jansen','freudenstein','burmester','editor'];
assert.deepEqual(MECH.map(x=>x.id),ids);checks++;
assert.equal(EN_EQ.length,20);checks++;
const unchanged=new Set(['Peaucellier–Lipkin','Error','ideal','Motor','θ₂ (°)','θ (°)','θ₄','μ','ω₄/ω₂','α₄/ω₂²','|v_P|','ω₃ / ω₂','ω₄ / ω₂','α₃ / ω₂²','α₄ / ω₂²','|OM|·|OP| = l² − s²','45°, Q = 1.25','35°, Q = 1.15','60°, Q = 1.3']);
const translated=s=>{if(s==null)return;ck(unchanged.has(s)||Object.hasOwn(EN_LABELS,s),`Translation missing: ${s}`)};
FAMS.forEach(translated);
for(const [i,m] of MECH.entries()){
  const info=INFO[m.id],en=EN_CONTENT[m.id];ck(!!en,m.id);
  ck(en[5].length===(info.lab||[]).length,m.id+' experiments');
  ck(en[6].length===info.use.length,m.id+' applications');
  [m.nm,m.sub,info.txt,info.leg,info.ver,info.mob?.[3],m.al].forEach(translated);
  m.P.forEach(p=>translated(p.l));m.acts?.forEach(a=>translated(a.l));
  for(const p of (m.plots||[m.plot]).filter(Boolean)){[p.nm,p.xl,p.yl,...(p.leg||[])].forEach(translated)}
  (info.lab||[]).forEach(l=>{translated(l[0]);translated(l[2])});
  info.use.forEach(u=>{translated(u[0]);translated(u[1]);ck(/^https:\/\//.test(FUENTES[u[2]][1]),'source URL')});
  ck(EN_EQ[i].length>10,'equation ARIA');
  for(const k of ['v','min','max']){
    const P=Object.fromEntries(m.P.map(p=>[p.k,p[k]]));
    for(let t=0;t<6;t++){
      m.f(P,t).R.forEach(r=>translated(r[0]));m.tab?.(P,t).forEach(r=>translated(r[0]));
    }
  }
}
for(const [es,en] of [['438 N (compresión)','438 N (compression)'],['438 N (tensión)','438 N (tension)'],['57% del ciclo','57% of the cycle'],['flexible: faltan 1','underconstrained: missing 1'],['sobrerrestringido: sobran 2','overconstrained: excess 2']]){assert.equal(textEN(es),en);checks++}
const files=['index.html','kinema.css','kinema.js'],before=files.map(n=>fs.readFileSync(path.join(root,n)));
execFileSync('python3',[path.join(root,'fuentes/construir.py')]);
files.forEach((n,i)=>{assert.deepEqual(fs.readFileSync(path.join(root,n)),before[i]);checks++});
const h=before[0].toString(),css=before[1].toString();
const version=src('construir.py').match(/^VERSION = "(\d+)"/m);ck(!!version,'positive numeric asset version');
for(const x of ['href="https://mathunal.com/kinema/"','property="og:title"','property="og:url"','kinema.css?v='+version[1],'kinema.js?v='+version[1]])ck(h.includes(x),x)
for(const t of ['gray','black','light'])ck(css.includes('data-theme='+t),t);
ck(!h.includes('/v11.html'),'no obsolete path');
console.log('PASS',checks,'integration assertions');
