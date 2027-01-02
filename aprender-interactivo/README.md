# Práctica interactiva · MathUNAL

Paso 6.2 de la hoja de ruta propuesta en el PR 21; extracción independiente del laboratorio V27, basada en `main` `b598a2836188f76fbff6c8925834c9ae8db457d9`. Solo se agrega esta carpeta. **No se ha conectado ni publicado el módulo.** No hay cambios en portada, caché, datos de cuentas ni pagos.

## Uso

Abrir `/aprender-interactivo/` desde un servidor HTTP que sirva el repositorio. Elegir una de cinco áreas y tres niveles, ajustar los datos con deslizadores o valores exactos, resolver, usar hasta tres pistas y comprobar el resultado. Se trata de ejercicios originales MathUNAL, no de parciales oficiales. Hay textos y ejercicios ES/EN (idioma en ⚙, leído desde la preferencia `mu-lang`), cuatro temas originales y movimiento reducido respetado. El historial local guarda como máximo 300 ejercicios distintos, sin sincronización. No se utiliza para calificaciones ni se vincula a una cuenta.

### Precisión numérica

En V27 se comparaba con ±0,005 sin tener en cuenta la escala; la primera versión de este PR corrigió ese error, pero el redondeo doble rechazaba algunas respuestas con mayor precisión. La corrección de revisión del 27 de diciembre aplica estas reglas:

- Si el resultado es un entero (incluido cero), se pide y comprueba el valor exacto.
- Para resultados no enteros, se piden **cuatro cifras significativas**: `3 - floor(log10(abs(respuesta)))` determina el número de decimales (o la potencia de diez de redondeo si es negativo). La instrucción y el resultado mostrado indican la precisión solicitada.
- La respuesta se compara con el valor matemático sin redondear: la diferencia absoluta debe ser menor o igual a media unidad del último decimal pedido, más un margen exclusivamente para ruido de coma flotante. No se redondea la entrada. Se acepta mayor precisión dentro de ese intervalo, incluidas las mitades.
- Coma, punto decimal y notación científica son válidos (sin separadores de miles ni unidades). Se rechazan entradas vacías, ambiguas y no finitas.

Ejemplos: 42,06476 requiere dos decimales y acepta 42,065; 1188,81 µε requiere cero decimales y acepta 1188,8 y 1189; 0,025 mol/L se muestra como 0,02500 y rechaza 0,025125 (error de 0,5 %); 5 s exactos no acepta 5,004.

### Metadatos y caché

La página incluye canonical https://mathunal.com/aprender-interactivo/ y etiquetas Open Graph acordes a la biblioteca publicada. Los CSS y JS locales se solicitan actualmente con `?v=1`. Aumentar el número de versión de cada activo cuando se modifique en una entrega futura para que una copia del HTML nueva no solicite un activo antiguo en caché. No se cambia el service worker del sitio desde esta carpeta.

## Reproducción de las verificaciones

```sh
node aprender-interactivo/test.cjs
# En entorno aislado con jsdom@26.1.0 en NODE_PATH:
node aprender-interactivo/test-dom.cjs
```

- 26 grupos de pruebas de cálculo/estado y metadatos. Incluyen 6.000 escenarios (400 semillas por cada una de las 15 familias), contrastados con expresiones independientes (con conversiones SI en materiales y química): 4.130 no enteros y 1.870 enteros. 24.780 entradas de 5, 6 o 7 cifras se prueban con ambos separadores decimales; también se prueba redondeo independiente a 4 cifras y se rechazan desviaciones de ±0,5 % y ±20 % en todos los resultados no nulos. Regresiones 42,06476 y 1188,81, cero, mitades, unidades, historial y versionado.
- 8 grupos DOM (ES/EN × cuatro temas, 15 familias y una dilución específica por grupo), sin red ni cuentas: 128 recorridos de generación, pistas, comprobación, resultado mostrado, persistencia y vínculos autorizados.
- La revisión coordinada también ejecutó las seis regresiones del main actual (5eee6e5), con jsdom@26.1.0; todas pasan, sin rebasar esta rama.
- Los enlaces solo apuntan a la propia carpeta y rutas existentes en main: inicio, fórmulas, simulacros, diagnóstico, biblioteca, materias, promedio y calendario. No depende de rutas de otros módulos aún no aprobados.

## Integración y reversa

Claude añadirá el acceso desde la portada si Luis aprueba esta carpeta; ningún cambio a archivos raíz es parte de este PR. No se activa ninguna implementación de cuentas o pagos. Si se integra y hay que revertir, retirar esta carpeta por PR y pedir a Claude que deshaga su enlace de portada y actualice la caché, si llegó a crearlos.

No hay pruebas en teléfono físico, Safari o Firefox, ni pruebas de sincronización, transacciones o producción. No se incluye contenido Pro. No se publica automáticamente al abrir el PR.

## Fase 2 — Laboratorios ampliados (29-dic-2026)

Sobre main `3cedd0e36cdc4c6110df9b0030c549482c3d3c8b`, se amplía el módulo ya integrado; esta revisión entra por un PR en borrador, no por publicación automática. Se conservan los cinco modelos originales y sus 15 retos, el historial local `mu-interactive-v26`, el cálculo de precisión de cuatro cifras significativas y enteros exactos, la estética de MathUNAL y las preferencias compartidas. No hay cambios en otros módulos.

### Diez modelos adicionales / 30 variantes didácticas

| Área | Modelo | Inicio / intermedio / avanzado |
|---|---|---|
| Matemáticas | Rectas y cambio acumulado | valor / incremento / integral |
| Matemáticas | Crecimiento compuesto | factor / cantidad final / aumento |
| Física | Aceleración constante | velocidad / desplazamiento / velocidad media |
| Física | Circuito resistivo ideal | corriente / potencia / energía |
| Estadística | Probabilidad normal | área central / cola superior / número esperado |
| Estadística | Ensayos binomiales | esperanza / varianza / probabilidad puntual |
| Química | Gas ideal monoatómico | presión / energía interna / expansión isotérmica |
| Química | Calor sensible | calor / capacidad calorífica / enfriamiento con signo |
| Materiales | Dilatación libre | cambio de longitud / longitud final / variación volumétrica aproximada |
| Materiales | Densidad y porosidad | densidad aparente seca / masa / volumen de vacíos |

En cada nuevo modelo se puede ajustar la entrada con un deslizador o un campo numérico exacto. El reto, gráfico con unidades y explicación se recalculan desde los datos. La guía progresiva no proporciona el resultado antes de pedirlo; el valor numérico del recorrido se habilita al cerrar el intento. El recorrido gráfico es independiente del intento, opcional, tiene reproducción, pausa, reinicio y control manual por teclado o tacto. Se detiene al modificar el modelo, al ocultar la página o al activar la preferencia de movimiento reducido; en ese modo se conserva el control manual. Los modelos son didácticos y no son protocolos de experimentos ni recomendaciones de diseño o seguridad.

`expansion.js` contiene los modelos puros y textos ES/EN, separados del flujo existente. Las variantes nuevas guardan un identificador de concepto junto con área/nivel/parámetros; los IDs anteriores permanecen idénticos. La normal acumula la densidad normal estándar mediante Simpson de 512 intervalos; la binomial es discreta. El modelo de gas fija R = 8,314 kPa·L/(mol·K) y el de dilatación volumétrica explicita la aproximación de deformación pequeña. Los gráficos de crecimiento y binomial marcan períodos/resultados enteros. Las fórmulas y ejemplos son originales de práctica (MathUNAL).

### QA reproducible

```sh
node aprender-interactivo/test.cjs
node aprender-interactivo/test-expansion.cjs
# Dependencias fuera del repo: jsdom@26.1.0, playwright-core, axe-core@4.10.3
NODE_PATH=/ruta/temporal/node_modules node aprender-interactivo/test-dom.cjs
CHROMIUM=/ruta/chromium NODE_PATH=/ruta/temporal/node_modules node aprender-interactivo/test-browser.cjs
```

- 26 grupos del motor original y 6.000 escenarios preexistentes. Prueba de versiones corrige el supuesto anterior de cinco activos con v=1 (locale ya estaba en v=2 en main).
- 9.000 escenarios nuevos (10 modelos × 3 niveles × 300 semillas), 109.702 comprobaciones con cálculos independientes, tablas numéricas de Φ, recursión Bernoulli para la binomial, ecuaciones en SI, concordancia de idioma, rechazo de desviaciones de ±0,5 % y ±20 %, restauración de estado e IDs.
- 8 grupos DOM del módulo existente; navegador real verifica 45 variantes por contexto (320, 390 y 1366 px, cuatro temas y ambos idiomas), controles, enunciados, renderizado de SVG, pistas, rechazo/aceptación, persistencia y recorrido. Ocho scans axe en 320 px y una prueba de reproducción/pausa, cambio vivo de prefers-reduced-motion y teclado. Capturas muestran datos ficticios generados durante las pruebas.
- No se prueba Safari/Firefox, dispositivos físicos, lectores de pantalla reales, fuentes externas en red, caché/SW ni producción; no se manejan cuentas ni sincronización. El sitio base y el menú son ajenos a este PR.

Versiones locales: `style.css?v=2`, `expansion.js?v=1`, `core.js?v=2`, `locale.js?v=3`, `app.js?v=2`; `identity.css?v=1` intacto. Canonical y Open Graph intactos. Si Luis autoriza fusionar, Claude revisa actualización de caché/SW; no se añade navegación común ni datos externos. Reversa: revertir por PR exclusivamente el commit de esta ampliación y coordinar la caché; no reset ni push forzado a main.

### Conexión entre módulos (ampliación del mismo PR)

Contrato de entrada: `/aprender-interactivo/?modelo=<id>&nivel=<0|1|2>`. Los IDs admitidos son exactamente `linear`, `growth`, `acceleration`, `ohm`, `normal`, `binomial`, `gas`, `heat`, `expansion` y `pores`. Un parámetro faltante, duplicado o fuera de ese conjunto se ignora. No se introduce un parámetro en el contenido HTML ni en una URL externa. Abrir el enlace no cambia el reto actual ni su historial: aparece una invitación que exige que el usuario elija iniciar. Si ya tiene el mismo modelo y nivel abiertos, continuar conserva el intento exacto (semilla, parámetros, pistas, intentos y resultado). Si elige iniciar otro reto, se advierte qué se sustituye y se conserva todo el historial completado. «Ahora no» descarta la invitación sin modificar el progreso. La invitación está localizada, es operable por teclado y no depende de animaciones.

Los enlaces de salida se limitan a coincidencias pedagógicas reales aprobadas junto con Rutas y Docentes: rutas `es-mat`, `un-edo`, `un-mec`, `un-ele`, `un-normal`, `un-est` (solo esperanza del binomial, nivel 0), `un-termo`, `un-res`, `un-mat` (densidad aparente del modelo de porosidad, nivel 0); plantillas `lin`, `mrua`, `ohm`, `zscore` (estandarización, concepto previo a probabilidad normal), `idealgas`, `sensibleheat` y `thermalexp`. No se inventan plantillas o equivalencias. Los destinos son rutas existentes, así que una versión de la página que aún no reconoce el filtro conserva su navegación normal. La definición de los enlaces permanece en `connections.js`; ninguna URL proviene del texto de la solicitud externa.

Pruebas nuevas:

```sh
node aprender-interactivo/test-connections.cjs
CHROMIUM=/ruta/chromium NODE_PATH=/ruta/temporal/node_modules node aprender-interactivo/test-connections-browser.cjs
```

La primera comprueba las 30 combinaciones válidas de URL, casos de entradas malformadas o duplicadas, coincidencia de reto y enlaces de salida permitidos por nivel. La segunda usa Chromium local con estado ficticio de un reto incompleto e historial previo, recarga, rechazo, aceptación, mismo reto, foco, etiquetas ES/EN, todos los temas, 320 y 1366 px, y apertura real de las 30 URLs. La cabecera, persistencia, motor e identidad se conservan; `connections.js?v=1`, `app.js?v=3`, `style.css?v=3`. Los enlaces de navegación global siguen siendo de Claude; no se cambia SW ni se publica este PR. Para revertir solo esta ampliación, revertir su commit y coordinar caché si se publicó posteriormente.

### Pulido de entrada desde enlace (QA conjunta)

La invitación válida se enfoca por su encabezado una sola vez después de renderizar. Si queda fuera del área visible (incluida la cabecera fija), se desplaza a la vista: sin movimiento animado cuando `prefers-reduced-motion` está activo y con desplazamiento nativo suave en el resto de casos. No acepta por el usuario, no mueve la página si el enlace es inválido o no existe y no vuelve a saltar durante las interacciones. El ajuste tampoco interrumpe a quien ya puso el foco en otro control. Se versionan `app.js?v=4` y `style.css?v=4`.

Prueba específica: `CHROMIUM=/ruta/chromium NODE_PATH=/ruta/temporal/node_modules node aprender-interactivo/test-invitation-view.cjs`, con los cuatro temas y ambos idiomas, 320×650 y 1366×900, preferencia de movimiento reducida y dos recorridos suaves. La captura `invitacion-visible-320-es.jpg` documenta la primera vista sin intervención manual. El estado incompleto anterior permanece intacto.
