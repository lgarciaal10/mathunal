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

## Correcciones de revisión del PR

- Gramática de estadística: se aceptan espacios, saltos de línea o punto y coma entre valores; la coma seguida de espacio también separa una lista tradicional (por ejemplo, `12, 14, 15, 18`). Tanto punto como coma dentro de un número son marcas decimales, sin separadores de miles. Ejemplos: `3,5 4,2 2,8` y `3.5; 4.2; 2.8` representan tres valores (N=3, media=3,5, mediana=3,5, desviación estándar poblacional≈0,5715476066). Se rechazan secuencias compactas ambiguas como `1,2,3`, campos vacíos y números no válidos; el resultado previo se reemplaza por una advertencia, sin cálculo.
- Ángulos cuadrantales exactos en grados (múltiplos de 90, positivos/negativos/periódicos) producen ceros matemáticos sin el residuo de punto flotante de seno/coseno. No se redondean a cero valores pequeños legítimos fuera de los cuadrantes. La tangente de 90° muestra "No definida" en español y "Undefined" en inglés.
- Canonical y metadatos Open Graph siguiendo la estructura de la biblioteca publicada. Los nueve scripts/estilos propios se enlazan con `?v=1` para la primera publicación; actualizar el número de versión en cada modificación posterior y mantener las pruebas estáticas alineadas.
- Pruebas reejecutadas después de corregir: 26 casos core + 9 agenda + 21 planificación = 56/56; 8/8 configuraciones DOM ES/EN × cuatro temas con verificación visible de cifras, advertencia ambigua y tangente traducida; prueba estática de enlaces, metadatos y versiones. Media y desviación verificadas de forma independiente mediante `statistics.mean` y `statistics.pstdev` de Python. La comprobación real en navegador de esta revisión la coordina el responsable de integración; no se afirma ejecución de Playwright local.

## Revisión de accesibilidad · 28 de diciembre de 2026

Se reproduce en main `08ec015`: el texto verde de la proyección «Alcanza tu meta» (tema claro, sobre la tarjeta elevada `#F0F2FA`) tenía contraste **4,4869:1**, inferior a 4,5:1. El único cambio visual es su verde local `#147637`, con **5,1101:1** en esa tarjeta; el token global, los demás temas, los estados negativos, estructura, cálculos, enlaces, acciones, almacenamiento y diseño se conservan. El estado sigue comunicándose también por texto y no solo por color. Se versiona únicamente `tools.css?v=2`.

Regresión local reproducible con `playwright`, Chromium y `axe-core`:

```sh
# Desde herramientas-academicas/
CHROMIUM=/ruta/chromium node tests/a11y.cjs
CHROMIUM=/ruta/chromium node tests/browser.cjs
```

- 24 configuraciones (320/390/1366 px × cuatro temas × ES/EN): 384 aserciones de idioma, tema, proyección con estado positivo/negativo, ratio contra el fondo real, foco por teclado, transiciones con movimiento reducido, 120 paneles y límites físicos, errores JS y recursos del origen sin pérdidas.
- 80 barridos axe WCAG 2 A/AA en escritorio y móvil 320, con ejemplos sintéticos en los cinco paneles: cero infracciones automáticas. En el original la prueba había reproducido exclusivamente el contraste de `#scenario-status`. Esto no equivale a una certificación de accesibilidad.
- 56/56 casos matemáticos, agenda y planificación, 8/8 configuraciones DOM, prueba estática; `browser.cjs` ahora sirve los recursos de navegación reales y favicon, añade 320 px y espera el evento asíncrono de cierre del diálogo antes de comprobar la agenda. 120 comprobaciones de paneles y prueba funcional móvil de notas, promedio, horario, cálculos, agenda, persistencia y dos descargas ICS.
- No se han probado Safari/Firefox, lector de pantalla, dispositivos físicos, importación en aplicaciones de calendario, caché/actualización del service worker ni recursos remotos. Red externa y backend bloqueados en navegador; no se ha tocado producción.

Capturas sintéticas: [cuatro temas, 320 px](capturas/cuatro-temas-320.jpg), [cuatro temas, 1366 px](capturas/cuatro-temas-1366.jpg), [claro a tamaño completo](capturas/scenario-1366-light.jpg).

Avance del paso 6: se documenta aquí y en el PR sin tocar la hoja de ruta común durante los trabajos paralelos. Para revertir tras una eventual fusión, revertir el PR y coordinar incremento de caché con Claude; no cambiar manualmente las claves locales ni la navegación.
