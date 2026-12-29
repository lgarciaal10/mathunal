# Vista previa social de Biblioteca

Estas siete imágenes originales de 1200×630 px dan una vista previa de cada ruta cuando una aplicación de mensajería o una red social lee sus metadatos Open Graph. No cambian el contenido visible, los enlaces ni el ranking de Google por sí mismas. Los metadatos se mantienen en español de Colombia como el título/canonical existente; EN sigue siendo una preferencia local, no una URL independiente.

- `biblioteca.png` — portada
- `fisica.png`, `estadistica.png`, `quimica.png`, `materiales.png` — áreas
- `universidades.png`, `herramientas.png` — recursos y calculadoras

## Regenerar

Desde la raíz del repositorio, con Python 3, Pillow y FontTools con soporte WOFF2/Brotli:

```sh
python biblioteca/og/generate.py
python biblioteca/og/verify.py
```

El script usa los cuatro archivos OFL de `malla/fuentes/` (ver LICENCIAS.txt) sin duplicarlos ni descargarlos. Genera una PNG por ruta y añade etiquetas a HTML que no las tenga. Para cambiar los metadatos de una ruta existente al renombrar la marca: editar el texto/dibujo en el script y también su bloque `og:image` + Twitter (el generador conserva el bloque previo para evitar duplicados). El verificador exige exactamente una de cada etiqueta, URL absoluta, texto alternativo, dimensiones y formato real. La cuadrícula `muestra.jpg` es únicamente evidencia de revisión visual.

## Publicación y reversa

Los archivos viven exclusivamente en Biblioteca. No se editaron la portada, sitemap, service worker, identidad CSS, datos de preguntas ni el contenido público. Las imágenes se servirán desde sus URL de producción solo después de fusionar con autorización. Claude debe actualizar el cache version si corresponde, y después verificar las siete URL HTTP 200 y la vista previa en una red real (sus cachés pueden tardar). No se solicitó indexación ni se enviaron enlaces a terceros.

Revertir este commit exclusivamente mediante PR; no resetear main. Las tarjetas no influyen en ejecución JS.
