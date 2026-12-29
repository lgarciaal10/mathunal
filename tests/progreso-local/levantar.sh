#!/bin/bash
# Supabase local desechable con las imágenes oficiales (Postgres, Auth, PostgREST) y Mailpit para los correos.
set -e
J=clave-local-sin-valor-de-al-menos-32-caracteres; P=postgres
docker rm -f sl-db sl-auth sl-rest sl-mail sl-plantilla >/dev/null 2>&1 || true
docker network inspect sl >/dev/null 2>&1 || docker network create sl >/dev/null
docker run -d --name sl-db --network sl -e POSTGRES_PASSWORD=$P -e JWT_SECRET=$J -e JWT_EXP=3600 -p 127.0.0.1:54322:5432 supabase/postgres:17.6.1.178 >/dev/null
docker run -d --name sl-mail --network sl -p 127.0.0.1:54324:8025 axllent/mailpit:latest >/dev/null
# plantilla con el código de 6 dígitos, como la de producción
docker run -d --name sl-plantilla --network sl --entrypoint sh axllent/mailpit:latest -c 'while true; do printf "HTTP/1.1 200 OK\r\nContent-Type: text/html\r\nContent-Length: 38\r\nConnection: close\r\n\r\n<p>Tu codigo: <b>{{ .Token }}</b></p>\n" | nc -l -p 80 >/dev/null; done' >/dev/null
for i in $(seq 60); do docker exec -e PGPASSWORD=$P sl-db psql -h 127.0.0.1 -U supabase_admin -d postgres -Atc 'select 1' >/dev/null 2>&1 && break; sleep 1; done; sleep 3
docker exec -i -e PGPASSWORD=$P sl-db psql -h 127.0.0.1 -U supabase_admin -d postgres -q -v ON_ERROR_STOP=1 <<S
alter role authenticator with login password '$P'; alter role supabase_auth_admin with login password '$P'; alter role postgres password '$P';
S
docker run -d --name sl-auth --network sl -p 127.0.0.1:54325:9999 \
 -e GOTRUE_API_HOST=0.0.0.0 -e GOTRUE_API_PORT=9999 -e API_EXTERNAL_URL=http://127.0.0.1:54321/auth/v1 \
 -e GOTRUE_DB_DRIVER=postgres -e GOTRUE_DB_DATABASE_URL=postgres://supabase_auth_admin:$P@sl-db:5432/postgres \
 -e GOTRUE_SITE_URL=http://127.0.0.1:8123 -e GOTRUE_URI_ALLOW_LIST='http://127.0.0.1:8123/**' -e GOTRUE_JWT_SECRET=$J -e GOTRUE_JWT_EXP=${JWT_EXP:-3600} \
 -e GOTRUE_JWT_AUD=authenticated -e GOTRUE_JWT_ADMIN_ROLES=service_role -e GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated \
 -e GOTRUE_EXTERNAL_EMAIL_ENABLED=true -e GOTRUE_MAILER_AUTOCONFIRM=false -e GOTRUE_SMTP_HOST=sl-mail -e GOTRUE_SMTP_PORT=1025 \
 -e GOTRUE_SMTP_ADMIN_EMAIL=local@example.test -e GOTRUE_SMTP_SENDER_NAME=Local -e GOTRUE_SMTP_MAX_FREQUENCY=1s \
 -e GOTRUE_MAILER_TEMPLATES_CONFIRMATION=http://sl-plantilla/ -e GOTRUE_MAILER_TEMPLATES_MAGIC_LINK=http://sl-plantilla/ -e GOTRUE_RATE_LIMIT_VERIFY=100000 -e GOTRUE_RATE_LIMIT_OTP=100000 -e GOTRUE_RATE_LIMIT_TOKEN_REFRESH=100000 \
 -e GOTRUE_RATE_LIMIT_EMAIL_SENT=1000 -e GOTRUE_MAILER_OTP_LENGTH=6 -e GOTRUE_SECURITY_REFRESH_TOKEN_ROTATION_ENABLED=true -e GOTRUE_SECURITY_REFRESH_TOKEN_REUSE_INTERVAL=10 \
 supabase/gotrue:v2.201.0 >/dev/null
docker run -d --name sl-rest --network sl -p 127.0.0.1:54326:3000 -e PGRST_DB_URI=postgres://authenticator:$P@sl-db:5432/postgres \
 -e PGRST_DB_SCHEMAS=public -e PGRST_DB_EXTRA_SEARCH_PATH=public,extensions -e PGRST_DB_ANON_ROLE=anon -e PGRST_JWT_SECRET=$J -e PGRST_DB_POOL=10 postgrest/postgrest:v13.0.5 >/dev/null
for i in $(seq 40); do curl -fs 127.0.0.1:54325/health >/dev/null && break; sleep 1; done
curl -s 127.0.0.1:54325/health; docker ps --format '{{.Names}} {{.Status}}'
cd "$(dirname "$0")"; docker exec -i -e PGPASSWORD=$P sl-db psql -h 127.0.0.1 -U postgres -d postgres -q -v ON_ERROR_STOP=1 < base.sql
