-- Sistema Escolar Nueva Alianza
-- Centralizacion segura de modulos que aun usan almacenamiento local.
-- Esta migracion crea una tabla de registros por modulo/centro.
-- No modifica ni elimina ninguna tabla ni dato existente.

create table if not exists public.datos_modulos (
  id uuid primary key default gen_random_uuid(),
  modulo text not null,
  codigo_centro text not null,
  registro_id text not null,
  datos jsonb not null default '{}'::jsonb,
  eliminado boolean not null default false,
  actualizado_por uuid references auth.users(id) on delete set null,
  actualizado_en timestamptz not null default now(),
  constraint datos_modulos_modulo_chk check (
    modulo in (
      'expedientes',
      'padres_tutores',
      'promociones',
      'horarios',
      'planificaciones',
      'seguimientos',
      'alertas',
      'auditoria',
      'evaluaciones',
      'comunicaciones',
      'planes_mejora',
      'convivencia',
      'reuniones',
      'acuerdos',
      'configuracion',
      'cierres_anuales'
    )
  ),
  constraint datos_modulos_centro_chk check (
    codigo_centro in (
      '17683','39183','29271','17751',
      '17858','17880','37038','30870',
      '__NER__'
    )
  ),
  constraint datos_modulos_registro_chk check (length(registro_id) between 1 and 200),
  constraint datos_modulos_modulo_centro_registro_key unique (modulo, codigo_centro, registro_id)
);

create index if not exists datos_modulos_centro_modulo_idx
  on public.datos_modulos (codigo_centro, modulo);

create index if not exists datos_modulos_actualizado_idx
  on public.datos_modulos (actualizado_en desc);

alter table public.datos_modulos enable row level security;

drop policy if exists datos_modulos_select on public.datos_modulos;
create policy datos_modulos_select
  on public.datos_modulos
  for select
  to authenticated
  using (
    public.es_director()
    or (
      public.es_docente()
      and codigo_centro = public.mi_codigo_centro()
      and codigo_centro <> '__NER__'
    )
  );

drop policy if exists datos_modulos_insert on public.datos_modulos;
create policy datos_modulos_insert
  on public.datos_modulos
  for insert
  to authenticated
  with check (
    public.es_director()
    or (
      public.es_docente()
      and codigo_centro = public.mi_codigo_centro()
      and codigo_centro <> '__NER__'
    )
  );

drop policy if exists datos_modulos_update on public.datos_modulos;
create policy datos_modulos_update
  on public.datos_modulos
  for update
  to authenticated
  using (
    public.es_director()
    or (
      public.es_docente()
      and codigo_centro = public.mi_codigo_centro()
      and codigo_centro <> '__NER__'
    )
  )
  with check (
    public.es_director()
    or (
      public.es_docente()
      and codigo_centro = public.mi_codigo_centro()
      and codigo_centro <> '__NER__'
    )
  );

grant select, insert, update on public.datos_modulos to authenticated;

comment on table public.datos_modulos is
  'Almacenamiento centralizado por registro para modulos complementarios del Sistema Escolar Nueva Alianza. Las eliminaciones se representan mediante tombstones para evitar borrar datos por sincronizaciones incompletas.';


-- Copiar los 12 registros familiares existentes a la nueva estructura central
-- sin borrar ni alterar la tabla original. La restriccion UNIQUE hace la copia idempotente.
insert into public.datos_modulos (
  modulo, codigo_centro, registro_id, datos, eliminado, actualizado_en
)
select
  'padres_tutores',
  p.codigo_centro,
  p.id::text,
  jsonb_build_object(
    'id', p.id::text,
    'estudianteSupabaseId', p.estudiante_id::text,
    'estudianteNombre', p.estudiante_nombre,
    'codigo_centro', p.codigo_centro,
    'anio', p.anio,
    'parentesco', p.parentesco,
    'nombre', p.nombre,
    'cedula', p.cedula,
    'telefono', p.telefono,
    'correo', p.correo,
    'ocupacion', p.ocupacion,
    'direccion', p.direccion,
    'emergencia', p.emergencia,
    'telefonoEmergencia', p.telefono_emergencia,
    'principal', p.principal,
    'estado', p.estado,
    'observacion', p.observacion
  ),
  false,
  p.updated_at
from public.padres_tutores p
on conflict (modulo, codigo_centro, registro_id) do nothing;
