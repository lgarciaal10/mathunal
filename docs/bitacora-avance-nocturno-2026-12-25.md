# Avance nocturno de MathUNAL — 25 de diciembre de 2026

## Alcance y procedencia
- Base de producción: `90a0d864705bc0d928442321b1f70c73eca29a3d`. El diseño anterior conserva su rama de respaldo del 24 de diciembre.
- Integración por merge de tres vías del conjunto de cambios del PR #19 hasta `654bf5c60d73160a26e4b0bfe890e7c285229fd6`, sin conflicto con la biblioteca nacional. Se mantienen las correcciones de 14 preguntas y sus traducciones, metadatos del catálogo, cronómetro y retroalimentación de simulacros.
- Se excluye el conjunto posterior de cambios de sesión/derechos de Pro de ese PR, que requiere validación de cuentas reales de prueba. No hay cambios a pagos, migraciones, usuarios, Supabase ni Wompi. V7 permanece propuesta aislada.
- En la portada: copy nacional, enlace visible a biblioteca, no se muestra el contador de sesiones como personas ni cifras sociales no confirmadas. Al retirar la pastilla de presencia, su inicializador no hace llamadas periódicas. Identidad, CSS general, animaciones y rutas previas permanecen.
- SEO: descripción, título, Open Graph, Twitter y datos estructurados coherentes con el nuevo alcance; no se afirma indexación ni crecimiento de tráfico.

## Biblioteca nacional
- 48 ejercicios propios: 16 de respuesta resuelta y 32 de selección múltiple. Ocho nuevas preguntas por materia; filtros colegio/universidad, explicación individual, conteo independiente de correctas/incorrectas/omisiones, reinicio e impresión como taller.
- 29 referencias externas de las cuatro materias, más la caja de herramientas de Saber 11° (ICFES). Directorio de 17 instituciones de educación superior. Los enlaces distinguen PDF visible, ficha, temario histórico y permiso de reproducción no confirmado.
- No son parciales oficiales. No se copian libros, preguntas protegidas o PDFs ajenos. No se promete desempeño ni afiliación institucional.
- JS de práctica independiente, sin transmisión de respuestas, sin cuentas/servicios y sin cuota. Las respuestas están en el cliente y no deben considerarse un examen vigilado.
- CSS y script nuevos con URL versionada; se conserva la ruta CSS anterior como respaldo.

## Pruebas
En el código candidato se verificaron estructura de catálogo (365 registros con URL estática, 12 materias, 9 con parciales, 153 parciales con URL), cinco escenarios de cronómetro y siete de retroalimentación. No es auditoría exhaustiva de los 365 PDFs. DOM offline: diagnóstico de seis preguntas, acceso a materia, simulacro ficticio con envío único, segundo intento independiente y selector ES/EN. Sin solicitudes reales de datos ni pagos.
Para la biblioteca: cuatro pruebas DOM, mezcla de resultados, filtros, respuesta visible, impresión invocada/reinicio y conteos de directorio. Impresión física y layouts de todos los tamaños aún no comprobados. Las 32 nuevas claves fueron contrastadas con sus cálculos/definiciones.

Ejecutar:
- `node tests/trust-audit.cjs`
- `node tests/timer-regression.cjs`
- `node tests/result-feedback-regression.cjs`
- `npm install --no-save jsdom@26.1.0` y `node tests/dom-smoke-trust.cjs`
- Pruebas biblioteca: `node tests/biblioteca-quiz.cjs` desde raíz (requiere jsdom; se usa el subdirectorio release si existe en entorno local).

## Pendientes
- Comprobar permisos por PDF original, no solamente URLs. Auditoría académica completa del banco, ampliar con parciales autorizados y nuevas áreas.
- Validación con Supabase Auth y Wompi Sandbox (sin cobros reales), luego plan de despliegue de seguridad.
- Revisar indexación y analítica; no se han añadido rastreadores a biblioteca. Un cambio de métricas requiere la configuración y política de privacidad apropiadas.
- No cerrar ni mezclar automáticamente PRs de Claude. La propuesta visual V6 permanece en vista previa separada.
- Revertir este commit si es necesario, no resetear main: conservar contribuciones posteriores.

## Laboratorio de bolsillo
- Cuatro calculadoras adicionales: movimiento rectilíneo de aceleración constante, estadística descriptiva, molaridad, esfuerzo/deformación nominal. Formularios con ejemplos, unidades, validación, resultados y fórmulas; sin red ni registro.
- 13 escenarios DOM con entradas normales, límites, datos inválidos y reinicio: `node tests/biblioteca-herramientas.cjs` (requiere jsdom).
- No constituye una herramienta de certificación estructural o industrial. Sitemap incluye una página adicional (7 rutas públicas de biblioteca).
