# Herramientas académicas de MathUNAL

Módulo autónomo del paso 6 de la hoja de ruta. Abre `/herramientas-academicas/`; enlaces profundos: `#required`, `#average`, `#schedule`, `#science`, `#agenda`. No requiere servicios de backend. Los datos se guardan localmente en las claves ya existentes del prototipo (`mu-academic-tools-v21`, `mu-academic-agenda-v1`); no se transfieren al servidor ni a una cuenta. Preferencias del sitio: `mu-theme` y `mu-lang`. La exportación ICS se genera en el navegador y muestra zona de Bogotá. No incluye notificaciones ni excluye días festivos del horario.

## Contenido

- Nota requerida con escala/meta configurable, pesos y simulación de resultados hipotéticos.
- Promedio ponderado por créditos; no aplica reglas de cada institución.
- Horario semanal, detección de cruces, edición, movimiento por teclado y arrastre, exportación ICS.
- Estadística descriptiva poblacional, ecuación cuadrática, trigonometría y ley de Ohm.
- Agenda local de actividades, fechas, prioridad, completadas, filtros y cuenta regresiva.
- Cuatro temas originales; interfaz estática y mensajes habituales en español/inglés. El contenido introducido por el usuario, los nombres de actividades y los datos de ICS no se traducen automáticamente.

## Solapamientos que se resuelven en la integración, no aquí

- `/#calculadora`: calcula la nota necesaria, ya publicado; este módulo generaliza la escala y añade simulación.
- `/#promedio`: promedio ponderado por créditos, ya publicado; módulo nuevo permite una escala distinta y agrega promedio anterior con créditos como fila.
- `/biblioteca/herramientas/#datos`: estadística descriptiva, ya publicada, más completa (varianza poblacional y muestral, rango, coma decimal). Se incluye enlace a esa página; no retirar sin conservar las capacidades adicionales.
- `/#calendario`: calendario oficial UNAL, no se sustituye por agenda personal. Trazo/Rumbo y sus enlaces quedan bajo el turno de Claude.

No se han encontrado calculadoras independientes equivalentes de ecuación cuadrática, trigonometría de un ángulo o ley de Ohm en el `index.html` ni en la página de calculadoras de la biblioteca del SHA base. El contenido de fórmulas y ejercicios sí puede cubrir esos temas.

## Pruebas reproducibles

Desde esta carpeta:

```sh
node tests/core.cjs
node tests/agenda.cjs
node tests/planning.cjs
node tests/static.cjs
# con jsdom@26.1.0 disponible:
node tests/dom.cjs
# con playwright y Chromium instalados:
node tests/browser.cjs
```

51 pruebas de lógica (nota y créditos, estadística, horarios, validación, ICS UTC/Bogotá, simulación y fechas); 8 configuraciones DOM (4 temas × 2 idiomas); prueba estática de enlaces y recursos locales. Las pruebas no crean cuentas, cobros, transacciones ni solicitudes al sitio en producción. La prueba de navegador usa origen local y bloquea red externa.

## Alcance y reversión

Carpeta independiente. No modifica `index.html`, `exam-en.json`, `sw.js`, mallas, Supabase ni Wompi. Enlaces desde la portada, eliminación de duplicados y actualización de caché son el turno de Claude una vez aprobado el módulo. Revertir el commit de integración por PR (y retirar el enlace cuando exista); no borrar datos de usuarios ni hacer push directo a main. No se afirman pruebas de Safari/iOS físico ni de conexión externa.

### Verificación sobre la base y navegador

Base exacta `b598a2836188f76fbff6c8925834c9ae8db457d9`: las seis pruebas de repositorio (biblioteca-herramientas, biblioteca-quiz, dom-smoke-trust, result-feedback-regression, timer-regression y trust-audit) pasaron con jsdom 26.1.0; DOM smoke interceptó las solicitudes y no efectuó llamadas reales. El responsable de esa prueba fue el coordinador de integración.

Chromium real, prueba local previa a alineación final de cabecera: a 390 px, ancho útil 375 sin desborde; escritorio 1363 px, ancho útil 1348 sin desborde; ejemplo nota 2,775 y simulación 3,49 sin modificar nota registrada; movimiento de horario miércoles 08–10 a jueves 08–10, sin cruces. Se conserva evidencia visual en actividad del coordinador. La ruta local de captura persistente no está disponible. El binario local de Chromium no estaba instalado, por lo que la prueba Playwright reproducible se incluye pero no se afirma ejecutada por este proceso.

Chromium real, cabecera final: módulo consistente con las otras tres páginas, menú original y título Literata centrado; 390 px (375 px útiles) sin desborde. En escritorio se alternaron y verificaron los cuatro fondos: gris rgb(41,41,48), negro rgb(0,0,0), claro rgb(245,247,252), azul oscuro rgb(6,11,30). El ancho del contenido siguió siendo 1348 dentro de 1363 px. Capturas visibles en la actividad del navegador del coordinador, no exportables como archivo en esta sesión.
