# Práctica interactiva · MathUNAL

Paso 6.2 de la hoja de ruta propuesta en el PR 21; extracción independiente del laboratorio V27, basada en `main` `b598a2836188f76fbff6c8925834c9ae8db457d9`. Solo se agrega esta carpeta. **No se ha conectado ni publicado el módulo.** No hay cambios en portada, caché, datos de cuentas ni pagos.

## Uso

Abrir `/aprender-interactivo/` desde un servidor HTTP que sirva el repositorio. Elegir una de cinco áreas y tres niveles, ajustar los datos con deslizadores o valores exactos, resolver, usar hasta tres pistas y comprobar el resultado. Se trata de ejercicios originales MathUNAL, no de parciales oficiales. Hay textos y ejercicios ES/EN (idioma en ⚙, leído desde la preferencia `mu-lang`), cuatro temas originales y movimiento reducido respetado. El historial local guarda como máximo 300 ejercicios distintos, sin sincronización. No se utiliza para calificaciones ni se vincula a una cuenta.

### Precisión numérica

En V27 se comparaba con ±0,005 sin tener en cuenta la escala; la primera versión de este PR corrigió ese error, pero el redondeo doble rechazaba algunas respuestas con mayor precisión. La corrección de revisión del 27 de diciembre aplica estas reglas:

- Si el resultado es un entero (incluido cero), se pide y comprueba el valor exacto.
- Para resultados no enteros, se piden **cuatro cifras significativas**: `3 - floor(log10(abs(respuesta)))` determina el número de decimales (o la potencia de diez de redondeo si es negativo). La instrucción y el resultado mostrado indican la precisión solicitada.
- La respuesta se compara con el valor matemático sin redondear: la diferencia absoluta debe ser menor o igual a media unidad del último decimal pedido, más un margen exclusivamente para ruido de coma flotante. No se redondea la entrada. Se acepta mayor precisión dentro de ese intervalo, incluidas las mitades.
- Coma, punto decimal y notación científica son válidos (sin separadores de miles ni unidades). Se rechazan entradas vacías, ambiguas y no finitas.

Ejemplos: 42,06476 requiere dos decimales y acepta 42,065; 1188,81 µε requiere cero decimales y acepta 1188,8 y 1189; 0,025 mol/L se muestra como 0,02500 y rechaza 0,025125 (error de 0,5 %); 5 s exactos no acepta 5,004.

### Metadatos y caché

La página incluye canonical https://mathunal.com/aprender-interactivo/ y etiquetas Open Graph acordes a la biblioteca publicada. Los CSS y JS locales se solicitan actualmente con `?v=1`. Aumentar el número de versión de cada activo cuando se modifique en una entrega futura para que una copia del HTML nueva no solicite un activo antiguo en caché. No se cambia el service worker del sitio desde esta carpeta.

## Reproducción de las verificaciones

```sh
node aprender-interactivo/test.cjs
# En entorno aislado con jsdom@26.1.0 en NODE_PATH:
node aprender-interactivo/test-dom.cjs
```

- 26 grupos de pruebas de cálculo/estado y metadatos. Incluyen 6.000 escenarios (400 semillas por cada una de las 15 familias), contrastados con expresiones independientes (con conversiones SI en materiales y química): 4.130 no enteros y 1.870 enteros. 24.780 entradas de 5, 6 o 7 cifras se prueban con ambos separadores decimales; también se prueba redondeo independiente a 4 cifras y se rechazan desviaciones de ±0,5 % y ±20 % en todos los resultados no nulos. Regresiones 42,06476 y 1188,81, cero, mitades, unidades, historial y versionado.
- 8 grupos DOM (ES/EN × cuatro temas, 15 familias y una dilución específica por grupo), sin red ni cuentas: 128 recorridos de generación, pistas, comprobación, resultado mostrado, persistencia y vínculos autorizados.
- La revisión coordinada también ejecutó las seis regresiones del main actual (5eee6e5), con jsdom@26.1.0; todas pasan, sin rebasar esta rama.
- Los enlaces solo apuntan a la propia carpeta y rutas existentes en main: inicio, fórmulas, simulacros, diagnóstico, biblioteca, materias, promedio y calendario. No depende de rutas de otros módulos aún no aprobados.

## Integración y reversa

Claude añadirá el acceso desde la portada si Luis aprueba esta carpeta; ningún cambio a archivos raíz es parte de este PR. No se activa ninguna implementación de cuentas o pagos. Si se integra y hay que revertir, retirar esta carpeta por PR y pedir a Claude que deshaga su enlace de portada y actualice la caché, si llegó a crearlos.

No hay pruebas en teléfono físico, Safari o Firefox, ni pruebas de sincronización, transacciones o producción. No se incluye contenido Pro. No se publica automáticamente al abrir el PR.
