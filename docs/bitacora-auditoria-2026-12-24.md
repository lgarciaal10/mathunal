# Bitácora de ingeniería — MathUNAL · 2026-12-24

Autor de la solicitud: Luis García. Revisión técnica: Dot (OpenAI). Trabajo aislado para revisión conjunta con Luis y Claude. **No fusionado ni publicado en producción.**

## Base y alcance
- Base: `0450ecfb66df7afbf0ea9c017470e0900bef22e3` (incluye la corrección de la descarga .ics ya pública).
- Rama: `dot/auditoria-confianza-2026-12-24`.
- No se cambia el nombre, identidad, navegación general, precios, datos académicos, reglas de compra, cuentas ni políticas de base de datos.
- Esta es la fase de confianza y exactitud, no el rediseño nacional.

## Cambios y comprobaciones
| Área | Cambio | Comprobación |
|---|---|---|
| Banco de preguntas | 14 preguntas corregidas (42 campos), incluyendo distractores equivalentes, respuestas, enunciados y explicaciones. 17 nuevas claves de traducción en inglés. | Revisión inicial de 245 entradas de 30 exámenes EXAMS: 160 de selección, 23 numéricas verificadas individualmente, 62 abiertas revisadas por extractos. No constituye validación matemática exhaustiva de todos los pasos. Adicionalmente 644 entradas SIM_NEW pasaron chequeo estructural, no auditoría matemática. |
| Catálogo y estadísticas | Cuenta recursos con URL, conserva registros sin enlace en la fuente pero los oculta del listado; unifica totales en portada y detalle de materia. Agrupación por nombre, tipo y semestre para evitar reemplazar parciales homónimos de distintos períodos. Retira cifra histórica de tráfico del hero, reemplazada por simulacros. | Fixture local de 380 registros: 365 con URL, 15 sin enlace; 12 materias con material enlazado y 9 con parciales; Cálculo Diferencial 56 en vez de 58. Simulación de nueva fila enlazada y otra sin URL. No se abrieron los 365 enlaces, ni se afirma que todos estén disponibles por HTTP. Supabase puede actualizar estos totales. |
| Estado de soluciones | Quita distintivos CSS que aparecían por posición de la pregunta, y distingue vista de resultados de solución detallada. Conserva la decisión de qué se incluye en el diagnóstico gratuito. | Inspección de fuente y prueba estructural. |
| Calendario | Rótulo toma período del objeto vigente; 2026-2S conserva Sede Medellín y 2027-1S se identifica como UNAL mientras falta el detalle de sede. | No se modifican las fechas ni el generador .ics de la corrección anterior. |
| Pro | Limitación de mecanismos de prueba al entorno local y limpieza de cachés de derechos de todas las materias al salir. | Inspección de código y prueba de sintaxis. **No equivale a protección de backend**. |
| Offline | Versión de caché incrementada a v221. | Revisar versión nuevamente si otra rama la cambia antes de fusionar. |

## Inventario de preguntas corregidas (índice desde 1)
- `calcdif_p2` 3 y 4: opciones duplicadas; derivada de arctan(sinh x), una sola respuesta válida.
- `calcvec_p1` 7: mínimo -6.
- `calcvec_p2` 8: signo del jacobiano inverso.
- `calcvec_p3` 3 y 6: volumen de octante y divergencia, alternativas equivalentes.
- `alglin_p3` 2 y 5: orden de autovalores y generadores equivalentes.
- `edo_p1` 3: solución resonante y condición inicial.
- `especiales_p2` 6: residuo.
- `calcint_p1` 6: volumen de revolución sin doble conteo.
- `matbas_p2` 1 y 4: factorización completa y dominio de racionalización.
- `metnum_p2` 4: convergencia de Jacobi para la matriz dada.

## Pruebas ejecutadas antes del PR
- 32 bloques JavaScript inline analizados sintácticamente sin error (se excluyeron scripts externos y datos JSON).
- `node tests/trust-audit.cjs index.html` — equivalente ejecutado sobre la versión local exacta antes de subir. Verifica conteos, filtro de URL, alta sintética, claves dentro del rango y opciones idénticas en las 889 entradas estáticas, así como casos de regresión seleccionados. No prueba equivalencia simbólica de todas las opciones.
- Se verificó que el SHA del blob subido coincide con el del archivo local probado.
- En la auditoría previa a estos cambios se completó el diagnóstico real, se probó el filtro del catálogo, se abrió un PDF y se recorrieron fórmulas, juegos y simulacros en la web pública. Estas pruebas describen la versión base, **no el funcionamiento de la rama nueva en navegador**.

## Pendientes antes del merge
1. Abrir la rama en entorno local/preview y probar en navegador móvil y escritorio: home y catálogo, filtro de materia, actualización asíncrona Supabase, resultado del diagnóstico, cambio ES/EN y navegación al calendario. Comprobar que no se alteró el botón de descarga .ics.
2. Auditoría de contenido: revisar los 644 ítems adicionales y la totalidad de explicaciones, soluciones/gráficos y traducciones. Verificar si existen entradas o soluciones del servidor para las preguntas corregidas y reconciliarlas antes de la publicación. No sobrescribir resultados históricos.
3. Pro: diseñar separación explícita entre banco público y material privado; entregar y calificar por servidor con autorización. Se detectaron claves/resúmenes en el frontend público; el contenido ya divulgado no puede asumirse secreto. La existencia de controles de servidor se observa en el cliente, pero no se verificaron las políticas reales de Supabase ni el checkout. No se modificaron el backend, RLS ni Wompi. Revisar sesión/curso, invalidación de cachés de soluciones y expiración con usuarios ficticios de staging. No publicar detalles sensibles ni usar clientes reales para QA.
4. Revisar las demás ramas activas antes de fusionar; preservar cambios de Claude y de Luis. Revisar la versión del service worker. No fusionar un index.html antiguo sobre main.
5. Rediseño nacional en PR independiente: navegación por objetivo/materia, currículo opcional por universidad, estructura de URL, módulos y marca. No mezcla con estas correcciones.

**Criterio de salida:** pruebas de rama y de permisos en entorno controlado, revisión del diff, merge explícito y comprobación de producción posterior. No declarar el banco completo verificado ni Pro asegurado sin esas pruebas.
