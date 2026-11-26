-- Escritura para el profe en alumno, pago y asistencia (baja lógica en alumno).
-- El registro de asistencia queda exclusivo de la API (registrar_asistencia con service role),
-- por eso no hay política de insert para el cliente: así no se saltan las validaciones de negocio.

drop policy if exists alumno_insert_profe on public.alumno;
create policy alumno_insert_profe on public.alumno
for insert to authenticated
with check (public.current_rol() = 'profe');

drop policy if exists alumno_update_profe on public.alumno;
create policy alumno_update_profe on public.alumno
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists pago_insert_profe on public.pago;
create policy pago_insert_profe on public.pago
for insert to authenticated
with check (public.current_rol() = 'profe');

drop policy if exists pago_update_profe on public.pago;
create policy pago_update_profe on public.pago
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists pago_delete_profe on public.pago;
create policy pago_delete_profe on public.pago
for delete to authenticated
using (public.current_rol() = 'profe');

drop policy if exists asistencia_update_profe on public.asistencia;
create policy asistencia_update_profe on public.asistencia
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists asistencia_delete_profe on public.asistencia;
create policy asistencia_delete_profe on public.asistencia
for delete to authenticated
using (public.current_rol() = 'profe');

-- Estado derivado por alumno: clases restantes y "al día" según el período actual.
-- security_invoker para que apliquen las RLS de las tablas subyacentes.
create or replace view public.alumno_estado
with (security_invoker = true)
as
select
  a.id,
  a.usuario_id,
  u.nombre,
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
