-- Asistencia registrada por el alumno (solo la propia del día) y anulación lógica por el profe.
-- La fecha de negocio usa la zona horaria de Córdoba, no la del servidor.

alter table public.asistencia
  add column if not exists anulada_en timestamptz,
  add column if not exists anulada_por uuid references public.usuario (id),
  add column if not exists motivo_anulacion text;

alter table public.asistencia
  drop constraint if exists asistencia_anulacion_completa,
  drop constraint if exists asistencia_motivo_anulacion_valido,
  add constraint asistencia_anulacion_completa
    check ((anulada_en is null) = (anulada_por is null)),
  add constraint asistencia_motivo_anulacion_valido
    check (
      (motivo_anulacion is null or length(btrim(motivo_anulacion)) between 1 and 500)
      and (anulada_en is not null or motivo_anulacion is null)
    );

create unique index if not exists asistencia_alumno_id_fecha_uniq
  on public.asistencia (alumno_id, fecha);

create or replace function public.fecha_cordoba(p_instante timestamptz default now())
returns date
language sql
stable
set search_path = ''
as $$
  select (p_instante at time zone 'America/Argentina/Cordoba')::date;
$$;

revoke all on function public.fecha_cordoba(timestamptz)
  from public, anon, authenticated, service_role;
grant execute on function public.fecha_cordoba(timestamptz)
  to authenticated, service_role;

create or replace function public.clases_restantes(p_alumno_id uuid)
returns integer
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_clases integer;
  v_hoy date := public.fecha_cordoba(now());
begin
  if current_user not in ('service_role', 'postgres')
    and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role'
    and public.current_rol() is distinct from 'profe'
    and not exists (
      select 1
      from public.alumno a
      where a.id = p_alumno_id
        and a.usuario_id = (select auth.uid())
        and a.activo
    ) then
    raise exception 'ACCESO_DENEGADO' using errcode = 'P0001';
  end if;

  select greatest(
    a.clases_por_periodo - coalesce((
      select count(*)::integer
      from public.asistencia asist
      where asist.alumno_id = p_alumno_id
        and asist.anulada_en is null
        and asist.fecha >= date_trunc('month', v_hoy)::date
        and asist.fecha < (date_trunc('month', v_hoy) + interval '1 month')::date
    ), 0),
    0
  )
  into v_clases
  from public.alumno a
  where a.id = p_alumno_id
    and exists (
      select 1
      from public.pago p
      where p.alumno_id = a.id
        and p.periodo = to_char(v_hoy, 'YYYY-MM')
        and p.estado = 'pagado'
    );

  return coalesce(v_clases, 0);
end;
$$;

revoke all on function public.clases_restantes(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.clases_restantes(uuid)
  to authenticated, service_role;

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
  to_char(public.fecha_cordoba(now()), 'YYYY-MM') as periodo_vigente,
  (
    select case
      when exists (
        select 1
        from public.pago p
        where p.alumno_id = a.id
          and p.periodo = to_char(public.fecha_cordoba(now()), 'YYYY-MM')
          and p.estado = 'pagado'
      ) then 'pagado'
      when exists (
        select 1
        from public.pago p
        where p.alumno_id = a.id
          and p.periodo = to_char(public.fecha_cordoba(now()), 'YYYY-MM')
      ) then 'pendiente'
    end
  ) as estado_periodo_vigente,
  exists (
    select 1
    from public.pago p
    where p.alumno_id = a.id
      and p.periodo = to_char(public.fecha_cordoba(now()), 'YYYY-MM')
      and p.estado = 'pagado'
  ) as al_dia,
  exists (
    select 1
    from public.asistencia asist
    where asist.alumno_id = a.id
      and asist.anulada_en is null
      and asist.fecha = public.fecha_cordoba(now())
  ) as asistio_hoy,
  (
    select count(*)::integer
    from public.asistencia asist
    where asist.alumno_id = a.id
      and asist.anulada_en is null
      and asist.fecha >= date_trunc('month', public.fecha_cordoba(now()))::date
      and asist.fecha < (date_trunc('month', public.fecha_cordoba(now())) + interval '1 month')::date
  ) as asistencias_periodo
from public.alumno a
join public.usuario u on u.id = a.usuario_id;

revoke all on public.alumno_estado from public;
grant select on public.alumno_estado to authenticated;
grant select on public.alumno_estado to service_role;

-- El alumno solo puede registrar su propia asistencia del día. La identidad
-- sale de auth.uid(), nunca de un parámetro del cliente.
create or replace function public.registrar_mi_asistencia(p_rutina_id uuid default null)
returns public.asistencia
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_usuario_id uuid := (select auth.uid());
  v_alumno public.alumno;
  v_hoy date := public.fecha_cordoba(now());
  v_result public.asistencia;
begin
  if public.current_rol() is distinct from 'alumno' or v_usuario_id is null then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  select a.*
  into v_alumno
  from public.alumno a
  where a.usuario_id = v_usuario_id
    and a.activo
  for update;

  if not found then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  if p_rutina_id is null then
    if exists (
      select 1
      from public.rutina r
      where r.alumno_id = v_alumno.id
        and r.activa
    ) then
      raise exception 'RUTINA_REQUERIDA' using errcode = 'P0001';
    end if;
  elsif not exists (
    select 1
    from public.rutina r
    where r.id = p_rutina_id
      and r.alumno_id = v_alumno.id
      and r.activa
  ) then
    raise exception 'RUTINA_NO_DISPONIBLE' using errcode = 'P0001';
  end if;

  if not exists (
    select 1
    from public.pago p
    where p.alumno_id = v_alumno.id
      and p.periodo = to_char(v_hoy, 'YYYY-MM')
      and p.estado = 'pagado'
  ) then
    raise exception 'SIN_PAGO_VIGENTE' using errcode = 'P0001';
  end if;

  insert into public.asistencia (alumno_id, fecha)
  values (v_alumno.id, v_hoy)
  on conflict (alumno_id, fecha) do nothing
  returning * into v_result;

  if not found then
    select asist.*
    into v_result
    from public.asistencia asist
    where asist.alumno_id = v_alumno.id
      and asist.fecha = v_hoy;

    if not found then
      raise exception 'ASISTENCIA_NO_REGISTRADA' using errcode = 'P0001';
    end if;

    if v_result.anulada_en is not null then
      raise exception 'ASISTENCIA_ANULADA' using errcode = 'P0001';
    end if;
  end if;

  return v_result;
end;
$$;

revoke all on function public.registrar_mi_asistencia(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.registrar_mi_asistencia(uuid)
  to authenticated;

-- El profe conserva la lectura y la anulación lógica (UPDATE con RLS).
-- Se elimina el alta por API/service_role y el borrado físico.
drop function if exists public.registrar_asistencia(uuid, date);
drop policy if exists asistencia_delete_profe on public.asistencia;
