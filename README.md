# MathUNAL — App (PWA)

App de una sola página, instalable y con soporte offline. Sin framework, sin build step: `index.html` es HTML+CSS+JS inline (SPA con router por hash y `<template>`).

## Archivos
- `index.html` — la app completa (routing por hash, templates lazy-loaded, i18n manual ES/EN)
- `manifest.json` — metadatos PWA (nombre, íconos, color)
- `sw.js` — service worker (caché offline de la app + KaTeX). **Sube el número de `CACHE` en cada release** o los usuarios seguirán viendo la versión vieja cacheada.
- `icon-*.png`, `favicon.png` — íconos
- `*-parciales/` — material digitalizado (PDFs) organizado por materia
- `supabase/` — config local de la CLI de Supabase (no se despliega, solo referencia para el proyecto vinculado)

## Producción
Publicado en **https://mathunal.com** vía GitHub Pages (repo `lgarciaal10/mathunal`, branch `main`, dominio propio con `CNAME`, HTTPS activo). Cualquier push a `main` se despliega automáticamente.

## Backend (Supabase — ya integrado, no requiere setup)
El frontend habla directo con la REST API de Supabase usando la `Publishable key` (equivalente moderno de la key `anon` — pública por diseño, protegida por RLS). Las Edge Functions usan una `Secret key` separada (equivalente moderno de `service_role`), nunca expuesta al navegador.
- **`materiales`** — catálogo de PDFs (complementa al objeto `MATS` hardcodeado en `index.html`).
- **`explicaciones`** — explicaciones de IA pre-generadas por pregunta de examen. Solo lectura pública.
- **`aportes`** — material que suben los usuarios (moderado: solo visible tras `estado='aprobado'`).
- **`stats`**, **`premium_usuarios`**, **`parciales_reportados`** — contador de visitas, gate de acceso premium, reportes de fecha de parcial.
- Bucket `Materiales` — público de solo lectura, sin políticas de escritura desde el navegador.

Todas las escrituras sensibles (aprobar aportes, activar premium) pasan por Edge Functions con `service_role`, nunca directo desde el navegador.

## Pagos (Wompi)
El desbloqueo de soluciones (modal "Unlock solutions") usa el widget real de Wompi con key de **producción** (`pub_prod_...`) — tarjeta, PSE, Nequi. El "Pack Salva-Semestre" de la sección de aportes usa un flujo distinto: WhatsApp con pago manual. Son dos productos/rutas de compra separadas, no un fallback.

## Funciona YA
- ✅ Navegación entre Home / Simulacros / Materia / Formulario / Banco de Exámenes / Juegos / Diagnóstico
- ✅ Simulacros con LaTeX, retroalimentación y explicaciones (locales o vía Supabase)
- ✅ Guarda resultados y progreso (localStorage) — puedes reanudar exámenes
- ✅ Calculadora de notas, promedio ponderado, plan semanal del parcial
- ✅ Offline: una vez cargada, funciona sin internet
- ✅ Instalable como app en celular/escritorio
- ✅ Español/Inglés, tres temas (oscuro/gris/claro)

## Nota sobre seguridad del Premium
El desbloqueo actual verifica el correo contra `premium_usuarios` en Supabase (RLS cerrado, sin políticas de acceso público — solo se consulta vía función server-side).

## Analíticas
Google Analytics 4 (`G-KPYPGY35D3`) mide visitas, adquisición y eventos personalizados. Microsoft Clarity (`y6zg9xzqa5`) complementa con grabaciones de sesión, mapas de calor, clics y profundidad de desplazamiento.

Eventos personalizados de GA4 — un solo punto de entrada, `window.muTrack(nombre, params)`, definido junto a `SUBJECTS` en `index.html`. Clarity registra en paralelo el comportamiento anónimo de navegación:

| Evento | Cuándo dispara | Parámetros |
|---|---|---|
| `language_change` | Cambio real de idioma (no en la carga inicial ni si ya estaba en ese idioma) | `to: 'es'\|'en'` |
| `theme_change` | Cambio real de tema | `to: 'dark'\|'gray'\|'light'` |
| `search` | Búsqueda en banco de exámenes o fórmulas, con *debounce* de 700ms (no dispara por cada tecla) | `context: 'banco'\|'formulas'`, `query` |
| `premium_unlock_open` | Se abre el modal de desbloqueo premium | `page` (materia activa) |
| `whatsapp_click` | Click en cualquier link a `wa.me`/WhatsApp | `url` |
| `document_download` | Click en un link a un PDF en Supabase Storage | `url`, `file` |
| `external_link_click` | Click en cualquier otro link externo (Instagram, etc.) | `url`, `domain` |
| `404_error` | Carga de `404.html` (ruta que no existe ni en el router SPA ni en GitHub Pages) | `path` |
| `diag_start` / `diag_complete` | Empieza / termina el diagnóstico gratis | `course_id`, `n`, `correctas` |
| `sim_start` / `sim_complete` | Empieza / termina un simulacro (después del muro Pro) | `course_id`, `exam`, `corte`, `tipo`, `pro`, `nota_entera`, `aprobado` |
| `reminder_cta_view` / `reminder_optin` | Se muestra / se guarda "Avísame antes del parcial" en los resultados | `course_id` |
| `paywall_view` | Se abre el muro de Simulacro Pro | `ctx` (`corte`/`analisis`/`solucion`), `course_id` |
| `paywall_pay_click` | Clic en pagar sin cuenta (lo manda a crear cuenta) | `course_id`, `con_cuenta` |
| `begin_checkout` | Se abre el widget de Wompi (evento recomendado de GA4) | `currency`, `value`, `items` |
| `purchase` | Pago aprobado, una sola vez por referencia (widget o regreso de Nequi/PSE) | `transaction_id`, `currency`, `value`, `items` |
| `subject_page_cta` | Clic en un botón de las páginas `/simulacro/<materia>/` | `cta`, `course_id` |

Embudo sugerido en GA4 (Explorar → Exploración de embudo): `diag_start` → `diag_complete` → `paywall_view` → `begin_checkout` → `purchase`.

`whatsapp_click`/`document_download`/`external_link_click` se capturan con **un solo listener delegado** en `document` (no hay que instrumentar cada link a mano — cualquier link nuevo que apunte a Storage o WhatsApp se trackea automático).

No se implementó `comparison_click` porque las tarjetas de la comparación con/sin MathUNAL no llevan a ningún destino todavía (ver hallazgo de la auditoría) — agregarlo cuando se decida a dónde deben llevar.
