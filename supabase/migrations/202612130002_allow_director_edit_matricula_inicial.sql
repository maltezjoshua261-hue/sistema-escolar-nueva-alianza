-- Permite corregir la matrícula inicial únicamente al Director.
-- Los docentes pueden consultar, pero no insertar, actualizar ni eliminar.
create or replace function public.bloquear_cambios_matricula_inicial()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'La matrícula inicial no se puede eliminar; solicite una corrección al Director.';
  end if;

  if not public.es_director() then
    raise exception 'Solo el Director puede corregir la matrícula inicial.';
  end if;

  return new;
end;
$$;

drop policy if exists matricula_inicial_update_director
on public.matricula_inicial;

create policy matricula_inicial_update_director
on public.matricula_inicial
for update
to authenticated
using (public.es_director())
with check (public.es_director());
