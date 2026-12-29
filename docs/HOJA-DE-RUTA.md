# Hoja de ruta común

Última revisión: 29 de diciembre de 2026, sobre `main` en `b889dce`.
Reglas de trabajo: [AGENTS.md](../AGENTS.md). Hallazgos con evidencia: [auditoría de V27](auditoria-v27-2026-12-26.md).

**Estado: el reparto y el motor de mallas se decidieron el 27 de diciembre, por encargo de Luis. Solo se han aplicado las correcciones de datos del paso 1, con el sí de Luis. Los PR 20 y 21 entraron a `main` ese día. Nada más se fusiona ni se publica sin su sí.**

## Turnos

| Zona | La tiene | Desde | PR |
|---|---|---|---|
| `index.html`, `exam-en.json`, `sw.js` | Claude | 27 de diciembre | 22 |
| `index.html` (calendario y contraste, sin tocar acceso ni pagos) | Claude | 29 de diciembre | 38 |
| Supabase y pagos | Claude | 27 de diciembre | |
| Mallas y horario | Claude | 27 de diciembre | |
| Resto de los módulos del paso 6 | Libre | | |

Para tomar un turno se cambia esta tabla en el primer commit del PR. Se libera al fusionar o cerrar.

## Orden de integración

Cada paso es un PR pequeño. Los que tocan `index.html` se fusionan de a uno, y el siguiente se pone al día con el `main` nuevo. El paso 6 avanza en paralelo, porque vive en sus carpetas.

### 0. Respaldo
- [x] Copia completa del repositorio, 25 ramas, restaurada y comparada con `main` (la tiene Luis en los archivos del proyecto).
- [x] Copia del paquete V27 tal como llegó.
- [ ] Rama `backup/main-2026-12-26` en `b598a28`.
- [x] Copia de las tablas de Supabase y del código de las tres funciones de pago, con la restauración de las tablas probada. La tiene Luis en privado. No incluye las cuentas de usuario ni los archivos de materiales.

### 1. Soluciones Pro desactualizadas (primero, afecta a quien ya pagó)
El 24 y 25 de diciembre se corrigieron 14 preguntas en `index.html`, pero no en `sim_solutions`. Para quien tiene Pro, la copia del servidor reemplaza a la corregida.
- Entrega: SQL que actualiza las 14 filas en español e inglés, copia previa de esas filas y reversa.
- [x] Aplicado en producción el 27 de diciembre, con el sí de Luis. Se comprobó después: los 28 textos (14 en español y 14 en inglés) son los aprobados, los demás campos quedaron igual y no cambió ninguna otra fila. La copia previa y la reversa las tiene Luis. No están aquí porque incluyen contenido Pro.
- [ ] Prueba que falle si `main` y `sim_solutions` vuelven a separarse.
- [x] Segunda tanda en el servidor: `especiales_p2_6`, `geovec_p1_7`, `geovec_p3_7` y `calcint_pa_7`. Aplicada y comprobada el 27 de diciembre, con el sí de Luis, con copia previa y reversa.
- [x] Segunda tanda en el sitio: `metnum_p1_7`, `discretas_p3_4` y `discretas_p3_5`. Entró con el PR 21.
- Terminado cuando: todas las casillas están marcadas.

### 2. Acceso Pro ligado a la cuenta
Lo hace Claude en el PR 22.
Portar a una rama nueva desde `main` lo único del PR 19 que falta: `a162846` y sus 17 pruebas (`18a52f0`). Se toma la versión de V27, que también liga el pago en curso a la cuenta.
- Dos de los 17 casos se cambiaron a propósito: le quitaban el acceso a quien pagó al vencer el token o al fallar la red. El PR 22 lo explica.
- Terminado cuando: pasan las pruebas, Luis autoriza publicar y hace una compra real de $12.000 con otra cuenta suya (lo prefirió al sandbox). Los pasos y la reversa están en el PR 22. Luego se cierra el PR 19 como reemplazado.
- El mismo PR deja la racha, las fórmulas y la pregunta del día guardadas por cuenta. Nadie empieza de cero: sin sesión se sigue viendo lo de este equipo, y al entrar se pregunta antes de sumarlo. Sobre la tabla `progreso` que ya existe, sin mover filas.
- [ ] Aplicar `tests/progreso-local/migracion.sql` en producción, después de publicar y con el sí de Luis. Mientras tanto la página guarda como hoy. Con ella, dos equipos a la vez no se pisan.

### 3. PR 20, Geometría Vectorial
Fusionado el 27 de diciembre. Su SQL también se aplicó y se comprobó ese día.

### 4. Pasos completos solo desde el servidor
Quitar de `index.html` y `exam-en.json` los pasos que ya están en `sim_solutions`, como hace V27. **Depende del paso 1**: sin él, Pro se queda solo con la versión vieja. Hay que ajustar `tests/trust-audit.cjs`, que hoy busca esos pasos en el archivo público.

### 5. Inicio: esfera y buscador
Lo hace Claude, porque toca `index.html`.
- [x] Esfera (PR 35, 28 de diciembre, con el sí de Luis). No se dibujaba porque el código buscaba el canvas una sola vez, antes de que el inicio estuviera en la página. Se corrigió en `index.html`, sin traer `hero-original.js`: V27 acierta en el montaje, pero sube la intensidad de las líneas y gira casi cuatro veces más rápido que el original. Prueba: `tests/esfera.cjs`.
- [ ] Traer el buscador con teclado, con sus textos en inglés.
- [ ] La racha por cuenta entra con el PR 22 (ver paso 2).

### 6. Módulos nuevos en carpetas propias
Los hace ChatGPT. En este orden, un PR en borrador por módulo, sin `noindex` y sin los archivos de la vista privada:
1. `/herramientas-academicas/`. En el PR, listar qué calculadoras del sitio repite.
2. `/aprender-interactivo/`, corrigiendo la tolerancia fija de 0,005, que acepta errores de hasta 20 % en resultados pequeños.
3. `/rutas-aprendizaje/`, con el banco de estudio solo en su carpeta. V27 lo trae repetido dentro de `index.html`, y esa copia no se lleva.
4. `/docentes/`.

En todos se corrigen los enlaces rotos a `/v11.html`. Los enlaces desde el inicio y el retiro de calculadoras repetidas los hace Claude en `index.html`, cuando el módulo esté aprobado.
- [x] Los cuatro módulos entraron a `main` el 27 de diciembre (PR 23, 24, 25 y 26).
- [x] Enlaces en los menús, el mapa del sitio y `sitemap.xml` (PR 28).
- [ ] Retiro de calculadoras repetidas. Quita bloques del inicio, así que lo decide Luis.

### 7. Mallas
Las hace Claude. Motor único: Rumbo, conectado con el horario de Trazo. Se convierten a su formato los cuatro planes de V27 que no tiene (UIS, UTP, Univalle, Unillanos). Del visor de V27 se rescata la simulación de semestres. 
- [x] Malla en `/malla/` con siete planes y horario en `/horario/`, enlazados en los menús y el mapa del sitio (PR 27, 28 de diciembre, con el sí de Luis). Los planes salen como borrador y sus dudas van marcadas materia por materia.
- [ ] Probar el lector con un horario real del SIA. Falta que Luis lo pase.
- [ ] Resolver con cada universidad las dudas marcadas. La lista está en el PR 27.

### 8. Vida universitaria
En espera, sin responsable. Son 228 fechas y 48 convocatorias que vencen. Entra solo si se define quién las revisa y cada cuánto. Cada dato muestra su fuente y la fecha de revisión, y lo vencido se oculta solo.

### 9. Otras herramientas de MathUNAL
Se hicieron fuera de este repositorio.

| Herramienta | Estado |
|---|---|
| Kinema (mecanismos) | Publicado el 28 de diciembre en `/kinema/` (PR 30), con el sí de Luis |
| Videos de Manim | Esperan el nombre definitivo, porque llevan la marca adentro |
| Atalaya (becas) | Espera fuentes de becas para estudiantes |

### 10. Cinco secciones
Lo hace Claude en el PR 32, por pedido de Luis. El menú de todo el sitio sale de `secciones/secciones.js`, con el mismo orden en computador y celular. La portada no cambia.

| Sección | Enlaces |
|---|---|
| Aprender | Materias, Simulacros, Diagnóstico, `/rutas-aprendizaje/`, `/biblioteca/`, Pregunta del día, Juegos |
| Laboratorios | `/aprender-interactivo/`, `/kinema/` |
| Mi semestre | `/malla/`, `/horario/`, Calendario académico |
| Herramientas | `/herramientas-academicas/`, Fórmulas |
| Docentes | `/docentes/` |
| Más (grupo secundario) | Aportar, Comunidad, Apoyar, Acerca de |

- Promedio y Calculadora se quedan en el inicio, sin redirecciones. Lo decidió Luis el 28 de diciembre.
- Atalaya y vida universitaria no salen en el menú hasta tener fuentes validadas y quién las mantenga (paso 8).

**Equivalencias.** Ningún enlace antiguo se rompe: todas las rutas y anclas siguen abriendo. Las redirecciones son una propuesta y ninguna está puesta, porque quitan bloques del inicio.

| Repetido | Equivale a | Propuesta |
|---|---|---|
| `/#promedio` | `/herramientas-academicas/#average` | Se queda en el inicio, sin redirección. Ya no sale en el menú |
| `/#calculadora` | `/herramientas-academicas/#required` | Igual que el anterior |
| `/herramientas-academicas/#schedule` | `/horario/` | No redirigir todavía. El primero arma el horario a mano y detecta cruces, el segundo lo lee de un texto o una captura. Unirlos primero |
| Estadística en `/biblioteca/herramientas/#datos` | `/herramientas-academicas/#science` | Dejar una sola. Las otras tres de la biblioteca (movimiento, molaridad, esfuerzo) no se repiten |
| `/#diagnostico` | `/rutas-aprendizaje/#rutas` | Conservar los dos. Tienen preguntas distintas |
| "Resolver reto" de `/docentes/` | `/aprender-interactivo/` | Conservar los dos. El reto abre las guías que comparte un docente |

GitHub Pages no hace redirecciones de servidor. Las anclas se redirigen en el enrutador de `index.html`, y las carpetas con una página corta que manda a la nueva y su `canonical`.

## Qué hacer con cada PR abierto

| PR | Propuesta |
|---|---|
| 20 Geometría | Fusionado |
| 22 Acceso Pro | Paso 2. Es el siguiente en fusionarse |
| 23, 24, 25 y 26 Módulos | Fusionados el 27 de diciembre, con el sí de Luis |
| 28 Enlaces a los módulos | Fusionado el 27 de diciembre, con el sí de Luis. No retiró calculadoras |
| 29 Filtros del Formulario | Fusionado el 28 de diciembre, con el sí de Luis |
| 27 Malla y horario | Fusionado el 28 de diciembre, con el sí de Luis |
| 30 Kinema | Fusionado el 28 de diciembre, con el sí de Luis |
| 35 Esfera del inicio | Fusionado el 28 de diciembre, con el sí de Luis |
| 32 Cinco secciones | Fusionado el 28 de diciembre, con el sí de Luis |
| 38 Calendario, contraste y movimiento | Espera el sí de Luis. Prueba: `tests/portada-accesible.cjs` |
| 37 Herramientas y 33 Kinema | Revisados el 29 de diciembre, listos para el sí de Luis |
| 34 Biblioteca en inglés | Revisado, va después del 38. Al fusionarlo se quita "(ES)" en `secciones/secciones.js` y se sube su `?v=` |
| 36 Vida universitaria | Revisado. Falta el calendario de pregrado de la UNAL Medellín y quién lo mantiene |
| 31 Atalaya | Revisado. Sin una revisión nueva, el 12 de enero queda sin convocatorias vigentes. Falta quién la mantiene |
| 19 Confianza | No fusionar. Rescatar el paso 2 y cerrar |
| 18 Admisiones | En espera. Es otro producto |
| 17 Rediseño del inicio | En pausa. Choca con conservar el diseño original |
| 16 Primer corte 2027 y 12 Legal | Después del paso 3. Unir el texto legal en uno solo |
| 15 y 13 Cursos | Aparte. El 13 es muy grande para revisarlo entero |
| 11 Skill de Instagram | Aparte. No toca el sitio |
| 4 y 1 Reportes | Cerrar cuando se pasen aquí los pendientes que sigan vigentes |

## Quién hace qué

| Claude | ChatGPT (Dot) |
|---|---|
| Respaldo y pasos 1, 2, 3, 4, 5 y 7 | Paso 6 |
| Revisa los PR de Dot | Revisa los PR de Claude |

## Cómo se revierte

- **Sitio:** `git revert -m 1 <commit de fusión>`, subir el número de `CACHE` en `sw.js` y publicar por PR. Nunca `reset` ni `push --force` en `main`.
- **Punto de regreso completo:** `b598a28`, anterior al PR 20.
- **Supabase:** la reversa va escrita en el mismo PR, a partir de la copia previa de las filas.
- **Cuándo revertir sin discutir:** falla el ingreso, el pago, el acceso Pro o la carga de un simulacro.

## Decisiones que son de Luis

1. ~~Aplicar la corrección de las 14 soluciones en Supabase.~~ Hecho el 27 de diciembre. La segunda tanda del servidor también. Queda fusionar la del sitio.
2. ~~Un solo motor de mallas y cuál.~~ Rumbo, decidido el 27 de diciembre por encargo de Luis.
3. Qué pasa con el PR 17.
4. Si vida universitaria se mantiene, y quién la actualiza.
5. El nombre definitivo, antes de invertir en páginas nuevas con la marca actual.
