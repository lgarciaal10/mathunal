// Une Auth y PostgREST en una sola dirección, como hace Supabase, y sirve la página.
// Solo escucha en 127.0.0.1. `fallas(req)` permite cortar o demorar respuestas en las pruebas.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const RAIZ=path.resolve(__dirname,'../..');
const MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
const CORS={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
module.exports=async function(){
 const P={fallas:null,log:[]};
 const api=http.createServer((q,r)=>{
  if(q.method==='OPTIONS'){r.writeHead(204,CORS);return r.end();}
  const m=q.url.match(/^\/(auth|rest)\/v1(\/.*)$/); if(!m){r.writeHead(404,CORS);return r.end('[]');}
  const partes=[];q.on('data',d=>partes.push(d));q.on('end',async()=>{
   const x={metodo:q.method,ruta:q.url,cuerpo:Buffer.concat(partes).toString(),auth:q.headers.authorization||''};P.log.push(x);
   const f=(P.fallas&&P.fallas(x))||{}; if(f.antes==='cortar')return q.socket.destroy(); if(f.demora)await new Promise(z=>setTimeout(z,f.demora));
   const h={...q.headers,host:'127.0.0.1'}; if(!/^Bearer eyJ/.test(h.authorization||''))delete h.authorization; delete h.apikey;
   const s=http.request({host:'127.0.0.1',port:m[1]==='auth'?54325:54326,path:m[2],method:q.method,headers:h},t=>{
    const b=[];t.on('data',d=>b.push(d));t.on('end',async()=>{ if(f.despues==='cortar')return q.socket.destroy(); if(f.demoraRespuesta)await new Promise(z=>setTimeout(z,f.demoraRespuesta));
     const hs={...t.headers};Object.keys(hs).filter(k=>k.startsWith('access-control')||k==='transfer-encoding').forEach(k=>delete hs[k]);
     r.writeHead(t.statusCode,{...hs,...CORS});r.end(Buffer.concat(b));});});
   s.on('error',()=>{r.writeHead(502,CORS);r.end('{}')});s.end(x.cuerpo);});
 }).listen(54321,'127.0.0.1');
 const web=http.createServer((q,r)=>{let f=path.join(P.raiz||RAIZ,decodeURIComponent(new URL(q.url,'http://x').pathname));if(f.endsWith('/'))f+='index.html';
  fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(e?'':/index\.html$/.test(f)?b.toString().replace("connect-src 'self'","connect-src 'self' http://127.0.0.1:54321"):b);});}).listen(8123,'127.0.0.1');
 await Promise.all([api,web].map(s=>s.listening||new Promise(z=>s.once('listening',z))));
 P.cerrar=()=>{api.closeAllConnections();web.closeAllConnections();api.close();web.close();};
 // código real que Auth mandó al correo local
 P.codigo=async(mail)=>{for(let i=0;i<40;i++){const j=await(await fetch('http://127.0.0.1:54324/api/v1/search?query='+encodeURIComponent('to:'+mail))).json();
   const m=j.messages&&j.messages[0];if(m&&!(P.vistos||={})[m.ID]){P.vistos[m.ID]=1;const t=await(await fetch('http://127.0.0.1:54324/api/v1/message/'+m.ID)).json();const c=(t.Text+t.HTML).match(/\b\d{6}\b/);if(c)return c[0];}
   await new Promise(z=>setTimeout(z,150));}throw Error('no llegó el correo de '+mail);};
 P.sql=(s)=>require('node:child_process').execFileSync('docker',['exec','-i','-e','PGPASSWORD=postgres','sl-db','psql','-h','127.0.0.1','-U','postgres','-d','postgres','-Atq','-v','ON_ERROR_STOP=1'],{input:s}).toString().trim();
 P.archivo=n=>P.sql(fs.readFileSync(path.join(__dirname,n),'utf8'));
 return P;};
