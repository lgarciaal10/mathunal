"""Build the module from its editable sources; no network or dependencies.
Run python3 fuentes/construir.py from any directory. NOMBRE is the visible tool name.
"""
import json
from pathlib import Path
NOMBRE = "Kinema"
VERSION = "4"
d = Path(__file__).resolve().parent
out = d.parent
r = lambda n: (d/n).read_text(encoding="utf-8")
eq = json.loads(r("ecuaciones.json"))
trazos = eq.pop("_defs")
h = r("plantilla.html")
css_start = h.index("<style>")
css_end = h.index("</style>", css_start)
css = h[css_start+len("<style>"):css_end].replace("/*FUENTES*/", r("tipografias.css"))
h = h[:css_start] + '<link rel="stylesheet" href="./kinema.css?v='+VERSION+'">' + h[css_end+len("</style>"):]
script_start = h.index("<script>\n/*MATEMATICA*/")
script_end = h.index("</script>",script_start)
js = "\n".join([r("matematica.js"),r("contenido.js"),"const EQ="+json.dumps(eq,ensure_ascii=False)+";",r("idioma.js"),r("interfaz.js")]).replace("{{NOMBRE}}",NOMBRE)
h=h[:script_start]+'<script src="./kinema.js?v='+VERSION+'" defer></script>'+h[script_end+len("</script>"):]
h=h.replace("/*TRAZOS*/",trazos).replace("{{NOMBRE}}",NOMBRE)
assert "/*MATEMATICA*/" not in h and "/*INTERFAZ*/" not in h and "/*FUENTES*/" not in css
for name,value in [("index.html",h),("kinema.css",css),("kinema.js",js)]:
    (out/name).write_text(value,encoding="utf-8")
    print(name,len(value.encode()),"bytes")
