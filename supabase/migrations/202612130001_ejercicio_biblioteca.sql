alter table public.ejercicio
  add column es_base boolean not null default false,
  add column activo boolean not null default true;

alter table public.ejercicio enable row level security;

update public.ejercicio
set es_base = true,
    activo = true;

drop index if exists public.ejercicio_nombre_unique;

create index ejercicio_biblioteca_idx
  on public.ejercicio (es_base desc, activo desc, nombre);

create or replace function public.proteger_ejercicio_base()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('postgres', 'service_role') then
    if tg_op = 'DELETE' then
      return old;
    end if;

    return new;
  end if;

  if tg_op = 'DELETE' then
    if old.es_base then
      raise exception 'EJERCICIO_BASE_FIJO' using errcode = 'P0001';
    end if;

    return old;
  end if;

  if new.es_base is distinct from old.es_base then
    raise exception 'EJERCICIO_BASE_FIJO' using errcode = 'P0001';
  end if;

  if old.es_base
    and (
      new.nombre is distinct from old.nombre
      or new.categoria is distinct from old.categoria
      or new.medida is distinct from old.medida
      or new.activo is distinct from old.activo
    ) then
    raise exception 'EJERCICIO_BASE_FIJO' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists ejercicio_proteger_base on public.ejercicio;
create trigger ejercicio_proteger_base
before update or delete on public.ejercicio
for each row execute function public.proteger_ejercicio_base();

drop policy if exists ejercicio_select_catalogo on public.ejercicio;
drop policy if exists ejercicio_select_profe on public.ejercicio;
drop policy if exists ejercicio_select_alumno on public.ejercicio;
drop policy if exists ejercicio_insert_profe on public.ejercicio;
drop policy if exists ejercicio_update_profe on public.ejercicio;
drop policy if exists ejercicio_delete_profe on public.ejercicio;

create policy ejercicio_select_catalogo on public.ejercicio
for select to authenticated
using (public.current_rol() in ('profe', 'alumno'));

create policy ejercicio_insert_profe on public.ejercicio
for insert to authenticated
with check (public.current_rol() = 'profe' and es_base = false);

create policy ejercicio_update_profe on public.ejercicio
for update to authenticated
using (public.current_rol() = 'profe' and es_base = false)
with check (public.current_rol() = 'profe' and es_base = false);

create policy ejercicio_delete_profe on public.ejercicio
for delete to authenticated
using (public.current_rol() = 'profe' and es_base = false);

drop function if exists public.guardar_rutina(uuid, uuid, text, jsonb, boolean);

create function public.guardar_rutina(
  p_rutina_id uuid,
  p_alumno_id uuid,
  p_nombre text,
  p_grupos jsonb,
  p_reemplazar_activa boolean default false
)
returns public.rutina
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rutina public.rutina;
  v_activa public.rutina;
  v_nombre text := btrim(p_nombre);
  v_total_ejercicios integer;
  v_grupo record;
  v_item record;
  v_grupo_id uuid;
  v_ejercicio_id uuid;
  v_nombre_libre text;
  v_guardar boolean;
  v_categoria text;
  v_medida text;
  v_orden integer;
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

  if exists (
    select 1
    from jsonb_array_elements(p_grupos) as g(grupo)
    cross join lateral jsonb_array_elements(
      coalesce(g.grupo->'ejercicios', '[]'::jsonb)
    ) as e(item)
    where coalesce((e.item->>'guardarEnBiblioteca')::boolean, false)
      and nullif(btrim(e.item->>'ejercicioId'), '') is null
      and (
        nullif(btrim(e.item->>'nombreLibre'), '') is null
        or nullif(btrim(e.item->>'categoria'), '') is null
        or nullif(btrim(e.item->>'medida'), '') is null
      )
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

  select *
  into v_activa
  from public.rutina
  where alumno_id = p_alumno_id
    and activa
    and (p_rutina_id is null or id <> p_rutina_id)
  for update;

  if found and not coalesce(p_reemplazar_activa, false) then
    raise exception 'RUTINA_ACTIVA_EXISTENTE' using errcode = 'P0001';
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

  for v_grupo in
    select
      g.grupo as grupo,
      (g.ordinality - 1)::integer as orden
    from jsonb_array_elements(p_grupos) with ordinality as g(grupo, ordinality)
    order by g.ordinality
  loop
    select id
    into v_grupo_id
    from public.rutina_grupo
    where rutina_id = v_rutina.id
      and orden = v_grupo.orden;

    v_orden := 0;

    for v_item in
      select e.item as item
      from jsonb_array_elements(
        coalesce(v_grupo.grupo->'ejercicios', '[]'::jsonb)
      ) with ordinality as e(item, ordinality)
      order by e.ordinality
    loop
      v_ejercicio_id := nullif(btrim(v_item.item->>'ejercicioId'), '')::uuid;
      v_nombre_libre := nullif(btrim(v_item.item->>'nombreLibre'), '');
      v_guardar := coalesce((v_item.item->>'guardarEnBiblioteca')::boolean, false);

      if v_ejercicio_id is null and v_guardar then
        v_categoria := nullif(btrim(v_item.item->>'categoria'), '');
        v_medida := nullif(btrim(v_item.item->>'medida'), '');

        insert into public.ejercicio (nombre, categoria, medida, es_base, activo)
        values (v_nombre_libre, v_categoria, v_medida, false, true)
        returning id into v_ejercicio_id;

        v_nombre_libre := null;
      end if;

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
      ) values (
        v_rutina.id,
        v_grupo_id,
        v_ejercicio_id,
        v_nombre_libre,
        v_orden,
        (v_item.item->>'series')::integer,
        nullif(v_item.item->>'repeticiones', '')::integer,
        nullif(v_item.item->>'duracionSegundos', '')::integer,
        nullif(v_item.item->>'descansoSegundos', '')::integer,
        nullif(btrim(v_item.item->>'notas'), '')
      );

      v_orden := v_orden + 1;
    end loop;
  end loop;

  return v_rutina;
exception
  when invalid_text_representation
    or not_null_violation
    or check_violation
    or foreign_key_violation then
    raise exception 'RUTINA_INVALIDA' using errcode = 'P0001';
end;
$$;

revoke all on function public.guardar_rutina(uuid, uuid, text, jsonb, boolean)
  from public, anon, authenticated, service_role;

grant execute on function public.guardar_rutina(uuid, uuid, text, jsonb, boolean)
  to authenticated, service_role;
