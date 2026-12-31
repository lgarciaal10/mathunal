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
d.text((74,222),'Álgebra',font=font('literata',900,59),fill=white)
d.text((74,304),'lineal',font=font('literata',900,59),fill=white)
d.text((74,411),'6 lecciones · 24 ejercicios',font=font('space-grotesk',500,28),fill=muted)
d.text((74,454),'3 laboratorios interactivos',font=font('space-grotesk',500,28),fill=muted)
d.rounded_rectangle((746,118,1102,527),radius=22,fill=card,outline='#344361',width=2)
for x0 in range(780,1090,30):d.line((x0,150,x0,490),fill='#25304C')
for y0 in range(160,500,30):d.line((770,y0,1080,y0),fill='#25304C')
d.line((790,410,1070,410),fill=muted,width=2);d.line((840,480,840,165),fill=muted,width=2)
d.polygon([(840,410),(930,410),(930,320),(840,320)],outline=muted,width=3)
d.polygon([(840,410),(1000,370),(1040,218),(880,258)],fill='#25304C',outline=orange,width=5)
d.line((840,410,1000,370),fill=orange,width=5);d.line((840,410,880,258),fill=white,width=5)
d.text((1004,375),'Ae1',font=font('space-grotesk',500,20),fill=orange)
d.text((853,226),'Ae2',font=font('space-grotesk',500,20),fill=white)
d.text((74,540),'mathunal.com/biblioteca/algebra-lineal/',font=font('ibm-plex-mono',400,19),fill=muted)
i.save(Path(__file__).with_name('og.png'),optimize=True)
