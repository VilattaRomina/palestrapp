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
const migracionApellido = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612090003_usuario_apellido.sql',
);
const migracionReemplazo = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612090004_rutina_reemplazo_activa.sql',
);
const migracionBiblioteca = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612130001_ejercicio_biblioteca.sql',
);
const migracionVarias = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612130002_rutinas_varias_por_alumno.sql',
);

const migracionSinEtiqueta = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612130003_rutina_sin_etiqueta.sql',
);

const migracionTextoLibre = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612150001_rutina_texto_libre.sql',
);
const migracionEliminarEjercicio = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612220001_eliminar_ejercicio_biblioteca.sql',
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
    rol text not null,
    nombre text not null default '',
    email text not null default ''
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
    plan text not null default 'Mensual',
    clases_por_periodo integer not null default 8,
    fecha_alta date not null default current_date,
    activo boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );

  create table public.pago (
    id uuid primary key default gen_random_uuid(),
    alumno_id uuid not null references public.alumno (id),
    periodo text not null,
    estado text not null
  );

  create function public.clases_restantes(p_alumno_id uuid)
  returns integer
  language sql
  stable
  as $$ select 0 $$;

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

  alter table public.rutina enable row level security;
  alter table public.rutina_ejercicio enable row level security;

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
    (rutina_id, ejercicio_id, orden, series, repeticiones, duracion_segundos, descanso_segundos)
    values ('${rutinaUno}', '${dominadasId}', 0, 3, 8, null, 45),
           ('${rutinaUno}', '${customId}', 1, 3, 10, null, null),
           ('${rutinaUno}', '${lastradasId}', 2, 4, null, 90, null),
           ('${rutinaDos}', '${obsoletoId}', 0, 2, 12, null, null);

  insert into storage.buckets (id, name) values ('ejercicios', 'Ejercicios');
  insert into storage.objects (bucket_id, name) values ('ejercicios', 'referencia.mp4');

  grant usage on schema public to authenticated, anon, service_role;
  grant select, insert, update, delete on all tables in schema public to authenticated;
  grant execute on all functions in schema public to authenticated;
`;

describe('migraciones de rutinas y catálogo', () => {
  let db: PGlite;
  let rutinaNuevaId: string;

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(preEstado);
    await db.exec(await readFile(migrations, 'utf8'));
    await db.exec(await readFile(migracionCatalogo, 'utf8'));
    await db.exec(await readFile(migracionApellido, 'utf8'));
    await db.exec(await readFile(migracionReemplazo, 'utf8'));
    await db.exec(await readFile(migracionBiblioteca, 'utf8'));
    await db.exec(await readFile(migracionVarias, 'utf8'));
    await db.exec(await readFile(migracionSinEtiqueta, 'utf8'));
    await db.exec(await readFile(migracionTextoLibre, 'utf8'));
    await db.exec(await readFile(migracionEliminarEjercicio, 'utf8'));
    await db.exec(`
      create or replace function auth.uid()
      returns uuid
      language sql
      stable
      as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
    `);
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [usuarioId]);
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

  it('agrega las columnas de biblioteca y conserva el catálogo base', async () => {
    const columnas = await db.query<{ column_name: string }>(
      `select column_name
       from information_schema.columns
       where table_schema = 'public'
         and table_name = 'ejercicio'
         and column_name in ('activo', 'es_base', 'imagen_url')
       order by column_name`,
    );
    const base = await db.query<{ total: number }>(
      `select count(*)::int as total
       from public.ejercicio
       where es_base and activo`,
    );

    expect(columnas.rows.map((fila) => fila.column_name)).toEqual(['activo', 'es_base']);
    expect(base.rows[0]?.total).toBe(60);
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
    expect(policies.rows[0]?.total).toBe(4);
  });

  it('recrea las RPC con grupos y sin etiqueta, sin reemplazo forzado', async () => {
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
    const duplicarArgs = await db.query<{ proargnames: string[] }>(
      `select proargnames
       from pg_proc
       where pronamespace = 'public'::regnamespace
         and proname = 'duplicar_rutina'`,
    );

    expect(rpc.rows).toHaveLength(1);
    expect(rpc.rows[0]?.proargnames).toEqual([
      'p_rutina_id',
      'p_alumno_id',
      'p_nombre',
      'p_grupos',
    ]);
    expect(duplicar.rows[0]?.total).toBe(1);
    expect(duplicarArgs.rows[0]?.proargnames).toEqual([
      'p_rutina_id',
      'p_alumno_id',
    ]);
  });

  it('agrega apellido a usuario y a la vista de alumnos', async () => {
    const columna = await db.query<{ total: number }>(
      `select count(*)::int as total
       from information_schema.columns
       where table_schema = 'public'
         and table_name = 'usuario'
         and column_name = 'apellido'`,
    );
    const vista = await db.query<{ apellido: string }>(
      `select apellido from public.alumno_estado where id = $1`,
      [alumnoId],
    );
    const rpc = await db.query<{ total: number }>(
      `select count(*)::int as total
       from pg_proc
       where pronamespace = 'public'::regnamespace
         and proname = 'actualizar_alumno'`,
    );

    expect(columna.rows[0]?.total).toBe(1);
    expect(vista.rows[0]?.apellido).toBe('');
    expect(rpc.rows[0]?.total).toBe(1);
  });

  it('permite varias rutinas activas por alumno', async () => {
    const nuevosGrupos = JSON.stringify([
      {
        titulo: 'Nuevo bloque',
        ejercicios: [{ ejercicioId: dominadasId, series: 3, repeticiones: 8 }],
      },
    ]);

    const guardada = await db.query<{ id: string; activa: boolean }>(
      `select id, activa
       from public.guardar_rutina(null, $1, 'Nueva', $2::jsonb)`,
      [alumnoId, nuevosGrupos],
    );
    rutinaNuevaId = guardada.rows[0]?.id ?? '';

    const activas = await db.query<{ total: number }>(
      `select count(*)::int as total
       from public.rutina
       where alumno_id = $1 and activa`,
      [alumnoId],
    );

    expect(guardada.rows[0]?.activa).toBe(true);
    expect(activas.rows[0]?.total).toBe(3);

    const editada = await db.query<{ activa: boolean }>(
      `select activa
       from public.guardar_rutina($1, $2, 'Rutina dos editada', $3::jsonb)`,
      [rutinaDos, alumnoId, nuevosGrupos],
    );

    expect(editada.rows[0]?.activa).toBe(true);
  });

  it('solo deja ver al alumno sus rutinas activas', async () => {
    await db.query(`update public.rutina set activa = false where id = $1`, [rutinaUno]);

    await db.query(`set role authenticated`);
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [usuarioId]);

    try {
      const visibles = await db.query<{ id: string }>(
        `select id from public.rutina order by id`,
      );
      const visiblesIds = visibles.rows.map((fila) => fila.id).sort();

      expect(visiblesIds).toEqual([rutinaDos, rutinaNuevaId].sort());

      const items = await db.query<{ total: number }>(
        `select count(*)::int as total from public.rutina_ejercicio`,
      );

      expect(items.rows[0]?.total).toBe(2);
    } finally {
      await db.query(`reset role`);
      await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [usuarioId]);
    }
  });

  it('duplica a otro alumno sin tocar la rutina original', async () => {
    const otroUsuarioId = '99999999-9999-4999-8999-999999999999';
    const otroAlumnoId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

    await db.query(`insert into public.usuario (id, rol, nombre) values ($1, 'alumno', 'Otro')`, [
      otroUsuarioId,
    ]);
    await db.query(`insert into public.alumno (id, usuario_id) values ($1, $2)`, [
      otroAlumnoId,
      otroUsuarioId,
    ]);
    await db.query(`update public.rutina set activa = true where id = $1`, [rutinaUno]);

    const copia = await db.query<{ alumno_id: string; nombre: string; activa: boolean }>(
      `select alumno_id, nombre, activa
       from public.duplicar_rutina($1, $2)`,
      [rutinaUno, otroAlumnoId],
    );
    const origen = await db.query<{ activa: boolean }>(
      `select activa from public.rutina where id = $1`,
      [rutinaUno],
    );

    expect(copia.rows[0]).toMatchObject({
      alumno_id: otroAlumnoId,
      nombre: 'Rutina uno (copia)',
      activa: true,
    });
    expect(origen.rows[0]).toMatchObject({ activa: true });
  });

  it('crea y vincula un ejercicio propio al guardar un libre en la biblioteca', async () => {
    const nuevoUsuarioId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
    const nuevoAlumnoId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

    await db.query(`insert into public.usuario (id, rol, nombre) values ($1, 'alumno', 'Nuevo')`, [
      nuevoUsuarioId,
    ]);
    await db.query(`insert into public.alumno (id, usuario_id) values ($1, $2)`, [
      nuevoAlumnoId,
      nuevoUsuarioId,
    ]);

    const grupos = JSON.stringify([
      {
        titulo: 'Libre',
        ejercicios: [
          {
            nombreLibre: 'Escalada con mochila',
            guardarEnBiblioteca: true,
            categoria: 'escalada',
            medida: 'tiempo',
            series: 2,
            duracion: '1 min',
          },
        ],
      },
    ]);
    const guardada = await db.query<{ id: string }>(
      `select id
       from public.guardar_rutina(null, $1, 'Libre', $2::jsonb)`,
      [nuevoAlumnoId, grupos],
    );
    const item = await db.query<{
      nombre_libre: string | null;
      nombre: string;
      es_base: boolean;
      activo: boolean;
    }>(
      `select re.nombre_libre, e.nombre, e.es_base, e.activo
       from public.rutina_ejercicio re
       join public.ejercicio e on e.id = re.ejercicio_id
       where re.rutina_id = $1`,
      [guardada.rows[0]?.id],
    );

    expect(item.rows[0]).toMatchObject({
      nombre_libre: null,
      nombre: 'Escalada con mochila',
      es_base: false,
      activo: true,
    });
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

  it('habilita RLS en ejercicio con lectura compartida y escritura solo del profe', async () => {
    const rls = await db.query<{ relrowsecurity: boolean }>(
      `select c.relrowsecurity
       from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relname = 'ejercicio'`,
    );
    const policies = await db.query<{
      policyname: string;
      cmd: string;
      roles: string[];
      qual: string | null;
      with_check: string | null;
    }>(
      `select policyname, cmd, roles, qual, with_check
       from pg_policies
       where schemaname = 'public' and tablename = 'ejercicio'
       order by policyname`,
    );

    expect(rls.rows[0]?.relrowsecurity).toBe(true);
    expect(policies.rows.map((fila) => fila.policyname)).toEqual([
      'ejercicio_delete_profe',
      'ejercicio_insert_profe',
      'ejercicio_select_catalogo',
      'ejercicio_update_profe',
    ]);

    const select = policies.rows.find((fila) => fila.cmd === 'SELECT');
    const insert = policies.rows.find((fila) => fila.cmd === 'INSERT');
    const update = policies.rows.find((fila) => fila.cmd === 'UPDATE');
    const del = policies.rows.find((fila) => fila.cmd === 'DELETE');

    expect(select?.qual).toContain('current_rol()');
    expect(insert?.with_check).toContain('es_base = false');
    expect(update?.with_check).toContain('es_base = false');
    expect(del?.qual).toContain('es_base = false');
  });

  it('protege los ejercicios base con el trigger y deja editar los propios', async () => {
    await db.query(`alter table public.ejercicio disable row level security`);
    await db.query(`set role authenticated`);
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [usuarioId]);

    try {
      await expect(
        db.query(`update public.ejercicio set nombre = 'Dominadas X' where id = $1`, [
          dominadasId,
        ]),
      ).rejects.toThrow('EJERCICIO_BASE_FIJO');

      await expect(
        db.query(`delete from public.ejercicio where id = $1`, [dominadasId]),
      ).rejects.toThrow('EJERCICIO_BASE_FIJO');

      await expect(
        db.query(`update public.ejercicio set es_base = false where id = $1`, [dominadasId]),
      ).rejects.toThrow('EJERCICIO_BASE_FIJO');

      const creado = await db.query<{ id: string }>(
        `insert into public.ejercicio (nombre, categoria, medida, es_base, activo)
         values ('Propio del trigger', 'fuerza', 'repeticiones', false, true)
         returning id`,
      );
      const propioId = creado.rows[0]?.id;

      await expect(
        db.query(`update public.ejercicio set nombre = 'Propio renombrado' where id = $1`, [
          propioId,
        ]),
      ).resolves.toBeDefined();

      await expect(
        db.query(`delete from public.ejercicio where id = $1`, [propioId]),
      ).resolves.toBeDefined();
    } finally {
      await db.query(`reset role`);
      await db.query(`select set_config('request.jwt.claim.sub', '', false)`);
      await db.query(`alter table public.ejercicio enable row level security`);
    }
  });

  it('permite duplicar nombres porque se quitó el índice único', async () => {
    await expect(
      db.query(
        `insert into public.ejercicio (nombre, categoria, medida, es_base)
         values ('Dominadas', 'fuerza', 'repeticiones', false)`,
      ),
    ).resolves.toBeDefined();
  });
  it('convierte la duración y el descanso viejos a texto legible', async () => {
    const filas = await db.query<{
      orden: number;
      duracion: string | null;
      descanso: string | null;
    }>(
      `select orden, duracion, descanso
       from public.rutina_ejercicio
       where rutina_id = $1
       order by orden`,
      [rutinaUno],
    );

    expect(filas.rows[0]?.descanso).toBe('45 s');
    expect(filas.rows[2]?.duracion).toBe('1 min 30 s');
  });

  it('guarda duración y descanso como texto libre y los conserva al duplicar', async () => {
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [usuarioId]);

    const grupos = JSON.stringify([
      {
        titulo: 'Bloque',
        ejercicios: [
          {
            nombreLibre: 'Suspensión en barra',
            series: 2,
            duracion: '1 min con banda',
            descanso: 'lo que tarde en recuperar',
          },
        ],
      },
    ]);
    const guardada = await db.query<{ id: string }>(
      `select id
       from public.guardar_rutina(null, $1, 'Texto libre', $2::jsonb)`,
      [alumnoId, grupos],
    );
    const rutinaLibreId = guardada.rows[0]?.id ?? '';
    const fila = await db.query<{ duracion: string | null; descanso: string | null }>(
      `select duracion, descanso
       from public.rutina_ejercicio
       where rutina_id = $1`,
      [rutinaLibreId],
    );

    expect(fila.rows[0]).toEqual({
      duracion: '1 min con banda',
      descanso: 'lo que tarde en recuperar',
    });

    const copia = await db.query<{ id: string }>(
      `select id from public.duplicar_rutina($1, $2)`,
      [rutinaLibreId, alumnoId],
    );
    const filaCopia = await db.query<{
      duracion: string | null;
      descanso: string | null;
    }>(
      `select duracion, descanso
       from public.rutina_ejercicio
       where rutina_id = $1`,
      [copia.rows[0]?.id],
    );

    expect(filaCopia.rows[0]).toEqual({
      duracion: '1 min con banda',
      descanso: 'lo que tarde en recuperar',
    });
  });

  it('al eliminar un ejercicio propio lo convierte en nombre libre en las rutinas', async () => {
    const nombre = 'Ejercicio propio para borrar';
    const ejercicio = await db.query<{ id: string }>(
      `insert into public.ejercicio (nombre, categoria, medida, es_base, activo)
       values ($1, 'fuerza', 'repeticiones', false, true)
       returning id`,
      [nombre],
    );
    const ejercicioId = ejercicio.rows[0]?.id ?? '';
    const rutina = await db.query<{ id: string }>(
      `insert into public.rutina (alumno_id, nombre)
       values ($1, 'Rutina borrado')
       returning id`,
      [alumnoId],
    );
    const rutinaId = rutina.rows[0]?.id ?? '';
    const grupo = await db.query<{ id: string }>(
      `insert into public.rutina_grupo (rutina_id, titulo, orden)
       values ($1, 'Grupo', 0)
       returning id`,
      [rutinaId],
    );
    const grupoId = grupo.rows[0]?.id ?? '';

    await db.query(
      `insert into public.rutina_ejercicio
        (rutina_id, grupo_id, ejercicio_id, orden, series, repeticiones)
       values ($1, $2, $3, 0, 3, 8)`,
      [rutinaId, grupoId, ejercicioId],
    );

    await db.query('select public.eliminar_ejercicio_biblioteca($1)', [ejercicioId]);

    const item = await db.query<{
      ejercicio_id: string | null;
      nombre_libre: string | null;
    }>(
      `select ejercicio_id, nombre_libre
       from public.rutina_ejercicio
       where rutina_id = $1`,
      [rutinaId],
    );
    const restantes = await db.query<{ total: number }>(
      'select count(*)::int as total from public.ejercicio where id = $1',
      [ejercicioId],
    );

    expect(item.rows[0]).toEqual({ ejercicio_id: null, nombre_libre: nombre });
    expect(restantes.rows[0]?.total).toBe(0);
  });

  it('rechaza eliminar un ejercicio base o inexistente', async () => {
    await expect(
      db.query('select public.eliminar_ejercicio_biblioteca($1)', [dominadasId]),
    ).rejects.toThrow('EJERCICIO_BASE_FIJO');
    await expect(
      db.query('select public.eliminar_ejercicio_biblioteca($1)', [
        '00000000-0000-4000-8000-000000000099',
      ]),
    ).rejects.toThrow('EJERCICIO_NO_ENCONTRADO');
  });
});
