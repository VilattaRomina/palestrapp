alter table public.boulder_marcador
  add column secuencia smallint check (secuencia is null or secuencia > 0);

drop function if exists public.guardar_boulder(uuid, uuid, text, text, jsonb, date);

create or replace function public.guardar_boulder(
  p_boulder_id uuid,
  p_muro_foto_id uuid,
  p_nombre text,
  p_grado text,
  p_marcadores jsonb,
  p_fecha_vencimiento date
)
returns public.boulder
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_boulder public.boulder;
  v_nombre text := btrim(p_nombre);
begin
  if public.current_rol() is distinct from 'profe' then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  if v_nombre is null or v_nombre = '' then
    raise exception 'NOMBRE_REQUERIDO' using errcode = 'P0001';
  end if;

  if p_marcadores is not null and jsonb_typeof(p_marcadores) <> 'array' then
    raise exception 'BOULDER_INVALIDO' using errcode = 'P0001';
  end if;

  perform 1
  from public.muro_foto mf
  join public.muro m on m.id = mf.muro_id
  where mf.id = p_muro_foto_id
    and m.activo
  for update;

  if not found then
    raise exception 'MURO_NO_ENCONTRADO' using errcode = 'P0001';
  end if;

  if p_boulder_id is null then
    insert into public.boulder (muro_foto_id, nombre, grado, fecha_vencimiento)
    values (p_muro_foto_id, v_nombre, p_grado, p_fecha_vencimiento)
    returning * into v_boulder;
  else
    update public.boulder
    set muro_foto_id = p_muro_foto_id,
        nombre = v_nombre,
        grado = p_grado,
        fecha_vencimiento = p_fecha_vencimiento,
        activo = true
    where id = p_boulder_id
    returning * into v_boulder;

    if not found then
      raise exception 'BOULDER_NO_ENCONTRADO' using errcode = 'P0001';
    end if;

    delete from public.boulder_marcador
    where boulder_id = p_boulder_id;
  end if;

  insert into public.boulder_marcador (boulder_id, tipo, x, y, rx, ry, secuencia)
  select
    v_boulder.id,
    item->>'tipo',
    (item->>'x')::double precision,
    (item->>'y')::double precision,
    (item->>'rx')::double precision,
    (item->>'ry')::double precision,
    case
      when item->>'tipo' = 'mano' then nullif(item->>'secuencia', '')::smallint
      else null
    end
  from jsonb_array_elements(coalesce(p_marcadores, '[]'::jsonb)) as item;

  return v_boulder;
exception
  when invalid_text_representation
    or numeric_value_out_of_range
    or not_null_violation
    or check_violation
    or foreign_key_violation then
    raise exception 'BOULDER_INVALIDO' using errcode = 'P0001';
end;
$$;

revoke all on function public.guardar_boulder(uuid, uuid, text, text, jsonb, date) from public;
grant execute on function public.guardar_boulder(uuid, uuid, text, text, jsonb, date) to authenticated, service_role;
