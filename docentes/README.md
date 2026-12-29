# Taller de actividades docentes · MathUNAL

Módulo autónomo del paso 6.4 de la hoja de ruta acordada en [PR #21](https://github.com/lgarciaal10/mathunal/pull/21), adaptado de la V27. Se integra solamente en `docentes/`. Generación determinista (semilla), filtros por área/nivel, parámetros editables, 12 plantillas originales MathUNAL para cinco áreas, clave docente y hoja estudiantil separadas, HTML/impresión, práctica con enlace local, borrador de contribución y exportación JSON.

## Uso y alcance

- Visita `/docentes/`. No requiere registro ni hace consultas al servidor; las preferencias existentes de tema e idioma (`mu-theme`, `mu-lang`) solo se leen y se cambian a solicitud de la persona. Los borradores de este módulo se guardan en el navegador.
- El enlace de actividad codifica exclusivamente identificadores de plantillas y parámetros numéricos validados. No envía datos a un servidor ni crea grupos.
- El descriptor y los ejercicios son intencionalmente públicos: no es un examen seguro. El archivo de estudiantes no incluye respuestas; el de clave sí.
- Se conserva la nomenclatura de almacenamiento local de V27, sin acceder a datos de cuentas o progreso de otros módulos. Las contribuciones se guardan/exportan localmente, no se envían; el filtro de datos personales no garantiza anonimato.
- Los enlaces apuntan a rutas existentes en main: `/`, `/#formulas`, `/#simulacros`, `/#diagnostico`, `/biblioteca/`. No se usa `/v11.html`, ni el encabezado privado, ni módulos aún no publicados. El acceso desde la portada lo añadirá Claude cuando Luis apruebe el módulo.
- El duplicado de taller docente identificado en la auditoría era el taller del `index.html` de V27, no una ruta ya publicada en main b598a28. No se ha portado dicho taller duplicado.

## Pruebas reproducibles

Desde la raíz de una copia del repositorio:

```sh
node docentes/tests.cjs
# Instalar jsdom 26.1.0 en un directorio temporal, no modificar el repo
NODE_PATH=/ruta/al/node_modules node docentes/browser-smoke.cjs
node --check docentes/model.js
node --check docentes/workspace.js
node --check docentes/identity.js
node --check docentes/locale.js
```

Las pruebas del modelo cubren el descriptor estricto, importación y exportación de códigos, tolerancia de 3 decimales, contribuciones, casos numéricos y 7.200 escenarios (600 por plantilla) recalculados con fórmulas independientes, comprobando coincidencia ES/EN; no son 7.200 ejercicios distintos. El smoke DOM prueba los dos idiomas y cuatro temas, generación, edición, vistas de hoja, calificación, apertura con hash y preferencia de tema. Intercepta todo acceso a red salvo los archivos del módulo, no llama servicios reales.

No implica verificación física de impresión, compatibilidad con todos los navegadores, entrega real de archivos al sistema, dispositivo físico ni prueba con cuentas, pagos o backend. Los módulos nuevos se validan por carpeta; no se cambia portada, servicio de caché, backend ni documentos compartidos. Los textos de controles, plantillas y pasos se presentan en ambos idiomas; nombres/códigos del archivo JSON exportado permanecen estables y los mensajes de validación nativos dependen del navegador.

Reversa: cerrar este PR en borrador o, después de una fusión autorizada, revertir exclusivamente su commit. Claude retirará su eventual enlace de entrada en un PR separado. No hay migraciones.

## Revisión de Claude (27 dic. 2026)

- La variante mezcla las plantillas elegibles mediante Fisher–Yates con la semilla. Conserva reproducibilidad para la misma configuración y evita repetir plantilla hasta completar un ciclo. Las semillas 1–35 (todas las áreas, ambos niveles y seis ejercicios) dieron 35 conjuntos diferentes y 35 órdenes distintos. Un enlace de la revisión anterior sigue abriendo los identificadores y parámetros concretos de su descriptor versión 1; se probó un enlace completo generado con `8c2459a`, no un enlace creado con el algoritmo nuevo.
- Los cocientes y la media/varianza muestran `=` si el decimal presentado (hasta seis posiciones) es exacto y `≈` solo si está redondeado. La comparación es aritmética entera sobre el denominador reducido, también en inglés. Ej.: `3/3 = 1`, `1/3 ≈ 0,333333`.
- La página tiene URL canónica y Open Graph de `https://mathunal.com/docentes/`, igual estructura que biblioteca. Todos sus cuatro JS y dos CSS propios ahora incluyen `?v=1`. Al modificar un asset, incrementar su versión en el HTML (y mantener referencias internas coherentes) para no mezclar JS/CSS anterior con HTML nuevo en caché.
- Resultado: 23 grupos del modelo y 8 recorridos DOM (ambos idiomas × cuatro temas), ampliados con variantes, enlace/hash de legado y símbolos de exactitud; sin consultas de red externas. No se probó ni modificó el service worker de producción, no se verificó actualización en una caché real, ni se publicó el módulo. Se requiere revisión visual final tras esta corrección, así como las comprobaciones físicas y de otros navegadores ya descritas.


## Ampliación educativa – fase 3 (29 dic. 2026)

Sobre main `3cedd0e36cdc4c6110df9b0030c549482c3d3c8b`, exclusivamente este módulo. El catálogo pasa de 12 a **28 familias originales**; cada enunciado tiene datos acotados, un único resultado numérico, unidad (si aplica), ≥2 pasos y versiones ES/EN:

| Área | Nuevas familias |
|---|---|
| Matemáticas | Discriminante, suma aritmética, integral definida lineal |
| Estadística | Mediana, extracción sin reemplazo, puntuación z |
| Física | Movimiento acelerado, circuito serie, energía eléctrica, calor sensible |
| Química | Dilución, presión ideal, porcentaje en masa |
| Materiales | Módulo de Young, dilatación libre, masa de una placa |

Las constantes y supuestos están en el enunciado cuando se requieren (p. ej. gas ideal, temperatura absoluta, calor específico constante, sin cambio de fase, expansión libre, elasticidad lineal). Se usa la misma regla de 3 decimales en la práctica; los resultados calculados conservan la precisión y los pasos distinguen igualdad/aproximación. El material es educativo y no se presenta como validación de diseño ni ensayo físico.

- **Catálogos** ampliado y clásico: el primero incluye las 28 familias, el segundo conserva la selección de 12 y las semillas de la versión anterior. Los descriptores v1, IDs y sus rangos previos siguen sin cambios. El catálogo es una entrada del generador, no una modificación del enlace ni una nueva persistencia. Las hojas ya guardadas y enlaces anteriores vuelven a abrir por sus datos exactos. La ampliada evita filas idénticas incluso cuando se requieren varios ciclos de familias. Las guías permiten de 1 a 16 ejercicios.
- **Selección y hoja:** se muestra disponibilidad por filtros, las plantillas editables se agrupan por área y nivel, y se puede elegir 1/3/5 líneas de procedimiento. Nombre y fecha son espacios para diligenciar a mano, no campos de datos. El código de cotejo de ocho caracteres ayuda a identificar el par guía/clave; no es un control de seguridad. Imprimir/descargar utiliza la vista seleccionada y separa la respuesta de la hoja de estudiantes. Ctrl+P reconstruye la hoja vigente (o el reto sin respuestas).
- **Identidad:** colores, tipografías, radios, navegación y encabezado permanecen. Solo se añadió una transición corta en la vista modificada y la retroalimentación, con progreso animado y respeto a `prefers-reduced-motion`; navegación por teclado y controles nativos. CSS/JS modificados a v2; canonical/OG y ficheros compartidos intactos.

### Pruebas de la fase

Además de las pruebas anteriores, `node docentes/tests.cjs` ahora comprueba 28 familias × 600 escenarios independientes (16.800 casos, límites incluidos, ambos idiomas), ejemplos analíticos de las 16 nuevas familias, semillas, descriptores y 2000 guías ampliadas sin filas duplicadas. No significa 16.800 ejercicios únicos. Comparación temporal adicional de 2550 configuraciones/semillas clásicas con el modelo de main exacto: descriptor idéntico. Se conservó la prueba de enlace completo anterior. `browser-smoke.cjs` cubre la selección ampliada, edición, referencia de cotejo y separación de impresión.

Prueba Chromium local y reproducible: `NODE_PATH=/ruta/dependencias node docentes/browser-expansion.cjs` (Playwright + Chromium y axe-core 4.10.3). Si el navegador no es el de Playwright se puede indicar `CHROMIUM_PATH=/ruta/chromium`; `DOCENTES_CAPTURE_DIR` opcional para capturas/PDF fuera del repo. La prueba recorre 320, 390 y 1366 px × cuatro temas × ES/EN; abre guías, cambia filtros y espacio, descarga archivos HTML reales, comprueba que la guía no contenga claves, imprime, califica un reto, verifica el progreso accesible, teclado y movimiento reducido. Las fuentes ya presentes en main en `malla/fuentes` se sirven localmente durante QA; ningún archivo de malla se modifica. Todas las solicitudes externas están bloqueadas.

### Pendientes y reversa

No se probó Safari, Firefox, teclado/lector físico, celular físico, impresora real, importación externa, CDN/Google Fonts en red, caché/SW ni producción. No se usan cuentas, servidor, tracking, Pro ni pagos. No fusionar hasta revisión de Luis y Claude: las pruebas compartidas y ajuste de caché pertenecen a sus turnos. Revertir únicamente el commit/PR de este módulo, no reemplazar index.html raíz ni resetear main. Las versiones de guías que incluyen nuevas plantillas no las entiende un cliente antiguo; mantener desplegadas las versiones de activos coherentes y no retroceder el formato de enlaces sin advertirlo.

## Continuidad entre módulos — 29 dic. 2026

- `/docentes/?plantilla=<id>` acepta exclusivamente un ID existente del catálogo. Si la consulta es inválida, repetida o contiene una actividad compartida `#g=...`, no se aplica. La actividad compartida mantiene prioridad, incluso cuando el parámetro sugiere otra plantilla.
- La sugerencia contextual solo se muestra; no altera guía guardada, selección ni almacenamiento. **Crear guía de este tema** genera explícitamente un ejercicio con parámetros centrales ajustables. El mismo mecanismo de Deshacer recupera el descriptor anterior y su almacenamiento. **Ahora no** descarta sin cambios. El parámetro transitorio se elimina sin cambiar la ruta ni parámetros ajenos.
- Dentro de cada ejercicio editable, y solo para coincidencias temáticas verificadas, hay enlaces a rutas (`?tema=<id>#rutas`) o laboratorios (`?modelo=<id>&nivel=<0|1|2>`). Son recursos relacionados, no equivalencias de preguntas. No aparecen en guía, clave, impresión ni descargas. Los destinos ya existen: si todavía no se instala su PR de soporte contextual, abrirán el módulo normal sin garantizar selección de tema/modelo.
- 21 asociaciones con rutas y nueve con laboratorios; no se inventan destinos. Los activos locales modificados suben a v3, sin cambios en archivos compartidos.
- `browser-context.cjs` comprueba en Chromium la prioridad de actividad compartida, rechazo de parámetros malformados, persistencia y undo, selección explícita con teclado, enlaces exactos, ausencia en hojas impresas, movimiento reducido, ES/EN y cuatro temas en 320/1366 px. Es reproducible con las mismas dependencias y variables de entorno descritas arriba.

Reversa de esta revisión contextual: revertir únicamente su commit; se conservan las 28 plantillas y formatos de la fase 3. La coordinación y el despliegue de los tres PR se deciden conjuntamente; no se fusiona ni publica aquí.

### Llegada contextual accesible

Con una invitación de plantilla válida, el módulo lleva el foco al título de la sugerencia una sola vez y lo sitúa bajo el menú fijo (desplazamiento instantáneo, también en movimiento reducido). Espera brevemente el layout/fuentes; si la persona empieza a interactuar, cambia URL o ya enfoca otro control, no roba foco ni desplaza. No confirma la sugerencia, no guarda ni modifica la guía. Un enlace inválido, repetido o de actividad `#g=` no salta. `browser-context.cjs` verifica la sugerencia completamente visible, el foco, persistencia, ausencia de salto para casos inválidos y una cancelación anticipada simulada. Activos de interfaz v4. Reversa: revertir solo este ajuste contextual de llegada.
