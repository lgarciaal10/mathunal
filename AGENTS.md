# Reglas para cualquier asistente que trabaje en este repositorio

Aplican igual para Claude y para ChatGPT (Dot). El estado y el orden de trabajo están en [docs/HOJA-DE-RUTA.md](docs/HOJA-DE-RUTA.md). Léela antes de tocar algo y actualízala en el mismo PR. Mientras esos documentos sigan sin fusionar, se leen en el PR 21 y Dot pone su avance en la descripción de su propio PR.

## Lo que no se negocia

1. **`main` es producción.** GitHub Pages lo publica al instante. Nadie empuja directo a `main`. Todo entra por PR y lo fusiona Luis, o alguien con su sí expreso para ese PR.
2. **Nunca reemplazar `index.html` completo**, ni pegar encima el de un paquete. Se llevan cambios puntuales sobre el `main` del día.
3. **Supabase y Wompi:** nada de SQL de escritura, migraciones ni despliegue de funciones sin el sí de Luis para ese cambio. El SQL va escrito en el PR, con su respaldo y su reversa. Si trae contenido Pro, se le entrega a Luis en privado y el PR solo lo menciona.
4. **El diseño está congelado.** Se conserva el inicio actual y su orden. Cambiarlo es decisión de Luis, no un efecto secundario.
5. **Este repositorio es público.** Nada de claves, ventas, datos de usuarios ni fallas explotables sin corregir. Eso se le dice a Luis en privado.

## Diseño

| Uso | Valor |
|---|---|
| Fondo y tarjetas | `#060B1E` y `#0E1D3C` |
| Acento | `#E8632A` (tema claro `#C04309`; en botones se respeta el degradado que ya usa `main`) |
| Títulos | Literata |
| Texto | Space Grotesk |
| Datos (cifras, fechas, códigos) | IBM Plex Mono, nunca párrafos |

Línea sobria. Se respeta `prefers-reduced-motion`. Las páginas nuevas funcionan en los cuatro temas y en 390 px de ancho sin desbordarse.

## Contenido

- Solo material original, marcado "(MathUNAL)". No se copian parciales, libros ni apuntes.
- Todo resultado se verifica con sympy o con un cálculo independiente antes de entrar. La prueba queda en el PR.
- Una solución vive en dos partes: `index.html` y la tabla `sim_solutions`. **Si se corrige una, se corrige la otra en la misma entrega**, en español y en inglés.

## Quién lleva qué

| Claude | ChatGPT (Dot) |
|---|---|
| `index.html`, `exam-en.json`, `sw.js` | Módulos nuevos de V27, cada uno en su carpeta |
| Supabase y pagos | |
| Mallas y horario | |

Dot no toca lo de la primera columna. Si un módulo necesita un enlace, un botón o un cambio ahí, lo pide en su PR y Claude lo hace. El reparto lo cambia Luis.

## Ramas y turnos

- Ramas `claude/<tarea>` y `dot/<tarea>`, siempre desde el `main` del día. Un PR por tarea, en borrador hasta que esté probado.
- Nadie empuja a la rama del otro. Si hace falta algo de ella, se pide o se copia el commit con `git cherry-pick -x`.
- **`index.html` tiene un solo turno.** Lo lleva Claude, pero en varios hilos a la vez, así que cada PR que lo toque se anota en la tabla de turnos de la hoja de ruta.
- Los módulos nuevos van en su carpeta, con su CSS y JS, sin meter bloques grandes en `index.html`.
- El número de `CACHE` en `sw.js` se fija al fusionar: el que siga al de `main`.

## Antes de pedir revisión

1. Pasan las pruebas de `tests/`.
2. Se abrió en Chromium, en computador y en celular, sin errores de consola, y hay capturas en el PR.
3. El PR dice qué cambia, qué no se probó y cómo se revierte.
4. Si algo no se pudo verificar, se dice. No se escribe "probado" por suposición.
