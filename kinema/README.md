# Kinema · mecanismos en movimiento (MathUNAL)

Módulo estático e independiente de cinemática y síntesis, basado en **kinema_24-dic.zip** (24/12/2026), entregado por Luis. Se leyó el CONTEXTO.md del paquete antes de integrarlo. La versión de 2 de diciembre y el laboratorio de cuatro barras anterior no se portan ni se duplican.

## Desarrollo y construcción

Editar únicamente `fuentes/`. `matematica.js`, `contenido.js`, `ecuaciones.json` y `tipografias.css` se mantienen byte por byte del ZIP. `idioma.js` agrega traducciones de presentación; no altera las fórmulas ni los parámetros. Se conserva el taller y los 20 IDs originales.

```sh
python3 fuentes/construir.py
node pruebas/verificar.js
node pruebas/verificar-integracion.js
```

La construcción determinista genera `index.html`, `kinema.css` y `kinema.js` (recursos locales versionados con `?v=1`). El nombre visible y versión de recursos se controlan en `fuentes/construir.py`. Mantener las ecuaciones SVG y fuentes tipográficas incrustadas evita depender de una CDN. `ecuaciones.js` se conserva como fuente de las ecuaciones; regenerar su JSON únicamente si se cambian fórmulas, con MathJax instalado como en el proyecto original.

La app lee y escribe únicamente las preferencias compartidas `mu-theme` y `mu-lang`; acepta la antigua preferencia local `kinema-tema` como respaldo de lectura. El cambio de idioma conserva el mecanismo, sus medidas, experimento, gráfica, velocidad, pausa y estado del taller en memoria. No sincroniza el taller con cuentas, ni envía datos a un servidor.

## Navegador

```sh
# Instalar Playwright y disponer de Chromium/Chrome local.
CHROME=/ruta/a/chromium python3 pruebas/navegador/integracion.py
CHROME=/ruta/a/chromium python3 pruebas/navegador/tactil.py
CHROME=/ruta/a/chromium python3 pruebas/navegador/capturas.py
```

El primer script sirve solamente el módulo por HTTP local en `/kinema/`, con un sustituto local del favicon; incluye 320 px, 390 px y escritorio 1366 px; cuatro temas y dos idiomas. Las capturas corresponden a datos sintéticos. Los scripts anteriores de navegación táctil conservan el recorrido original en 360 px y fallback de pantalla completa; no requieren cuenta.

## Alcance

Los modelos son didácticos, ideales, sin masas ni fricción: no constituyen certificación de diseño industrial. El cálculo estático del cuatro barras conserva las unidades del original. Los enlaces de aplicaciones conservan sus fuentes originales; no se verificaron de nuevo ni se importaron parciales o bancos ajenos. Pendientes heredados: guardado/deshacer del taller, validación con estudiantes, celular físico, otros navegadores y nombre definitivo.

La integración de enlaces de menú, sitemap y service worker corresponde a Claude. Este módulo no modifica otros archivos del sitio ni utiliza Supabase o pagos.
