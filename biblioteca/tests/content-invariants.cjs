const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const base=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(base,f),'utf8'),routes=['','fisica/','estadistica/','quimica/','materiales/','universidades/','herramientas/'],fields=[];let links=0,keys=0;
for(const r of routes){
 const dom=new JSDOM(read(r+'index.html'),{runScripts:'outside-only'}),w=dom.window,d=w.document;w.eval(read('i18n-v1.js'));if(r==='')w.eval(read('discretas/i18n.js'));const dict=w.BibliotecaEnglish,urls=[...d.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),answers=[...d.querySelectorAll('[data-answer]')].map(e=>[e.dataset.level,e.dataset.answer,[...e.querySelectorAll('input')].map(i=>[i.name,i.value])]);const extra=urls.filter(u=>u==='/biblioteca/discretas/');assert.equal(extra.length,r===''?1:0);const oldUrls=urls.filter(u=>u!=='/biblioteca/discretas/');fields.push([r,oldUrls,answers]);links+=oldUrls.length;keys+=answers.length;
 const walk=d.createTreeWalker(d.documentElement,w.NodeFilter.SHOW_TEXT);let n;while(n=walk.nextNode()){const s=n.nodeValue.trim();if(!s||n.parentElement?.closest('script,style,noscript,textarea'))continue;assert.ok(Object.hasOwn(dict,s),r+' missing translation entry: '+s)}
 dom.window.close();
}
// Exact same ordered hrefs, mcq IDs, levels, option values and answer keys as main 737a8c4.
assert.equal(crypto.createHash('sha256').update(JSON.stringify(fields)).digest('hex'),'d9d52f9c02922fb8870149284784b95e2b233dd9e0981c64af75b49d99f1ad93');
assert.equal(links,200);assert.equal(keys,32);console.log('PASS 200 original hrefs + one new Discretas link and 32 legacy MCQ invariants; original static nodes have i18n entries.');
