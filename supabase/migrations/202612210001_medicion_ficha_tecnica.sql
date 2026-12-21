-- Ficha técnica del alumno: catálogo de tipos de medición y mediciones.
-- Los tipos son configurables por fila (formato, unidad, rangos y campos
-- opcionales) para sumar tipos nuevos sin cambiar el esquema.

create table public.medicion_tipo (
  codigo text primary key check (codigo ~ '^[a-z][a-z0-9_]*$'),
  nombre text not null check (length(btrim(nombre)) > 0),
  formato text not null check (formato in ('numero', 'grado', 'texto')),
  unidad text,
  min_valor numeric,
  max_valor numeric,
  permite_mano boolean not null default false,
  permite_borde boolean not null default false,
  permite_peso_corporal boolean not null default false,
  criterio_resumen text not null default 'ultima'
    check (criterio_resumen in ('mayor', 'ultima')),
  calcula_fuerza_relativa boolean not null default false,
  orden integer not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint medicion_tipo_numero_valido check (
    formato <> 'numero'
    or (
      unidad is not null
      and length(btrim(unidad)) > 0
      and min_valor is not null
      and max_valor is not null
      and min_valor < max_valor
    )
  ),
  constraint medicion_tipo_no_numero_sin_rango check (
    formato = 'numero'
    or (unidad is null and min_valor is null and max_valor is null)
  ),
  constraint medicion_tipo_fuerza_relativa_numerica check (
    not calcula_fuerza_relativa or formato = 'numero'
  )
);

insert into public.medicion_tipo (
  codigo,
  nombre,
  formato,
  unidad,
  min_valor,
  max_valor,
  permite_mano,
  permite_borde,
  permite_peso_corporal,
  criterio_resumen,
  calcula_fuerza_relativa,
  orden
) values
  ('tindeq_fuerza_maxima', 'Tindeq fuerza máxima', 'numero', 'kg', 0.1, 300, true, true, true, 'mayor', true, 10),
  ('tindeq_fuerza_critica', 'Tindeq fuerza crítica', 'numero', 'kg', 0.1, 300, true, true, true, 'mayor', true, 20),
  ('peso_corporal', 'Peso corporal', 'numero', 'kg', 20, 300, false, false, false, 'ultima', false, 30),
  ('altura', 'Altura', 'numero', 'cm', 50, 250, false, false, false, 'ultima', false, 40),
  ('envergadura', 'Envergadura', 'numero', 'cm', 50, 260, false, false, false, 'ultima', false, 50),
  ('grado_maximo_boulder', 'Grado máximo en boulder', 'grado', null, null, null, false, false, false, 'mayor', false, 60),
  ('nota_libre', 'Nota libre', 'texto', null, null, null, false, false, false, 'ultima', false, 70);

create table public.medicion (
  id uuid primary key default gen_random_uuid(),
  alumno_id uuid not null references public.alumno (id) on delete cascade,
  fecha date not null default current_date check (fecha >= date '2000-01-01'),
  tipo text not null references public.medicion_tipo (codigo),
  valor_numerico numeric(8, 2),
  valor_grado text,
  valor_texto text,
  unidad text,
  mano text check (mano in ('ambas', 'izquierda', 'derecha')),
  borde_mm integer check (borde_mm between 1 and 100),
  peso_corporal_kg numeric(5, 2) check (peso_corporal_kg between 20 and 300),
  nota text check (nota is null or length(btrim(nota)) between 1 and 500),
  created_by uuid not null default auth.uid() references public.usuario (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index medicion_alumno_id_fecha_idx
  on public.medicion (alumno_id, fecha desc, created_at desc);
create index medicion_alumno_id_tipo_fecha_idx
  on public.medicion (alumno_id, tipo, fecha desc);
create index medicion_tipo_idx on public.medicion (tipo);
create index medicion_tipo_activo_orden_idx
  on public.medicion_tipo (activo desc, orden);

create trigger medicion_tipo_set_updated_at
before update on public.medicion_tipo
for each row execute function public.set_updated_at();

create trigger medicion_set_updated_at
before update on public.medicion
for each row execute function public.set_updated_at();

-- Valida la medición contra el catálogo y las reglas que no se pueden expresar
-- como check de tabla (el formato y el rango dependen del tipo elegido).
create or replace function public.validar_medicion()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_tipo public.medicion_tipo;
begin
  if new.fecha > current_date then
    raise exception 'MEDICION_INVALIDA' using errcode = 'P0001';
  end if;

  select *
  into v_tipo
  from public.medicion_tipo
  where codigo = new.tipo;

  if not found then
    raise exception 'MEDICION_TIPO_INVALIDO' using errcode = 'P0001';
  end if;

  if tg_op = 'INSERT' then
    if not v_tipo.activo then
      raise exception 'MEDICION_TIPO_INACTIVO' using errcode = 'P0001';
    end if;
  else
    if new.tipo is distinct from old.tipo and not v_tipo.activo then
      raise exception 'MEDICION_TIPO_INACTIVO' using errcode = 'P0001';
    end if;

    if new.alumno_id is distinct from old.alumno_id
      or new.created_by is distinct from old.created_by then
      raise exception 'MEDICION_INVALIDA' using errcode = 'P0001';
    end if;
  end if;

  if new.mano is not null and not v_tipo.permite_mano then
    raise exception 'MEDICION_INVALIDA' using errcode = 'P0001';
  end if;

  if new.borde_mm is not null and not v_tipo.permite_borde then
    raise exception 'MEDICION_INVALIDA' using errcode = 'P0001';
  end if;

  if new.peso_corporal_kg is not null and not v_tipo.permite_peso_corporal then
    raise exception 'MEDICION_INVALIDA' using errcode = 'P0001';
  end if;

  if v_tipo.formato = 'numero' then
    if new.valor_numerico is null
      or new.valor_grado is not null
      or new.valor_texto is not null
      or new.valor_numerico < v_tipo.min_valor
      or new.valor_numerico > v_tipo.max_valor
      or new.unidad is distinct from v_tipo.unidad then
      raise exception 'MEDICION_INVALIDA' using errcode = 'P0001';
    end if;
  elsif v_tipo.formato = 'grado' then
    if new.valor_grado is null
      or new.valor_grado not in (
        '4', '4+', '5', '5+', '6a', '6a+', '6b', '6b+', '6c', '6c+',
        '7a', '7a+', '7b', '7b+', '7c', '7c+', '8a'
      )
      or new.valor_numerico is not null
      or new.valor_texto is not null
      or new.unidad is not null then
      raise exception 'MEDICION_INVALIDA' using errcode = 'P0001';
    end if;
  else
    if new.valor_texto is null
      or length(btrim(new.valor_texto)) not between 1 and 500
      or new.valor_numerico is not null
      or new.valor_grado is not null
      or new.unidad is not null then
      raise exception 'MEDICION_INVALIDA' using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function public.validar_medicion() from public, anon, authenticated, service_role;

create trigger medicion_validar
before insert or update on public.medicion
for each row execute function public.validar_medicion();

alter table public.medicion_tipo enable row level security;
alter table public.medicion enable row level security;

drop policy if exists medicion_tipo_select on public.medicion_tipo;
create policy medicion_tipo_select on public.medicion_tipo
for select to authenticated
using (public.current_rol() in ('profe', 'alumno'));

drop policy if exists medicion_tipo_insert_profe on public.medicion_tipo;
create policy medicion_tipo_insert_profe on public.medicion_tipo
for insert to authenticated
with check (public.current_rol() = 'profe');

drop policy if exists medicion_tipo_update_profe on public.medicion_tipo;
create policy medicion_tipo_update_profe on public.medicion_tipo
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists medicion_tipo_delete_profe on public.medicion_tipo;
create policy medicion_tipo_delete_profe on public.medicion_tipo
for delete to authenticated
using (public.current_rol() = 'profe');

drop policy if exists medicion_select on public.medicion;
create policy medicion_select on public.medicion
for select to authenticated
using (
  public.current_rol() = 'profe'
  or (
    public.current_rol() = 'alumno'
    and exists (
      select 1
      from public.alumno a
      where a.id = medicion.alumno_id
        and a.usuario_id = (select auth.uid())
        and a.activo
    )
  )
);

drop policy if exists medicion_insert_profe on public.medicion;
create policy medicion_insert_profe on public.medicion
for insert to authenticated
with check (
  public.current_rol() = 'profe'
  and created_by = (select auth.uid())
);

drop policy if exists medicion_update_profe on public.medicion;
create policy medicion_update_profe on public.medicion
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists medicion_delete_profe on public.medicion;
create policy medicion_delete_profe on public.medicion
for delete to authenticated
using (public.current_rol() = 'profe');
