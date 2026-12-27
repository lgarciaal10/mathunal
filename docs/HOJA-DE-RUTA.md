# Hoja de ruta común

Última revisión: 27 de diciembre de 2026, sobre `main` en `b598a28`.
Reglas de trabajo: [AGENTS.md](../AGENTS.md). Hallazgos con evidencia: [auditoría de V27](auditoria-v27-2026-12-26.md).

**Estado: plan propuesto. Solo se han aplicado las correcciones de datos del paso 1, con el sí de Luis. Nada está fusionado en `main`. Cada paso siguiente espera su sí.**

## Turnos

| Zona | La tiene | Desde | PR |
|---|---|---|---|
| `index.html`, `exam-en.json`, `sw.js` | Claude (el PR 20 está listo y en espera; toca la misma línea) | 27 de diciembre | 21 |
| Supabase (`sim_solutions`) | Libre | | |
| `biblioteca/` | Libre | | |

Para tomar un turno se cambia esta tabla en el primer commit del PR. Se libera al fusionar o cerrar.

## Orden de integración

Cada paso es un PR pequeño. No se empieza el siguiente sobre `index.html` hasta cerrar el anterior.

### 0. Respaldo
- [x] Copia completa del repositorio, 25 ramas, restaurada y comparada con `main` (la tiene Luis en los archivos del proyecto).
- [x] Copia del paquete V27 tal como llegó.
- [ ] Rama `backup/main-2026-12-26` en `b598a28`.
- [ ] Copia de las tablas de Supabase y del código de las tres funciones de pago. Hoy ese código **no está en el repositorio**.

### 1. Soluciones Pro desactualizadas (primero, afecta a quien ya pagó)
El 24 y 25 de diciembre se corrigieron 14 preguntas en `index.html`, pero no en `sim_solutions`. Para quien tiene Pro, la copia del servidor reemplaza a la corregida.
- Entrega: SQL que actualiza las 14 filas en español e inglés, copia previa de esas filas y reversa.
- [x] Aplicado en producción el 27 de diciembre, con el sí de Luis. Se comprobó después: los 28 textos (14 en español y 14 en inglés) son los aprobados, los demás campos quedaron igual y no cambió ninguna otra fila. La copia previa y la reversa las tiene Luis. No están aquí porque incluyen contenido Pro.
- [ ] Prueba que falle si `main` y `sim_solutions` vuelven a separarse.
- [x] Segunda tanda en el servidor: `especiales_p2_6`, `geovec_p1_7`, `geovec_p3_7` y `calcint_pa_7`. Aplicada y comprobada el 27 de diciembre, con el sí de Luis, con copia previa y reversa.
- [ ] Segunda tanda en el sitio: `metnum_p1_7`, `discretas_p3_4` y `discretas_p3_5`. Está en el commit `a633000` del PR 21, sin fusionar. **Choca con el PR 20**, porque los exámenes van en una sola línea de `index.html`: el que se fusione de segundo se rehace sobre el `main` nuevo.
- Terminado cuando: las tres casillas están marcadas.

### 2. Acceso Pro ligado a la cuenta
Portar a una rama nueva desde `main` lo único del PR 19 que falta: `a162846` y sus 17 pruebas (`18a52f0`). Se toma la versión de V27, que también liga el pago en curso a la cuenta.
- Terminado cuando: pasan los 17 casos y se hace una compra de prueba en el sandbox de Wompi. Luego se cierra el PR 19 como reemplazado.
- No incluye el cambio de racha y progreso de V27 (ver paso 5).

### 3. PR 20, Geometría Vectorial
Listo y sin conflictos. Al fusionar se corre enseguida su SQL.

### 4. Pasos completos solo desde el servidor
Quitar de `index.html` y `exam-en.json` los pasos que ya están en `sim_solutions`, como hace V27. **Depende del paso 1**: sin él, Pro se queda solo con la versión vieja. Hay que ajustar `tests/trust-audit.cjs`, que hoy busca esos pasos en el archivo público.

### 5. Inicio: esfera y buscador
- Traer `hero-original.js`. En `main` la esfera no se dibuja. V27 lo arregla y conserva la geometría y los colores.
- Traer el buscador con teclado, con sus textos en inglés.
- La racha por cuenta solo entra si migra sola lo que cada persona ya tiene y mantiene la sincronización.

### 6. Módulos nuevos en carpetas propias
En este orden, un PR por módulo, sin `noindex` y sin los archivos de la vista privada:
1. `/herramientas-academicas/`. Reemplaza las calculadoras que repita.
2. `/aprender-interactivo/`, corrigiendo la tolerancia en los resultados pequeños.
3. `/rutas-aprendizaje/`, unificado con el banco de estudio que V27 trae repetido dentro de `index.html`.
4. `/docentes/`.

### 7. Mallas
Un solo motor. Propuesta: Rumbo, porque ya se conecta con el horario, y convertir a su formato los cuatro planes que no tiene (UIS, UTP, Univalle, Unillanos). Del visor de V27 se rescata la simulación de semestres. Antes de publicar, contrastar las dudas de cada plan con la universidad.

### 8. Vida universitaria
De último. Son 228 fechas y 48 convocatorias que vencen. Entra solo si se define quién las revisa y cada cuánto. Cada dato muestra su fuente y la fecha de revisión, y lo vencido se oculta solo.

## Qué hacer con cada PR abierto

| PR | Propuesta |
|---|---|
| 20 Geometría | Fusionar en el paso 3 |
| 19 Confianza | No fusionar. Rescatar el paso 2 y cerrar |
| 18 Admisiones | En espera. Es otro producto |
| 17 Rediseño del inicio | En pausa. Choca con conservar el diseño original |
| 16 Primer corte 2027 y 12 Legal | Después del paso 3. Unir el texto legal en uno solo |
| 15 y 13 Cursos | Aparte. El 13 es muy grande para revisarlo entero |
| 11 Skill de Instagram | Aparte. No toca el sitio |
| 4 y 1 Reportes | Cerrar cuando se pasen aquí los pendientes que sigan vigentes |

## Quién hace qué (propuesta)

| Claude | ChatGPT (Dot) |
|---|---|
| Pasos 1, 2, 3, 4 y 7 | Pasos 5, 6 y 8 |
| Revisa los PR de Dot | Revisa los PR de Claude |

## Cómo se revierte

- **Sitio:** `git revert -m 1 <commit de fusión>`, subir el número de `CACHE` en `sw.js` y publicar por PR. Nunca `reset` ni `push --force` en `main`.
- **Punto de regreso completo:** `b598a28`.
- **Supabase:** la reversa va escrita en el mismo PR, a partir de la copia previa de las filas.
- **Cuándo revertir sin discutir:** falla el ingreso, el pago, el acceso Pro o la carga de un simulacro.

## Decisiones que son de Luis

1. ~~Aplicar la corrección de las 14 soluciones en Supabase.~~ Hecho el 27 de diciembre. La segunda tanda del servidor también. Queda fusionar la del sitio.
2. Un solo motor de mallas y cuál.
3. Qué pasa con el PR 17.
4. Si vida universitaria se mantiene, y quién la actualiza.
5. El nombre definitivo, antes de invertir en páginas nuevas con la marca actual.
