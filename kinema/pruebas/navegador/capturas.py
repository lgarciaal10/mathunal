"""python3 pruebas/navegador/capturas.py [carpeta] [equipos] [temas]  → capturas de los 20 mecanismos y revisión de desbordes."""
from h import *
src=KINEMA; out=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/kinema-capturas').resolve(); out.mkdir(parents=True,exist_ok=True)
DEVS=sys.argv[2] if len(sys.argv)>2 else 's360,ip390,land,tab,pc'
TEMAS=sys.argv[3] if len(sys.argv)>3 else 'light,dark'
JS='''()=>{const vw=document.documentElement.clientWidth,vis=e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'};
const over=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&(e.getBoundingClientRect().right>vw+1||e.getBoundingClientRect().left<-1)).map(e=>e.tagName+'.'+e.className+'#'+e.id+' '+Math.round(e.getBoundingClientRect().right)).slice(0,6);
const small=[...document.querySelectorAll('button,a,input')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.height<40||r.width<40}).map(e=>{const r=e.getBoundingClientRect();return (e.id||e.className||e.tagName)+' "'+(e.textContent||'').trim().slice(0,14)+'" '+Math.round(r.width)+'x'+Math.round(r.height)});
const st=document.querySelector('.stage'),ro=document.getElementById('ro');let cover=null,big=null;if(st&&st.offsetHeight){const s=st.getBoundingClientRect(),r=ro.getBoundingClientRect();cover=+(r.height/s.height).toFixed(2);big=Math.round(s.width)+'x'+Math.round(s.height)}
return{sw:document.documentElement.scrollWidth,vw,over,small:[...new Set(small)],cover,big,h:document.documentElement.scrollHeight}}'''
res={}
with sync_playwright() as P:
    b=launch(P)
    for dev in DEVS.split(','):
      for th in TEMAS.split(','):
        errs=[];c,p=page(b,dev,th,src,errs)
        r={'galeria':p.evaluate(JS)}
        p.screenshot(path=str(out/f'{dev}_{th}_gal.png'))
        for i,id in enumerate(IDS):
            p.evaluate(f"location.hash='{id}'");p.wait_for_timeout(900)
            r[id]=p.evaluate(JS)
            p.screenshot(path=str(out/f'{dev}_{th}_{id}.png'),full_page=False)
        res[dev+'_'+th]={'errs':errs,**r};c.close()
    b.close()
json.dump(res,open(out/'res.json','w'),indent=1,ensure_ascii=False)
for k,v in res.items():
    print('==',k,'errores:',v['errs'][:5])
    for id,x in v.items():
        if id=='errs':continue
        print(f"{id:18} sw={x['sw']}/{x['vw']} lienzo={x['big']} lecturas={x['cover']} desborda={x['over'][:3]} pequeños={len(x['small'])}")
