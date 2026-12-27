# Práctica interactiva · MathUNAL

Paso 6.2 de la hoja de ruta propuesta en el PR 21; extracción independiente del laboratorio V27, basada en `main` `b598a2836188f76fbff6c8925834c9ae8db457d9`. Solo se agrega esta carpeta. **No se ha conectado ni publicado el módulo.** No hay cambios en portada, caché, datos de cuentas ni pagos.

## Uso

Abrir `/aprender-interactivo/` desde un servidor HTTP que sirva el repositorio. Elegir una de cinco áreas y tres niveles, ajustar los datos con deslizadores o valores exactos, resolver, usar hasta tres pistas y comprobar el resultado. Se trata de ejercicios originales MathUNAL, no de parciales oficiales. Hay textos y ejercicios ES/EN (idioma en ⚙, leído desde la preferencia `mu-lang`), cuatro temas originales y movimiento reducido respetado. El historial local guarda como máximo 300 ejercicios distintos, sin sincronización. No se utiliza para calificaciones ni se vincula a una cuenta.

### Precisión numérica

La versión anterior comparaba el resultado numérico con ±0,005. En una dilución cuya respuesta es 0,025 mol/L, eso admitía tanto 0,020 como 0,030 (±20 %).

- Si el valor es un entero, incluido cero, se pide el resultado exacto.
- Para resultados fraccionarios, el módulo pide al menos dos decimales y al menos tres cifras significativas: `max(2, 2 - floor(log10(abs(respuesta))))` decimales. La retroalimentación presenta esa misma precisión.
- Se acepta una respuesta de mayor precisión si redondea al mismo valor que el resultado matemático, en la escala solicitada; las mitades se redondean alejándose del cero. No se aplica una tolerancia absoluta fija.
- Coma, punto decimal y notación científica son válidos (sin separadores de miles ni unidades). Se rechazan entradas vacías, ambiguas y no finitas.

Ejemplos: dilución de 0,0250 mol/L acepta 0,025; rechaza 0,020 y 0,030. Alargamiento de 0,01190476... mm acepta 0,0119 o mayor precisión que redondee igual, pero no 0,01. Un resultado entero de 5 s no acepta 5,004.

## Reproducción de las verificaciones

```sh
node aprender-interactivo/test.cjs
# En entorno aislado con jsdom@26.1.0 en NODE_PATH:
node aprender-interactivo/test-dom.cjs
```

- 23 grupos de pruebas de cálculo/estado. Incluyen 6.000 escenarios (400 semillas por cada una de las 15 familias), fórmulas contrastadas con expresiones independientes (con conversiones SI en materiales y química), redondeo español/inglés, rechazo de desviaciones del 20 %, casos cero y mitad, validación de datos e historial.
- 8 grupos DOM (ES/EN × cuatro temas, 15 familias por grupo), sin red ni cuentas: 120 recorridos de generación, pistas, comprobación, resultado mostrado, persistencia y vínculos autorizados.
- Los seis archivos de regresión de main pasan en la base exacta con jsdom@26.1.0 (ver descripción del PR; comprobación coordinada del equipo).
- Los enlaces solo apuntan a la propia carpeta y rutas existentes en main: inicio, fórmulas, simulacros, diagnóstico, biblioteca, materias, promedio y calendario. No depende de rutas de otros módulos aún no aprobados.

## Integración y reversa

Claude añadirá el acceso desde la portada si Luis aprueba esta carpeta; ningún cambio a archivos raíz es parte de este PR. No se activa ninguna implementación de cuentas o pagos. Si se integra y hay que revertir, retirar esta carpeta por PR y pedir a Claude que deshaga su enlace de portada y actualice la caché, si llegó a crearlos.

No hay pruebas en teléfono físico, Safari o Firefox, ni pruebas de sincronización, transacciones o producción. No se incluye contenido Pro. No se publica automáticamente al abrir el PR.
