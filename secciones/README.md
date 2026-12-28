# Menú de las cinco secciones

`secciones.js` es la única lista de enlaces del menú. La usan el inicio, sus páginas internas, la biblioteca, los módulos, la malla y el horario.

- **Agregar o mover un enlace:** se edita `SECCIONES` o `MAS`, y se sube el `?v=` de `secciones.js` en las páginas que lo cargan (`grep -rl secciones.js --include=index.html .`).
- **Una página que todavía no existe** lleva `pendiente:true` y no se pinta en ninguna parte.
- **Una página nueva** carga `secciones.css` y `secciones.js`, y pone `data-mus="barra"` donde va la barra. Los enlaces que ya trae ese bloque son el respaldo si el archivo no carga.
- **Prueba:** `node tests/secciones.cjs`, con Playwright y Chromium.
