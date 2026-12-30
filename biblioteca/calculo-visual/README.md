# Parcial interactivo universitario de Cálculo · MathUNAL (V2)

Revisión pedida por Luis el 30/12/2026: sustituir los cuatro modelos introductorios por problemas de nivel universitario diferentes y conservar el diseño original de MathUNAL. El commit anterior `7ccb820103ba1d27632e58785d2816606c21d855` conserva la primera versión; esta revisión no toca main.

## Cuatro problemas originales, 24 pasos, ocho errores

1. **Derivación implícita de una cónica rotada:** x² ± kxy + y² = C. Producto, agrupación, despeje, sustitución y forma general de la tangente, incluido el caso vertical. Errores: omitir xy′ y perder el signo al despejar.
2. **Optimización de una caja sin tapa:** V(x)=x(a−2x)(b−2x). Dominio físico, expansión cúbica, derivada cuadrática, dos raíces, segunda derivada y comparación con extremos. Errores: raíz no admisible y olvidar el factor 2 al derivar.
3. **Integral racional por fracciones parciales:** comparación de coeficientes, verificación del numerador, primitiva logarítmica y límites superior e inferior. Errores: invertir un coeficiente y olvidar F(0).
4. **Límite por Taylor y L'Hôpital:** expansión de segundo orden, cancelación, término dominante, comprobación tras cada aplicación y límites laterales. Errores: omitir 2! y aplicar por segunda vez cuando ya no hay indeterminación.

Todos los enunciados y desarrollos son originales (MathUNAL), no parciales oficiales ni contenido Pro. Se pueden alterar los parámetros mediante sliders, entradas numéricas y controles de signo; la visualización y el desarrollo se recalculan. Hay arrastre de punto/límite, gráfica fijable en móvil, solución completa o revelación individual de pasos, dos errores seleccionables por modelo, y casos especiales donde un error coincide numéricamente sin validar la regla. No es un CAS ni un sistema de calificación.

## Fidelidad al original, no rediseño

Referencia inspeccionada: [index.html de main 3cedd0e](https://github.com/lgarciaal10/mathunal/blob/3cedd0e36cdc4c6110df9b0030c549482c3d3c8b/index.html) (blob 537e0e330e53258f7ebc65e94d437b43f10e1625). `original-tokens.css` extrae con ámbito propio los valores exactos de `:root` y los cuatro temas, incl. Azul #060B1E, tarjeta #0E1D3C, elevada #132648, acento #E8632A y botón #C2410C. Usa la cabecera Liquid Glass existente de Biblioteca (sin tocarla), Literata, Space Grotesk, IBM Plex Mono. Adaptación explícita de `.sim-strip`, `.q-card`, `.q-num-badge`, `.qbtn`, `.expl-card`, `.ej-paso` y `.vf-shell .viz-box/.param-row`. No hay nuevos colores de marca. En gris solo se aclaran dos textos puntuales sobre capas para AA: pin activo y título de error; se conservan los tokens originales. Las fórmulas usan **KaTeX 0.16.9**, la misma versión exacta de main, MIT; JS oficial y CSS con fuentes WOFF2 locales (sin CDN). JS SRI coincide con main; el CSS fue reducido solo a URLs WOFF2. Se conserva su LICENSE.

## QA reproducible

- `python build_page.py` genera HTML y traducciones. `python verify.py`: Node y SymPy. 13.562 combinaciones de entrada (incluye cortes ajustados al dominio); 93.284 comparaciones numéricas independientes, 48 pares de límites laterales simbólicos y seis tangentes verticales.
- `CHROMIUM=/ruta/chromium AXE=/ruta/axe.min.js FONT_PACKAGES=/ruta/@fontsource node test-browser.cjs`. Chromium 158: 3.898 aserciones finales en 24 configuraciones (320/390/1366 × cuatro temas × ES/EN); 16 escaneos axe A/AA sin infracciones. Verifica la paleta del original y el fondo del botón computados, KaTeX sin errores, todos los modelos y ocho errores, teclado, entrada numérica, arrastre táctil CDP/ratón, fijar/desfijar, modo estudio, revelar pasos, idioma, recarga, reset aislado y movimiento reducido. Las fórmulas que requieren desplazamiento horizontal reciben foco accesible.
- Dos pruebas existentes de Biblioteca aprobadas. Vista privada: acceso desde hub, cálculo, KaTeX y fuentes locales, navegación a Discretas y Álgebra, sin solicitudes externas. Estado nuevo aislado en `mu-calculo-universitario:v2`, sin cuenta, red de datos, Pro, telemetría, Supabase, pagos ni producción.
- No probado: suite raíz completa (checkout parcial), móvil físico, Safari/Firefox, lector de pantalla, WCAG manual completa, service worker/caché, autenticación y producción. Se conserva reporte de pruebas y capturas de versión 2.

## Integración

Solo `/biblioteca/calculo-visual/`, mismo PR #46 en borrador. Sin modificar root, menú, Biblioteca existente, sitemap, SW, pagos ni Supabase. Claude coordina el enlace bilingüe, sitemap y caché al aprobar los PR. Reversa: volver al commit de primera versión por revert dentro de la rama o cerrar el PR; si llega a integrarse, revertir por PR, nunca resetear main.
