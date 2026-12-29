-- Deja la tabla como estaba. No borra ni cambia el progreso de nadie.
begin;
drop function if exists public.progreso_guardar(bigint, jsonb);
drop trigger if exists progreso_revision_trg on public.progreso;
drop function if exists public.progreso_revision();
alter table public.progreso drop constraint if exists progreso_data_valida, drop column if exists revision;
commit;
notify pgrst, 'reload schema';
