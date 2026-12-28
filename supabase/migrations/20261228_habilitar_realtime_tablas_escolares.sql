-- Habilitar eventos Realtime solo en las tablas centrales que ya sincroniza
-- el frontend. No cambia filas, políticas RLS ni permisos.
do $$
declare
  tabla text;
  tablas text[] := array[
    'estudiantes','docentes','matriculas','asignaciones',
    'asistencias','calificaciones','padres_tutores'
  ];
begin
  if not exists (select 1 from pg_publication where pubname='supabase_realtime') then
    raise exception 'No existe la publicación supabase_realtime';
  end if;
  foreach tabla in array tablas loop
    if to_regclass(format('public.%I',tabla)) is not null
       and not exists (
         select 1 from pg_publication_tables
         where pubname='supabase_realtime'
           and schemaname='public' and tablename=tabla
       ) then
      execute format('alter publication supabase_realtime add table public.%I',tabla);
    end if;
  end loop;
end $$;
