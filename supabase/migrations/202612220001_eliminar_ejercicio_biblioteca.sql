-- Borrar un ejercicio propio lo desvincula de las rutinas conservando el nombre
-- como ejercicio libre, todo en una misma transacción.

create or replace function public.eliminar_ejercicio_biblioteca(p_ejercicio_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nombre text;
  v_es_base boolean;
begin
  if public.current_rol() is distinct from 'profe' then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  select nombre, es_base
  into v_nombre, v_es_base
  from public.ejercicio
  where id = p_ejercicio_id
  for update;

  if not found then
    raise exception 'EJERCICIO_NO_ENCONTRADO' using errcode = 'P0001';
  end if;

  if v_es_base then
    raise exception 'EJERCICIO_BASE_FIJO' using errcode = 'P0001';
  end if;

  update public.rutina_ejercicio
  set ejercicio_id = null,
      nombre_libre = left(btrim(v_nombre), 80)
  where ejercicio_id = p_ejercicio_id;

  delete from public.ejercicio
  where id = p_ejercicio_id;
end;
$$;

revoke all on function public.eliminar_ejercicio_biblioteca(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.eliminar_ejercicio_biblioteca(uuid)
  to authenticated, service_role;
