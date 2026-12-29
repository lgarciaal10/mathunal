-- Tabla public.progreso como está hoy, vacía. Solo para la base local desechable.
create table public.progreso(user_id uuid not null primary key references auth.users(id) on delete cascade, data jsonb not null default '{}', updated_at timestamptz not null default now());
alter table public.progreso enable row level security; grant all on public.progreso to anon,authenticated,service_role;
create policy progreso_update_own on public.progreso for UPDATE to public using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy progreso_insert_own on public.progreso for INSERT to public with check (auth.uid() = user_id);
create policy progreso_select_own on public.progreso for SELECT to public using (auth.uid() = user_id);
CREATE OR REPLACE FUNCTION public.progreso_touch()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  new.updated_at = now();
  return new;
end $function$;
CREATE TRIGGER progreso_touch_trg BEFORE UPDATE ON public.progreso FOR EACH ROW EXECUTE FUNCTION progreso_touch();
