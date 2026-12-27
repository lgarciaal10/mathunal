# Rutas de aprendizaje · MathUNAL

Módulo estático autónomo (HTML, CSS, JS), preparado para revisión del paso 6.3 de la hoja de ruta del PR #21. Base de trabajo: `b598a2836188f76fbff6c8925834c9ae8db457d9`. Material original MathUNAL de libre práctica, no copia de parciales ni banco de soluciones Pro.

## Qué incluye

- 12 rutas introductorias, 36 preguntas con cuatro opciones y explicación por opción. Filtros por nivel, materia, texto y tema exacto (`?tema=un-cal#rutas`). El banco vive una única vez, en `bank.js`; las dos copias de V27 en la portada no se importan.
- Reto diario y repasos espaciados orientativos, calendario personal por minutos disponibles y fecha del examen, avance por tema, historial, pausa y reanudación. Sin promesas de nota, sin contabilizar días sin estudio como fallas.
- Persistencia únicamente local en `mathunal-learning-routes:v1`. No es progreso de una cuenta: otras personas del mismo navegador podrían verlo. No existe sincronización ni acceso a servidor. No se importan datos de otra clave de progreso.
- Identidad del sitio de base: fondos, tarjetas, acento, Literata, Space Grotesk, IBM Plex Mono; cuatro temas (azul oscuro, gris, negro OLED y claro), preferencia `mu-theme`, navegación y reducción de movimiento. CSS/JS propios; no usa archivos de la vista privada.
- Vínculos al sitio real: `/#home`, `/#formulas`, `/#simulacros`, `/#diagnostico`, `/#materias`, `/#promedio`, `/#calendario`, `/biblioteca/`; Cálculo Diferencial (`/#materia?s=1000004`), Integral (`/#materia?s=1000005`) y Álgebra Lineal (`/#materia?s=1000006`). Códigos contrastados con `main`. No hay referencias a `/v11.html`, `/experiencia/` ni a módulos aún sin integrar.
- Las fuentes ICFES permanecen como enlaces externos, consultados en la revisión original de diciembre. No se copian sus preguntas oficiales y no se promete que su material esté actualizado.

## Pruebas reproducibles

Desde la raíz del repositorio:

```sh
node rutas-aprendizaje/bank.test.cjs
node rutas-aprendizaje/planner.test.cjs
# Para la siguiente prueba, instala jsdom 26.1.0 fuera del repositorio
# y ejecuta con NODE_PATH apuntando a ese node_modules:
NODE_PATH=/ruta/temporal/node_modules node rutas-aprendizaje/smoke.test.cjs
```

- 57 grupos de pruebas de banco/repaso, incluidas las 36 claves comprobadas con operaciones y razonamientos independientes en `bank.test.cjs`.
- 27 de planificación: fechas de Colombia y año nuevo, capacidad, tareas únicas y revisiones, normalización, persistencia de pausa y progreso.
- 5 grupos de DOM (jsdom 26.1.0; no sustituye navegador): carga, los cuatro temas, respeto a `mu-lang`, filtro y respuesta, reanudación sin duplicar intento y plan real.
- Chromium de escritorio (1363 px): diagnóstico/plan de Cálculo Diferencial, reanudación, respuesta de derivada y progreso 2/3 comprobados; sin desborde ni errores del módulo; fondo rgb(6,11,30), título Literata. A 390 px en iframe Chromium, ancho de contenido y ancho disponible = 375 px (barra de 15 px): sin desborde horizontal. Capturas visuales revisadas en la herramienta, sin archivo exportable para adjuntar.
- Regresión de base: los seis archivos de `tests/` de `main` pasan con jsdom 26.1.0 (sin llamadas reales de red). No se alteran.

## Limitaciones

El contenido y la interfaz están en español; está pendiente una traducción completa a inglés (no se altera la preferencia de idioma del sitio). Las fuentes externas no se volvieron a consultar en esta integración. No se midió contraste de todos los componentes ni se probaron teléfono físico, emulación real de dispositivo, Safari, Firefox o impresión. No se probó sincronización ni pagos: no forman parte del módulo.

## Integración y reversa

No necesita otro PR del paso 6. Una vez aprobado, Claude incorporará los enlaces desde la portada y, cuando corresponda, el sitemap y su revisión de caché/PWA. No hay cambios propuestos fuera de `rutas-aprendizaje/`. Si se integrara y fuera necesario volver atrás, revertir el commit/merge de este PR y retirar su enlace desde la portada en un PR de Claude; no hace falta migración ni reversa de base de datos.
