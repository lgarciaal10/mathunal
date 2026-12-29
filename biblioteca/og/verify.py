"""Valida todos los metadatos nuevos y su imagen local, sin llamadas externas."""
from pathlib import Path
from collections import Counter
from html.parser import HTMLParser
from urllib.parse import urlparse
from PIL import Image
from generate import CARDS, HERE, BIB
class Parser(HTMLParser):
    def __init__(self):
        super().__init__();self.meta={};self.duplicates=Counter();self.canon=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='meta' and (key:=a.get('property') or a.get('name')):
            self.duplicates[key]+=1;self.meta[key]=a.get('content')
        if tag=='link' and a.get('rel')=='canonical':self.canon.append(a.get('href'))
def main():
    checked=0
    for slug,route,_,__,alt,___ in CARDS:
        p=Parser();p.feed((BIB/route/'index.html').read_text('utf8'))
        canonical='https://mathunal.com/biblioteca/'+(route+'/' if route else '')
        expected='https://mathunal.com/biblioteca/og/'+slug+'.png'
        assert p.canon==[canonical]
        assert p.meta['og:url']==canonical
        tags={'og:image':expected,'og:image:type':'image/png','og:image:width':'1200','og:image:height':'630','og:image:alt':alt,'twitter:card':'summary_large_image','twitter:image':expected,'twitter:image:alt':alt}
        for k,v in tags.items():
            assert p.meta[k]==v and p.duplicates[k]==1,(slug,k,p.meta.get(k))
        with Image.open(HERE/(slug+'.png')) as im:
            assert im.size==(1200,630) and im.format=='PNG'
            im.verify()
        assert (HERE/(slug+'.png')).stat().st_size<150000
        checked+=11
    print(f'PASS {len(CARDS)} páginas · {checked} comprobaciones · 7 PNG válidos')
if __name__=='__main__':main()
