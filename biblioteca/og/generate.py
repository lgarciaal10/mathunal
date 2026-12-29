#!/usr/bin/env python3
"""Tarjetas Open Graph originales. Requiere Pillow + fonttools[woff].
Corre desde cualquier directorio. Lee las fuentes OFL del repositorio.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
import math, html, re

HERE = Path(__file__).resolve().parent
BIB = HERE.parent
FONT = BIB.parent / "malla" / "fuentes"
NAVY = '#060B1E'; PANEL = '#0E1D3C'; INK = '#F2F5FC'; MUTE = '#AEBBD2'; ORANGE = '#E8632A'; GRID = '#263A5C'; BLUE='#769CDD'
CARDS = [
    ('biblioteca', '', ['Biblioteca','de ciencias'], 'Recursos y ejercicios para estudiar.', 'Biblioteca de ciencias: recursos y ejercicios para colegio y universidad.', 'library'),
    ('fisica','fisica',['Física'], 'Movimiento, energía y circuitos.', 'Física: movimiento, energía y circuitos.', 'motion'),
    ('estadistica','estadistica',['Estadística'], 'Datos, probabilidad e inferencia.', 'Estadística: datos, probabilidad e inferencia.', 'stats'),
    ('quimica','quimica',['Química'], 'Materia, reacciones y soluciones.', 'Química: materia, reacciones y soluciones.', 'chem'),
    ('materiales','materiales',['Ciencia de','materiales'], 'Estructura, propiedades y selección.', 'Ciencia de materiales: estructura, propiedades y selección.', 'materials'),
    ('universidades','universidades',['Recursos','universitarios'], 'Fuentes académicas de Colombia.', 'Recursos universitarios: fuentes académicas de Colombia.', 'universities'),
    ('herramientas','herramientas',['Calculadoras','de ciencias'], 'Cuatro herramientas con fórmulas.', 'Calculadoras de ciencias: cuatro herramientas con fórmulas.', 'tools'),
]
S=2
def draw_card(card, fonts, target):
    slug, route, lines, sub, alt, icon=card
    im=Image.new('RGB',(1200*S,630*S),NAVY); d=ImageDraw.Draw(im)
    def pt(x,y):return (round(x*S),round(y*S))
    def box(a,b,c,e): return (round(a*S),round(b*S),round(c*S),round(e*S))
    def line(points,c=GRID,w=2):d.line([pt(*p) for p in points],fill=c,width=round(w*S),joint='curve')
    def rr(a,b,c,e,r,fill,outline=None,w=1):d.rounded_rectangle(box(a,b,c,e),radius=r*S,fill=fill,outline=outline,width=w*S)
    def circ(x,y,r,fill,outline=None,w=1):d.ellipse(box(x-r,y-r,x+r,y+r),fill=fill,outline=outline,width=w*S)
    def text(x,y,t,size=36,f='space',color=INK,anchor='lt'):
        font=ImageFont.truetype(str(fonts[f]),size*S)
        d.text(pt(x,y),t,font=font,fill=color,anchor=anchor)
        return d.textlength(t,font=font)/S
    # The border and brand wordmark reproduce the site's editorial palette, not a university seal.
    rr(24,24,1176,606,26,NAVY,GRID,1)
    # ∫ en trazos vectoriales; las fuentes web latinas son subconjuntos.
    def bezier(a,b,c,e):
        return [(sum(v*(1-t)**(3-i)*t**i*k for i,(v,k) in enumerate(zip([a[0],b[0],c[0],e[0]],[1,3,3,1]))),
                 sum(v*(1-t)**(3-i)*t**i*k for i,(v,k) in enumerate(zip([a[1],b[1],c[1],e[1]],[1,3,3,1])))) for t in [i/30 for i in range(31)]]
    integral=bezier((106,70),(91,54),(93,92),(87,107))+bezier((87,107),(82,125),(77,120),(73,116))
    line(integral,ORANGE,7);circ(106,70,3.5,ORANGE);circ(73,116,3.5,ORANGE)
    w=text(121,80,'MATH',30,'space-bold',INK)
    text(121+w,80,'UNAL',30,'space-bold',ORANGE)
    text(74,146,'BIBLIOTECA / COLOMBIA',17,'mono',MUTE)
    y=205 if len(lines)==2 else 253
    for title in lines:
        span=text(70,y,title,67,'title',INK)
        assert span<650,(slug,title,span)
        y+=89
    subsize=29
    while text_len(sub,fonts['space'],subsize)>660:subsize-=1
    text(74,411,sub,subsize,'space',MUTE)
    line([(74,487),(681,487)],GRID,2)
    text(74,530,'mathunal.com',25,'mono',INK)
    text(74,566,'COLEGIO  ·  UNIVERSIDAD',15,'mono',MUTE)
    rr(754,134,1128,517,24,PANEL,GRID,2)
    text(783,163,'EXPLORA',17,'mono',MUTE)
    if icon=='library':
        for j,(dx,y2,col) in enumerate([(0,252,BLUE),(18,313,ORANGE),(0,374,MUTE)]):
            rr(800+dx,y2,1076-dx,y2+49,10,NAVY,col,3)
            line([(824+dx,y2+14),(824+dx,y2+35)],col,3)
            line([(849+dx,y2+24),(1000-dx,y2+24)],col,3)
    elif icon in ('motion','stats','materials'):
        x0,y0=804,444; x1,y1=1078,234
        for y2 in range(249,444,48):line([(x0,y2),(x1,y2)],GRID,1)
        for x2 in range(804,1080,55):line([(x2,y0),(x2,y1)],GRID,1)
        line([(x0,y1),(x0,y0),(x1,y0)],MUTE,2)
        if icon=='motion':
            coords=[(x0+u*(x1-x0),y0-190*u*u) for u in [i/80 for i in range(81)]]
            line(coords,ORANGE,5)
            circ(coords[52][0],coords[52][1],8,INK,ORANGE,2)
            text(1047,455,'t',19,'mono',MUTE)
            text(779,221,'x',19,'mono',MUTE)
        elif icon=='stats':
            for i,n in enumerate([20,58,116,150,110,53,22]):
                rr(818+i*36,y0-n,840+i*36,y0,4,BLUE if i!=3 else ORANGE)
            coords=[(x0+u*(x1-x0),y0-175*math.exp(-((u-.5)/.233)**2/2)) for u in [i/80 for i in range(81)]]
            line(coords,ORANGE,4)
        else:
            coords=[(804,444),(870,333),(922,247),(960,239),(1010,267),(1068,283)]
            line(coords,ORANGE,5);circ(922,247,7,INK,ORANGE,2)
            text(1014,455,'mm/mm',15,'mono',MUTE);text(779,221,'MPa',15,'mono',MUTE)
    elif icon=='chem':
        coords=[(940,260),(851,311),(1029,311),(888,408),(992,408)]
        for a,b in [(0,1),(0,2),(0,3),(0,4)]:line([coords[a],coords[b]],MUTE,4)
        for i,(x,y2) in enumerate(coords):circ(x,y2,24,ORANGE if i==0 else NAVY,ORANGE if i==0 else BLUE,3)
        text(940,260,'C',24,'space-bold',NAVY,'mm')
        for i in range(1,5):text(*coords[i],'H',22,'space-bold',INK,'mm')
        # Esquema 2D simplificado de CH4; no representa sus ángulos reales.
    elif icon=='universities':
        pts=[(920,246),(840,346),(1027,327),(945,431),(1060,432)]
        for a,b in [(0,1),(0,2),(1,3),(2,3),(2,4),(3,4)]:line([pts[a],pts[b]],BLUE,3)
        for i,(x,y2) in enumerate(pts):circ(x,y2,15,ORANGE if i==0 else NAVY,ORANGE if i==0 else MUTE,3)
    else:
        rr(846,220,1036,463,17,NAVY,MUTE,2)
        rr(867,241,1015,296,8,PANEL,GRID,2)
        text(998,271,'3,17',31,'mono',INK,'rm')
        for r in range(3):
            for c in range(3):
                rr(868+c*51,315+r*45,905+c*51,348+r*45,6,ORANGE if (r,c)==(2,2) else GRID)
    im.resize((1200,630),Image.Resampling.LANCZOS).save(target, optimize=True)
def text_len(t,p,s):
    return ImageFont.truetype(str(p),s*S).getlength(t)/S

def main():
    with TemporaryDirectory() as tmp:
        fonts={}
        for name,filename in [('title','literata-900.woff2'),('space','space-grotesk-400.woff2'),('space-bold','space-grotesk-700.woff2'),('mono','ibm-plex-mono-500.woff2')]:
            f=TTFont(FONT/filename);f.flavor=None;p=Path(tmp)/(name+'.ttf');f.save(p);fonts[name]=p
        for card in CARDS:
            draw_card(card,fonts,HERE/(card[0]+'.png'))
    for slug,route,_,__,alt,___ in CARDS:
        file=BIB/route/'index.html'
        txt=file.read_text(encoding='utf-8')
        if 'property="og:image"' in txt:
            assert f'/biblioteca/og/{slug}.png' in txt, file
            continue
        url=f'https://mathunal.com/biblioteca/og/{slug}.png'
        alt=html.escape(alt,quote=True)
        tags=(f'\n<meta property="og:image" content="{url}"><meta property="og:image:type" content="image/png">'
              f'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{alt}">'
              f'\n<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{url}"><meta name="twitter:image:alt" content="{alt}">')
        # Idempotently append after existing OG locale, preserving the visible page exactly.
        match=re.search(r'<meta property="og:locale" content="es_CO">',txt)
        assert match, file
        file.write_text(txt[:match.end()]+tags+txt[match.end():],encoding='utf-8')
if __name__=='__main__':main()
