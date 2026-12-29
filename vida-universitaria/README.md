# Vida universitaria · MathUNAL

Módulo estático propio, para Mi semestre. No reemplaza el calendario del inicio ni Rumbo ni Trazo. Usa el menú común de `/secciones/` sin editarlo, la identidad MathUNAL (cuatro temas, `mu-theme`, idioma `mu-lang`), CSS/JS y datos versionados, canonical y OG.

## Datos y alcance

- **24 perfiles universitarios, 104 enlaces institucionales, 38 alcances de calendario, 246 fechas o rangos.** Base editorial anterior del 25 de diciembre de 2026 (`vida-universitaria-2027.json` y `perfiles-universitarios-2027.json` del paquete nacional V1), normalizada sin reescribir las fechas por inferencia. Las fechas de la base conservan su revisión del 25-dic; no se volvió a abrir la totalidad de enlaces de perfiles o calendarios en esta entrega.
- Se incorporan 18 fechas con consulta de las fuentes el 28-dic:
  - [UTP · Acuerdo 54, 20-oct-2026](https://registro.utp.edu.co/calendario-vigente/calendario-academico-primer-semestre-pregrado-2027/) — columna general: 3 fechas adicionales; corregido un rótulo de cancelación hasta la octava semana (no «cursos de 8 semanas»). Alcance específico Medicina: 6 fechas, sin semestres XII/XIII. No se registra el renglón contradictorio de horario de Medicina que indica 2026.
  - [UTP · Resolución 277 de 2026, art. 1](https://registro.utp.edu.co/calendario-vigente/calendario-inscripciones-primer-semestre-de-2027/) — 5 fechas exclusivas para admitidos de primer semestre, incluido pago ya vencido e inducciones separadas.
  - [UNAL Medellín · Facultad de Minas, cronograma de grados 2027](https://minas.medellin.unal.edu.co/graduandos) — 4 fechas de inscripción y ceremonia. No se inventa cronograma detallado ni se extiende a otras sedes; precios pendientes.
- 6 pendientes únicos (se eliminaron duplicados), con enlace a la fuente correspondiente. No se extrapolan calendarios UNAL de posgrado a pregrado, UdeA de una facultad a otra ni Univalle Cali a regionalización. EAFIT y varias sedes tienen solo fechas parciales. Las fechas de notas institucionales de Caldas y Cartagena (acuerdo no legible) suman 9 referencias: aparecen como «por revisar», no como calendario vigente ni son exportables.
- Estado al 28-dic-2026: 236 fechas futuras documentadas o parciales en todos los niveles, 9 referenciales y 1 pasada. Vista inicial: pregrado, próximas/en curso; 224 resultados. Total 246 no significa 246 plazos abiertos; son fechas, muchas futuras.
- Cada ficha contiene ID estable, institución, ciudad o región de alcance explícito, fuente directa, revisión, nivel, periodo, categoría, fecha inicial/final y hora cuando la fuente la indica. Los títulos fuente/URL oficiales se conservan; la interfaz, los tipos y periodos, las notas de alcance, los registros de fechas y los pendientes tienen ES/EN. Los nombres oficiales de universidades y las etiquetas/notas de enlaces de directorio originales se conservan en español, con indicación explícita en EN.
- Los enlaces a portales son referencias, no afiliaciones, certificaciones o garantías de vigencia/ingreso. No copiamos documentos ni reproducimos material protegido. No hay extracción automática, sincronización externa, ni servicios de postulación.
- Atalaya es un módulo aparte, pendiente de aprobación (#31). No se duplica su catálogo de becas/prácticas, ni se incluye un enlace no disponible en producción.

## Comportamiento y mantenimiento

- Buscador, ciudad/región, institución, alcance, nivel, periodo, tipo de actividad, mes y estado. Fechas pasadas se ocultan por defecto. Fechas sin validar o fuentes revisadas hace más de 30 días pasan a referencial/por revisar; el catálogo no simula que se actualiza solo. Estados siempre calculados en Colombia.
- No se exporta un calendario hasta seleccionar **un único alcance**. Solo datos vigentes/próximos/en curso que coincidan con filtros; nunca fechas pasadas, referenciales o de diferentes sedes. Una fecha sin hora publicada se exporta todo el día (fin inclusivo + 1 día para ICS); una fecha puntual con hora se convierte desde UTC−05. Los UIDs estables permiten identificar el evento, aunque cada app de calendario tiene políticas de reimportación propias. No genera clases recurrentes ni alarmas del servidor; eso corresponde a Trazo.
- Guardados locales con IDs de universidades, clave `vida:universities:v1`. No se consulta ni mezcla sesión, perfil o progreso. No se almacena información personal.
- **Mantenimiento editorial autorizado por Luis, 29-dic**: Dot revisa semanalmente fuentes oficiales (programación inicial hasta febrero de 2027), prepara correcciones comprobadas en borrador y deja constancia en PR; Luis aprueba la publicación, Claude integra menú y recursos comunes. No hay sincronización automática de fuentes ni fusión automática. Si una fuente no puede comprobarse, conservar la revisión anterior y mostrar condición/no extrapolar. Renovar el seguimiento antes de finalizar febrero si sigue siendo útil. Mantener fecha de revisión real, fuentes y rangos precisos; IDs no se reutilizan para otro periodo/actividad. Al modificar data.json, subir versión de recurso en app.js y de app.js en HTML.
- El módulo no entra al menú ni al mapa público hasta autorización de Luis. Claude agregará el enlace al menú central, sitemap y cache de versión actual de main; esto no modifica por sí solo el inicio.

## Pruebas y reversa

Motor: `node --test vida-universitaria/tests/core.test.cjs`. Browser: servir raíz de un checkout del repositorio (favicon y /secciones/ reales), `python -m http.server 8773` y `CHROMIUM=/ruta/al/chromium node vida-universitaria/tests/browser.test.cjs`. A11y automatizada: instalar axe-core y Playwright en entorno de pruebas y ejecutar `CHROMIUM=/ruta/al/chromium node vida-universitaria/tests/accessibility.test.cjs`. Pruebas con fecha fija 29-dic-2026, zona de cliente Tokio, sin red externa.

Solo `/vida-universitaria/`. Revertir commit de fusión por PR y pedir al responsable retirar links del menú/sitemap/cache; no reset de main. No cambios en index raíz, exam-en, SW, secciones, Rumbo/Trazo, Supabase ni pagos.

## Revisión visual después del comentario de Luis (28-dic)

Se rehízo **solo** la capa de presentación, no los 246 registros ni el motor. Como referencia exacta se tomó el `index.html` de main `737a8c4`, específicamente la barra del inicio y el bloque `#hoy`. `identity-original.css` conserva las variables de los cuatro temas, la marca Literata con integral naranja, el encabezado glass, bordes de 22px, tamaños de título, pastilla de fecha/clock de Colombia y estilos de tarjetas y botones. Se evita simular una cuenta: el botón de la barra abre los guardados locales. Gear/tema/idioma, Más, búsqueda y menú tienen acciones reales; animaciones y reduced motion. En gris solo se usa la variante naranja existente `--acc2` y el texto secundario `--t2` en las cifras, para contraste AA.

Comparación directa de DOM/cómputo con la portada: 20 aserciones del nuevo `tests/fidelity.test.cjs` en cuatro temas, título, logo, fondo y radio de nav iguales (ajuste gris explícito). En una revisión separada se cargaron las fuentes Google de la URL exacta de main en QA local: Literata 900, Space Grotesk e IBM Plex Mono; los estilos de fondo, título, marca y blur coinciden. Las fuentes descargadas para QA no se subieron al repo. Se incluye captura comparativa recortada sin preguntas de terceros.

QA final: 1.222 aserciones Chromium 158 (32 rutas: 320/390/1181/1366 × cuatro temas × ES/EN), 7 grupos de motor y 8 configuraciones axe-core con reduced motion, sin infracciones automáticas; corregido contraste gris de etiquetas de estadísticas de 4,42:1 mediante `--t2`. El archivo de datos y core son byte-idénticos a la primera versión. Las 7 regresiones CJS del main exacto pasaron en la primera entrega, no se modificó nada de ese código. Faltan celulares físicos, Safari/Firefox, lectura de pantalla real y caché/producción.


## Revisión editorial 29-dic-2026

Base actual: **24 universidades, 104 enlaces institucionales, 38 alcances, 261 fechas o rangos (65 intersectan enero de 2027), 6 asuntos pendientes**. Se volvieron a consultar 75 registros anteriores de 13 alcances, 12 fuentes oficiales distintas y siete universidades; se añaden 15 fechas para enero. Los demás alcances conservan la revisión anterior, sin afirmar que fueron revisados el 29-dic. No se copiaron documentos ni se ejecutan recolectores de terceros.

- EAFIT: seis fechas administrativas (selección de horario, pagos, reajustes y retiro con devolución del 75 %); tres fechas de ingreso se mantienen. La [página de cronogramas](https://www.eafit.edu.co/cronograma-actividades-academicas) enlaza PDF de 2027 cuyo contenido es 2027-II/2028-I. El PDF de 2026 cubre matrícula 2027-I, pero la sección de clases corresponde a 2026. No se extrapola el fin de clases.
- Uninorte: tres fechas (consulta de turnos y dos cierres diferenciados por Derecho/otros programas).
- Univalle: una fecha/rango Cali de revisión de deudas; las fechas de regionalización son distintas. Verificadas resoluciones 232 y 233.
- Javeriana Bogotá: una fecha de pago extraordinario, excluye Medicina/Odontología. Verificada la infografía oficial de 2027 visualmente.
- UIS Bucaramanga: cuatro hitos de matrícula presencial (liquidaciones, inducción, horarios y ajustes). Acuerdo 277, páginas 1–3, 5–6; se corrigen enlaces directos a páginas del mismo documento.
- UTP: tres alcances comprobados de nuevo (pregrado general, Medicina y admitidos). UNAL Medellín: reubicación socioeconómica y calendario de grados de Minas comprobados; **GAE aún muestra 2026-2S; Registro no fija fechas de pago, horario ni inicio de clases de admitidos 2027-I**. Bogotá: trámite de aplazamiento comprobado, sin atribuirle calendario general.
- No resueltos: EAFIT completo 2027-I, UNAL pregrado general por sede, Córdoba Ac. 384, Cartagena Ac. 81, UPC 042/060/063 (índice oficial volvió a abrir, anexos SharePoint inaccesibles), demás facultades UdeA. No se cambiaron fechas sin evidencia.

### Rutina semanal de mantenimiento

1. Consultar fuentes oficiales de los alcances con cierre próximo, priorizando próximos 30 días; buscar actos que modifiquen resoluciones antes de tratar una fecha como vigente. Comparar con esta base, no con portales no oficiales.
2. Confirmar año/periodo, sede, programa, estudiantes destinatarios, actividad, inicio y fin, hora solo si está publicada; conservar separación de alcances, no convertir un plazo general en una cita personal.
3. Renovar `reviewed` solo si se verificaron todos los registros existentes del alcance; conservar fecha anterior si la revisión es incompleta. Registrar cambios y discrepancias, no inventar fechas. `latestEditorial` es la fecha de esta entrega, no revisión de toda la base. No renovar enlaces de directorio que no se comprobaron.
4. Mantener IDs existentes, textos ES/EN y URL a documento exacto; añadir IDs inéditos, no reutilizarlos. Revisión de fecha real, versiones de data/app y tests actualizados; pruebas de motor, Chromium cuatro temas/ES/EN 320+ y los tests raíz, con capturas.
5. Registrar fuentes, alcance, cambios, límites y reversa en PR en borrador. Si ya se fusionó #36, crear nuevo PR desde main bajo `dot/`; jamás empujar main ni modificar menú compartido, pagos, Supabase, malla, horario o CSS ajeno. Solicitar aprobación antes de publicar. Si una fuente caduca/no puede confirmarse, se conserva el estado "por revisar" y se impide su exportación.
