const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');const root=path.join(__dirname,'..'),h=fs.readFileSync(path.join(root,'index.html'),'utf8'),css=fs.readFileSync(path.join(root,'identity.css'),'utf8');
assert(!/noindex|v11\.html|\/experiencia\/|vida-universitaria|versión de prueba privada|preview-v20/i.test(h));assert(h.includes('name="description"'));assert(h.includes('rel="canonical" href="https://mathunal.com/herramientas-academicas/"'));for(const k of ["title","description","url","type","locale"])assert(h.includes('property="og:'+k+'"'),k);
for(const p of h.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)){assert.match(p[1],/\.(?:css|js)\?v=1$/);assert(fs.existsSync(path.resolve(root,p[1].split("?")[0])),p[1]);}
const links=[...h.matchAll(/href="(\/[^"]*)"/g)].map(x=>x[1]);const allowed=new Set(['/','/#home','/#formulas','/#simulacros','/#diagnostico','/biblioteca/','/#materias','/#promedio','/#calendario','/herramientas-academicas/','/biblioteca/herramientas/#datos','/favicon.png','/secciones/secciones.css?v=1','/aprender-interactivo/','/malla/','/docentes/','/#aportar','/#comunidad','/#apoyar','/#acerca']);for(const l of links)assert(allowed.has(l),l);
for(const [k,v] of [['bg','#060B1E'],['card','#0E1D3C'],['acc','#E8632A'],['t1','#F0F4FF'],['radius','14px']])assert(new RegExp('--mu27-'+k+':\\s*'+v+'[;\\s]').test(css),k);
for(const t of ['gray','black','light'])assert(css.includes('html[data-theme="'+t+'"]'),t);
assert(css.includes('prefers-reduced-motion:reduce'));
assert(h.includes('mu27-sitehead')&&h.includes('mu27-navlinks')&&h.includes('mu27-menu')&&h.includes('mu27-gear'));
console.log('PASS standalone assets, only existing main routes and module route, indexable meta, original palette, nav and four themes');
