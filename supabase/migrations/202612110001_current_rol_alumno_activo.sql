-- Un alumno dado de baja pierde el acceso a nivel RLS, no solo en el frontend.
-- `current_rol()` devuelve NULL para un usuario con rol 'alumno' que no tiene
-- fila en `alumno` o que la tiene con `activo = false`. Las políticas que exigen
-- `current_rol() = 'alumno'` dejan de aplicar, y las funciones que ya validan
-- `activo` siguen denegando. El profe no se ve afectado.
create or replace function public.current_rol()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when u.rol = 'alumno' then (
      select 'alumno'
      from public.alumno a
      where a.usuario_id = u.id
        and a.activo
    )
    else u.rol
  end
  from public.usuario u
  where u.id = (select auth.uid());
$$;

revoke all on function public.current_rol() from public, anon, authenticated, service_role;
grant execute on function public.current_rol() to authenticated, service_role;
