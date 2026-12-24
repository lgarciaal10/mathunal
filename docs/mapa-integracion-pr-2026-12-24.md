# Mapa de integración de MathUNAL — 24/12/2026
**Para Luis, Claude y Dot.** Inventario revisado de los diez pull requests abiertos. El objetivo es terminar entregas pequeñas, no crear más ramas sin integrar. Este documento es una propuesta de orden, no una autorización de publicación. No se cerró ni fusionó ningún PR; las simulaciones se hicieron en una copia local.

## 1. Decisión recomendada por PR
| PR | Qué aporta | Decisión | Condición antes de publicar |
|---|---|---|---|
| [#19](https://github.com/lgarciaal10/mathunal/pull/19) | Exactitud de preguntas, catálogo, estados y calendario; regresiones. | **Primero.** Candidato de confianza. | Probar rama ES/EN, móvil, diagnóstico, acceso y actualización Supabase. Reconciliar las correcciones con datos del servidor. |
| [#17](https://github.com/lgarciaal10/mathunal/pull/17) | Rediseño Inicio/Simulacros/Materia, precio transparente, prueba gratis por materia y corrección de cronómetro. | **Separar.** Rescatar primero el único commit del cronómetro; luego rediseño. | Su base es #16, no main. Resolver los seis bloques de conflicto con #19; acordar regla de prueba gratis y revisar control de acceso. |
| [#16](https://github.com/lgarciaal10/mathunal/pull/16) | SEO (13 URLs), embudo GA4, recordatorio y textos legales. | **Separar.** SEO/analítica por un lado; legal/recordatorios por otro. | Los términos y privacidad contienen campos pendientes de responsable/contacto; revisar alcance, tiempo de acceso y tratamiento de datos. No prometer correo hasta comprobar envío, consentimiento y cancelación. |
| [#12](https://github.com/lgarciaal10/mathunal/pull/12) | Propuesta de licencia, titularidad, uso de materiales de terceros, términos y coherencia histórica. | **Extraer lo único.** No fusionar el índice antiguo. | Integrar licencia/atribución con #16 tras revisar derechos y términos; verificar fechas de historia. Solo cerrar como reemplazado cuando la alternativa quede publicada. |
| [#18](https://github.com/lgarciaal10/mathunal/pull/18) | Piloto de admisiones aislado del resto (dos diagnósticos y bancos). | **Pausar hasta decisión de negocio.** | Aprobación de precios, términos, calendario real y alcance; preferir validar interés sin cobrar. Un borrador estático/noindex no es control de acceso. |
| [#13](https://github.com/lgarciaal10/mathunal/pull/13) | Fuentes de 158 lecciones y 11 materias; 437 archivos, 183 commits exclusivos. | **Pausar.** Línea de producto aparte. | Revisar currículo, propiedad y estrategia de acceso. Los archivos fuente quedarían en el dominio público si se sirven desde GitHub Pages. Probar una materia piloto, no lanzar 158 lecciones juntas. |
| [#15](https://github.com/lgarciaal10/mathunal/pull/15) | Regeneración de 162 páginas cifradas con mejoras visuales y numéricas, dependiente del contenido del curso aunque las ramas no estén apiladas en Git. | **Mantener separado de #19.** | Coordinar fuente de generación con #13, validar cambios de lecciones y acceso, probar Safari, Firefox y móvil real. No confundir el cifrado estático con autorización de servidor. |
| [#11](https://github.com/lgarciaal10/mathunal/pull/11) | Skill de contenido para Claude; no interviene en la app. | **Herramienta interna.** | Adaptar a la marca definitiva y el canal que realmente use Luis; no programar publicaciones automáticamente. |
| [#4](https://github.com/lgarciaal10/mathunal/pull/4) | Informe histórico de seguridad y rendimiento, no código funcional. | **Conservar como evidencia.** | Revalidar cada hallazgo hoy. Ya hay mejoras en el código actual; no contar recomendaciones históricas como defectos vigentes. |
| [#1](https://github.com/lgarciaal10/mathunal/pull/1) | Informe histórico de traducción y accesibilidad, no código funcional. | **Conservar como evidencia.** | Revalidar inglés, contraste, teclado y tamaños táctiles en la versión consolidada; no reutilizar porcentajes de octubre como estadísticas actuales. |

## 2. Evidencia de dependencias y conflictos
Corte de Git: main `0450ecfb66df7afbf0ea9c017470e0900bef22e3`; #19 `fff65bb40a1c614aa8f65bbca158f3714a9bf35c`; #16 `6a92b5d70cf0fd4e8316ee32fc745bf99ffbbd8a`; #17 `72eb0988a711437137470b5a631d404b1478b872`.

- #17 desciende efectivamente de #16. Su diff contra #16 contiene únicamente index.html. Una integración directa contra main arrastraría también los pendientes de #16.
- #13 y #15 no son ancestro uno del otro; comparten finalidad, no cadena de commits.
- La prueba local `git merge-tree --write-tree --name-only` detectó los siguientes conflictos de contenido. Un resultado limpio solo significa que Git puede combinar texto, **no que el producto funciona ni que esté autorizado para publicar**.

| Comparación | Resultado |
|---|---|
| main + #19 | Limpia |
| #19 + #16 | Limpia; conserva las pruebas de confianza |
| #19 + #17 | Conflicto en index.html |
| #19 + #16, luego #17 | Conflicto en index.html, 6 bloques |
| #19 + #12 | Conflicto en index.html y sw.js |
| #16 + #12; #17 + #12 | Conflicto en index.html y sw.js |
| #13 + #15 | Limpia |
| #19 + #18 | Limpia |

Comparados individualmente contra main, nueve PR producen una combinación textual local sin conflicto; #12 genera conflicto en sw.js. GitHub indicó `mergeable=false` para #1, #4 y #11 en el momento de consulta, aunque la simulación local de sus archivos de documentación fue limpia. No se intentó forzar la fusión ni cambiar el estado remoto.

Los seis puntos de #17 que necesitan resolución explícita: hero (remplaza contadores), bloque de usuarios (se elimina en v3), teaser de simulacros (se elimina), rotulación de calendario, actualización de contadores de tarjetas y reglas de acceso a práctica. La resolución debe mantener una única fuente de datos, la fecha correcta y los controles de acceso. No elegir toda una versión del index.html en bloque.

## 3. Hallazgo prioritario: timer
Commit de Claude [9fe313b](https://github.com/lgarciaal10/mathunal/commit/9fe313b) — un cronómetro vivo y una nota por entrega. No es necesario integrar todo #17 para aprovecharlo.

**Prueba independiente:** ejecuté únicamente la función de inicio del reloj extraída de cada versión en un VM de Node, con temporizadores y finalización ficticios, dos montajes de la plantilla y siete ciclos simulados. No se hicieron envíos a Supabase, no se crearon notas reales y no se probó el pago.

| Código ensayado | Llamadas a finalizar | Temporizadores activos al final |
|---|---:|---:|
| main actual | 6 | 1 |
| #17 | 1 | 0 |
| #19 + solo 9fe313b (candidato local) | 1 | 0 |

El cherry-pick se simuló con `git merge-tree --write-tree --merge-base=9fe313b^ origin/pr/19 9fe313b`; resultado sin conflicto, exclusivamente index.html. El candidato combinado pasó el test `tests/trust-audit.cjs` y el análisis de sintaxis de 32 scripts. La integración textual #19+#16 también pasó el test de confianza y sintaxis de 33 scripts. No se publicaron estos candidatos.

El PR #17 atribuye unas 1.200 de 1.592 notas históricas a ráfagas de entregas. Es un dato del autor del PR; **no verificado por mí en la BD**. Antes de usar percentiles/estadísticas comerciales, auditar la distribución con una consulta de solo lectura y conservar los registros originales. No borrar notas históricas por inferencia.

El commit añade además una ventana de 20 segundos para evitar doble guardado. Puede confundir dos intentos legítimos muy seguidos; para endurecimiento posterior, identificar un intento con ID e imponer idempotencia por intento en servidor. No usar un borrado general ni bloqueo temporal global como único control.

## 4. Secuencia de lanzamiento recomendada
1. **Candidato de confianza:** tomar #19 como base, rescatar aparte el arreglo de cronómetro 9fe313b y validar un solo envío por intento, retorno de navegación, pausa/reanudación y vencimiento. Asegurar que el test no altera estadísticas reales. Revisión de QA del diagnóstico, catálogo, calendario e idioma y de los datos de servidor involucrados en las 14 correcciones. Aprobar explícitamente el merge.
2. **Medición y descubrimiento:** extraer de #16 los componentes seguros de SEO y embudo GA4, con URLs/CTA válidos, eventos de prueba sin contaminar estadísticas y una versión coordinada del service worker. Conservar URLs de MathUNAL hasta decidir nombre y migración. Los datos legales incompletos y el recordatorio quedan fuera de la primera entrega.
3. **Inicio, Materia y Simulacros:** portar #17 sobre la versión que ya funciona, sin reemplazar el trabajo de #19. Etiquetar Gratis/Pro con datos reales, preservar filtros, links de cada materia y navegación del usuario. Acordar antes el modelo de la prueba gratuita por materia, especialmente su persistencia entre dispositivos.
4. **Legal y acceso Pro:** consolidación de #12/#16, revisión de titularidad y de afirmaciones, reglas de acceso verificables del lado servidor; prueba de sesiones, vencimiento y checkout de staging. No enviar recordatorios comerciales ni publicar condiciones incompletas.
5. **Nuevos productos:** #18 como experimento separado y #13/#15 como línea futura. Aplazar hasta tener objetivos, fuentes, autorización y criterios de éxito propios.

## 5. Qué se sabe de los informes anteriores
En main actual se observa escape del texto de nombre de materia antes de insertarlo en el banner, carga bajo demanda de Wompi, política de seguridad CSP y hashes SRI para Plotly. El service worker ya excluye de caché las respuestas privadas de Supabase, salvo las rutas públicas declaradas. #4 sigue siendo valioso como inventario histórico, pero no prueba un fallo actual en backend. No verifiqué RLS ni Edge Functions.
En #1, algunos problemas ya tienen cambios de código en main (control de foco/rutas, mapa de traducción y movimiento reducido); queda revalidar accesibilidad e idioma en navegador. No se repitieron las mediciones de octubre.

**Regla de colaboración:** anotar cada cambio con commit, pruebas realizadas y pendientes; no fusionar borradores ajenos a la entrega ni sobrescribir main con el monolito antiguo. Si Claude o Dot empiezan otra fase, usar una rama desde el último main y revisar conflictos con el resto antes de publicar.
