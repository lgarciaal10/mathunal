# Parcial interactivo universitario de Cálculo · MathUNAL (V4)

Revisión pedida por Luis el 30/12/2026: sustituir los cuatro modelos introductorios por problemas de nivel universitario diferentes y conservar el diseño original de MathUNAL. El commit anterior `7ccb820103ba1d27632e58785d2816606c21d855` conserva la primera versión; esta revisión no toca main.

## Diez problemas originales, 60 pasos, 20 errores y 10 talleres dentro del desarrollo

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

Los nuevos gráficos muestran región firmada, integral acumulada, respuesta temporal y función objetivo sobre el círculo (con vista del punto restringido). Tres bloques compactos, avance 1–10 y enlace directo por modelo (`?tema=parts`, `?tema=improper`, `?tema=ode`, `?tema=lagrange`); el estado V2 se conserva, el selector cambia de bloque sin alterar los parámetros previos. `advanced.js` usa exactamente el renderer de la V2. Las expresiones anchas tienen foco y aviso de desplazamiento horizontal.

**Bloque 3 (V4), retos de mayor exigencia:**

9. **EDO de segundo orden con raíz doble:** y″−2ry′+r²y=ce^(bt), dos condiciones iniciales; sustitución y=e^(rt)u, integración doble, resonancia b=r (t²·e^(rt)) y comprobación del operador. Errores: potencia de resonancia/denominador incorrecto o no transformar la segunda condición. En la ruta de error se vuelven a imponer ambas condiciones iniciales y se compara la fuerza obtenida.
10. **Sustitución logarítmica + fracciones parciales con polo repetido:** cambio u=ln x y límites, tres coeficientes, evaluación de raíces, reconstrucción del numerador, primitiva del polo repetido y verificación. Errores: signo de la regla de potencia o signo de C sin reconstruir.

## Taller dentro del desarrollo
Cada problema tiene un taller ubicado dentro de su paso decisivo (no en un panel separado). En la cónica y la integral cíclica se arrastra realmente un término de un miembro al otro de la igualdad: el signo cambia de manera correcta; se puede probar el signo erróneo, regresar el término o reiniciar. Tocar el mismo término o usar Enter es la alternativa accesible. En los otros ocho, el término matemático es un botón modificable (factor 2, orden de resta, factorial, exponente dominante, factor integrante, signo del determinante, potencia de resonancia y signo del polo repetido). La modificación cambia los valores de la ruta alternativa y la gráfica del error; el desarrollo correcto de referencia se mantiene explícito. El taller muestra una continuación algebraica local calculada, incluidas las situaciones singulares y coincidencias accidentales. En modo estudio no muestra la consecuencia completa hasta revelar todos los pasos. Botón «Ir al paso manipulable» y enlace directo `?tema=implicit&taller=1` o `?tema=ode2&taller=1`; «Ver gráfica actualizada» enlaza con la visualización. No es un editor libre ni un CAS: son transformaciones guiadas, verificables, de los diez modelos. `workshop.js` y `advanced2.js` aislados, diseño y flujo V3 conservados.

Todos los enunciados y desarrollos son originales (MathUNAL), no parciales oficiales ni contenido Pro. Se pueden alterar los parámetros mediante sliders, entradas numéricas y controles de signo; la visualización y el desarrollo se recalculan. Hay arrastre de punto/límite, gráfica fijable en móvil, solución completa o revelación individual de pasos, dos errores seleccionables por modelo, y casos especiales donde un error coincide numéricamente sin validar la regla. No es un CAS ni un sistema de calificación.

## Fidelidad al original, no rediseño

Referencia inspeccionada: [index.html de main 3cedd0e](https://github.com/lgarciaal10/mathunal/blob/3cedd0e36cdc4c6110df9b0030c549482c3d3c8b/index.html) (blob 537e0e330e53258f7ebc65e94d437b43f10e1625). `original-tokens.css` extrae con ámbito propio los valores exactos de `:root` y los cuatro temas, incl. Azul #060B1E, tarjeta #0E1D3C, elevada #132648, acento #E8632A y botón #C2410C. Usa la cabecera Liquid Glass existente de Biblioteca (sin tocarla), Literata, Space Grotesk, IBM Plex Mono. Adaptación explícita de `.sim-strip`, `.q-card`, `.q-num-badge`, `.qbtn`, `.expl-card`, `.ej-paso` y `.vf-shell .viz-box/.param-row`. No hay nuevos colores de marca. En gris solo se aclaran dos textos puntuales sobre capas para AA: pin activo y título de error; se conservan los tokens originales. Las fórmulas usan **KaTeX 0.16.9**, la misma versión exacta de main, MIT; JS oficial y CSS con fuentes WOFF2 locales (sin CDN). JS SRI coincide con main; el CSS fue reducido solo a URLs WOFF2. Se conserva su LICENSE.

## QA reproducible

- `python build_page.py` genera HTML y traducciones. `python verify.py` comprueba V2; `python verify-advanced.py` V3; `python verify-challenges.py` V4. Node, SymPy y NumPy. Nuevos retos: 29.052 combinaciones (28.080 EDO2 y 972 racional), 149.148 comparaciones independientes, 3.120 resonancias de raíz doble, 90 coeficientes repetidos nulos y 18 coeficientes simples nulos. Se verifican simbólicamente los dos operadores de la EDO y ambas condiciones iniciales, la identidad de fracciones parciales y su derivada. Total 86.550 entradas (incluye ajustes al dominio), 578.652 comparaciones independientes.
- Compatibilidad: `node verify-compatibility.cjs /ruta/a/V3/math.js`; 57.498 entradas y los ocho descriptores previos devuelven objetos idénticos. Ocho renderizadores previos, tokens y vendor KaTeX byte-idénticos.
- `CHROMIUM=/ruta/chromium AXE=/ruta/axe.min.js FONT_PACKAGES=/ruta/@fontsource node test-browser.cjs`. Chromium 158: 12.192 aserciones finales en 24 configuraciones (320/390/1366 × cuatro temas × ES/EN), 40 escaneos axe A/AA sin infracciones. Prueba de arrastre real ratón y contacto táctil CDP de ambos términos, Enter, toggles de signo/exponente, 10 talleres, 20 rutas erradas, 60 pasos, modo estudio, salto directo, gráfica, idioma y recarga, entrada numérica, movimiento reducido, cuatro temas y paleta, KaTeX. Dos pruebas existentes de Biblioteca aprobadas.
- Vista privada conjunta: tres bloques, enlace directo al taller, movimiento de un término, cambio de signo, EDO2, navegación a Discretas y Álgebra, fuentes y KaTeX locales sin solicitudes externas. No cuenta, Pro, telemetría ni envío de respuestas.
- No probado: suite raíz completa (checkout parcial), móvil físico, Safari/Firefox, lector de pantalla, WCAG manual completa, service worker/caché, autenticación y producción. Se conserva reporte de pruebas y capturas de versión 4. V3 recuperable en `9e8f1db2dd9c53134843cadffd8dfef22437ee41`; V2 recuperable en el commit `35ce94dd7dca1ce3c599b22c27de56544a74cce6`; V1 en `7ccb820103ba1d27632e58785d2816606c21d855`.

## Integración

Solo `/biblioteca/calculo-visual/`, mismo PR #46 en borrador. Sin modificar root, menú, Biblioteca existente, sitemap, SW, pagos ni Supabase. Claude coordina el enlace bilingüe, sitemap y caché al aprobar los PR. Reversa: revertir el commit V4 dentro de la rama para recuperar V3, o cerrar el PR; si llega a integrarse, revertir por PR, nunca resetear main.
