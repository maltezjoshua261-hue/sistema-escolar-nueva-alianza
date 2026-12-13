-- Protege la matrícula inicial como fotografía histórica anual.
-- El registro cero de La Esperanza 2027 fue una prueba confirmada por el usuario.
delete from public.matricula_inicial
where anio = 2027 and codigo_centro = '17751' and total = 0;

drop policy if exists matricula_inicial_update_centro_director
on public.matricula_inicial;

create or replace function public.bloquear_cambios_matricula_inicial()
returns trigger
language plpgsql
as $$
begin
  raise exception 'La matrícula inicial ya es un registro histórico y no se puede modificar ni eliminar.';
end;
$$;

drop trigger if exists trg_bloquear_cambios_matricula_inicial
on public.matricula_inicial;

create trigger trg_bloquear_cambios_matricula_inicial
before update or delete on public.matricula_inicial
for each row execute function public.bloquear_cambios_matricula_inicial();
