-- Reemplaza el modelo genérico de tipos de medición por la ficha técnica
-- simplificada: un registro por fecha de medición con valores cargados por el
-- profe. La app no calcula ni deriva valores.

drop table if exists public.medicion cascade;
drop table if exists public.medicion_tipo cascade;
drop function if exists public.validar_medicion() cascade;

create table public.medicion (
  id uuid primary key default gen_random_uuid(),
  alumno_id uuid not null references public.alumno (id) on delete cascade,
  fecha date not null default current_date check (fecha >= date '2000-01-01'),
  peso_kg numeric(6, 2) check (peso_kg between 20 and 250),
  fuerza_max_derecha_kg numeric(6, 2) check (fuerza_max_derecha_kg between 0 and 300),
  fuerza_max_izquierda_kg numeric(6, 2) check (fuerza_max_izquierda_kg between 0 and 300),
  relacion_fuerza_peso_derecha_pct numeric(6, 2)
    check (relacion_fuerza_peso_derecha_pct between 0 and 500),
  relacion_fuerza_peso_izquierda_pct numeric(6, 2)
    check (relacion_fuerza_peso_izquierda_pct between 0 and 500),
  simetria_pct numeric(6, 2) check (simetria_pct between 0 and 500),
  created_by uuid not null default auth.uid() references public.usuario (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index medicion_alumno_id_fecha_idx
  on public.medicion (alumno_id, fecha desc, created_at desc);

create trigger medicion_set_updated_at
before update on public.medicion
for each row execute function public.set_updated_at();

alter table public.medicion enable row level security;

drop policy if exists medicion_select on public.medicion;
create policy medicion_select on public.medicion
for select to authenticated
using (
  public.current_rol() = 'profe'
  or (
    public.current_rol() = 'alumno'
    and exists (
      select 1
      from public.alumno a
      where a.id = medicion.alumno_id
        and a.usuario_id = (select auth.uid())
        and a.activo
    )
  )
);

drop policy if exists medicion_insert_profe on public.medicion;
create policy medicion_insert_profe on public.medicion
for insert to authenticated
with check (
  public.current_rol() = 'profe'
  and created_by = (select auth.uid())
);

drop policy if exists medicion_update_profe on public.medicion;
create policy medicion_update_profe on public.medicion
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists medicion_delete_profe on public.medicion;
create policy medicion_delete_profe on public.medicion
for delete to authenticated
using (public.current_rol() = 'profe');
