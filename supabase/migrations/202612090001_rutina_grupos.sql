-- Grupos dentro de una rutina y ejercicios libres.
-- Una rutina tiene al menos un grupo; cada rutina_ejercicio pertenece a uno.

create table public.rutina_grupo (
  id uuid primary key default gen_random_uuid(),
  rutina_id uuid not null references public.rutina (id) on delete cascade,
  titulo text not null check (length(btrim(titulo)) > 0),
  nota text,
  orden integer not null check (orden >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rutina_grupo_orden_unique unique (rutina_id, orden),
  constraint rutina_grupo_id_rutina_unique unique (id, rutina_id)
);

create index rutina_grupo_rutina_id_idx on public.rutina_grupo (rutina_id, orden);

create trigger rutina_grupo_set_updated_at
before update on public.rutina_grupo
for each row execute function public.set_updated_at();

alter table public.rutina_ejercicio
  add column grupo_id uuid,
  add column nombre_libre text;

-- Cada rutina existente recibe un grupo "Ejercicios" con sus ejercicios en el mismo orden.
insert into public.rutina_grupo (rutina_id, titulo, orden)
select id, 'Ejercicios', 0
from public.rutina;

update public.rutina_ejercicio re
set grupo_id = g.id
from public.rutina_grupo g
where g.rutina_id = re.rutina_id;

alter table public.rutina_ejercicio
  alter column grupo_id set not null,
  alter column ejercicio_id drop not null;

alter table public.rutina_ejercicio
  drop constraint rutina_ejercicio_orden_unique;

alter table public.rutina_ejercicio
  add constraint rutina_ejercicio_grupo_orden_unique unique (grupo_id, orden),
  add constraint rutina_ejercicio_grupo_rutina_fkey
    foreign key (grupo_id, rutina_id)
    references public.rutina_grupo (id, rutina_id)
    on delete cascade,
  add constraint rutina_ejercicio_origen_check
    check (num_nonnulls(ejercicio_id, nombre_libre) = 1),
  add constraint rutina_ejercicio_nombre_libre_check
    check (nombre_libre is null or (length(btrim(nombre_libre)) between 1 and 80));

create index rutina_ejercicio_grupo_id_idx
  on public.rutina_ejercicio (grupo_id, orden);

alter table public.rutina_grupo enable row level security;

drop policy if exists rutina_grupo_select_profe on public.rutina_grupo;
create policy rutina_grupo_select_profe on public.rutina_grupo
for select to authenticated
using (public.current_rol() = 'profe');

drop policy if exists rutina_grupo_insert_profe on public.rutina_grupo;
create policy rutina_grupo_insert_profe on public.rutina_grupo
for insert to authenticated
with check (public.current_rol() = 'profe');

drop policy if exists rutina_grupo_update_profe on public.rutina_grupo;
create policy rutina_grupo_update_profe on public.rutina_grupo
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists rutina_grupo_delete_profe on public.rutina_grupo;
create policy rutina_grupo_delete_profe on public.rutina_grupo
for delete to authenticated
using (public.current_rol() = 'profe');

drop policy if exists rutina_grupo_select_alumno on public.rutina_grupo;
create policy rutina_grupo_select_alumno on public.rutina_grupo
for select to authenticated
using (
  exists (
    select 1
    from public.rutina r
    join public.alumno a on a.id = r.alumno_id
    where r.id = rutina_grupo.rutina_id
      and r.activa
      and a.usuario_id = (select auth.uid())
      and a.activo
  )
);

drop function if exists public.guardar_rutina(uuid, uuid, text, jsonb);

create function public.guardar_rutina(
  p_rutina_id uuid,
  p_alumno_id uuid,
  p_nombre text,
  p_grupos jsonb
)
returns public.rutina
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rutina public.rutina;
  v_nombre text := btrim(p_nombre);
  v_total_ejercicios integer;
begin
  if public.current_rol() is distinct from 'profe' then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  if v_nombre is null or v_nombre = '' then
    raise exception 'NOMBRE_REQUERIDO' using errcode = 'P0001';
  end if;

  if p_grupos is null
    or jsonb_typeof(p_grupos) <> 'array'
    or jsonb_array_length(p_grupos) = 0 then
    raise exception 'GRUPO_REQUERIDO' using errcode = 'P0001';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_grupos) as g(grupo)
    where jsonb_typeof(g.grupo) <> 'object'
      or btrim(coalesce(g.grupo->>'titulo', '')) = ''
      or (
        g.grupo ? 'ejercicios'
        and jsonb_typeof(g.grupo->'ejercicios') <> 'array'
      )
  ) then
    raise exception 'RUTINA_INVALIDA' using errcode = 'P0001';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_grupos) as g(grupo)
    cross join lateral jsonb_array_elements(
      coalesce(g.grupo->'ejercicios', '[]'::jsonb)
    ) as e(item)
    where jsonb_typeof(e.item) <> 'object'
  ) then
    raise exception 'RUTINA_INVALIDA' using errcode = 'P0001';
  end if;

  select coalesce(sum(
    case
      when jsonb_typeof(g.grupo->'ejercicios') = 'array'
        then jsonb_array_length(g.grupo->'ejercicios')
      else 0
    end
  ), 0)
  into v_total_ejercicios
  from jsonb_array_elements(p_grupos) as g(grupo);

  if v_total_ejercicios = 0 then
    raise exception 'EJERCICIOS_REQUERIDOS' using errcode = 'P0001';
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

    delete from public.rutina_grupo
    where rutina_id = p_rutina_id;
  end if;

  insert into public.rutina_grupo (rutina_id, titulo, nota, orden)
  select
    v_rutina.id,
    btrim(g.grupo->>'titulo'),
    nullif(btrim(g.grupo->>'nota'), ''),
    (g.ordinality - 1)::integer
  from jsonb_array_elements(p_grupos) with ordinality as g(grupo, ordinality);

  insert into public.rutina_ejercicio (
    rutina_id,
    grupo_id,
    ejercicio_id,
    nombre_libre,
    orden,
    series,
    repeticiones,
    duracion_segundos,
    descanso_segundos,
    notas
  )
  select
    v_rutina.id,
    gr.id,
    nullif(btrim(e.item->>'ejercicioId'), '')::uuid,
    nullif(btrim(e.item->>'nombreLibre'), ''),
    (e.ordinality - 1)::integer,
    (e.item->>'series')::integer,
    nullif(e.item->>'repeticiones', '')::integer,
    nullif(e.item->>'duracionSegundos', '')::integer,
    nullif(e.item->>'descansoSegundos', '')::integer,
    nullif(btrim(e.item->>'notas'), '')
  from jsonb_array_elements(p_grupos) with ordinality as g(grupo, grupo_orden)
  join public.rutina_grupo gr
    on gr.rutina_id = v_rutina.id
    and gr.orden = (g.grupo_orden - 1)::integer
  cross join lateral jsonb_array_elements(
    coalesce(g.grupo->'ejercicios', '[]'::jsonb)
  ) with ordinality as e(item, ordinality);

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
  v_grupo public.rutina_grupo;
  v_grupo_copia public.rutina_grupo;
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

  for v_grupo in
    select *
    from public.rutina_grupo
    where rutina_id = p_rutina_id
    order by orden
  loop
    insert into public.rutina_grupo (rutina_id, titulo, nota, orden)
    values (v_copia.id, v_grupo.titulo, v_grupo.nota, v_grupo.orden)
    returning * into v_grupo_copia;

    insert into public.rutina_ejercicio (
      rutina_id,
      grupo_id,
      ejercicio_id,
      nombre_libre,
      orden,
      series,
      repeticiones,
      duracion_segundos,
      descanso_segundos,
      notas
    )
    select
      v_copia.id,
      v_grupo_copia.id,
      re.ejercicio_id,
      re.nombre_libre,
      re.orden,
      re.series,
      re.repeticiones,
      re.duracion_segundos,
      re.descanso_segundos,
      re.notas
    from public.rutina_ejercicio re
    where re.rutina_id = p_rutina_id
      and re.grupo_id = v_grupo.id
    order by re.orden;
  end loop;

  return v_copia;
end;
$$;

revoke all on function public.guardar_rutina(uuid, uuid, text, jsonb)
  from public, anon, authenticated, service_role;
revoke all on function public.duplicar_rutina(uuid)
  from public, anon, authenticated, service_role;

grant execute on function public.guardar_rutina(uuid, uuid, text, jsonb)
  to authenticated, service_role;
grant execute on function public.duplicar_rutina(uuid)
  to authenticated, service_role;
