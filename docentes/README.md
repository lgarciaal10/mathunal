# Taller de actividades docentes · MathUNAL

Módulo autónomo del paso 6.4 de la hoja de ruta acordada en [PR #21](https://github.com/lgarciaal10/mathunal/pull/21), adaptado de la V27. Se integra solamente en `docentes/`. Generación determinista (semilla), filtros por área/nivel, parámetros editables, 12 plantillas originales MathUNAL para cinco áreas, clave docente y hoja estudiantil separadas, HTML/impresión, práctica con enlace local, borrador de contribución y exportación JSON.

## Uso y alcance

- Visita `/docentes/`. No requiere registro ni hace consultas al servidor; las preferencias existentes de tema e idioma (`mu-theme`, `mu-lang`) solo se leen y se cambian a solicitud de la persona. Los borradores de este módulo se guardan en el navegador.
- El enlace de actividad codifica exclusivamente identificadores de plantillas y parámetros numéricos validados. No envía datos a un servidor ni crea grupos.
- El descriptor y los ejercicios son intencionalmente públicos: no es un examen seguro. El archivo de estudiantes no incluye respuestas; el de clave sí.
- Se conserva la nomenclatura de almacenamiento local de V27, sin acceder a datos de cuentas o progreso de otros módulos. Las contribuciones se guardan/exportan localmente, no se envían; el filtro de datos personales no garantiza anonimato.
- Los enlaces apuntan a rutas existentes en main: `/`, `/#formulas`, `/#simulacros`, `/#diagnostico`, `/biblioteca/`. No se usa `/v11.html`, ni el encabezado privado, ni módulos aún no publicados. El acceso desde la portada lo añadirá Claude cuando Luis apruebe el módulo.
- El duplicado de taller docente identificado en la auditoría era el taller del `index.html` de V27, no una ruta ya publicada en main b598a28. No se ha portado dicho taller duplicado.

## Pruebas reproducibles

Desde la raíz de una copia del repositorio:

```sh
node docentes/tests.cjs
# Instalar jsdom 26.1.0 en un directorio temporal, no modificar el repo
NODE_PATH=/ruta/al/node_modules node docentes/browser-smoke.cjs
node --check docentes/model.js
node --check docentes/workspace.js
node --check docentes/identity.js
node --check docentes/locale.js
```

Las pruebas del modelo cubren el descriptor estricto, importación y exportación de códigos, tolerancia de 3 decimales, contribuciones, casos numéricos y 7.200 escenarios (600 por plantilla) recalculados con fórmulas independientes, comprobando coincidencia ES/EN; no son 7.200 ejercicios distintos. El smoke DOM prueba los dos idiomas y cuatro temas, generación, edición, vistas de hoja, calificación, apertura con hash y preferencia de tema. Intercepta todo acceso a red salvo los archivos del módulo, no llama servicios reales.

No implica verificación física de impresión, compatibilidad con todos los navegadores, entrega real de archivos al sistema, dispositivo físico ni prueba con cuentas, pagos o backend. Los módulos nuevos se validan por carpeta; no se cambia portada, servicio de caché, backend ni documentos compartidos. Los textos de controles, plantillas y pasos se presentan en ambos idiomas; nombres/códigos del archivo JSON exportado permanecen estables y los mensajes de validación nativos dependen del navegador.

Reversa: cerrar este PR en borrador o, después de una fusión autorizada, revertir exclusivamente su commit. Claude retirará su eventual enlace de entrada en un PR separado. No hay migraciones.
