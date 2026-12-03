alter table public.boulder
  drop column color_toma;

alter table public.boulder
  add column visible boolean not null default true;

drop policy if exists boulder_select on public.boulder;
create policy boulder_select on public.boulder
for select to authenticated
using (
  public.current_rol() = 'profe'
  or (
    public.current_rol() = 'alumno'
    and activo
    and visible
    and exists (
      select 1
      from public.muro_foto mf
      join public.muro m on m.id = mf.muro_id
      where mf.id = boulder.muro_foto_id
        and m.activo
    )
  )
);

drop policy if exists boulder_marcador_select on public.boulder_marcador;
create policy boulder_marcador_select on public.boulder_marcador
for select to authenticated
using (
  public.current_rol() = 'profe'
  or (
    public.current_rol() = 'alumno'
    and exists (
      select 1
      from public.boulder b
      join public.muro_foto mf on mf.id = b.muro_foto_id
      join public.muro m on m.id = mf.muro_id
      where b.id = boulder_marcador.boulder_id
        and b.activo
        and b.visible
        and m.activo
    )
  )
);

drop function if exists public.guardar_boulder(uuid, uuid, text, text, text, jsonb);

create or replace function public.guardar_boulder(
  p_boulder_id uuid,
  p_muro_foto_id uuid,
  p_nombre text,
  p_grado text,
  p_marcadores jsonb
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
    insert into public.boulder (muro_foto_id, nombre, grado)
    values (p_muro_foto_id, v_nombre, p_grado)
    returning * into v_boulder;
  else
    update public.boulder
    set muro_foto_id = p_muro_foto_id,
        nombre = v_nombre,
        grado = p_grado,
        activo = true
    where id = p_boulder_id
    returning * into v_boulder;

    if not found then
      raise exception 'BOULDER_NO_ENCONTRADO' using errcode = 'P0001';
    end if;

    delete from public.boulder_marcador
    where boulder_id = p_boulder_id;
  end if;

  insert into public.boulder_marcador (boulder_id, tipo, x, y, rx, ry)
  select
    v_boulder.id,
    item->>'tipo',
    (item->>'x')::double precision,
    (item->>'y')::double precision,
    (item->>'rx')::double precision,
    (item->>'ry')::double precision
  from jsonb_array_elements(coalesce(p_marcadores, '[]'::jsonb)) as item;

  return v_boulder;
exception
  when invalid_text_representation
    or not_null_violation
    or check_violation
    or foreign_key_violation then
    raise exception 'BOULDER_INVALIDO' using errcode = 'P0001';
end;
$$;

revoke all on function public.guardar_boulder(uuid, uuid, text, text, jsonb) from public;
grant execute on function public.guardar_boulder(uuid, uuid, text, text, jsonb) to authenticated, service_role;
