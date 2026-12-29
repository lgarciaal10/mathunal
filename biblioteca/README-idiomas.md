# Biblioteca · idioma compartido

Siete páginas de Biblioteca: portada, física, estadística, química, materiales, universidades y herramientas. Se conservan los 200 enlaces estáticos del main 737a8c4 (incluida la barra de cinco secciones que ya integra Claude), y no se tocan los archivos de /secciones/.

- Traducción editorial ES/EN: 48 ejercicios existentes (16 resueltos y 32 interactivos), opciones, explicaciones, navegación, 29 referencias, descripciones y avisos del directorio de 17 instituciones, formularios, resultados, errores, metadatos y textos accesibles. Los títulos oficiales de materiales y nombres institucionales se conservan en su idioma de origen para no simular una edición traducida ni cambiar su identificación; no se traduce o copia el documento externo.
- Preferencias compartidas `mu-lang` y `mu-theme`; cambio en vivo y sincronización de almacenamiento entre pestañas; se mantienen selección de respuestas y cálculo al alternar idioma. Sin almacenamiento extra, red de datos, cuenta, ni cambio de fórmulas o claves correctas.
- En ausencia de almacenamiento, funciona en ES y tema azul; con JavaScript desactivado queda el contenido original español (los controles interactivos y la selección de idioma requieren JS, como en el resto del sitio).
- Cuatro temas usando colores del sitio; azul conserva los colores y estructura de Biblioteca. Los nuevos controles compactos se integran en el submenú sin cambiar sus URLs ni las de la barra principal. Para el CSS versionado se incrementa v4 a v5 y los JS editados llevan versión nueva en sus referencias.
- Canonical, enlaces externos, destinos del menú, unidades y atributos de respuesta no cambian. Los resultados numéricos EN usan punto decimal; entrada acepta ambos separadores como antes.
- Archivos de diccionario: entradas ES exactas con traducción EN; los elementos neutros y títulos oficiales repetidos se conservan. Al añadir nuevos textos, incluir su traducción y ejecutar la prueba de cobertura.

## Pruebas
Desde la raíz del checkout, con Node y jsdom disponibles:
`node biblioteca/tests/locale.test.cjs` y `node biblioteca/tests/content-invariants.cjs`.
En otro terminal, `python -m http.server 8778 --bind 127.0.0.1` y `CHROMIUM=/ruta/chromium node biblioteca/tests/browser.test.cjs` (requiere Playwright).

QA 28-12-2026: 7 rutas × 3 anchos (320, 390, 1366) × 4 temas × ES/EN = 168 recorridos, 2.057 aserciones Chromium 158.0.8127.0, sin desbordamientos ni errores JS. Se probó la barra compartida, menú móvil (abrir/cerrar Escape), alternar idioma, selección y revisión de respuestas, cálculo con punto/coma y traducción de resultados, y el reset en jSDOM. Se bloquearon las peticiones externas durante QA. Los seis CJS de regresión existentes en main 737a8c4 (sin contar el nuevo secciones.cjs) pasan.

El nuevo `tests/secciones.cjs` de main mantiene Biblioteca dentro de `soloES` y espera español incluso cuando el idioma elegido es inglés. Claude debe quitar únicamente las rutas de Biblioteca de ese conjunto al integrar, sin tocar los archivos de /secciones/. No se modifica ninguna prueba fuera de esta carpeta por las restricciones de Luis. No se actualiza SW/sitemap ni se publica.

No probado: Safari/Firefox, teléfonos físicos, fuentes Google cargadas por red ni lectores de pantalla reales, impresión física, indexación SEO y service worker/caché de la versión pública. Las referencias externas no se revalidan aquí; se conserva cada URL y el estado declarado en el sitio.

Reversa: retirar cambios mediante revert del commit de fusión con PR; al revertir Claude gestiona versión de caché según main. No fusionar sin aprobación.
