alter table public.ejercicio
  add column es_base boolean not null default false,
  add column categoria text not null default 'escalada',
  add column medida text not null default 'repeticiones';

alter table public.ejercicio
  add constraint ejercicio_categoria_check
    check (categoria in ('calentamiento', 'escalada', 'fuerza', 'core', 'movilidad')),
  add constraint ejercicio_medida_check
    check (medida in ('repeticiones', 'tiempo'));

insert into public.ejercicio (nombre, es_base, categoria, medida) values
  ('Movilidad de hombros', true, 'calentamiento', 'tiempo'),
  ('Movilidad de cadera', true, 'calentamiento', 'tiempo'),
  ('Trote suave', true, 'calentamiento', 'tiempo'),
  ('Salto de cuerda', true, 'calentamiento', 'tiempo'),
  ('Rotaciones de muñeca', true, 'calentamiento', 'tiempo'),
  ('Gato-vaca', true, 'calentamiento', 'repeticiones'),
  ('Sentadilla al aire', true, 'calentamiento', 'repeticiones'),
  ('Activación de glúteo', true, 'calentamiento', 'repeticiones'),
  ('Traversing', true, 'escalada', 'tiempo'),
  ('Escalada en placa', true, 'escalada', 'tiempo'),
  ('Escalada en desplome', true, 'escalada', 'tiempo'),
  ('Escalada en diedro', true, 'escalada', 'tiempo'),
  ('Boulders de calentamiento', true, 'escalada', 'repeticiones'),
  ('Repeticiones en ruta', true, 'escalada', 'repeticiones'),
  ('Pies de gato', true, 'escalada', 'tiempo'),
  ('Escalada a un solo pie', true, 'escalada', 'tiempo'),
  ('Escalada estática', true, 'escalada', 'repeticiones'),
  ('Escalada de continuidad', true, 'escalada', 'tiempo'),
  ('Dominadas', true, 'fuerza', 'repeticiones'),
  ('Dominadas en regleta', true, 'fuerza', 'repeticiones'),
  ('Colgado en regleta', true, 'fuerza', 'tiempo'),
  ('Colgado a una mano', true, 'fuerza', 'tiempo'),
  ('Flexiones', true, 'fuerza', 'repeticiones'),
  ('Fondos en paralelas', true, 'fuerza', 'repeticiones'),
  ('Remo invertido', true, 'fuerza', 'repeticiones'),
  ('Sentadilla búlgara', true, 'fuerza', 'repeticiones'),
  ('Plancha frontal', true, 'core', 'tiempo'),
  ('Plancha lateral', true, 'core', 'tiempo'),
  ('Hollow hold', true, 'core', 'tiempo'),
  ('Elevación de piernas colgado', true, 'core', 'repeticiones'),
  ('Rueda abdominal', true, 'core', 'repeticiones'),
  ('Dead bug', true, 'core', 'repeticiones'),
  ('Bird dog', true, 'core', 'repeticiones'),
  ('Estiramiento de flexores de cadera', true, 'movilidad', 'tiempo'),
  ('Estiramiento de isquiotibiales', true, 'movilidad', 'tiempo'),
  ('Movilidad torácica', true, 'movilidad', 'repeticiones'),
  ('Movilidad de tobillo', true, 'movilidad', 'repeticiones'),
  ('Apertura de pecho en pared', true, 'movilidad', 'tiempo'),
  ('Estiramiento de antebrazos', true, 'movilidad', 'tiempo'),
  ('Sentadilla profunda sostenida', true, 'movilidad', 'tiempo');

create or replace function public.proteger_ejercicio_base()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('postgres', 'service_role') then
    return new;
  end if;

  if new.es_base is distinct from old.es_base then
    raise exception 'EJERCICIO_BASE_NO_EDITABLE' using errcode = 'P0001';
  end if;

  if old.es_base
    and (
      new.nombre is distinct from old.nombre
      or new.categoria is distinct from old.categoria
      or new.medida is distinct from old.medida
    ) then
    raise exception 'EJERCICIO_BASE_NO_EDITABLE' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger ejercicio_proteger_base
before update on public.ejercicio
for each row execute function public.proteger_ejercicio_base();

drop policy if exists ejercicio_select_profe on public.ejercicio;
drop policy if exists ejercicio_select_alumno on public.ejercicio;
create policy ejercicio_select_catalogo on public.ejercicio
for select to authenticated
using (public.current_rol() in ('profe', 'alumno'));

drop policy if exists ejercicio_insert_profe on public.ejercicio;
create policy ejercicio_insert_profe on public.ejercicio
for insert to authenticated
with check (public.current_rol() = 'profe' and es_base = false);
