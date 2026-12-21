import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const migracion = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612210001_medicion_ficha_tecnica.sql',
);

const profeUsuarioId = '11111111-1111-4111-8111-111111111111';
const alumnoUsuarioId = '22222222-2222-4222-8222-222222222222';
const otroAlumnoUsuarioId = '33333333-3333-4333-8333-333333333333';
const alumnoId = '44444444-4444-4444-8444-444444444444';
const otroAlumnoId = '55555555-5555-4555-8555-555555555555';
const profeId = '66666666-6666-4666-8666-666666666666';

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
           ('${otroAlumnoUsuarioId}', 'alumno', 'Otro');
  insert into public.alumno (id, usuario_id)
    values ('${alumnoId}', '${alumnoUsuarioId}'),
           ('${otroAlumnoId}', '${otroAlumnoUsuarioId}');

  grant usage on schema public to authenticated, anon, service_role;
`;

describe('migración de ficha técnica', () => {
  let db: PGlite;
  let medicionId: string;

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(preEstado);
    await db.exec(await readFile(migracion, 'utf8'));
    await db.exec(`
      grant select, insert, update, delete on all tables in schema public to authenticated;
      insert into public.usuario (id, rol, nombre)
        values ('${profeId}', 'profe', 'Profe API');
    `);
  }, 60_000);

  afterAll(async () => {
    await db.close();
  });

  it('crea el catálogo con los siete tipos activos y las dos tablas con RLS', async () => {
    const tipos = await db.query<{ total: number }>(
      'select count(*)::int as total from public.medicion_tipo where activo',
    );
    const rls = await db.query<{ relname: string; relrowsecurity: boolean }>(
      `select c.relname, c.relrowsecurity
       from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relname in ('medicion', 'medicion_tipo')
       order by c.relname`,
    );
    const policies = await db.query<{ total: number }>(
      `select count(*)::int as total
       from pg_policies
       where schemaname = 'public' and tablename in ('medicion', 'medicion_tipo')`,
    );

    expect(tipos.rows[0]?.total).toBe(7);
    expect(rls.rows).toEqual([
      { relname: 'medicion', relrowsecurity: true },
      { relname: 'medicion_tipo', relrowsecurity: true },
    ]);
    expect(policies.rows[0]?.total).toBe(8);
  });

  it('permite al profe crear mediciones válidas y valida contra el catálogo', async () => {
    await db.query(`set role authenticated`);
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [profeUsuarioId]);

    try {
      const creada = await db.query<{ id: string; unidad: string }>(
        `insert into public.medicion
          (alumno_id, fecha, tipo, valor_numerico, unidad, mano, borde_mm, peso_corporal_kg, nota, created_by)
         values ($1, '2026-12-21', 'tindeq_fuerza_maxima', 45.5, 'kg', 'derecha', 20, 72.5, 'Buena', $2)
         returning id, unidad`,
        [alumnoId, profeUsuarioId],
      );
      medicionId = creada.rows[0]?.id ?? '';

      expect(creada.rows[0]?.unidad).toBe('kg');

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, tipo, valor_numerico, unidad, created_by)
           values ($1, 'tindeq_fuerza_maxima', 301, 'kg', $2)`,
          [alumnoId, profeUsuarioId],
        ),
      ).rejects.toThrow('MEDICION_INVALIDA');

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, tipo, valor_numerico, unidad, created_by)
           values ($1, 'tindeq_fuerza_maxima', 40, 'cm', $2)`,
          [alumnoId, profeUsuarioId],
        ),
      ).rejects.toThrow('MEDICION_INVALIDA');

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, tipo, valor_grado, created_by)
           values ($1, 'grado_maximo_boulder', '7b+', $2)`,
          [alumnoId, profeUsuarioId],
        ),
      ).resolves.toBeDefined();

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, tipo, valor_grado, created_by)
           values ($1, 'grado_maximo_boulder', '9z', $2)`,
          [alumnoId, profeUsuarioId],
        ),
      ).rejects.toThrow('MEDICION_INVALIDA');

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, tipo, valor_texto, created_by)
           values ($1, 'nota_libre', 'Mejoré la técnica', $2)`,
          [alumnoId, profeUsuarioId],
        ),
      ).resolves.toBeDefined();

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, tipo, valor_numerico, unidad, borde_mm, created_by)
           values ($1, 'peso_corporal', 70, 'kg', 20, $2)`,
          [alumnoId, profeUsuarioId],
        ),
      ).rejects.toThrow('MEDICION_INVALIDA');

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, tipo, valor_grado, created_by)
           values ($1, 'grado_maximo_boulder', '7a', $2)`,
          [alumnoId, profeUsuarioId],
        ),
      ).resolves.toBeDefined();
    } finally {
      await db.query(`reset role`);
    }
  });

  it('no deja crear con un tipo inactivo pero sí editar una medición vieja de ese tipo', async () => {
    await db.query(`update public.medicion_tipo set activo = false where codigo = 'altura'`);

    await db.query(`set role authenticated`);
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [profeUsuarioId]);

    try {
      await expect(
        db.query(
          `insert into public.medicion (alumno_id, tipo, valor_numerico, unidad, created_by)
           values ($1, 'altura', 175, 'cm', $2)`,
          [alumnoId, profeUsuarioId],
        ),
      ).rejects.toThrow('MEDICION_TIPO_INACTIVO');

      const vieja = await db.query<{ id: string }>(
        `insert into public.medicion (alumno_id, tipo, valor_numerico, unidad, created_by)
         values ($1, 'envergadura', 180, 'cm', $2)
         returning id`,
        [alumnoId, profeUsuarioId],
      );
      const viejaId = vieja.rows[0]?.id;

      await db.query(`update public.medicion_tipo set activo = false where codigo = 'envergadura'`);

      await expect(
        db.query(
          `update public.medicion set valor_numerico = 181 where id = $1`,
          [viejaId],
        ),
      ).resolves.toBeDefined();

      await expect(
        db.query(
          `update public.medicion set tipo = 'altura', valor_numerico = 175, unidad = 'cm' where id = $1`,
          [viejaId],
        ),
      ).rejects.toThrow('MEDICION_TIPO_INACTIVO');

      await expect(
        db.query(
          `update public.medicion set alumno_id = $1 where id = $2`,
          [otroAlumnoId, viejaId],
        ),
      ).rejects.toThrow('MEDICION_INVALIDA');

      await expect(
        db.query(
          `update public.medicion set created_by = $1 where id = $2`,
          [alumnoUsuarioId, viejaId],
        ),
      ).rejects.toThrow('MEDICION_INVALIDA');
    } finally {
      await db.query(`reset role`);
      await db.query(
        `update public.medicion_tipo set activo = true where codigo in ('altura', 'envergadura')`,
      );
    }
  });

  it('deja al alumno leer solo sus mediciones y no escribir', async () => {
    await db.query(`set role authenticated`);
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [alumnoUsuarioId]);

    try {
      const propias = await db.query<{ total: number }>(
        `select count(*)::int as total
         from public.medicion
         where alumno_id = $1`,
        [alumnoId],
      );
      const todas = await db.query<{ total: number }>(
        'select count(*)::int as total from public.medicion',
      );
      const tipos = await db.query<{ total: number }>(
        'select count(*)::int as total from public.medicion_tipo',
      );

      expect(propias.rows[0]?.total).toBe(todas.rows[0]?.total);
      expect(tipos.rows[0]?.total).toBe(7);

      await expect(
        db.query(
          `insert into public.medicion (alumno_id, tipo, valor_numerico, unidad, created_by)
           values ($1, 'altura', 175, 'cm', $2)`,
          [alumnoId, alumnoUsuarioId],
        ),
      ).rejects.toThrow();

      const actualizadas = await db.query<{ id: string }>(
        `update public.medicion set nota = 'Cambio' where id = $1 returning id`,
        [medicionId],
      );
      const eliminadas = await db.query<{ id: string }>(
        `delete from public.medicion where id = $1 returning id`,
        [medicionId],
      );

      expect(actualizadas.rows).toHaveLength(0);
      expect(eliminadas.rows).toHaveLength(0);
    } finally {
      await db.query(`reset role`);
    }
  });

  it('impide a un alumno leer mediciones ajenas', async () => {
    await db.query(`set role authenticated`);
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [otroAlumnoUsuarioId]);

    try {
      const ajenas = await db.query<{ total: number }>(
        'select count(*)::int as total from public.medicion',
      );

      expect(ajenas.rows[0]?.total).toBe(0);
    } finally {
      await db.query(`reset role`);
    }
  });

  it('deja al profe eliminar mediciones', async () => {
    await db.query(`set role authenticated`);
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [profeUsuarioId]);

    try {
      const eliminada = await db.query<{ id: string }>(
        `delete from public.medicion where id = $1 returning id`,
        [medicionId],
      );

      expect(eliminada.rows[0]?.id).toBe(medicionId);
    } finally {
      await db.query(`reset role`);
    }
  });
});
