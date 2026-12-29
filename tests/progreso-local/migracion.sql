-- Progreso por cuenta: guardar solo si nadie lo cambió entre tanto.
-- Se apoya en la tabla que ya existe (public.progreso) y no toca ni mueve ninguna fila.
-- Compatible en los dos sentidos: las páginas viejas siguen guardando como antes y la
-- página nueva funciona aunque esto no se haya aplicado.
begin;

alter table public.progreso add column revision bigint not null default 1;
alter table public.progreso add constraint progreso_data_valida
  check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 262144);

-- La revisión la lleva la base, no el navegador. Así también cuenta lo que guarde una página vieja.
create function public.progreso_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.revision := 1; else new.revision := old.revision + 1; end if;
  return new;
end $$;
create trigger progreso_revision_trg before insert or update on public.progreso
  for each row execute function public.progreso_revision();

-- La cuenta sale del token, nunca de un parámetro. Con permisos de quien llama: aplica RLS.
create function public.progreso_guardar(p_revision bigint, p_data jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare u uuid := auth.uid(); f public.progreso;
begin
  if u is null then raise exception 'Se necesita una cuenta' using errcode = '42501'; end if;
  if p_revision is null then
    insert into public.progreso (user_id, data) values (u, p_data)
      on conflict (user_id) do nothing returning * into f;
  else
    update public.progreso set data = p_data
      where user_id = u and revision = p_revision returning * into f;
  end if;
  if f.user_id is null then return jsonb_build_object('ok', false, 'conflicto', true); end if;
  return jsonb_build_object('ok', true, 'user_id', f.user_id, 'revision', f.revision, 'data', f.data);
end $$;
revoke all on function public.progreso_guardar(bigint, jsonb) from public, anon;
grant execute on function public.progreso_guardar(bigint, jsonb) to authenticated;
revoke all on function public.progreso_revision() from public, anon, authenticated;

commit;
notify pgrst, 'reload schema';
