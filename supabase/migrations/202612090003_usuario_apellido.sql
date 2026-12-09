-- Nombre y apellido separados para los alumnos.
-- Los registros existentes conservan su nombre y quedan con apellido vacío;
-- el profe lo completa desde la edición del alumno.

alter table public.usuario
add column if not exists apellido text not null default '';

drop view if exists public.alumno_estado;

create view public.alumno_estado
with (security_invoker = true)
as
select
  a.id,
  a.usuario_id,
  u.nombre,
  u.apellido,
  u.email,
  a.plan,
  a.clases_por_periodo,
  a.fecha_alta,
  a.activo,
  a.created_at,
  a.updated_at,
  public.clases_restantes(a.id) as clases_restantes,
  to_char(current_date, 'YYYY-MM') as periodo_vigente,
  (
    select case
      when exists (
        select 1
        from public.pago p
        where p.alumno_id = a.id
          and p.periodo = to_char(current_date, 'YYYY-MM')
          and p.estado = 'pagado'
      ) then 'pagado'
      when exists (
        select 1
        from public.pago p
        where p.alumno_id = a.id
          and p.periodo = to_char(current_date, 'YYYY-MM')
      ) then 'pendiente'
    end
  ) as estado_periodo_vigente,
  exists (
    select 1
    from public.pago p
    where p.alumno_id = a.id
      and p.periodo = to_char(current_date, 'YYYY-MM')
      and p.estado = 'pagado'
  ) as al_dia
from public.alumno a
join public.usuario u on u.id = a.usuario_id;

revoke all on public.alumno_estado from public;
grant select on public.alumno_estado to authenticated;
grant select on public.alumno_estado to service_role;

-- Actualiza nombre y apellido del usuario junto con los datos del alumno en
-- una sola transacción. Evita agregar una política amplia de update sobre
-- usuario y mantiene la validación de rol del lado de la base.
create or replace function public.actualizar_alumno(
  p_alumno_id uuid,
  p_nombre text,
  p_apellido text,
  p_plan text,
  p_clases_por_periodo integer,
  p_fecha_alta date
)
returns public.alumno
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_alumno public.alumno;
begin
  if public.current_rol() is distinct from 'profe' then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  if btrim(coalesce(p_nombre, '')) = ''
    or btrim(coalesce(p_apellido, '')) = ''
    or btrim(coalesce(p_plan, '')) = ''
    or p_clases_por_periodo is null
    or p_clases_por_periodo <= 0
    or p_fecha_alta is null then
    raise exception 'ALUMNO_INVALIDO' using errcode = 'P0001';
  end if;

  perform 1
  from public.alumno
  where id = p_alumno_id
  for update;

  if not found then
    raise exception 'ALUMNO_NO_ENCONTRADO' using errcode = 'P0001';
  end if;

  update public.usuario u
  set nombre = btrim(p_nombre),
      apellido = btrim(p_apellido)
  from public.alumno a
  where a.id = p_alumno_id
    and u.id = a.usuario_id;

  update public.alumno
  set plan = btrim(p_plan),
      clases_por_periodo = p_clases_por_periodo,
      fecha_alta = p_fecha_alta
  where id = p_alumno_id
  returning * into v_alumno;

  return v_alumno;
end;
$$;

revoke all on function public.actualizar_alumno(uuid, text, text, text, integer, date)
  from public, anon, authenticated, service_role;
grant execute on function public.actualizar_alumno(uuid, text, text, text, integer, date)
  to authenticated, service_role;
