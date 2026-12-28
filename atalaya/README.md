# Atalaya · oportunidades estudiantiles

Módulo estático independiente de MathUNAL. No usa cuentas, servicios de aplicación, Supabase, pagos ni rastreadores. No altera herramientas ajenas. Está preparado para que Claude lo enlace en `Mi semestre` después de revisar el PR. No debe fusionarse ni promocionarse como servicio de actualización automática sin definir mantenimiento.

## Operación editorial
- `opportunities.js`: fichas editoriales breves, redactadas de forma original a partir de publicaciones oficiales abiertas el 28-12-2026. Fecha de revisión distinta de publicación, apertura y cierre. No se copia el contenido de convocatorias ni se usan logotipos externos. Nombres y hechos puntuales enlazados.
- 12 fichas: 8 vigentes según fecha publicada, 1 apertura futura, 1 por confirmar (monitorías UTP, requisito en formulario inaccesible), 2 históricas. No se presentan como vacantes comprobadas individualmente ni se garantiza admisión. Las fuentes con restricciones comerciales o sin permiso no se automatizan. No se almacena material de terceros.
- Si el plazo solo contiene fecha, el filtro usa el día de Colombia (no la zona del equipo). **No se infiere una hora oficial**; el recordatorio ICS es de día completo. Una fecha con hora oficial usa hora Colombia.
- La ciudad identifica la sede de la entidad o el programa, no una garantía de ubicación de una plaza/destino. “Programas elegibles” significa que se debe consultar la oferta, no todas las carreras. No se incluyen datos de aspirantes.
- Si pasó el cierre, cambia a Cerradas; si falta un dato crítico, fue marcado `needsReview` o han pasado más de 14 días desde `reviewed`, la ficha no aparece en Vigentes. Si se retira, marcar `withdrawn:true`. Si cambia el plazo, actualizarlo (y fecha de revisión) tras abrir el aviso oficial. No se convierte en una nueva edición. Usar un ID nuevo para otro corte.
- **Antes de publicar**: Luis debe confirmar quien será responsable editorial. Propuesta: revisión manual semanal, y 48 h antes de los cierres cercanos cuando sea viable, con respaldo del archivo y PR. Si no se realiza revisión, el catálogo se oculta gradualmente. La revisión no aprueba reutilización automática, comercial, ni reproducción de fuentes. No hay scraper, cron, feed, notificación push, ni contacto a terceros.
- El directorio de 9 fuentes procede del inventario del 28-12: no se ofrecen como convocatorias abiertas. Consulte sus términos y la página original. Ninguna fuente se consideró autorizada para extracción automática/comercial por el solo hecho de tener robots.txt público. Para UTP RSS y UNAB CSV sería necesaria una revisión específica de autorización de uso antes de consumirlos automáticamente. Unillanos respondió 403 a acceso HTTP directo en la auditoría; no se eludió.
- Dos registros cerrados son referencias documentales; no aparecen al cargar. Los detalles de pago/ubicación no confirmados están señalados.
- Conserva `mu-theme` y `mu-lang`; guardados locales únicamente `atalaya:saved:v1` (IDs de oportunidades). No se migra progreso ni se consulta identidad. Las preferencias de los filtros duran durante la visita. Exporta ICS con UID estable para cada corte, sin alarmas artificiales; no se garantiza deduplicación por cada aplicación de calendario.
- El sistema no envía correos, formularios, ni abre automáticamente sitios de postulación. Vínculos exteriores solo por acción directa del visitante.

## Pruebas
`node --test atalaya/tests/core.test.cjs`.
Browser: desde la raíz del repo, `python -m http.server 8768`, luego `CHROMIUM=/ruta/al/chromium node atalaya/tests/browser.test.cjs` (requiere Playwright). El test fija el reloj al 28 de diciembre de 2026; prueba el cambio de fecha en Colombia independiente del huso del navegador y bloquea peticiones externas. Las fuentes y los enlaces se verificaron editorialmente; no se prueba la postulación real.

## Integración / reversa
Solo `/atalaya/`. CSS y JS versionados con `?v=1`; canonical y Open Graph apuntan a la futura ruta oficial. Claude enlaza sección, sitemap y caché después de aprobar este módulo, preservando los menús y fijando CACHE desde main. No se promete funcionamiento offline hasta esa integración. Para retirar, revertir PR de fusión y retirar sus enlaces mediante el PR correspondiente; nunca tocar main directamente.

### Resultado del 28-12-2026
- 7 pruebas de motor pasan; 24 recorridos Chromium 158 (320, 390 y 1366 px; 4 temas; ES/EN), 587 comprobaciones, 0 errores de aplicación, 0 desbordamientos. Reloj fijado y huso del cliente Tokio para comprobar Colombia.
- axe-core: 8 combinaciones de escritorio/móvil y 4 temas, sin infracciones automáticas detectadas WCAG 2.0/2.1 A/AA. La regla de distinción del enlace del pie de página se corrigió con subrayado.
- 6/6 scripts CJS de regresión en main 0728423 ejecutados sin cambios. No se repitieron las pruebas Python de malla/horario (fuera de alcance).
- No probado: iPhone físico, Safari/Firefox, lectores de pantalla reales, fuentes Google descargadas en el navegador de QA (red exterior bloqueada), importación ICS en calendarios reales, vigencia posterior a revisión, funcionamiento offline/SW, incorporación en menú, SEO en producción ni postular a plazas. No hay cambios en producción.
