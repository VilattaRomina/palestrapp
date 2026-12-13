-- Varias rutinas por alumno: se quita el índice de una sola activa por
-- alumno y las funciones dejan de desactivar las demás. Cada rutina lleva
-- una etiqueta opcional. El alumno solo lee sus rutinas activas: eso ya lo
-- garantiza RLS (rutina_select_alumno y las de grupos, ítems y catálogo),
-- que no cambian acá.

alter table public.rutina
  add column etiqueta text;

alter table public.rutina
  add constraint rutina_etiqueta_check
    check (
      etiqueta is null
      or etiqueta in ('general', 'calentamiento', 'fuerza', 'muro', 'dedos', 'otra')
    );

drop index if exists public.rutina_una_activa_por_alumno_idx;

drop function if exists public.guardar_rutina(uuid, uuid, text, jsonb, boolean);
drop function if exists public.guardar_rutina(uuid, uuid, text, jsonb);
drop function if exists public.duplicar_rutina(uuid, uuid, boolean);
drop function if exists public.duplicar_rutina(uuid);
drop function if exists public.asignar_rutina(uuid, uuid, boolean);

create function public.guardar_rutina(
  p_rutina_id uuid,
  p_alumno_id uuid,
  p_nombre text,
  p_etiqueta text,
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
  v_etiqueta text := nullif(btrim(coalesce(p_etiqueta, '')), '');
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

  if v_etiqueta is not null
    and v_etiqueta not in ('general', 'calentamiento', 'fuerza', 'muro', 'dedos', 'otra') then
    raise exception 'RUTINA_INVALIDA' using errcode = 'P0001';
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

  if p_rutina_id is null then
    insert into public.rutina (alumno_id, nombre, etiqueta, activa)
    values (p_alumno_id, v_nombre, v_etiqueta, true)
    returning * into v_rutina;
  else
    update public.rutina
    set alumno_id = p_alumno_id,
        nombre = v_nombre,
        etiqueta = v_etiqueta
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

create function public.duplicar_rutina(
  p_rutina_id uuid,
  p_alumno_id uuid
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

  insert into public.rutina (alumno_id, nombre, etiqueta, activa)
  values (p_alumno_id, v_origen.nombre || ' (copia)', v_origen.etiqueta, true)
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
  p_alumno_id uuid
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

  update public.rutina
  set alumno_id = p_alumno_id,
      activa = true
  where id = p_rutina_id
  returning * into v_rutina;

  return v_rutina;
end;
$$;

grant execute on function public.guardar_rutina(uuid, uuid, text, text, jsonb)
  to authenticated, service_role;
grant execute on function public.duplicar_rutina(uuid, uuid)
  to authenticated, service_role;
grant execute on function public.asignar_rutina(uuid, uuid)
  to authenticated, service_role;
