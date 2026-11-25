create table public.ejercicio (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (length(btrim(nombre)) > 0),
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.rutina (
  id uuid primary key default gen_random_uuid(),
  alumno_id uuid not null references public.alumno (id) on delete cascade,
  nombre text not null check (length(btrim(nombre)) > 0),
  activa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.rutina_ejercicio (
  id uuid primary key default gen_random_uuid(),
  rutina_id uuid not null references public.rutina (id) on delete cascade,
  ejercicio_id uuid not null references public.ejercicio (id) on delete restrict,
  orden integer not null check (orden >= 0),
  series integer not null check (series > 0),
  repeticiones integer check (repeticiones > 0),
  duracion_segundos integer check (duracion_segundos > 0),
  descanso_segundos integer check (descanso_segundos >= 0),
  notas text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rutina_ejercicio_metrica_check
    check (num_nonnulls(repeticiones, duracion_segundos) = 1),
  constraint rutina_ejercicio_orden_unique unique (rutina_id, orden)
);

create index ejercicio_activo_nombre_idx on public.ejercicio (activo desc, nombre);
create index rutina_alumno_id_idx on public.rutina (alumno_id, activa desc);
create unique index rutina_una_activa_por_alumno_idx
  on public.rutina (alumno_id)
  where activa;
create index rutina_ejercicio_ejercicio_id_idx on public.rutina_ejercicio (ejercicio_id);

create trigger ejercicio_set_updated_at
before update on public.ejercicio
for each row execute function public.set_updated_at();

create trigger rutina_set_updated_at
before update on public.rutina
for each row execute function public.set_updated_at();

create trigger rutina_ejercicio_set_updated_at
before update on public.rutina_ejercicio
for each row execute function public.set_updated_at();

alter table public.ejercicio enable row level security;
alter table public.rutina enable row level security;
alter table public.rutina_ejercicio enable row level security;

drop policy if exists ejercicio_select_profe on public.ejercicio;
create policy ejercicio_select_profe on public.ejercicio
for select to authenticated
using (public.current_rol() = 'profe');

drop policy if exists ejercicio_insert_profe on public.ejercicio;
create policy ejercicio_insert_profe on public.ejercicio
for insert to authenticated
with check (public.current_rol() = 'profe');

drop policy if exists ejercicio_update_profe on public.ejercicio;
create policy ejercicio_update_profe on public.ejercicio
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists ejercicio_select_alumno on public.ejercicio;
create policy ejercicio_select_alumno on public.ejercicio
for select to authenticated
using (
  exists (
    select 1
    from public.rutina_ejercicio re
    join public.rutina r on r.id = re.rutina_id
    join public.alumno a on a.id = r.alumno_id
    where re.ejercicio_id = ejercicio.id
      and r.activa
      and a.usuario_id = (select auth.uid())
  )
);

drop policy if exists rutina_select_profe on public.rutina;
create policy rutina_select_profe on public.rutina
for select to authenticated
using (public.current_rol() = 'profe');

drop policy if exists rutina_insert_profe on public.rutina;
create policy rutina_insert_profe on public.rutina
for insert to authenticated
with check (public.current_rol() = 'profe');

drop policy if exists rutina_update_profe on public.rutina;
create policy rutina_update_profe on public.rutina
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists rutina_delete_profe on public.rutina;
create policy rutina_delete_profe on public.rutina
for delete to authenticated
using (public.current_rol() = 'profe');

drop policy if exists rutina_select_alumno on public.rutina;
create policy rutina_select_alumno on public.rutina
for select to authenticated
using (
  activa
  and alumno_id in (
    select a.id
    from public.alumno a
    where a.usuario_id = (select auth.uid())
  )
);

drop policy if exists rutina_ejercicio_select_profe on public.rutina_ejercicio;
create policy rutina_ejercicio_select_profe on public.rutina_ejercicio
for select to authenticated
using (public.current_rol() = 'profe');

drop policy if exists rutina_ejercicio_insert_profe on public.rutina_ejercicio;
create policy rutina_ejercicio_insert_profe on public.rutina_ejercicio
for insert to authenticated
with check (public.current_rol() = 'profe');

drop policy if exists rutina_ejercicio_update_profe on public.rutina_ejercicio;
create policy rutina_ejercicio_update_profe on public.rutina_ejercicio
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists rutina_ejercicio_delete_profe on public.rutina_ejercicio;
create policy rutina_ejercicio_delete_profe on public.rutina_ejercicio
for delete to authenticated
using (public.current_rol() = 'profe');

drop policy if exists rutina_ejercicio_select_alumno on public.rutina_ejercicio;
create policy rutina_ejercicio_select_alumno on public.rutina_ejercicio
for select to authenticated
using (
  exists (
    select 1
    from public.rutina r
    join public.alumno a on a.id = r.alumno_id
    where r.id = rutina_ejercicio.rutina_id
      and r.activa
      and a.usuario_id = (select auth.uid())
  )
);

create or replace function public.guardar_rutina(
  p_rutina_id uuid,
  p_alumno_id uuid,
  p_nombre text,
  p_items jsonb
)
returns public.rutina
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rutina public.rutina;
  v_nombre text := btrim(p_nombre);
begin
  if public.current_rol() is distinct from 'profe' then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  if v_nombre is null or v_nombre = '' then
    raise exception 'NOMBRE_REQUERIDO' using errcode = 'P0001';
  end if;

  if p_items is not null and jsonb_typeof(p_items) <> 'array' then
    raise exception 'RUTINA_INVALIDA' using errcode = 'P0001';
  end if;

  perform 1
  from public.alumno
  where id = p_alumno_id
    and activo
  for update;

  if not found then
    raise exception 'ALUMNO_NO_ENCONTRADO' using errcode = 'P0001';
  end if;

  update public.rutina
  set activa = false
  where alumno_id = p_alumno_id
    and activa
    and (p_rutina_id is null or id <> p_rutina_id);

  if p_rutina_id is null then
    insert into public.rutina (alumno_id, nombre, activa)
    values (p_alumno_id, v_nombre, true)
    returning * into v_rutina;
  else
    update public.rutina
    set alumno_id = p_alumno_id,
        nombre = v_nombre,
        activa = true
    where id = p_rutina_id
    returning * into v_rutina;

    if not found then
      raise exception 'RUTINA_NO_ENCONTRADA' using errcode = 'P0001';
    end if;

    delete from public.rutina_ejercicio
    where rutina_id = p_rutina_id;
  end if;

  insert into public.rutina_ejercicio (
    rutina_id,
    ejercicio_id,
    orden,
    series,
    repeticiones,
    duracion_segundos,
    descanso_segundos,
    notas
  )
  select
    v_rutina.id,
    (item->>'ejercicioId')::uuid,
    (t.ordinality - 1)::integer,
    (item->>'series')::integer,
    nullif(item->>'repeticiones', '')::integer,
    nullif(item->>'duracionSegundos', '')::integer,
    nullif(item->>'descansoSegundos', '')::integer,
    nullif(btrim(item->>'notas'), '')
  from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) with ordinality as t(item, ordinality);

  return v_rutina;
exception
  when invalid_text_representation
    or not_null_violation
    or check_violation
    or foreign_key_violation then
    raise exception 'RUTINA_INVALIDA' using errcode = 'P0001';
end;
$$;

create or replace function public.duplicar_rutina(p_rutina_id uuid)
returns public.rutina
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_origen public.rutina;
  v_copia public.rutina;
begin
  if public.current_rol() is distinct from 'profe' then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  select *
  into v_origen
  from public.rutina
  where id = p_rutina_id;

  if not found then
    raise exception 'RUTINA_NO_ENCONTRADA' using errcode = 'P0001';
  end if;

  insert into public.rutina (alumno_id, nombre, activa)
  values (v_origen.alumno_id, v_origen.nombre || ' (copia)', false)
  returning * into v_copia;

  insert into public.rutina_ejercicio (
    rutina_id,
    ejercicio_id,
    orden,
    series,
    repeticiones,
    duracion_segundos,
    descanso_segundos,
    notas
  )
  select
    v_copia.id,
    re.ejercicio_id,
    re.orden,
    re.series,
    re.repeticiones,
    re.duracion_segundos,
    re.descanso_segundos,
    re.notas
  from public.rutina_ejercicio re
  where re.rutina_id = p_rutina_id
  order by re.orden;

  return v_copia;
end;
$$;

create or replace function public.asignar_rutina(p_rutina_id uuid, p_alumno_id uuid)
returns public.rutina
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rutina public.rutina;
begin
  if public.current_rol() is distinct from 'profe' then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  perform 1
  from public.alumno
  where id = p_alumno_id
    and activo
  for update;

  if not found then
    raise exception 'ALUMNO_NO_ENCONTRADO' using errcode = 'P0001';
  end if;

  perform 1
  from public.rutina
  where id = p_rutina_id
  for update;

  if not found then
    raise exception 'RUTINA_NO_ENCONTRADA' using errcode = 'P0001';
  end if;

  update public.rutina
  set activa = false
  where alumno_id = p_alumno_id
    and activa
    and id <> p_rutina_id;

  update public.rutina
  set alumno_id = p_alumno_id,
      activa = true
  where id = p_rutina_id
  returning * into v_rutina;

  return v_rutina;
end;
$$;

revoke all on function public.guardar_rutina(uuid, uuid, text, jsonb) from public;
revoke all on function public.duplicar_rutina(uuid) from public;
revoke all on function public.asignar_rutina(uuid, uuid) from public;
grant execute on function public.guardar_rutina(uuid, uuid, text, jsonb) to authenticated, service_role;
grant execute on function public.duplicar_rutina(uuid) to authenticated, service_role;
grant execute on function public.asignar_rutina(uuid, uuid) to authenticated, service_role;
