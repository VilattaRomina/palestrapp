alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated, service_role;

revoke all on function public.set_updated_at() from public, anon, authenticated, service_role;
revoke all on function public.current_rol() from public, anon, authenticated, service_role;
revoke all on function public.clases_restantes(uuid) from public, anon, authenticated, service_role;
revoke all on function public.registrar_asistencia(uuid, date) from public, anon, authenticated, service_role;
revoke all on function public.guardar_rutina(uuid, uuid, text, jsonb) from public, anon, authenticated, service_role;
revoke all on function public.duplicar_rutina(uuid) from public, anon, authenticated, service_role;
revoke all on function public.asignar_rutina(uuid, uuid) from public, anon, authenticated, service_role;
revoke all on function public.guardar_boulder(uuid, uuid, text, text, text, jsonb) from public, anon, authenticated, service_role;

grant execute on function public.set_updated_at() to authenticated, service_role;
grant execute on function public.current_rol() to authenticated, service_role;
grant execute on function public.guardar_rutina(uuid, uuid, text, jsonb) to authenticated, service_role;
grant execute on function public.duplicar_rutina(uuid) to authenticated, service_role;
grant execute on function public.asignar_rutina(uuid, uuid) to authenticated, service_role;
grant execute on function public.guardar_boulder(uuid, uuid, text, text, text, jsonb) to authenticated, service_role;

create or replace function public.clases_restantes(p_alumno_id uuid)
returns integer
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_clases integer;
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
        and asist.fecha >= date_trunc('month', current_date)::date
        and asist.fecha < (date_trunc('month', current_date) + interval '1 month')::date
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
        and p.periodo = to_char(current_date, 'YYYY-MM')
        and p.estado = 'pagado'
    );

  return coalesce(v_clases, 0);
end;
$$;

grant execute on function public.clases_restantes(uuid) to authenticated, service_role;

create unique index if not exists asistencia_alumno_id_fecha_uniq
on public.asistencia (alumno_id, fecha);

drop index if exists public.asistencia_alumno_id_fecha_idx;

create or replace function public.registrar_asistencia(p_alumno_id uuid, p_fecha date)
returns public.asistencia
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_restantes integer;
  v_result public.asistencia;
begin
  perform 1
  from public.alumno
  where id = p_alumno_id
    and activo
  for update;

  if not found then
    raise exception 'ALUMNO_NO_ENCONTRADO' using errcode = 'P0001';
  end if;

  if p_fecha < date_trunc('month', current_date)::date
    or p_fecha >= (date_trunc('month', current_date) + interval '1 month')::date then
    raise exception 'FECHA_FUERA_DEL_PERIODO' using errcode = 'P0001';
  end if;

  if not exists (
    select 1
    from public.pago p
    where p.alumno_id = p_alumno_id
      and p.periodo = to_char(current_date, 'YYYY-MM')
      and p.estado = 'pagado'
  ) then
    raise exception 'SIN_PAGO_VIGENTE' using errcode = 'P0001';
  end if;

  if exists (
    select 1
    from public.asistencia asist
    where asist.alumno_id = p_alumno_id
      and asist.fecha = p_fecha
  ) then
    raise exception 'ASISTENCIA_DUPLICADA' using errcode = 'P0001';
  end if;

  select public.clases_restantes(p_alumno_id) into v_restantes;

  if v_restantes <= 0 then
    raise exception 'SIN_CLASES_DISPONIBLES' using errcode = 'P0001';
  end if;

  insert into public.asistencia (alumno_id, fecha)
  values (p_alumno_id, p_fecha)
  returning * into v_result;

  return v_result;
exception
  when unique_violation then
    raise exception 'ASISTENCIA_DUPLICADA' using errcode = 'P0001';
end;
$$;

grant execute on function public.registrar_asistencia(uuid, date) to service_role;

drop policy if exists alumno_select_propio on public.alumno;
create policy alumno_select_propio on public.alumno
for select to authenticated
using (usuario_id = (select auth.uid()) and activo);

drop policy if exists pago_select_propio on public.pago;
create policy pago_select_propio on public.pago
for select to authenticated
using (
  alumno_id in (
    select a.id
    from public.alumno a
    where a.usuario_id = (select auth.uid())
      and a.activo
  )
);

drop policy if exists asistencia_select_propia on public.asistencia;
create policy asistencia_select_propia on public.asistencia
for select to authenticated
using (
  alumno_id in (
    select a.id
    from public.alumno a
    where a.usuario_id = (select auth.uid())
      and a.activo
  )
);

drop policy if exists ejercicio_select_alumno on public.ejercicio;
create policy ejercicio_select_alumno on public.ejercicio
for select to authenticated
using (
  exists (
    select 1
    from public.rutina_ejercicio re
    join public.rutina r on r.id = re.rutina_id
    join public.alumno a on a.id = r.alumno_id
    where re.ejercicio_id = ejercicio.id
      and r.activa
      and a.usuario_id = (select auth.uid())
      and a.activo
  )
);

drop policy if exists rutina_select_alumno on public.rutina;
create policy rutina_select_alumno on public.rutina
for select to authenticated
using (
  activa
  and alumno_id in (
    select a.id
    from public.alumno a
    where a.usuario_id = (select auth.uid())
      and a.activo
  )
);

drop policy if exists rutina_ejercicio_select_alumno on public.rutina_ejercicio;
create policy rutina_ejercicio_select_alumno on public.rutina_ejercicio
for select to authenticated
using (
  exists (
    select 1
    from public.rutina r
    join public.alumno a on a.id = r.alumno_id
    where r.id = rutina_ejercicio.rutina_id
      and r.activa
      and a.usuario_id = (select auth.uid())
      and a.activo
  )
);

drop policy if exists muro_delete_profe on public.muro;
drop policy if exists boulder_delete_profe on public.boulder;
