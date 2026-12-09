-- Guardar, duplicar y asignar rutinas ahora distinguen entre crear/activar
-- una rutina y reemplazar una rutina activa existente. Sin confirmación
-- explícita, la operación falla con RUTINA_ACTIVA_EXISTENTE.

drop function if exists public.guardar_rutina(uuid, uuid, text, jsonb);
drop function if exists public.duplicar_rutina(uuid);
drop function if exists public.asignar_rutina(uuid, uuid);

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

create function public.duplicar_rutina(
  p_rutina_id uuid,
  p_alumno_id uuid,
  p_reemplazar_activa boolean default false
)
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
  where alumno_id = p_alumno_id
    and activa
  for update;

  if found and not coalesce(p_reemplazar_activa, false) then
    raise exception 'RUTINA_ACTIVA_EXISTENTE' using errcode = 'P0001';
  end if;

  update public.rutina
  set activa = false
  where alumno_id = p_alumno_id
    and activa;

  insert into public.rutina (alumno_id, nombre, activa)
  values (p_alumno_id, v_origen.nombre || ' (copia)', true)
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

create function public.asignar_rutina(
  p_rutina_id uuid,
  p_alumno_id uuid,
  p_reemplazar_activa boolean default false
)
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

  perform 1
  from public.rutina
  where alumno_id = p_alumno_id
    and activa
    and id <> p_rutina_id
  for update;

  if found and not coalesce(p_reemplazar_activa, false) then
    raise exception 'RUTINA_ACTIVA_EXISTENTE' using errcode = 'P0001';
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

revoke all on function public.guardar_rutina(uuid, uuid, text, jsonb, boolean)
  from public, anon, authenticated, service_role;
revoke all on function public.duplicar_rutina(uuid, uuid, boolean)
  from public, anon, authenticated, service_role;
revoke all on function public.asignar_rutina(uuid, uuid, boolean)
  from public, anon, authenticated, service_role;

grant execute on function public.guardar_rutina(uuid, uuid, text, jsonb, boolean)
  to authenticated, service_role;
grant execute on function public.duplicar_rutina(uuid, uuid, boolean)
  to authenticated, service_role;
grant execute on function public.asignar_rutina(uuid, uuid, boolean)
  to authenticated, service_role;
