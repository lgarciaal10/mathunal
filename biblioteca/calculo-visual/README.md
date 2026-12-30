# Parcial visual de Cálculo · MathUNAL

Piloto original de cuatro problemas gratuitos, no parciales oficiales ni contenido Pro. El estudiante modifica datos y signos, observa la transformación geométrica, el resultado y tres pasos razonados que se recalculan. La comparación del error se abre de forma voluntaria y no altera la solución correcta.

1. Derivada: regla de la cadena, tangente verdadera y pendiente errónea por omitir el factor interior. Mover el punto, factor y signo.
2. Optimización: perímetro fijo y máximo del rectángulo, dimensiones a escala, derivada correcta/incorrecta (−2x frente a +2x).
3. Integral: recta con orientación modificable, regiones por encima/debajo del eje, integral con signo y área geométrica por tramos.
4. Límite: cambiar x²−a² a x²+a² cambia un hueco con límite finito por una asíntota vertical. Acercamiento por ambos lados y valores fuera de escala informados textualmente.

La gráfica naranja se manipula por ratón o tacto y todos los controles tienen alternativas de teclado. En pantallas móviles de suficiente altura puede fijarse la gráfica mientras se cambian los parámetros; se puede desfijar. Transiciones breves y cancelables por reducción de movimiento. Textos y controles ES/EN, cuatro temas, identidad de Biblioteca. Estado local aislado en `mu-calculo-visual:v1`, sin cuenta, red, telemetría, datos personales, credenciales ni backend.

## Reproducibilidad

`python build_page.py` genera HTML e i18n a partir de la cabecera de Biblioteca; `python verify.py` necesita Node y SymPy. `python generate_og.py` necesita Pillow/fontTools/Brotli y `FONT_PACKAGES` con @fontsource OFL. Chromium: `CHROMIUM=/ruta/chromium AXE=/ruta/axe.min.js FONT_PACKAGES=/ruta/@fontsource node test-browser.cjs`. `WIDTH=320` ejecuta ocho combinaciones; sin WIDTH, 24.

## QA

- 1.598 combinaciones de entrada (incluye valores ajustados al perímetro) (544 derivadas, 648 optimización, 374 área, 32 límites); 6.618 comparaciones independientes, más ocho pares de límites simbólicos laterales.
- 1.952 aserciones en Chromium 158, 24 configuraciones (320/390/1366 × cuatro temas × ES/EN), 16 escaneos axe A/AA sin infracciones. Interfaz real: tecla de flecha, botones de signo, drag táctil CDP y ratón, cambio de idioma, persistencia/reset aislado, fijar/desfijar, comparación de error, cambio en vivo de reduced motion, ausencia de desbordamiento y error JS/asset.
- Dos pruebas de Biblioteca ya existentes aprobadas. Vista privada combinada: entrada desde hub, enlace traducido, cambio de signo, Discretas y Álgebra aún accesibles, fuentes locales, sin solicitudes externas.
- No comprobado: Safari/Firefox, móvil físico, lector de pantalla manual, WCAG manual completa, suite raíz completa (checkout parcial), SW/caché, entorno de producción, Auth/Pro/pagos. No es solucionador algebraico general: cuatro modelos paramétricos controlados.

## Integración

PR aislado en `/biblioteca/calculo-visual/`, desde main, sin editar Biblioteca existente, raíz, pagos, Supabase, SW, sitemap, ni ramas de Claude. Si Luis aprueba, Claude añade enlace bilingüe al hub tras resolver #43/#44/#45, y luego sitemap/caché. Se puede reutilizar el patrón de cuatro componentes (modelo puro, solución, gráfico y error) en otros temas, sin publicar soluciones Pro. Reversa: cerrar este borrador; tras integración, revertir por PR y retirar enlaces. Nunca fusionar o desplegar main automáticamente.
