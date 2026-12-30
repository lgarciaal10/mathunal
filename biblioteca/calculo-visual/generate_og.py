"""Original social card, 1200x630. FONT_PACKAGES points to licensed @fontsource fonts."""
from pathlib import Path
import os,io
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
base=Path(os.environ['FONT_PACKAGES'])
def font(f,w,sz):
 fp=base/f/'files'/f'{f}-latin-{w}-normal.woff2';t=TTFont(fp);t.flavor=None;b=io.BytesIO();t.save(b);b.seek(0);return ImageFont.truetype(b,sz)
navy='#060B1E';card='#0E1D3C';orange='#E8632A';white='#F1F4FE';muted='#A6B9D4'
i=Image.new('RGB',(1200,630),navy);d=ImageDraw.Draw(i)
d.rounded_rectangle((38,38,1162,592),radius=24,outline='#25304C',width=2)
d.text((74,65),'MATH',font=font('literata',900,31),fill=white)
x=74+d.textlength('MATH',font=font('literata',900,31));d.text((x,65),'UNAL',font=font('literata',900,31),fill=orange)
d.line((74,132,704,132),fill='#344361',width=2)
d.text((74,169),'BIBLIOTECA · ACCESO LIBRE',font=font('ibm-plex-mono',500,21),fill=orange)
d.text((74,222),'Parcial',font=font('literata',900,59),fill=white)
d.text((74,304),'universitario',font=font('literata',900,49),fill=white)
d.text((74,411),'10 problemas · 60 pasos',font=font('space-grotesk',500,28),fill=muted)
d.text((74,454),'20 errores comparables',font=font('space-grotesk',500,28),fill=muted)
d.rounded_rectangle((746,118,1102,527),radius=22,fill=card,outline='#344361',width=2)
for x0 in range(780,1090,30):d.line((x0,150,x0,490),fill='#25304C')
for y0 in range(160,500,30):d.line((770,y0,1080,y0),fill='#25304C')
d.line((790,410,1070,410),fill=muted,width=2);d.line((840,480,840,165),fill=muted,width=2)
# Exact conic x²+xy+y²=7 and tangent through P=(1,2), slope -4/5.
import math
def point(x,y):return 926+42*x,323-42*y
u=math.sqrt(7/1.5);v=math.sqrt(7/.5)
pts=[]
for i0 in range(181):
 t=2*math.pi*i0/180;aa=u*math.cos(t);bb=v*math.sin(t);pts.append(point((aa+bb)/math.sqrt(2),(aa-bb)/math.sqrt(2)))
d.line(pts,fill=orange,width=5)
d.line((*point(-2,2-.8*(-3)),*point(3,2-.8*2)),fill='#2DD4BF',width=4)
for i0 in range(10):
 lo=-1.5+i0*.45;hi=lo+.22
 d.line((*point(lo,2-(lo-1)),*point(hi,2-(hi-1))),fill='#F87171',width=4)
cx,cy=point(1,2);d.ellipse((cx-9,cy-9,cx+9,cy+9),fill=orange)
d.text((790,484),'Tangente y error',font=font('space-grotesk',500,20),fill=muted)
d.text((74,540),'mathunal.com/biblioteca/calculo-visual/',font=font('ibm-plex-mono',400,19),fill=muted)
i.save(Path(__file__).with_name('og.png'),optimize=True)
