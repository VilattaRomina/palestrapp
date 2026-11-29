create table public.muro (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (length(btrim(nombre)) > 0),
  descripcion text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.muro_foto (
  id uuid primary key default gen_random_uuid(),
  muro_id uuid not null references public.muro (id) on delete cascade,
  path text not null check (length(btrim(path)) > 0),
  thumb_path text not null check (length(btrim(thumb_path)) > 0),
  orden integer not null check (orden >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint muro_foto_orden_unique unique (muro_id, orden)
);

create table public.boulder (
  id uuid primary key default gen_random_uuid(),
  muro_foto_id uuid not null references public.muro_foto (id) on delete cascade,
  nombre text not null check (length(btrim(nombre)) > 0),
  grado text not null check (
    grado in (
      '4', '4+', '5', '5+', '6a', '6a+', '6b', '6b+', '6c', '6c+',
      '7a', '7a+', '7b', '7b+', '7c', '7c+', '8a'
    )
  ),
  color_toma text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.boulder_marcador (
  id uuid primary key default gen_random_uuid(),
  boulder_id uuid not null references public.boulder (id) on delete cascade,
  tipo text not null check (tipo in ('salida', 'mano', 'pie', 'final')),
  x double precision not null check (x >= 0 and x <= 1),
  y double precision not null check (y >= 0 and y <= 1),
  rx double precision not null check (rx > 0 and rx <= 1),
  ry double precision not null check (ry > 0 and ry <= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index muro_activo_nombre_idx on public.muro (activo desc, nombre);
create index muro_foto_muro_id_orden_idx on public.muro_foto (muro_id, orden);
create index boulder_muro_foto_id_activo_idx on public.boulder (muro_foto_id, activo);
create index boulder_marcador_boulder_id_idx on public.boulder_marcador (boulder_id);

create trigger muro_set_updated_at
before update on public.muro
for each row execute function public.set_updated_at();

create trigger muro_foto_set_updated_at
before update on public.muro_foto
for each row execute function public.set_updated_at();

create trigger boulder_set_updated_at
before update on public.boulder
for each row execute function public.set_updated_at();

create trigger boulder_marcador_set_updated_at
before update on public.boulder_marcador
for each row execute function public.set_updated_at();

alter table public.muro enable row level security;
alter table public.muro_foto enable row level security;
alter table public.boulder enable row level security;
alter table public.boulder_marcador enable row level security;

drop policy if exists muro_select on public.muro;
create policy muro_select on public.muro
for select to authenticated
using (
  public.current_rol() = 'profe'
  or (public.current_rol() = 'alumno' and activo)
);

drop policy if exists muro_insert_profe on public.muro;
create policy muro_insert_profe on public.muro
for insert to authenticated
with check (public.current_rol() = 'profe');

drop policy if exists muro_update_profe on public.muro;
create policy muro_update_profe on public.muro
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists muro_delete_profe on public.muro;
create policy muro_delete_profe on public.muro
for delete to authenticated
using (public.current_rol() = 'profe');

drop policy if exists muro_foto_select on public.muro_foto;
create policy muro_foto_select on public.muro_foto
for select to authenticated
using (
  public.current_rol() = 'profe'
  or (
    public.current_rol() = 'alumno'
    and exists (
      select 1
      from public.muro m
      where m.id = muro_foto.muro_id
        and m.activo
    )
  )
);

drop policy if exists muro_foto_insert_profe on public.muro_foto;
create policy muro_foto_insert_profe on public.muro_foto
for insert to authenticated
with check (public.current_rol() = 'profe');

drop policy if exists muro_foto_update_profe on public.muro_foto;
create policy muro_foto_update_profe on public.muro_foto
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists muro_foto_delete_profe on public.muro_foto;
create policy muro_foto_delete_profe on public.muro_foto
for delete to authenticated
using (public.current_rol() = 'profe');

drop policy if exists boulder_select on public.boulder;
create policy boulder_select on public.boulder
for select to authenticated
using (
  public.current_rol() = 'profe'
  or (
    public.current_rol() = 'alumno'
    and activo
    and exists (
      select 1
      from public.muro_foto mf
      join public.muro m on m.id = mf.muro_id
      where mf.id = boulder.muro_foto_id
        and m.activo
    )
  )
);

drop policy if exists boulder_insert_profe on public.boulder;
create policy boulder_insert_profe on public.boulder
for insert to authenticated
with check (public.current_rol() = 'profe');

drop policy if exists boulder_update_profe on public.boulder;
create policy boulder_update_profe on public.boulder
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists boulder_delete_profe on public.boulder;
create policy boulder_delete_profe on public.boulder
for delete to authenticated
using (public.current_rol() = 'profe');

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
        and m.activo
    )
  )
);

drop policy if exists boulder_marcador_insert_profe on public.boulder_marcador;
create policy boulder_marcador_insert_profe on public.boulder_marcador
for insert to authenticated
with check (public.current_rol() = 'profe');

drop policy if exists boulder_marcador_update_profe on public.boulder_marcador;
create policy boulder_marcador_update_profe on public.boulder_marcador
for update to authenticated
using (public.current_rol() = 'profe')
with check (public.current_rol() = 'profe');

drop policy if exists boulder_marcador_delete_profe on public.boulder_marcador;
create policy boulder_marcador_delete_profe on public.boulder_marcador
for delete to authenticated
using (public.current_rol() = 'profe');

create or replace function public.guardar_boulder(
  p_boulder_id uuid,
  p_muro_foto_id uuid,
  p_nombre text,
  p_grado text,
  p_color_toma text,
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
  v_color text := nullif(btrim(p_color_toma), '');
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
    insert into public.boulder (muro_foto_id, nombre, grado, color_toma)
    values (p_muro_foto_id, v_nombre, p_grado, v_color)
    returning * into v_boulder;
  else
    update public.boulder
    set muro_foto_id = p_muro_foto_id,
        nombre = v_nombre,
        grado = p_grado,
        color_toma = v_color,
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

revoke all on function public.guardar_boulder(uuid, uuid, text, text, text, jsonb) from public;
grant execute on function public.guardar_boulder(uuid, uuid, text, text, text, jsonb) to authenticated, service_role;

insert into storage.buckets (id, name, public)
values ('muros', 'muros', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists muros_objetos_select on storage.objects;
create policy muros_objetos_select on storage.objects
for select to anon, authenticated
using (bucket_id = 'muros');

drop policy if exists muros_objetos_insert on storage.objects;
create policy muros_objetos_insert on storage.objects
for insert to authenticated
with check (bucket_id = 'muros' and public.current_rol() = 'profe');

drop policy if exists muros_objetos_update on storage.objects;
create policy muros_objetos_update on storage.objects
for update to authenticated
using (bucket_id = 'muros' and public.current_rol() = 'profe')
with check (bucket_id = 'muros' and public.current_rol() = 'profe');

drop policy if exists muros_objetos_delete on storage.objects;
create policy muros_objetos_delete on storage.objects
for delete to authenticated
using (bucket_id = 'muros' and public.current_rol() = 'profe');
