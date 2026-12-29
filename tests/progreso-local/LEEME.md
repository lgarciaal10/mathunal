# Progreso por cuenta, contra un Supabase local

Levanta Postgres, Auth, PostgREST y un buzón de correo en Docker, solo en `127.0.0.1`. No usa llaves reales, no manda correos afuera y no se enlaza a ningún proyecto.

```
tests/progreso-local/levantar.sh          # deja la tabla `progreso` como está hoy, vacía
node tests/progreso-local/servidor.cjs    # permisos y guardados a la vez
node tests/progreso-local/navegador.cjs   # la página en Chromium, entrando con el código del correo
docker rm -f sl-db sl-auth sl-rest sl-mail sl-plantilla; docker network rm sl   # borrar todo
```

Las dos pruebas usan los mismos puertos: una después de la otra. Para guardar capturas: `CAPTURAS=/carpeta`.

`migracion.sql` y `reversa.sql` son los archivos propuestos para producción. **No se aplican sin el sí de Luis.** La página funciona con ellos y sin ellos.
