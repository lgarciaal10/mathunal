# Parcial interactivo universitario de Cálculo · MathUNAL (V3)

Revisión pedida por Luis el 30/12/2026: sustituir los cuatro modelos introductorios por problemas de nivel universitario diferentes y conservar el diseño original de MathUNAL. El commit anterior `7ccb820103ba1d27632e58785d2816606c21d855` conserva la primera versión; esta revisión no toca main.

## Ocho problemas originales, 48 pasos, 16 errores

**Bloque 1 (V2), conservado:**

1. **Derivación implícita de una cónica rotada:** x² ± kxy + y² = C. Producto, agrupación, despeje, sustitución y forma general de la tangente, incluido el caso vertical. Errores: omitir xy′ y perder el signo al despejar.
2. **Optimización de una caja sin tapa:** V(x)=x(a−2x)(b−2x). Dominio físico, expansión cúbica, derivada cuadrática, dos raíces, segunda derivada y comparación con extremos. Errores: raíz no admisible y olvidar el factor 2 al derivar.
3. **Integral racional por fracciones parciales:** comparación de coeficientes, verificación del numerador, primitiva logarítmica y límites superior e inferior. Errores: invertir un coeficiente y olvidar F(0).
4. **Límite por Taylor y L'Hôpital:** expansión de segundo orden, cancelación, término dominante, comprobación tras cada aplicación y límites laterales. Errores: omitir 2! y aplicar por segunda vez cuando ya no hay indeterminación.

**Bloque 2 (V3), ampliación sin cambiar la identidad:**

5. **Integral cíclica:** e^(kx)cos(bx), integración por partes dos veces, ecuación en I y J, despeje, derivada de la primitiva y límites. Error de signo genera k²−b² e inventa una división por cero si a=b; error de límites omite F(0).
6. **Integral impropia:** (mx ± n)/x^p desde 1 hasta infinito. Corte R, primitiva por tramos logarítmicos cuando p=1 o 2, p-test correcto p>2, casos divergentes. Errores: perder un factor x o descartar una potencia en infinito.
7. **EDO lineal:** y′+ky=ce^(bt), y(0)=y₀. Factor integrante y caso resonante b+k=0 sin división; verificación de la EDO y condición inicial. Errores: no multiplicar RHS por μ o ignorar y₀.
8. **Multiplicadores de Lagrange:** forma cuadrática con término mixto sobre círculo. Gradientes, determinante característico, direcciones antipodales y extremos absolutos, incluido autovalor doble. Errores: omitir el término mixto o cambiar el signo del determinante.

Los nuevos gráficos muestran región firmada, integral acumulada, respuesta temporal y función objetivo sobre el círculo (con vista del punto restringido). Dos bloques compactos, avance 1–8 y enlace directo por modelo (`?tema=parts`, `?tema=improper`, `?tema=ode`, `?tema=lagrange`); el estado V2 se conserva, el selector cambia de bloque sin alterar los parámetros previos. `advanced.js` usa exactamente el renderer de la V2. Las expresiones anchas tienen foco y aviso de desplazamiento horizontal.

Todos los enunciados y desarrollos son originales (MathUNAL), no parciales oficiales ni contenido Pro. Se pueden alterar los parámetros mediante sliders, entradas numéricas y controles de signo; la visualización y el desarrollo se recalculan. Hay arrastre de punto/límite, gráfica fijable en móvil, solución completa o revelación individual de pasos, dos errores seleccionables por modelo, y casos especiales donde un error coincide numéricamente sin validar la regla. No es un CAS ni un sistema de calificación.

## Fidelidad al original, no rediseño

Referencia inspeccionada: [index.html de main 3cedd0e](https://github.com/lgarciaal10/mathunal/blob/3cedd0e36cdc4c6110df9b0030c549482c3d3c8b/index.html) (blob 537e0e330e53258f7ebc65e94d437b43f10e1625). `original-tokens.css` extrae con ámbito propio los valores exactos de `:root` y los cuatro temas, incl. Azul #060B1E, tarjeta #0E1D3C, elevada #132648, acento #E8632A y botón #C2410C. Usa la cabecera Liquid Glass existente de Biblioteca (sin tocarla), Literata, Space Grotesk, IBM Plex Mono. Adaptación explícita de `.sim-strip`, `.q-card`, `.q-num-badge`, `.qbtn`, `.expl-card`, `.ej-paso` y `.vf-shell .viz-box/.param-row`. No hay nuevos colores de marca. En gris solo se aclaran dos textos puntuales sobre capas para AA: pin activo y título de error; se conservan los tokens originales. Las fórmulas usan **KaTeX 0.16.9**, la misma versión exacta de main, MIT; JS oficial y CSS con fuentes WOFF2 locales (sin CDN). JS SRI coincide con main; el CSS fue reducido solo a URLs WOFF2. Se conserva su LICENSE.

## QA reproducible

- `python build_page.py` genera HTML y traducciones. `python verify.py` comprueba los cuatro modelos V2: 13.562 combinaciones, 93.284 comparaciones. `python verify-advanced.py` (Node, SymPy y NumPy): 43.936 combinaciones nuevas, 336.220 verificaciones independientes; se comprueban 64 falsos denominadores cero, 1.632 casos resonantes y 444 autovalores dobles. Identidades simbólicas de primitiva, derivada, integración impropia, solución y condición inicial de EDO; autovalores por eigvalsh independiente. Los totales son 57.498 combinaciones de entrada y 429.504 comparaciones; incluyen valores ajustados al dominio.
- Compatibilidad: `node verify-compatibility.cjs /ruta/a/V2/math.js`, 13.562 entradas V2 devuelven exactamente los mismos objetos y descriptores que el commit anterior; las cuatro funciones renderizadoras V2 son byte a byte idénticas. Misma paleta original y KaTeX local, estado previo preservado.
- `CHROMIUM=/ruta/chromium AXE=/ruta/axe.min.js FONT_PACKAGES=/ruta/@fontsource node test-browser.cjs`. Chromium 158: 7.180 aserciones, 24 configuraciones (320/390/1366 × cuatro temas × ES/EN), 24 escaneos axe A/AA sin infracciones. Ocho modelos, los 16 errores, casos degenerados y resonancia, cambio de idioma, entradas exactas, drag ratón/táctil CDP, dos bloques, deep links, revelar y restablecer, movimiento reducido, KaTeX sin errores, paleta/botón computados. Dos pruebas existentes de Biblioteca aprobadas.
- Vista privada: acceso desde hub, nuevo bloque, enlace directo EDO, Lagrange, Discretas y Álgebra, KaTeX y fuentes locales, sin solicitudes externas ni fallas de carga. No se envían datos ni respuestas; acceso libre original sin cuenta, Pro, telemetría ni backend.
- No probado: suite raíz completa (checkout parcial), móvil físico, Safari/Firefox, lector de pantalla, WCAG manual completa, service worker/caché, autenticación y producción. Se conserva reporte de pruebas y capturas de versión 3. V2 recuperable en el commit `35ce94dd7dca1ce3c599b22c27de56544a74cce6`; V1 en `7ccb820103ba1d27632e58785d2816606c21d855`.

## Integración

Solo `/biblioteca/calculo-visual/`, mismo PR #46 en borrador. Sin modificar root, menú, Biblioteca existente, sitemap, SW, pagos ni Supabase. Claude coordina el enlace bilingüe, sitemap y caché al aprobar los PR. Reversa: revertir el commit V3 dentro de la rama para recuperar V2, o cerrar el PR; si llega a integrarse, revertir por PR, nunca resetear main.
