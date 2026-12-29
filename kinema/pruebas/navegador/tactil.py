"""python3 pruebas/navegador/tactil.py  → eventos táctiles reales, pantalla completa y tema."""
from h import *
import tempfile
fails=0
def ck(n,c,i=''):
    global fails; print(('OK     ' if c else 'FALLA  ')+n.ljust(55)+str(i)); fails+= not c
with sync_playwright() as P:
    b=launch(P);src=local_url(sys.argv[1] if len(sys.argv)>1 else KINEMA)
    # Explicitly verify the actual repository file (no 204 mock / no ignored 404).
    from urllib.request import urlopen
    with urlopen(src.split('/kinema/',1)[0]+'/favicon.png') as response:
        ck('favicon real servido por HTTP',response.status==200 and response.headers.get_content_type()=='image/png' and response.read(8)==b'\x89PNG\r\n\x1a\n')
    os.chdir(tempfile.mkdtemp())
    for th in ('light','dark'):
        errs=[];c,p=page(b,'s360',th,src,errs);cdp=c.new_cdp_session(p)
        def touch(t,x=0,y=0): cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y}]})
        def drag(a,bb,n=8):
            touch('touchStart',*a)
            for i in range(1,n+1): touch('touchMove',a[0]+(bb[0]-a[0])*i/n,a[1]+(bb[1]-a[1])*i/n);p.wait_for_timeout(30)
            touch('touchEnd');p.wait_for_timeout(250)
        print('---',th)
        # galería: deslizar con el dedo, tocar tarjeta, volver
        drag((180,560),(180,180));p.wait_for_timeout(600);y0=p.evaluate('scrollY');ck('galería: se desplaza con el dedo',y0>200,y0)
        p.locator('a.card[href="#biela-manivela"]').tap();p.wait_for_timeout(600);ck('tocar tarjeta abre el detalle',p.evaluate('location.hash')=='#biela-manivela')
        y1=p.evaluate('scrollY')
        p.locator('.back').tap();p.wait_for_timeout(700);ck('volver conserva el lugar de la galería',p.evaluate('scrollY')>200,p.evaluate('scrollY'))
        # detalle: mecanismo fijo mientras se baja
        p.evaluate("location.hash='cuatro-barras'");p.wait_for_timeout(600)
        drag((180,600),(180,200));p.wait_for_timeout(800)
        r=p.evaluate("(()=>{const s=document.querySelector('.stage').getBoundingClientRect();return[scrollY,s.top,s.bottom]})()");ck('el mecanismo queda fijo arriba al bajar',r[0]>200 and abs(r[1])<2,[round(v) for v in r])
        # deslizador con el dedo
        inp=p.locator('#p_c');inp.evaluate("e=>e.scrollIntoView({block:'end'})");p.wait_for_timeout(400);bx=inp.bounding_box();v0=inp.input_value();y=bx['y']+bx['height']/2;s0=p.evaluate('scrollY')
        drag((bx['x']+bx['width']*(int(v0)-55)/55,y),(bx['x']+bx['width']*.85,y));ck('deslizador: arrastrar cambia el valor',int(inp.input_value())>int(v0)+5,f"{v0}→{inp.input_value()}")
        vis=p.evaluate("(()=>{const s=document.querySelector('.stage').getBoundingClientRect(),i=p_c.getBoundingClientRect();return i.top>=s.bottom-1&&i.bottom<=innerHeight+1})()");ck('deslizador y mecanismo visibles a la vez',vis)
        # todas las lecturas a la vista, sin deslizar
        v=p.evaluate("(()=>{const o=ro.getBoundingClientRect();return[ro.scrollWidth<=ro.clientWidth+1,[...ro.children].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=o.bottom})]})()");ck('todas las lecturas a la vista',all(v),v)
        # Prueba esto: cambia medidas y explica
        p.locator('#labb .btn').nth(1).tap();p.wait_for_timeout(300);ck('Prueba esto cambia el mecanismo y el deslizador',p.evaluate("p_c.value=='55'&&labt.textContent.includes('145')&&ro.textContent.includes('Triple')"))
        # arrastrar sobre la gráfica mueve el mecanismo
        p.evaluate("location.hash='retorno-rapido'");p.wait_for_timeout(500);p.locator('#plot').scroll_into_view_if_needed();p.wait_for_timeout(300);bx=p.locator('#plot').bounding_box();y=bx['y']+bx['height']*.5;im=lambda:p.evaluate("big.toDataURL().length+big.toDataURL().slice(3000,9000)")
        drag((bx['x']+90,y),(bx['x']+120,y));a0=im();p.wait_for_timeout(200);a1=im();drag((bx['x']+120,y),(bx['x']+280,y));ck('arrastrar la gráfica pausa y mueve el mecanismo',a0==a1 and im()!=a1 and p.evaluate("pp.getAttribute('aria-label')")=='Reproducir')
        # cinco barras: arrastrar efector
        p.evaluate("location.hash='cinco-barras'");p.wait_for_timeout(600);bx=p.locator('#big').bounding_box();s0=p.evaluate('scrollY')
        a=(bx['x']+bx['width']*.5,bx['y']+bx['height']*.75);e=(bx['x']+bx['width']*.65,bx['y']+bx['height']*.65)
        drag(a,e);r1=p.evaluate("[...ro.children].pop().querySelector('b').textContent");drag(e,(bx['x']+bx['width']*.35,bx['y']+bx['height']*.7));r2=p.evaluate("[...ro.children].pop().querySelector('b').textContent")
        ck('cinco barras: el efector sigue al dedo, sin scroll',r1!=r2 and int(r1.split(',')[0])>0>int(r2.split(',')[0]) and p.evaluate('scrollY')==s0,f"{r1} | {r2}")
        # editor con el dedo
        p.evaluate("location.hash='editor'");p.wait_for_timeout(700);p.locator('#pp').tap();p.wait_for_timeout(200);p.evaluate('scrollTo(0,0)');p.wait_for_timeout(400)
        def jp(i): return p.evaluate(f"""(()=>{{const cv=big,r=cv.getBoundingClientRect();return null}})()""")
        c0=p.evaluate("ro.children[1].querySelector('b').textContent")
        pts=p.evaluate("window.__j?__j():null")
        bx=p.locator('#big').bounding_box()
        p.locator('[data-t=aj]').tap();p.wait_for_timeout(200);p.evaluate('scrollTo(0,0)');p.wait_for_timeout(400);bx=p.locator('#big').bounding_box()
        A=(bx['x']+bx['width']*.15,bx['y']+bx['height']*.2);B=(bx['x']+bx['width']*.35,bx['y']+bx['height']*.2)
        for q in (A,B): touch('touchStart',*q);touch('touchEnd');p.wait_for_timeout(250)
        c1=p.evaluate("ro.children[1].querySelector('b').textContent");ck('editor: tocar crea articulaciones',c0=='5 · 5' and c1=='7 · 5',f"{c0} → {c1}")
        p.locator('[data-t=br]').tap();p.wait_for_timeout(200);p.evaluate('scrollTo(0,0)');p.wait_for_timeout(300)
        for q in ((A[0]+14,A[1]+14),(B[0]-14,B[1]+12)): touch('touchStart',*q);touch('touchEnd');p.wait_for_timeout(250)
        c2=p.evaluate("ro.children[1].querySelector('b').textContent");ck('editor: unir con barra tocando a ~19 px del punto',c2=='7 · 6',c2)
        p.locator('[data-t=mv]').tap();p.wait_for_timeout(200);p.evaluate('scrollTo(0,0)');p.wait_for_timeout(300)
        s0=p.evaluate('scrollY');p.screenshot(path=f'ed_a_{th}.png');drag(A,(A[0]+20,A[1]+90));p.screenshot(path=f'ed_b_{th}.png');ck('editor: arrastrar no desplaza la página',p.evaluate('scrollY')==s0)
        p.locator('[data-t=bo]').tap();p.wait_for_timeout(200);p.evaluate('scrollTo(0,0)');p.wait_for_timeout(300);touch('touchStart',A[0]+20,A[1]+90);touch('touchEnd');p.wait_for_timeout(250)
        c3=p.evaluate("ro.children[1].querySelector('b').textContent");ck('editor: se movió y se puede borrar donde quedó',c3=='6 · 5',c3)
        hint=p.evaluate("document.querySelector('#sld .hint').textContent");ck('editor: instrucciones dicen "Toca"',hint.startswith('Toca'),hint[:40])
        # pantalla completa nativa
        p.evaluate("location.hash='ginebra'");p.wait_for_timeout(600);p.locator('#fsb').tap();p.wait_for_timeout(700)
        full=p.evaluate("!!document.fullscreenElement||document.querySelector('.stage').classList.contains('fs')");p.screenshot(path=f'fs_{th}.png');p.locator('#fsb').tap();p.wait_for_timeout(600)
        ck('pantalla completa: entra y sale',full and p.evaluate("!document.fullscreenElement&&!document.querySelector('.stage').classList.contains('fs')"))
        # tema
        t0=p.evaluate('document.documentElement.dataset.theme');p.locator('#thm').count();p.evaluate('scrollTo(0,0)');p.evaluate("thm.click()");p.wait_for_timeout(200);ck('botón de tema alterna',p.evaluate('document.documentElement.dataset.theme')!=t0)
        ck('sin errores de consola',not errs,errs[:3]);c.close()
    # sin API de pantalla completa (iPhone) y API rechazada (iframe)
    for nom,js in [('sin API (iPhone)','()=>{Element.prototype.requestFullscreen=undefined}'),('API rechazada (iframe)',"()=>{Element.prototype.requestFullscreen=()=>Promise.reject(new TypeError('no'))}")]:
        errs=[];c,p=page(b,'ip390','light',src,errs);p.evaluate(js);p.evaluate("location.hash='cuatro-barras'");p.wait_for_timeout(500);p.locator('#fsb').tap();p.wait_for_timeout(600)
        r=p.evaluate("(()=>{const s=document.querySelector('.stage'),r=s.getBoundingClientRect(),c=big.getBoundingClientRect(),o=ro.getBoundingClientRect();return[s.classList.contains('fs'),r.width,r.height,c.bottom,o.top,o.bottom,innerHeight]})()")
        p.screenshot(path='fsx.png');ck('pantalla completa propia, '+nom,r[0] and r[1]==390 and r[2]>=840 and r[3]<=r[4]+1 and r[5]<=r[6]+1,[round(v) for v in r])
        p.locator('#fsb').tap();p.wait_for_timeout(400);ck('  y se cierra',p.evaluate("!document.querySelector('.stage').classList.contains('fs')&&!document.body.classList.contains('lock')"));c.close()
    # pc: las lecturas no tapan el mecanismo, y cambio externo de data-theme repinta
    errs=[];c,p=page(b,'pc','dark',src,errs)
    for w in (1000,1366):
        p.set_viewport_size({'width':w,'height':800})
        for i in ('cuatro-barras','freudenstein'):
            p.evaluate(f"location.hash='{i}'");p.wait_for_timeout(900);p.screenshot(path=f'pc{w}_{i}.png')
    p.evaluate("document.documentElement.dataset.theme='light'");p.wait_for_timeout(300);p.screenshot(path='pc_ext.png')
    # celular acostado: mecanismo y lecturas caben en la primera vista
    c2,p2=page(b,'land','light',src,errs);p2.evaluate("location.hash='cuatro-barras'");p2.wait_for_timeout(600)
    v=p2.evaluate("[document.querySelector('.stage').getBoundingClientRect().bottom,innerHeight]");ck('celular acostado: mecanismo y lecturas caben',v[0]<=v[1]+1,v);p2.screenshot(path='/tmp/acostado.png');c2.close()
    ck('pc sin errores',not errs,errs[:3]);b.close()
print('FALLAS:',fails); sys.exit(1 if fails else 0)
