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
d.text((74,304),'visual de cálculo',font=font('literata',900,49),fill=white)
d.text((74,411),'4 problemas · paso a paso',font=font('space-grotesk',500,28),fill=muted)
d.text((74,454),'Cambia los datos y el signo',font=font('space-grotesk',500,28),fill=muted)
d.rounded_rectangle((746,118,1102,527),radius=22,fill=card,outline='#344361',width=2)
for x0 in range(780,1090,30):d.line((x0,150,x0,490),fill='#25304C')
for y0 in range(160,500,30):d.line((770,y0,1080,y0),fill='#25304C')
d.line((790,410,1070,410),fill=muted,width=2);d.line((840,480,840,165),fill=muted,width=2)
# f(x)=(2x−2)²; at x=2, y=4, the true slope is 8.
def point(x,y):return (800+50*x,410-4*y)
pts=[point(k/20,4*(k/20-1)**2) for k in range(101)]
d.line(pts,fill=orange,width=6)
d.line((*point(0,-12),*point(5,28)),fill='#79CBA7',width=4)
# The omitted inner multiplier gives the incorrect slope 4, through the same point.
for k in range(0,20,2):
 lo=k/4;hi=(k+1)/4
 d.line((*point(lo,4+4*(lo-2)),*point(hi,4+4*(hi-2))),fill='#FF9D9D',width=4)
cx,cy=point(2,4);d.ellipse((cx-8,cy-8,cx+8,cy+8),fill=orange)
d.text((794,486),'Cambia la pendiente',font=font('space-grotesk',500,20),fill=muted)
d.text((74,540),'mathunal.com/biblioteca/calculo-visual/',font=font('ibm-plex-mono',400,19),fill=muted)
i.save(Path(__file__).with_name('og.png'),optimize=True)
