# Parcial interactivo universitario de Cálculo · MathUNAL (V6)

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

## V5: ecuaciones vivas con múltiples parámetros
Petición de Luis: manipular varias cosas dentro del mismo desarrollo, no un único interruptor de error. Se conservan los diez problemas y talleres V4 y se insertan **30 ecuaciones vivas**, tres en pasos distintos de cada problema; 135 apariciones de tokens editables ligados a parámetros existentes. Si un coeficiente aparece en varias ecuaciones, todas sus copias se sincronizan. El estudiante puede:

- Arrastrar horizontalmente una cifra (mouse o touch): cambia durante el desplazamiento, antes de soltar, mediante captura de puntero sobre el contenedor estable y coalescencia por animation frame. Se respetan intervalos y pasos existentes; no se modifican las reglas del motor matemático.
- Pulsar la cifra para abrir un editor compacto dentro de la ecuación, escribir el valor exacto, elegir cortes/ε de lista, usar −/+, o las flechas del teclado directamente sobre la ficha. Pulsar el signo lo invierte.
- Ver el resultado local y la comparación antes/ahora del último cambio, con restauración de la instantánea previa (incluye un parámetro dependiente ajustado al dominio, como el corte de la caja). Si cambia parámetros fuera del taller, se invalida la comparación obsoleta.
- Conservar el error seleccionado mientras mueve datos: se recalcula la ruta del error y la gráfica correspondiente. Las otras estaciones, gráfica, resultados y desarrollo correcto quedan sincronizados; los pasos ocultos por el modo estudio no se revelan.
- Abrir el primer paso editable mediante `?tema=implicit&viva=1` o `?tema=ode2&viva=1`, o el botón «Editar ecuaciones en vivo». El salto V4 `taller=1` sigue disponible.

El diseño usa las fichas del control de parámetros original, KaTeX y los mismos tokens; no hay un panel gigante nuevo ni un editor CAS libre. `inline-models.js` es un catálogo declarativo de estaciones/variables; `inline-lab.js` implementa el editor y el arrastre, sin eval, sin red ni datos de usuario.

## Taller dentro del desarrollo
Cada problema tiene un taller ubicado dentro de su paso decisivo (no en un panel separado). En la cónica y la integral cíclica se arrastra realmente un término de un miembro al otro de la igualdad: el signo cambia de manera correcta; se puede probar el signo erróneo, regresar el término o reiniciar. Tocar el mismo término o usar Enter es la alternativa accesible. En los otros ocho, el término matemático es un botón modificable (factor 2, orden de resta, factorial, exponente dominante, factor integrante, signo del determinante, potencia de resonancia y signo del polo repetido). La modificación cambia los valores de la ruta alternativa y la gráfica del error; el desarrollo correcto de referencia se mantiene explícito. El taller muestra una continuación algebraica local calculada, incluidas las situaciones singulares y coincidencias accidentales. En modo estudio no muestra la consecuencia completa hasta revelar todos los pasos. Botón «Ir al paso manipulable» y enlace directo `?tema=implicit&taller=1` o `?tema=ode2&taller=1`; «Ver gráfica actualizada» enlaza con la visualización. No es un editor libre ni un CAS: son transformaciones guiadas, verificables, de los diez modelos. `workshop.js` y `advanced2.js` aislados, diseño y flujo V3 conservados.

Todos los enunciados y desarrollos son originales (MathUNAL), no parciales oficiales ni contenido Pro. Se pueden alterar los parámetros mediante sliders, entradas numéricas y controles de signo; la visualización y el desarrollo se recalculan. Hay arrastre de punto/límite, gráfica fijable en móvil, solución completa o revelación individual de pasos, dos errores seleccionables por modelo, y casos especiales donde un error coincide numéricamente sin validar la regla. No es un CAS ni un sistema de calificación.

## Fidelidad al original, no rediseño

Referencia inspeccionada: [index.html de main 3cedd0e](https://github.com/lgarciaal10/mathunal/blob/3cedd0e36cdc4c6110df9b0030c549482c3d3c8b/index.html) (blob 537e0e330e53258f7ebc65e94d437b43f10e1625). `original-tokens.css` extrae con ámbito propio los valores exactos de `:root` y los cuatro temas, incl. Azul #060B1E, tarjeta #0E1D3C, elevada #132648, acento #E8632A y botón #C2410C. Usa la cabecera Liquid Glass existente de Biblioteca (sin tocarla), Literata, Space Grotesk, IBM Plex Mono. Adaptación explícita de `.sim-strip`, `.q-card`, `.q-num-badge`, `.qbtn`, `.expl-card`, `.ej-paso` y `.vf-shell .viz-box/.param-row`. No hay nuevos colores de marca. En gris solo se aclaran dos textos puntuales sobre capas para AA: pin activo y título de error; se conservan los tokens originales. Las fórmulas usan **KaTeX 0.16.9**, la misma versión exacta de main, MIT; JS oficial y CSS con fuentes WOFF2 locales (sin CDN). JS SRI coincide con main; el CSS fue reducido solo a URLs WOFF2. Se conserva su LICENSE.

## QA reproducible

- `python build_page.py` genera HTML e i18n. Los tres verificadores `verify.py`, `verify-advanced.py` y `verify-challenges.py` de V4 siguen válidos porque el motor matemático es byte-idéntico: 86.550 combinaciones de entrada, 578.652 comparaciones independientes. `verify-inline.cjs`: 30 estaciones, 135 apariciones, 495 verificaciones estructurales/de rango en valores iniciales y extremos; 86.550 entradas y 259.650 resultados de estaciones comprobados sin NaN/undefined. Los diez renderizadores previos, talleres, tokens y vendor KaTeX también byte-idénticos.
- `CHROMIUM=/ruta/chromium AXE=/ruta/axe.min.js FONT_PACKAGES=/ruta/@fontsource node test-browser.cjs`. Chromium 158: 21.880 aserciones aprobadas en 24 configuraciones (320/390/1366 × cuatro temas × ES/EN); 56 escaneos axe A/AA sin infracciones detectadas. Pruebas reales de todos los talleres V4 y los diez modelos, 30 estaciones, valores repetidos sincronizados, edición numérica exacta, signos, selectores, +/- y flechas, arrastre ratón/táctil con valor cambiado **antes de soltar**, comparación y deshacer (restaura incluso dimensión dependiente ajustada al dominio), foco, deep link, estudio, idiomas, 4 temas, KaTeX y movimiento reducido. No desbordamiento de página; expresiones anchas reciben foco accesible. Dos pruebas existentes Biblioteca aprobadas.
- Vista privada conjunta probada: tres bloques, deep link a ecuación viva, edición/deshacer, cambios en la trayectoria de error y gráfica, EDO2, navegación a Discretas y Álgebra, fuentes y KaTeX locales; sin solicitudes externas ni errores. No cuenta, Pro, telemetría ni envío de respuestas.
- No probado: suite raíz completa (checkout parcial), móvil físico, Safari/Firefox, lector de pantalla, WCAG manual completa, service worker/caché, autenticación y producción. Se conserva reporte de pruebas y capturas de versión 5. V4 recuperable en `270a0614c1498b6c41450fcb7184dbce8d26264f`; V3 recuperable en `9e8f1db2dd9c53134843cadffd8dfef22437ee41`; V2 recuperable en el commit `35ce94dd7dca1ce3c599b22c27de56544a74cce6`; V1 en `7ccb820103ba1d27632e58785d2816606c21d855`.

## Integración

Solo `/biblioteca/calculo-visual/`, mismo PR #46 en borrador. Sin modificar root, menú, Biblioteca existente, sitemap, SW, pagos ni Supabase. Claude coordina el enlace bilingüe, sitemap y caché al aprobar los PR. Reversa: revertir el commit V5 dentro de la rama para recuperar V4, o cerrar el PR; si llega a integrarse, revertir por PR, nunca resetear main.

## V6 · Transformaciones algebraicas por arrastre (31/12/2026)

Luis pidió mover entre sí los números y variables de la propia fórmula, no únicamente cambiar parámetros. En el ejemplo de resonancia de segundo orden, la igualdad manipulable sustituye a la presentación estática principal; el desarrollo y las condiciones originales siguen disponibles en «Ver ecuación original y condiciones iniciales».

- **6 estaciones en 5 problemas:** EDO de segundo orden (pasos 3 y 5), derivación implícita (4), fracciones parciales (3), sustitución logarítmica con polo repetido (3), Taylor (3). Conserva las 30 estaciones V5, los diez talleres V4 y los diez problemas completos.
- En la ecuación de la captura: arrastrar el sumando 1 sobre −t cambia el orden; arrastrar el 2 del denominador sobre 2t² reduce la fracción; arrastrar e^t sobre un sumando distribuye; pasarlo al otro miembro divide ambos por la exponencial. Después de distribuir, se pueden trasladar los sumandos (invirtiendo el signo). En Taylor y otras estaciones se combinan términos semejantes; al aislar un producto se puede dividir por su coeficiente no nulo.
- El cambio se ejecuta al soltar, con transición breve (250 ms) y sin volver a solicitar la página. Los destinos válidos aparecen durante el arrastre; toque y teclado permiten seleccionar pieza y destino. Si el movimiento no está definido o no es válido, se explica sin alterar la igualdad. Deshacer o reiniciar recuperan la expresión previa; un parámetro nuevo recalcula la estación desde el modelo.
- Reglas estructuradas de equivalencia, no un CAS de texto arbitrario. Los números se representan como racionales durante la transformación, y los exponentes de base e se combinan. La solución y gráfica originales **no cambian** al realizar una transformación equivalente. Para explorar cambios del problema y errores, siguen disponibles V5 y V4.
- Entrada directa: `/biblioteca/calculo-visual/?tema=ode2&algebra=1`. Otras entradas: `tema=taylor`, `implicit`, `fractions`, `rational`. Conserva los accesos V4/V5. La opción «Mover términos de la ecuación» solo aparece cuando la estación se ha revelado.

### Evidencia V6
- `node verify-algebra.cjs`: 5.370 configuraciones de entrada en seis estaciones, 37.598 movimientos válidos, 128.886 comprobaciones independientes del residuo; 7 reglas representadas. Casos inválidos explícitos adicionalmente verificados. `python verify-algebra.py`: 52 identidades exactas SymPy, verificando que los residuos cambian únicamente por un factor no nulo cuando se divide.
- `CHROMIUM=/ruta/chromium AXE=/ruta/axe.min.js FONTS=/ruta/fuentes node test-algebra-browser.cjs`: Chromium 158, 2.312 aserciones en 24 configuraciones (320/390/1366 × cuatro temas × ES/EN), ocho escaneos axe A/AA sin infracciones detectadas. Gestos reales de ratón y touch CDP, teclado, arrastre de denominador, agrupación, distribución, transposición, división, bloqueo inválido, deshacer, reiniciar, cambio de parámetro, gráfica invariante, modo estudio, sin error de consola/404 ni desbordamiento.
- Regresión V5 rápida: 1.823 aserciones, dos configuraciones y siete escaneos axe; no repetida la matriz V5 completa de 24 configuraciones. Vista previa exacta local: 193 aserciones en dos configuraciones y un escaneo axe. Las dos pruebas Biblioteca raíz disponibles pasan. Se conserva el historial V5.
- No probado: equipo físico, Safari/Firefox, lector de pantalla, WCAG manual, caché/SW, red de producción ni suite raíz completa. No se fusiona. Revertir solo V6 recupera el commit V5 `344aa6bc6ebb1240f30d8203c4ab88942f764af6`. No se cambian otras carpetas, modelos, datos, menú, pagos ni Supabase.
