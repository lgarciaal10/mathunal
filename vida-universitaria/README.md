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
- **Propuesta de mantenimiento antes de activar el enlace público**: revisión editorial semanal, con seguimiento ya previsto de calendarios nacionales hasta febrero de 2027. Dot puede preparar cambios verificados y Luis/Claude revisan PR y publicación; no se suben automáticamente. Si una fuente no puede comprobarse, conservar la revisión anterior y mostrar condición/no extrapolar. Si se publica, definir quién mantiene a largo plazo y cuándo. Mantener fecha de revisión real, fuentes y rangos precisos; IDs no se reutilizan para otro periodo/actividad. Al modificar data.json, subir versión de recurso en app.js y de app.js en HTML.
- El módulo no entra al menú ni al mapa público hasta autorización de Luis. Claude agregará el enlace al menú central, sitemap y cache de versión actual de main; esto no modifica por sí solo el inicio.

## Pruebas y reversa

Motor: `node --test vida-universitaria/tests/core.test.cjs`. Browser: servir raíz de un checkout del repositorio (favicon y /secciones/ reales), `python -m http.server 8773` y `CHROMIUM=/ruta/al/chromium node vida-universitaria/tests/browser.test.cjs`. A11y automatizada: instalar axe-core y Playwright en entorno de pruebas y ejecutar `CHROMIUM=/ruta/al/chromium node vida-universitaria/tests/accessibility.test.cjs`. Pruebas con fecha fija 28-dic-2026, zona de cliente Tokio, sin red externa.

Solo `/vida-universitaria/`. Revertir commit de fusión por PR y pedir al responsable retirar links del menú/sitemap/cache; no reset de main. No cambios en index raíz, exam-en, SW, secciones, Rumbo/Trazo, Supabase ni pagos.
