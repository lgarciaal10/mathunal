# Rutas de aprendizaje · MathUNAL

Módulo estático autónomo (HTML, CSS, JS), preparado para revisión del paso 6.3 de la hoja de ruta del PR #21. Base de trabajo: `b598a2836188f76fbff6c8925834c9ae8db457d9`. Material original MathUNAL de libre práctica, no copia de parciales ni banco de soluciones Pro.

## Qué incluye

- 12 rutas introductorias, 36 preguntas con cuatro opciones y explicación por opción. Filtros por nivel, materia, texto y tema exacto (`?tema=un-cal#rutas`). Los enunciados, IDs y claves viven una única vez en `bank.js`; `bank-en.js` aporta únicamente textos ingleses por ID, con el mismo orden de opciones; las dos copias de V27 en la portada no se importan.
- Interfaz completa ES/EN (incluye mensajes, opciones, explicaciones, ayuda, etiquetas accesibles y fechas de Bogotá), con selector de idioma y preferencia global `mu-lang`. Cambiar de idioma no recarga ni altera las respuestas, el plan o una pausa. Cada ejercicio muestra «(MathUNAL)».
- Reto diario y repasos espaciados orientativos, calendario personal por minutos disponibles y fecha del examen, avance por tema, historial, pausa y reanudación. Sin promesas de nota, sin contabilizar días sin estudio como fallas.
- Borrar todo el avance y el plan exige confirmar el alcance: historial, respuestas, errores, repasos, plan y pausa. Cancelar conserva todo. Quitar el plan tiene confirmación separada y conserva historial y respuestas; una pausa asociada a ese plan se quita con él.
- Persistencia únicamente local en `mathunal-learning-routes:v1`. No es progreso de una cuenta: otras personas del mismo navegador podrían verlo. No existe sincronización ni acceso a servidor. No se importan datos de otra clave de progreso.
- Identidad del sitio de base: fondos, tarjetas, acento, Literata, Space Grotesk, IBM Plex Mono; cuatro temas (azul oscuro, gris, negro OLED y claro), preferencia `mu-theme`, navegación y reducción de movimiento. CSS/JS propios; no usa archivos de la vista privada.
- Vínculos al sitio real: `/#home`, `/#formulas`, `/#simulacros`, `/#diagnostico`, `/#materias`, `/#promedio`, `/#calendario`, `/biblioteca/`; Cálculo Diferencial (`/#materia?s=1000004`), Integral (`/#materia?s=1000005`) y Álgebra Lineal (`/#materia?s=1000006`). Códigos contrastados con `main`. No hay referencias a `/v11.html`, `/experiencia/` ni a módulos aún sin integrar.
- Canonical y Open Graph apuntan a `https://mathunal.com/rutas-aprendizaje/`, patrón de la biblioteca pública. Todos los CSS/JS propios se cargan con parámetros de versión: `?v=1` inicialmente; `hub.js` e `i18n.js` pasan a `?v=2` tras el ajuste de búsqueda bilingüe y singular/plural. **Incrementar el parámetro de versión en el HTML en cada cambio publicado de un recurso (incluidos JS de traducción)**, para invalidar caché; no se cambia el service worker aquí.
- Las fuentes ICFES permanecen como enlaces externos, consultados en la revisión original de diciembre. No se copian sus preguntas oficiales y no se promete que su material esté actualizado.

## Pruebas reproducibles

Desde la raíz del repositorio:

```sh
node rutas-aprendizaje/bank.test.cjs
node rutas-aprendizaje/planner.test.cjs
# Para la siguiente prueba, instala jsdom 26.1.0 fuera del repositorio
# y ejecuta con NODE_PATH apuntando a ese node_modules:
NODE_PATH=/ruta/temporal/node_modules node rutas-aprendizaje/smoke.test.cjs
NODE_PATH=/ruta/temporal/node_modules node rutas-aprendizaje/translations.test.cjs
```

- 57 grupos de pruebas de banco/repaso, incluidas las 36 claves comprobadas con operaciones y razonamientos independientes en `bank.test.cjs`.
- 27 de planificación: fechas de Colombia y año nuevo, capacidad, tareas únicas y revisiones, normalización, persistencia de pausa y progreso.
- 5 grupos de DOM (jsdom 26.1.0; no sustituye navegador): carga, los cuatro temas, respeto a `mu-lang`, filtro y respuesta, reanudación sin duplicar intento y plan real.
- 33 grupos nuevos de traducciones y DOM; 24 flujos completos de ruta (36 preguntas × 2 idiomas), con opciones, explicaciones, marca y claves comprobadas en ambos idiomas; cobertura determinista de cadenas y metadatos; idioma en vivo con respuesta pendiente/enviada y resultado; filtros, plan, fuentes, fechas, ARIA y cancelación/confirmación de borrados. Total **122 grupos**.
- Verificación de la primera revisión del PR: Chromium de escritorio (1363 px): diagnóstico/plan de Cálculo Diferencial, reanudación, respuesta de derivada y progreso 2/3 comprobados; sin desborde ni errores del módulo; fondo rgb(6,11,30), título Literata. A 390 px en iframe Chromium, ancho de contenido y ancho disponible = 375 px (barra de 15 px): sin desborde horizontal. Capturas visuales revisadas en la herramienta, sin archivo exportable para adjuntar. Revisión actualizada en Chromium: EN mostró la lista y un plan existente con avance 2/3; al retomar una derivada ya respondida, la pregunta y la retroalimentación estaban en inglés con (MathUNAL). Cambiar a ES conservó exactamente la respuesta y 2/3. Cancelar el borrado conservó plan y avance; confirmar eliminó los datos ficticios y el plan ya no apareció. A 390 px nominales, en ambos idiomas, ancho de contenido y disponible de 375 px, sin desborde ni errores de consola del módulo; preferencia de idioma compartida y persistida.
- Regresión de base: los seis archivos de `tests/` de `main` pasan con jsdom 26.1.0 también al revisar `5eee6e5` (sin llamadas reales de red). No se alteran.

## Limitaciones

Los textos propios están disponibles íntegramente en español e inglés; la fecha nativa del sistema y los mensajes de validación del propio navegador pueden seguir el idioma del navegador. Los títulos personales se conservan tal como los escribe el usuario, y los enlaces externos ICFES permanecen en su idioma de origen. Las fuentes externas no se volvieron a consultar en esta integración. No se midió contraste de todos los componentes ni se probaron teléfono físico, emulación real de dispositivo, Safari, Firefox o impresión. No se probó sincronización ni pagos: no forman parte del módulo.

## Integración y reversa

No necesita otro PR del paso 6. Una vez aprobado, Claude incorporará los enlaces desde la portada y, cuando corresponda, el sitemap y su revisión de caché/PWA. No hay cambios propuestos fuera de `rutas-aprendizaje/`. Si se integrara y fuera necesario volver atrás, revertir el commit/merge de este PR y retirar su enlace desde la portada en un PR de Claude; no hace falta migración ni reversa de base de datos.
