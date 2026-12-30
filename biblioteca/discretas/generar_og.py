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
d.text((74,222),'Matemáticas',font=font('literata',900,59),fill=white)
d.text((74,304),'discretas',font=font('literata',900,59),fill=white)
d.text((74,411),'6 lecciones · 30 ejercicios',font=font('space-grotesk',500,28),fill=muted)
d.text((74,454),'3 laboratorios interactivos',font=font('space-grotesk',500,28),fill=muted)
d.rounded_rectangle((746,118,1102,527),radius=22,fill=card,outline='#344361',width=2)
points=[(822,222),(979,189),(1041,316),(900,429),(812,347)]
for a,b in [(0,1),(1,2),(2,3),(3,4),(4,0),(0,3),(1,3)]:d.line((*points[a],*points[b]),fill='#A6B9D4',width=3)
for j,(x,y) in enumerate(points):d.ellipse((x-10,y-10,x+10,y+10),fill=orange if j in [0,3] else white)
d.text((74,540),'mathunal.com/biblioteca/discretas/',font=font('ibm-plex-mono',400,19),fill=muted)
i.save(Path(__file__).with_name('og.png'),optimize=True)
