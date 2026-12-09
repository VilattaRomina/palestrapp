-- Catálogo fijo de ejercicios. Se modifica únicamente por migraciones.
-- La lista de abajo es la fuente del catálogo: editar acá y crear una nueva migración.

alter table public.ejercicio
  drop constraint ejercicio_categoria_check;

alter table public.ejercicio
  add constraint ejercicio_categoria_check
    check (categoria in (
      'calentamiento',
      'escalada',
      'hangboard',
      'fuerza',
      'core',
      'antagonistas',
      'movilidad',
      'enfriamiento'
    ));

create temporary table catalogo_nuevo (
  nombre text primary key,
  categoria text not null,
  medida text not null
);

insert into catalogo_nuevo (nombre, categoria, medida) values
  -- Calentamiento
  ('Movilidad de hombros', 'calentamiento', 'tiempo'),
  ('Rotaciones de muñeca', 'calentamiento', 'tiempo'),
  ('Círculos de cadera', 'calentamiento', 'tiempo'),
  ('Trote suave', 'calentamiento', 'tiempo'),
  ('Salto de cuerda', 'calentamiento', 'tiempo'),
  ('Gato-vaca', 'calentamiento', 'repeticiones'),
  ('Sentadilla al aire', 'calentamiento', 'repeticiones'),
  ('Activación de glúteos con banda', 'calentamiento', 'repeticiones'),
  -- Escalada en muro
  ('Traversing', 'escalada', 'tiempo'),
  ('Escalada en placa', 'escalada', 'tiempo'),
  ('Escalada en desplome', 'escalada', 'tiempo'),
  ('Escalada en diedro', 'escalada', 'tiempo'),
  ('Boulders de calentamiento', 'escalada', 'repeticiones'),
  ('Repeticiones en ruta', 'escalada', 'repeticiones'),
  ('Pies de gato', 'escalada', 'tiempo'),
  ('Escalada a un solo pie', 'escalada', 'tiempo'),
  ('Escalada estática', 'escalada', 'repeticiones'),
  -- Hangboard
  ('Colgado en regleta 20 mm', 'hangboard', 'tiempo'),
  ('Colgado en regleta 18 mm', 'hangboard', 'tiempo'),
  ('Colgado a una mano', 'hangboard', 'tiempo'),
  ('Dominadas en regleta', 'hangboard', 'repeticiones'),
  ('Colgado con lastre', 'hangboard', 'tiempo'),
  ('Repeaters 7/3', 'hangboard', 'tiempo'),
  ('Max hang', 'hangboard', 'tiempo'),
  ('Recruitment pulls', 'hangboard', 'repeticiones'),
  -- Fuerza
  ('Dominadas', 'fuerza', 'repeticiones'),
  ('Dominadas lastradas', 'fuerza', 'repeticiones'),
  ('Dominadas mixtas', 'fuerza', 'repeticiones'),
  ('Fondos en paralelas', 'fuerza', 'repeticiones'),
  ('Flexiones', 'fuerza', 'repeticiones'),
  ('Remo invertido', 'fuerza', 'repeticiones'),
  ('Sentadilla búlgara', 'fuerza', 'repeticiones'),
  ('Peso muerto', 'fuerza', 'repeticiones'),
  ('Press de banca', 'fuerza', 'repeticiones'),
  -- Core
  ('Plancha frontal', 'core', 'tiempo'),
  ('Plancha lateral', 'core', 'tiempo'),
  ('Hollow hold', 'core', 'tiempo'),
  ('Elevación de piernas colgado', 'core', 'repeticiones'),
  ('Rueda abdominal', 'core', 'repeticiones'),
  ('Dead bug', 'core', 'repeticiones'),
  ('Bird dog', 'core', 'repeticiones'),
  ('L-sit', 'core', 'tiempo'),
  -- Antagonistas
  ('Face pull', 'antagonistas', 'repeticiones'),
  ('Press de hombros', 'antagonistas', 'repeticiones'),
  ('Extensión de tríceps en polea', 'antagonistas', 'repeticiones'),
  ('Rotación externa con banda', 'antagonistas', 'repeticiones'),
  ('Y-T-W en pared', 'antagonistas', 'repeticiones'),
  ('Curl de bíceps', 'antagonistas', 'repeticiones'),
  ('Apertura de pecho con banda', 'antagonistas', 'repeticiones'),
  -- Movilidad
  ('Movilidad torácica', 'movilidad', 'repeticiones'),
  ('Movilidad de tobillo', 'movilidad', 'repeticiones'),
  ('Estiramiento de flexores de cadera', 'movilidad', 'tiempo'),
  ('Estiramiento de isquiotibiales', 'movilidad', 'tiempo'),
  ('Sentadilla profunda sostenida', 'movilidad', 'tiempo'),
  ('Estiramiento de antebrazos', 'movilidad', 'tiempo'),
  ('Movilidad 90/90 de cadera', 'movilidad', 'tiempo'),
  -- Enfriamiento
  ('Estiramiento de dorsales', 'enfriamiento', 'tiempo'),
  ('Estiramiento de pectorales', 'enfriamiento', 'tiempo'),
  ('Respiración diafragmática', 'enfriamiento', 'tiempo'),
  ('Estiramiento de glúteos', 'enfriamiento', 'tiempo');

-- Los ejercicios que no van a quedar en el catálogo se convierten en nombre libre,
-- copiando el nombre, para no perder las rutinas existentes.
update public.rutina_ejercicio re
set nombre_libre = e.nombre,
    ejercicio_id = null
from public.ejercicio e
where e.id = re.ejercicio_id
  and (
    not e.es_base
    or not exists (
      select 1
      from catalogo_nuevo c
      where c.nombre = e.nombre
    )
  );

-- Fuera del catálogo: todo lo que no sea base se descarta.
delete from public.ejercicio
where not es_base;

-- Los ejercicios base que siguen en el catálogo se actualizan en el mismo id
-- para conservar las referencias de las rutinas.
update public.ejercicio e
set categoria = c.categoria,
    medida = c.medida,
    activo = true
from catalogo_nuevo c
where e.nombre = c.nombre;

insert into public.ejercicio (nombre, categoria, medida, es_base, activo)
select c.nombre, c.categoria, c.medida, true, true
from catalogo_nuevo c
where not exists (
  select 1
  from public.ejercicio e
  where e.nombre = c.nombre
);

-- Los base que ya no están en la lista se eliminan una vez convertidas sus referencias.
delete from public.ejercicio e
where not exists (
  select 1
  from catalogo_nuevo c
  where c.nombre = e.nombre
);

-- El catálogo deja de tener flags de biblioteca editable y media.
drop policy if exists ejercicio_insert_profe on public.ejercicio;
drop policy if exists ejercicio_update_profe on public.ejercicio;
drop policy if exists ejercicio_select_profe on public.ejercicio;
drop policy if exists ejercicio_select_alumno on public.ejercicio;
drop policy if exists ejercicio_select_catalogo on public.ejercicio;

drop trigger if exists ejercicio_proteger_base on public.ejercicio;
drop function if exists public.proteger_ejercicio_base();

alter table public.ejercicio
  drop column imagen_url,
  drop column es_base,
  drop column activo;

create unique index ejercicio_nombre_unique on public.ejercicio (nombre);

-- Solo lectura para la app; se modifica por migraciones.
create policy ejercicio_select_catalogo on public.ejercicio
for select to authenticated
using (public.current_rol() in ('profe', 'alumno'));

-- La media de ejercicios ya no se usa. Las policies se eliminan acá; los objetos
-- y el bucket se limpian con la Storage API porque Supabase bloquea el DELETE directo.
drop policy if exists ejercicios_objetos_select on storage.objects;
drop policy if exists ejercicios_objetos_insert on storage.objects;
drop policy if exists ejercicios_objetos_update on storage.objects;
drop policy if exists ejercicios_objetos_delete on storage.objects;

drop table catalogo_nuevo;
