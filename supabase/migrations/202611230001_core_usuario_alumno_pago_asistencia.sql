create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.usuario (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null,
  email text not null unique,
  rol text not null check (rol in ('profe', 'alumno')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.alumno (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null unique references public.usuario (id) on delete cascade,
  plan text not null,
  clases_por_periodo integer not null check (clases_por_periodo > 0),
  fecha_alta date not null default current_date,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.pago (
  id uuid primary key default gen_random_uuid(),
  alumno_id uuid not null references public.alumno (id) on delete cascade,
  periodo text not null check (periodo ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  monto numeric(10, 2) not null check (monto >= 0),
  fecha date not null default current_date,
  estado text not null default 'pagado' check (estado in ('pagado', 'pendiente')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.asistencia (
  id uuid primary key default gen_random_uuid(),
  alumno_id uuid not null references public.alumno (id) on delete cascade,
  fecha date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index alumno_usuario_id_idx on public.alumno (usuario_id);
create index pago_alumno_id_periodo_idx on public.pago (alumno_id, periodo desc);
create index asistencia_alumno_id_fecha_idx on public.asistencia (alumno_id, fecha);

create trigger usuario_set_updated_at
before update on public.usuario
for each row execute function public.set_updated_at();

create trigger alumno_set_updated_at
before update on public.alumno
for each row execute function public.set_updated_at();

create trigger pago_set_updated_at
before update on public.pago
for each row execute function public.set_updated_at();

create trigger asistencia_set_updated_at
before update on public.asistencia
for each row execute function public.set_updated_at();

create or replace function public.current_rol()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select rol
  from public.usuario
  where id = (select auth.uid());
$$;

create or replace function public.clases_restantes(p_alumno_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select greatest(
        a.clases_por_periodo - coalesce((
          select count(*)::integer
          from public.asistencia asist
          where asist.alumno_id = p_alumno_id
            and to_char(asist.fecha, 'YYYY-MM') = ultimo.periodo
        ), 0),
        0
      )
      from public.alumno a
      cross join lateral (
        select p.periodo
        from public.pago p
        where p.alumno_id = p_alumno_id
          and p.estado = 'pagado'
        order by p.periodo desc, p.fecha desc
        limit 1
      ) ultimo
      where a.id = p_alumno_id
    ),
    0
  );
$$;

create or replace function public.registrar_asistencia(p_alumno_id uuid, p_fecha date)
returns public.asistencia
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pago public.pago;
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

  select p.*
  into v_pago
  from public.pago p
  where p.alumno_id = p_alumno_id
    and p.estado = 'pagado'
  order by p.periodo desc, p.fecha desc
  limit 1;

  if not found then
    raise exception 'SIN_PAGO_VIGENTE' using errcode = 'P0001';
  end if;

  if to_char(p_fecha, 'YYYY-MM') <> v_pago.periodo then
    raise exception 'FECHA_FUERA_DEL_PERIODO' using errcode = 'P0001';
  end if;

  select public.clases_restantes(p_alumno_id) into v_restantes;

  if v_restantes <= 0 then
    raise exception 'SIN_CLASES_DISPONIBLES' using errcode = 'P0001';
  end if;

  insert into public.asistencia (alumno_id, fecha)
  values (p_alumno_id, p_fecha)
  returning * into v_result;

  return v_result;
end;
$$;

revoke all on function public.current_rol() from public;
revoke all on function public.clases_restantes(uuid) from public;
revoke all on function public.registrar_asistencia(uuid, date) from public;
grant execute on function public.current_rol() to authenticated, service_role;
grant execute on function public.clases_restantes(uuid) to authenticated, service_role;
grant execute on function public.registrar_asistencia(uuid, date) to service_role;

alter table public.usuario enable row level security;
alter table public.alumno enable row level security;
alter table public.pago enable row level security;
alter table public.asistencia enable row level security;

drop policy if exists usuario_select_profe on public.usuario;
create policy usuario_select_profe on public.usuario
for select to authenticated
using (public.current_rol() = 'profe');

drop policy if exists usuario_select_propio on public.usuario;
create policy usuario_select_propio on public.usuario
for select to authenticated
using (id = (select auth.uid()));

drop policy if exists alumno_select_profe on public.alumno;
create policy alumno_select_profe on public.alumno
for select to authenticated
using (public.current_rol() = 'profe');

drop policy if exists alumno_select_propio on public.alumno;
create policy alumno_select_propio on public.alumno
for select to authenticated
using (usuario_id = (select auth.uid()));

drop policy if exists pago_select_profe on public.pago;
create policy pago_select_profe on public.pago
for select to authenticated
using (public.current_rol() = 'profe');

drop policy if exists pago_select_propio on public.pago;
create policy pago_select_propio on public.pago
for select to authenticated
using (
  alumno_id in (
    select a.id
    from public.alumno a
    where a.usuario_id = (select auth.uid())
  )
);

drop policy if exists asistencia_select_profe on public.asistencia;
create policy asistencia_select_profe on public.asistencia
for select to authenticated
using (public.current_rol() = 'profe');

drop policy if exists asistencia_select_propia on public.asistencia;
create policy asistencia_select_propia on public.asistencia
for select to authenticated
using (
  alumno_id in (
    select a.id
    from public.alumno a
    where a.usuario_id = (select auth.uid())
  )
);
