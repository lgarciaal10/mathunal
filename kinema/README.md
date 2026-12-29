# Kinema · mecanismos en movimiento (MathUNAL)

Módulo estático e independiente de cinemática y síntesis, basado en **kinema_24-dic.zip** (24/12/2026), entregado por Luis. Se leyó el CONTEXTO.md del paquete antes de integrarlo. La versión de 2 de diciembre y el laboratorio de cuatro barras anterior no se portan ni se duplican.

## Desarrollo y construcción

Editar únicamente `fuentes/`. `matematica.js`, `contenido.js`, `ecuaciones.json` se mantienen byte por byte del ZIP. `tipografias.css` conserva las fuentes incrustadas originales y añade solo el glifo ∫ de Literata Bold Italic (Google Fonts, SIL OFL) para el logotipo compartido. Los textos de las licencias de [Literata](fuentes/LITERATA-OFL.txt), [Space Grotesk](fuentes/SPACE-GROTESK-OFL.txt) e [IBM Plex Mono](fuentes/IBM-PLEX-MONO-OFL.txt) se incluyen en fuentes. `idioma.js` agrega traducciones de presentación; no altera las fórmulas ni los parámetros. Se conserva el taller y los 20 IDs originales.

```sh
python3 fuentes/construir.py
node pruebas/verificar.js
node pruebas/verificar-integracion.js
```

La construcción determinista genera `index.html`, `kinema.css` y `kinema.js` (recursos locales versionados con `?v=3`). El nombre visible y versión de recursos se controlan en `fuentes/construir.py`. Mantener las ecuaciones SVG y fuentes tipográficas incrustadas evita depender de una CDN. La cabecera consume `/secciones/secciones.css?v=1` y `/secciones/secciones.js?v=2` del sitio; no mantiene una lista paralela de enlaces. `ecuaciones.js` se conserva como fuente de las ecuaciones; regenerar su JSON únicamente si se cambian fórmulas, con MathJax instalado como en el proyecto original.

La app lee y escribe únicamente las preferencias compartidas `mu-theme` y `mu-lang`; acepta la antigua preferencia local `kinema-tema` como respaldo de lectura. El cambio de idioma conserva el mecanismo, sus medidas, experimento, gráfica, velocidad, pausa y estado del taller en memoria. No sincroniza el taller con cuentas, ni envía datos a un servidor.

## Navegador

```sh
# Instalar Playwright y Pillow, y disponer de Chromium/Chrome local.
CHROME=/ruta/a/chromium python3 pruebas/navegador/cabecera.py
CHROME=/ruta/a/chromium python3 pruebas/navegador/integracion.py
CHROME=/ruta/a/chromium python3 pruebas/navegador/tactil.py
CHROME=/ruta/a/chromium python3 pruebas/navegador/capturas.py
```

Los scripts sirven el módulo por HTTP de loopback, el favicon PNG real y los dos archivos reales de `/secciones/`. La prueba de integración cubre los 20 mecanismos en 320, 390 y escritorio 1366 px; la de cabecera incluye también 1181 px, cuatro temas, ES/EN, menús, teclado, foco, preferencias y contraste del logotipo sobre el vidrio real. Las capturas corresponden a datos sintéticos. Los scripts anteriores de navegación táctil conservan el recorrido original en 360 px y fallback de pantalla completa; no requieren cuenta.

## Alcance

Los modelos son didácticos, ideales, sin masas ni fricción: no constituyen certificación de diseño industrial. El cálculo estático del cuatro barras conserva las unidades del original. Los enlaces de aplicaciones conservan sus fuentes originales; no se verificaron de nuevo ni se importaron parciales o bancos ajenos. Pendientes heredados: guardado/deshacer del taller, validación con estudiantes, celular físico, otros navegadores y nombre definitivo.

La cabecera usa el menú existente de Claude y preserva el control directo de tema/idioma, el enlace de Kinema a la galería y todos los mecanismos. La edición del menú compartido, sus enlaces globales, sitemap y service worker corresponde a Claude. Este módulo no modifica otros archivos del sitio ni utiliza Supabase o pagos.
