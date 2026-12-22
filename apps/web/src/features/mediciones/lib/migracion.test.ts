import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const migracion = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612210004_ficha_tecnica_simplificada.sql',
);

const profeUsuarioId = '11111111-1111-4111-8111-111111111111';
const alumnoUsuarioId = '22222222-2222-4222-8222-222222222222';
const otroAlumnoUsuarioId = '33333333-3333-4333-8333-333333333333';
const inactivoUsuarioId = '77777777-7777-4777-8777-777777777777';
const alumnoId = '44444444-4444-4444-8444-444444444444';
const otroAlumnoId = '55555555-5555-4555-8555-555555555555';
const inactivoAlumnoId = '88888888-8888-4888-8888-888888888888';

const preEstado = `
  create role authenticated;
  create role anon;
  create role service_role;

  create schema if not exists auth;

  create function auth.uid()
  returns uuid
  language sql
  stable
  as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;

  create table public.usuario (
    id uuid primary key default gen_random_uuid(),
    rol text not null,
    nombre text not null default '',
    email text not null default ''
  );

  create table public.alumno (
    id uuid primary key default gen_random_uuid(),
    usuario_id uuid not null references public.usuario (id),
    activo boolean not null default true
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
      and (
        u.rol = 'profe'
        or exists (
          select 1
          from public.alumno a
          where a.usuario_id = u.id
            and a.activo
        )
      )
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

  insert into public.usuario (id, rol, nombre)
    values ('${profeUsuarioId}', 'profe', 'Profe'),
           ('${alumnoUsuarioId}', 'alumno', 'Alumno'),
           ('${otroAlumnoUsuarioId}', 'alumno', 'Otro'),
           ('${inactivoUsuarioId}', 'alumno', 'Inactivo');
  insert into public.alumno (id, usuario_id, activo)
    values ('${alumnoId}', '${alumnoUsuarioId}', true),
           ('${otroAlumnoId}', '${otroAlumnoUsuarioId}', true),
           ('${inactivoAlumnoId}', '${inactivoUsuarioId}', false);

  grant usage on schema public to authenticated, anon, service_role;
`;

async function comoRol(
  db: PGlite,
  usuarioId: string,
  fn: () => Promise<void>,
) {
  await db.query(`set role authenticated`);
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [
    usuarioId,
  ]);

  try {
    await fn();
  } finally {
    await db.query(`reset role`);
  }
}

describe('migración de ficha técnica simplificada', () => {
  let db: PGlite;
  let medicionId: string;
  let medicionParcialId: string;

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(preEstado);
    await db.exec(await readFile(migracion, 'utf8'));
    await db.exec(`
      grant select, insert, update, delete on all tables in schema public to authenticated;
    `);
  }, 60_000);

  afterAll(async () => {
    await db.close();
  });

  it('crea solo la tabla medicion con sus columnas y RLS', async () => {
    const columnas = await db.query<{ column_name: string }>(
      `select column_name
       from information_schema.columns
       where table_schema = 'public' and table_name = 'medicion'
       order by ordinal_position`,
    );
    const rls = await db.query<{ relname: string; relrowsecurity: boolean }>(
      `select c.relname, c.relrowsecurity
       from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relname = 'medicion'`,
    );
    const policies = await db.query<{ total: number }>(
      `select count(*)::int as total
       from pg_policies
       where schemaname = 'public' and tablename = 'medicion'`,
    );
    const tipoViejo = await db.query<{ tabla: string | null }>(
      `select to_regclass('public.medicion_tipo')::text as tabla`,
    );

    expect(columnas.rows.map((fila) => fila.column_name)).toEqual([
      'id',
      'alumno_id',
      'fecha',
      'peso_kg',
      'fuerza_max_derecha_kg',
      'fuerza_max_izquierda_kg',
      'relacion_fuerza_peso_derecha_pct',
      'relacion_fuerza_peso_izquierda_pct',
      'simetria_pct',
      'created_by',
      'created_at',
      'updated_at',
    ]);
    expect(rls.rows).toEqual([{ relname: 'medicion', relrowsecurity: true }]);
    expect(policies.rows[0]?.total).toBe(4);
    expect(tipoViejo.rows[0]?.tabla).toBeNull();
  });

  it('permite al profe guardar valores exactos, registros parciales y varios por fecha', async () => {
    await comoRol(db, profeUsuarioId, async () => {
      const creada = await db.query<{
        id: string;
        peso: number;
        derecha: number;
        izquierda: number;
        relacion_derecha: number;
        relacion_izquierda: number;
        simetria: number;
      }>(
        `insert into public.medicion (
           alumno_id, fecha, peso_kg, fuerza_max_derecha_kg,
           fuerza_max_izquierda_kg, relacion_fuerza_peso_derecha_pct,
           relacion_fuerza_peso_izquierda_pct, simetria_pct
         ) values ($1, '2026-12-21', 72.5, 45.25, 44.5, 62.75, 61.5, 97.24)
         returning id, peso_kg::float8 as peso,
           fuerza_max_derecha_kg::float8 as derecha,
           fuerza_max_izquierda_kg::float8 as izquierda,
           relacion_fuerza_peso_derecha_pct::float8 as relacion_derecha,
           relacion_fuerza_peso_izquierda_pct::float8 as relacion_izquierda,
           simetria_pct::float8 as simetria`,
        [alumnoId],
      );
      medicionId = creada.rows[0]?.id ?? '';

      expect(creada.rows[0]).toMatchObject({
        peso: 72.5,
        derecha: 45.25,
        izquierda: 44.5,
        relacion_derecha: 62.75,
        relacion_izquierda: 61.5,
        simetria: 97.24,
      });

      const parcial = await db.query<{
        id: string;
        peso_kg: number | null;
        fecha: string;
      }>(
        `insert into public.medicion (alumno_id, fecha)
         values ($1, '2026-12-21')
         returning id, peso_kg, fecha::text as fecha`,
        [alumnoId],
      );
      medicionParcialId = parcial.rows[0]?.id ?? '';

      expect(parcial.rows[0]?.peso_kg).toBeNull();
      expect(parcial.rows[0]?.fecha).toBe('2026-12-21');
      expect(medicionParcialId).not.toBe(medicionId);

      const mismoDia = await db.query<{ total: number }>(
        `select count(*)::int as total
         from public.medicion
         where alumno_id = $1 and fecha = '2026-12-21'`,
        [alumnoId],
      );
      expect(mismoDia.rows[0]?.total).toBe(2);
    });
  });

  it('rechaza valores fuera de los rangos amplios en la base', async () => {
    await comoRol(db, profeUsuarioId, async () => {
      await expect(
        db.query(
          `insert into public.medicion (alumno_id, fecha, peso_kg)
           values ($1, '2026-12-20', 19.99)`,
          [alumnoId],
        ),
      ).rejects.toThrow();

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, fecha, peso_kg)
           values ($1, '2026-12-20', 250.01)`,
          [alumnoId],
        ),
      ).rejects.toThrow();

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, fecha, fuerza_max_derecha_kg)
           values ($1, '2026-12-20', 300.01)`,
          [alumnoId],
        ),
      ).rejects.toThrow();

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, fecha, relacion_fuerza_peso_derecha_pct)
           values ($1, '2026-12-20', 500.01)`,
          [alumnoId],
        ),
      ).rejects.toThrow();

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, fecha, simetria_pct)
           values ($1, '2026-12-20', 500.01)`,
          [alumnoId],
        ),
      ).rejects.toThrow();
    });
  });

  it('deja al alumno leer solo sus propios registros activos y no escribir', async () => {
    await comoRol(db, profeUsuarioId, async () => {
      const creada = await db.query<{ id: string }>(
        `insert into public.medicion (alumno_id, fecha, peso_kg)
         values ($1, '2026-12-19', 68)
         returning id`,
        [otroAlumnoId],
      );
      expect(creada.rows[0]?.id).toBeDefined();
    });

    await comoRol(db, alumnoUsuarioId, async () => {
      const propias = await db.query<{ total: number }>(
        `select count(*)::int as total
         from public.medicion
         where alumno_id = $1`,
        [alumnoId],
      );
      const todas = await db.query<{ total: number }>(
        'select count(*)::int as total from public.medicion',
      );

      expect(propias.rows[0]?.total).toBe(2);
      expect(todas.rows[0]?.total).toBe(2);

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, fecha, peso_kg)
           values ($1, '2026-12-20', 70)`,
          [alumnoId],
        ),
      ).rejects.toThrow();

      const actualizadas = await db.query<{ id: string }>(
        `update public.medicion set peso_kg = 80 where id = $1 returning id`,
        [medicionId],
      );
      const eliminadas = await db.query<{ id: string }>(
        `delete from public.medicion where id = $1 returning id`,
        [medicionId],
      );

      expect(actualizadas.rows).toHaveLength(0);
      expect(eliminadas.rows).toHaveLength(0);
    });

    await comoRol(db, otroAlumnoUsuarioId, async () => {
      const todas = await db.query<{ total: number }>(
        'select count(*)::int as total from public.medicion',
      );
      expect(todas.rows[0]?.total).toBe(1);

      const ajenas = await db.query<{ total: number }>(
        `select count(*)::int as total
         from public.medicion
         where id = $1`,
        [medicionId],
      );
      expect(ajenas.rows[0]?.total).toBe(0);

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, fecha, peso_kg)
           values ($1, '2026-12-20', 70)`,
          [otroAlumnoId],
        ),
      ).rejects.toThrow();
    });

    await comoRol(db, inactivoUsuarioId, async () => {
      const todas = await db.query<{ total: number }>(
        'select count(*)::int as total from public.medicion',
      );
      expect(todas.rows[0]?.total).toBe(0);
    });
  });

  it('deja al profe editar y eliminar mediciones', async () => {
    await comoRol(db, profeUsuarioId, async () => {
      const editada = await db.query<{
        id: string;
        peso_kg: number | null;
        fuerza_max_derecha_kg: number | null;
      }>(
        `update public.medicion
         set peso_kg = null, fuerza_max_derecha_kg = 50
         where id = $1
         returning id, peso_kg::float8 as peso_kg,
           fuerza_max_derecha_kg::float8 as fuerza_max_derecha_kg`,
        [medicionId],
      );

      expect(editada.rows[0]).toMatchObject({
        id: medicionId,
        peso_kg: null,
        fuerza_max_derecha_kg: 50,
      });

      const eliminada = await db.query<{ id: string }>(
        `delete from public.medicion where id = $1 returning id`,
        [medicionId],
      );
      expect(eliminada.rows[0]?.id).toBe(medicionId);
    });
  });
});
