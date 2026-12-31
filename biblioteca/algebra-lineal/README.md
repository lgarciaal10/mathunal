# Álgebra Lineal · Biblioteca MathUNAL

Contenido libre original (MathUNAL). Seis lecciones bilingües, 24 ejercicios con cuatro opciones y explicación de cada alternativa, tres laboratorios SVG manipulables. Sin cuenta, telemetría, red adicional ni dependencia de Pro. La práctica usa exclusivamente `mu-algebra-lineal-practica:v1`. Los cuatro temas y `mu-lang` pertenecen a las preferencias comunes. El plano se actualiza al mover los controles; los presets tienen transición breve y se cancelan con reducción de movimiento. Los resultados se presentan también como texto.

## Reproducibilidad

Desde esta carpeta: `python build_content.py`, `python build_page.py`, `python verify.py` (SymPy), `node test-core.cjs`. Para la portada social `FONT_PACKAGES` apunta a fuentes @fontsource OFL y `python generate_og.py` requiere Pillow/fontTools/Brotli. Las pruebas de navegador necesitan Playwright y Chromium; ejecutar `CHROMIUM=/ruta/chromium AXE=/ruta/axe.min.js FONT_PACKAGES=/ruta/@fontsource node test-browser.cjs`. La opción `WIDTH=320` ejecuta una matriz de ocho combinaciones; sin ella, 24. `LINKED_HUB=1` comprueba el enlace al usar una copia integrada.

## Integración (Claude, tras aprobación)

Este PR toca únicamente `/biblioteca/algebra-lineal/`. No agrega vínculo al hub público para impedir conflictos con #43 y #44, que modifican su HTML de una línea. Una vez aprobados y fusionados los PR correspondientes, en una rama de integración desde main ejecutar `python biblioteca/algebra-lineal/build_page.py --link-hub` para añadir una sola llamada a la acción bilingüe a Biblioteca; revisar el diff del hub, sus contadores (102 ejercicios libres entre las 48 de ciencias, 30 de Discretas y 24 de Álgebra Lineal), sitemap, caché y navegación según corresponda. El generador toma la cabecera de Física y reemplaza metadatos específicos. No ejecutar en producción ni fusionar sin autorización.

## QA

- SymPy: 24/24 preguntas, 192 opciones ES/EN, una sola respuesta por pregunta, seis claves por letra.
- Motor: 44.304 comprobaciones de proyecciones, matrices, rango, autovector, rectas y estado.
- Chromium 158: 2.220 aserciones, 24 configuraciones (320/390/1366 × cuatro temas × ES/EN), 24 análisis axe A/AA sin infracciones; la matriz adicional enlazada previa pasó 2.268 aserciones (24 configuraciones). El enlace es solo para integración.
- Probados: respuestas ocultas hasta confirmar, explicación por opción, cambio de idioma con selección pendiente, recarga, errores/omitidas/reintento, reset aislado, casos degenerados, coordenadas fraccionarias exactas, pausa/cancelación por movimiento reducido, sin desbordamiento ni solicitudes externas distintas de fuente interceptada. Dos pruebas de Biblioteca existentes aprobadas.
- No probado: suite raíz completa (checkout parcial), dispositivos físicos, Safari/Firefox, lector de pantalla manual, WCAG manual completa, SW/caché, producción, autenticación ni pagos.

Reversa: cerrar este borrador antes de integrar. Si ya se integra, revertir el commit por PR y retirar el enlace/sitemap/caché mediante un PR posterior. Nunca reescribir main.
