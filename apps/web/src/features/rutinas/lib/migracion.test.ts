import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const migrations = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612090001_rutina_grupos.sql',
);
const migracionCatalogo = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612090002_ejercicio_catalogo_fijo.sql',
);

const usuarioId = '11111111-1111-4111-8111-111111111111';
const alumnoId = '22222222-2222-4222-8222-222222222222';
const rutinaUno = '33333333-3333-4333-8333-333333333333';
const rutinaDos = '44444444-4444-4444-8444-444444444444';
const dominadasId = '55555555-5555-4555-8555-555555555555';
const lastradasId = '66666666-6666-4666-8666-666666666666';
const obsoletoId = '77777777-7777-4777-8777-777777777777';
const customId = '88888888-8888-4888-8888-888888888888';

const preEstado = `
  create role authenticated;
  create role anon;
  create role service_role;

  create schema if not exists auth;
  create schema if not exists storage;

  create function auth.uid()
  returns uuid
  language sql
  stable
  as $$ select null::uuid $$;

  create table public.usuario (
    id uuid primary key default gen_random_uuid(),
    rol text not null
  );

  create function public.current_rol()
  returns text
  language sql
  stable
  security definer
  set search_path = ''
  as $$
    select u.rol
    from public.usuario u
    where u.id = auth.uid()
  $$;

  create function public.set_updated_at()
  returns trigger
  language plpgsql
  as $$
  begin
    new.updated_at = now();
    return new;
  end;
  $$;

  create table public.alumno (
    id uuid primary key default gen_random_uuid(),
    usuario_id uuid not null references public.usuario (id),
    activo boolean not null default true
  );

  create table public.rutina (
    id uuid primary key default gen_random_uuid(),
    alumno_id uuid not null references public.alumno (id),
    nombre text not null,
    activa boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );

  create table public.ejercicio (
    id uuid primary key default gen_random_uuid(),
    nombre text not null,
    activo boolean not null default true,
    es_base boolean not null default false,
    categoria text not null default 'fuerza',
    medida text not null default 'repeticiones',
    imagen_url text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint ejercicio_categoria_check
      check (categoria in ('calentamiento', 'escalada', 'fuerza', 'core', 'movilidad'))
  );

  create table public.rutina_ejercicio (
    id uuid primary key default gen_random_uuid(),
    rutina_id uuid not null references public.rutina (id) on delete cascade,
    ejercicio_id uuid not null references public.ejercicio (id),
    orden integer not null,
    series integer not null default 3,
    repeticiones integer,
    duracion_segundos integer,
    descanso_segundos integer,
    notas text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint rutina_ejercicio_orden_unique unique (rutina_id, orden),
    constraint rutina_ejercicio_metrica_check
      check (num_nonnulls(repeticiones, duracion_segundos) = 1)
  );

  create table storage.buckets (
    id text primary key,
    name text not null
  );

  create table storage.objects (
    id uuid primary key default gen_random_uuid(),
    bucket_id text not null references storage.buckets (id),
    name text not null
  );

  alter table storage.objects enable row level security;

  create policy ejercicios_objetos_select on storage.objects
    for select to authenticated using (bucket_id = 'ejercicios');
  create policy ejercicios_objetos_insert on storage.objects
    for insert to authenticated with check (bucket_id = 'ejercicios');
  create policy ejercicios_objetos_update on storage.objects
    for update to authenticated using (bucket_id = 'ejercicios');
  create policy ejercicios_objetos_delete on storage.objects
    for delete to authenticated using (bucket_id = 'ejercicios');

  insert into public.usuario (id, rol) values ('${usuarioId}', 'profe');
  insert into public.alumno (id, usuario_id) values ('${alumnoId}', '${usuarioId}');
  insert into public.rutina (id, alumno_id, nombre)
    values ('${rutinaUno}', '${alumnoId}', 'Rutina uno'),
           ('${rutinaDos}', '${alumnoId}', 'Rutina dos');

  insert into public.ejercicio (id, nombre, es_base, categoria, medida)
    values ('${dominadasId}', 'Dominadas', true, 'fuerza', 'repeticiones'),
           ('${lastradasId}', 'Dominadas lastradas', true, 'fuerza', 'repeticiones'),
           ('${obsoletoId}', 'Ejercicio obsoleto', true, 'fuerza', 'repeticiones'),
           ('${customId}', 'Custom', false, 'fuerza', 'repeticiones');

  insert into public.ejercicio (nombre, es_base, categoria, medida)
    values ('Sin usar', false, 'fuerza', 'repeticiones');

  insert into public.rutina_ejercicio
    (rutina_id, ejercicio_id, orden, series, repeticiones)
    values ('${rutinaUno}', '${dominadasId}', 0, 3, 8),
           ('${rutinaUno}', '${customId}', 1, 3, 10),
           ('${rutinaUno}', '${lastradasId}', 2, 4, 6),
           ('${rutinaDos}', '${obsoletoId}', 0, 2, 12);

  insert into storage.buckets (id, name) values ('ejercicios', 'Ejercicios');
  insert into storage.objects (bucket_id, name) values ('ejercicios', 'referencia.mp4');
`;

describe('migraciones de rutinas y catálogo', () => {
  let db: PGlite;

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(preEstado);
    await db.exec(await readFile(migrations, 'utf8'));
    await db.exec(await readFile(migracionCatalogo, 'utf8'));
  }, 60_000);

  afterAll(async () => {
    await db.close();
  });

  it('crea un grupo por rutina y asigna todos los ítems existentes', async () => {
    const grupos = await db.query<{ total: number }>(
      'select count(*)::int as total from public.rutina_grupo',
    );
    const sinGrupo = await db.query<{ total: number }>(
      'select count(*)::int as total from public.rutina_ejercicio where grupo_id is null',
    );

    expect(grupos.rows[0]?.total).toBe(2);
    expect(sinGrupo.rows[0]?.total).toBe(0);
  });

  it('conserva las referencias al catálogo que sigue existiendo', async () => {
    const resultado = await db.query<{ ejercicio_id: string | null }>(
      `select ejercicio_id
       from public.rutina_ejercicio
       where rutina_id = $1 and orden = 0`,
      [rutinaUno],
    );

    expect(resultado.rows[0]?.ejercicio_id).toBe(dominadasId);
  });

  it('convierte a nombre libre los ejercicios que no quedan en el catálogo', async () => {
    const custom = await db.query<{
      ejercicio_id: string | null;
      nombre_libre: string | null;
    }>(
      `select ejercicio_id, nombre_libre
       from public.rutina_ejercicio
       where rutina_id = $1 and orden = 1`,
      [rutinaUno],
    );
    const obsoleto = await db.query<{
      ejercicio_id: string | null;
      nombre_libre: string | null;
    }>(
      `select ejercicio_id, nombre_libre
       from public.rutina_ejercicio
       where rutina_id = $1 and orden = 0`,
      [rutinaDos],
    );

    expect(custom.rows[0]).toMatchObject({
      ejercicio_id: null,
      nombre_libre: 'Custom',
    });
    expect(obsoleto.rows[0]).toMatchObject({
      ejercicio_id: null,
      nombre_libre: 'Ejercicio obsoleto',
    });
  });

  it('deja exactamente el catálogo fijo de 60 ejercicios', async () => {
    const total = await db.query<{ total: number }>(
      'select count(*)::int as total from public.ejercicio',
    );
    const custom = await db.query<{ total: number }>(
      "select count(*)::int as total from public.ejercicio where nombre = 'Custom'",
    );
    const sobrante = await db.query<{ total: number }>(
      "select count(*)::int as total from public.ejercicio where nombre in ('Sin usar', 'Ejercicio obsoleto')",
    );

    expect(total.rows[0]?.total).toBe(60);
    expect(custom.rows[0]?.total).toBe(0);
    expect(sobrante.rows[0]?.total).toBe(0);
  });

  it('elimina las columnas de biblioteca editable', async () => {
    const columnas = await db.query<{ column_name: string }>(
      `select column_name
       from information_schema.columns
       where table_schema = 'public'
         and table_name = 'ejercicio'
         and column_name in ('activo', 'es_base', 'imagen_url')`,
    );

    expect(columnas.rows).toEqual([]);
  });

  it('acepta las categorías nuevas y rechaza las inválidas', async () => {
    await expect(
      db.query(
        `insert into public.ejercicio (nombre, categoria, medida)
         values ('Prueba hangboard', 'hangboard', 'tiempo')`,
      ),
    ).resolves.toBeDefined();

    await expect(
      db.query(
        `insert into public.ejercicio (nombre, categoria, medida)
         values ('Prueba inválida', 'otra', 'tiempo')`,
      ),
    ).rejects.toThrow();
  });

  it('deja el catálogo y los grupos con solo lectura para los roles', async () => {
    const grupoRls = await db.query<{ relrowsecurity: boolean }>(
      `select c.relrowsecurity
       from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relname = 'rutina_grupo'`,
    );
    const policies = await db.query<{ total: number }>(
      `select count(*)::int as total
       from pg_policies
       where schemaname = 'public' and tablename = 'ejercicio'`,
    );

    expect(grupoRls.rows[0]?.relrowsecurity).toBe(true);
    expect(policies.rows[0]?.total).toBe(1);
  });

  it('recrea las RPC con grupos y conserva duplicar_rutina', async () => {
    const rpc = await db.query<{ proargnames: string[] }>(
      `select proargnames
       from pg_proc
       where pronamespace = 'public'::regnamespace
         and proname = 'guardar_rutina'`,
    );
    const duplicar = await db.query<{ total: number }>(
      `select count(*)::int as total
       from pg_proc
       where pronamespace = 'public'::regnamespace
         and proname = 'duplicar_rutina'`,
    );

    expect(rpc.rows[0]?.proargnames).toContain('p_grupos');
    expect(duplicar.rows[0]?.total).toBe(1);
  });

  it('quita las policies de media de ejercicios', async () => {
    const policies = await db.query<{ total: number }>(
      `select count(*)::int as total
       from pg_policies
       where schemaname = 'storage'
         and tablename = 'objects'
         and policyname like 'ejercicios_objetos_%'`,
    );

    expect(policies.rows[0]?.total).toBe(0);
  });
});
