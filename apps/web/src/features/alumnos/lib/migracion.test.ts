import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const migracion = path.resolve(
  process.cwd(),
  '../../supabase/migrations/202612210002_asistencia_alumno_anulacion.sql',
);

const profeUsuarioId = '11111111-1111-4111-8111-111111111111';
const alumnoUsuarioId = '22222222-2222-4222-8222-222222222222';
const ceroUsuarioId = '33333333-3333-4333-8333-333333333333';
const sinPagoUsuarioId = '44444444-4444-4444-8444-444444444444';
const alumnoId = '55555555-5555-4555-8555-555555555555';
const ceroAlumnoId = '66666666-6666-4666-8666-666666666666';
const sinPagoAlumnoId = '77777777-7777-4777-8777-777777777777';
const rutinaId = '88888888-8888-4888-8888-888888888888';
const rutinaCeroId = '99999999-9999-4999-8999-999999999999';
const rutinaSinPagoId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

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
    apellido text not null default '',
    email text not null default ''
  );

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
    clases_por_periodo integer not null default 8 check (clases_por_periodo > 0),
    fecha_alta date not null default current_date,
    activo boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );

  create table public.pago (
    id uuid primary key default gen_random_uuid(),
    alumno_id uuid not null references public.alumno (id),
    periodo text not null,
    monto numeric(10, 2) not null default 0,
    fecha date not null default current_date,
    estado text not null default 'pagado',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );

  create table public.rutina (
    id uuid primary key default gen_random_uuid(),
    alumno_id uuid not null references public.alumno (id),
    nombre text not null default 'Rutina',
    activa boolean not null default true
  );

  create table public.asistencia (
    id uuid primary key default gen_random_uuid(),
    alumno_id uuid not null references public.alumno (id),
    fecha date not null default current_date,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );

  create trigger asistencia_set_updated_at
  before update on public.asistencia
  for each row execute function public.set_updated_at();

  create function public.current_rol()
  returns text
  language sql
  stable
  security definer
  set search_path = ''
  as $$
    select case
      when u.rol = 'alumno' then (
        select 'alumno'
        from public.alumno a
        where a.usuario_id = u.id
          and a.activo
      )
      else u.rol
    end
    from public.usuario u
    where u.id = (select auth.uid())
  $$;

  alter table public.asistencia enable row level security;

  create policy asistencia_select_profe on public.asistencia
  for select to authenticated
  using (public.current_rol() = 'profe');

  create policy asistencia_select_propia on public.asistencia
  for select to authenticated
  using (
    alumno_id in (
      select a.id
      from public.alumno a
      where a.usuario_id = (select auth.uid())
        and a.activo
    )
  );

  create policy asistencia_update_profe on public.asistencia
  for update to authenticated
  using (public.current_rol() = 'profe')
  with check (public.current_rol() = 'profe');

  create policy asistencia_delete_profe on public.asistencia
  for delete to authenticated
  using (public.current_rol() = 'profe');

  insert into public.usuario (id, rol, nombre)
    values ('${profeUsuarioId}', 'profe', 'Profe'),
           ('${alumnoUsuarioId}', 'alumno', 'Alumno'),
           ('${ceroUsuarioId}', 'alumno', 'Sin clases'),
           ('${sinPagoUsuarioId}', 'alumno', 'Sin pago');

  insert into public.alumno (id, usuario_id, clases_por_periodo)
    values ('${alumnoId}', '${alumnoUsuarioId}', 8),
           ('${ceroAlumnoId}', '${ceroUsuarioId}', 1),
           ('${sinPagoAlumnoId}', '${sinPagoUsuarioId}', 8);

  insert into public.rutina (id, alumno_id)
    values ('${rutinaId}', '${alumnoId}'),
           ('${rutinaCeroId}', '${ceroAlumnoId}'),
           ('${rutinaSinPagoId}', '${sinPagoAlumnoId}');

  grant usage on schema public to authenticated, anon, service_role;
  grant usage on schema auth to authenticated, anon, service_role;
  grant select on all tables in schema public to authenticated;
  grant insert, update, delete on public.asistencia to authenticated;
  grant execute on function public.current_rol() to authenticated;
  grant execute on function auth.uid() to authenticated;
`;

async function comoUsuario(db: PGlite, usuarioId: string): Promise<void> {
  await db.query(`set role authenticated`);
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [usuarioId]);
}

async function resetearRol(db: PGlite): Promise<void> {
  await db.query(`reset role`);
  await db.query(`select set_config('request.jwt.claim.sub', '', false)`);
}

describe('migración de asistencia del alumno y anulación', () => {
  let db: PGlite;
  let asistenciaId: string;
  let fechaHoy: string;

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(preEstado);
    await db.exec(await readFile(migracion, 'utf8'));

    const periodo = await db.query<{ periodo: string }>(
      `select to_char(public.fecha_cordoba(now()), 'YYYY-MM') as periodo`,
    );
    const periodoActual = periodo.rows[0]?.periodo ?? '';

    await db.query(
      `insert into public.pago (alumno_id, periodo, estado)
       values ($1, $2, 'pagado'), ($3, $2, 'pagado')`,
      [alumnoId, periodoActual, ceroAlumnoId],
    );

    const fechas = await db.query<{ hoy: string; fecha: string }>(
      `select public.fecha_cordoba(now())::text as hoy,
              case
                when public.fecha_cordoba(now()) = date_trunc('month', public.fecha_cordoba(now()))::date
                  then (date_trunc('month', public.fecha_cordoba(now()))::date + 1)
                else date_trunc('month', public.fecha_cordoba(now()))::date
              end::text as fecha`,
    );
    fechaHoy = fechas.rows[0]?.hoy ?? '';

    await db.query(
      `insert into public.asistencia (alumno_id, fecha) values ($1, $2::date)`,
      [ceroAlumnoId, fechas.rows[0]?.fecha ?? fechaHoy],
    );
  }, 60_000);

  afterAll(async () => {
    await db.close();
  });

  it('agrega columnas de anulación, el índice único y elimina la RPC vieja', async () => {
    const columnas = await db.query<{ column_name: string }>(
      `select column_name
       from information_schema.columns
       where table_schema = 'public'
         and table_name = 'asistencia'
         and column_name in ('anulada_en', 'anulada_por', 'motivo_anulacion')
       order by column_name`,
    );
    const indice = await db.query<{ total: number }>(
      `select count(*)::int as total
       from pg_indexes
       where schemaname = 'public'
         and tablename = 'asistencia'
         and indexname = 'asistencia_alumno_id_fecha_uniq'`,
    );
    const rpcVieja = await db.query<{ total: number }>(
      `select count(*)::int as total
       from pg_proc
       where pronamespace = 'public'::regnamespace
         and proname = 'registrar_asistencia'`,
    );
    const policyDelete = await db.query<{ total: number }>(
      `select count(*)::int as total
       from pg_policies
       where schemaname = 'public'
         and tablename = 'asistencia'
         and policyname = 'asistencia_delete_profe'`,
    );

    expect(columnas.rows.map((fila) => fila.column_name)).toEqual([
      'anulada_en',
      'anulada_por',
      'motivo_anulacion',
    ]);
    expect(indice.rows[0]?.total).toBe(1);
    expect(rpcVieja.rows[0]?.total).toBe(0);
    expect(policyDelete.rows[0]?.total).toBe(0);
  });

  it('calcula la fecha de negocio en la zona horaria de Córdoba', async () => {
    const resultado = await db.query<{ antes: string; despues: string }>(
      `select public.fecha_cordoba('2026-12-21T02:30:00Z'::timestamptz)::text as antes,
              public.fecha_cordoba('2026-12-21T04:00:00Z'::timestamptz)::text as despues`,
    );

    expect(resultado.rows[0]).toEqual({
      antes: '2026-12-20',
      despues: '2026-12-21',
    });
  });

  it('registra una sola asistencia diaria con rutina válida y es idempotente', async () => {
    await comoUsuario(db, alumnoUsuarioId);

    try {
      await expect(
        db.query(`select * from public.registrar_mi_asistencia($1::uuid)`, [
          'aaaaaaaa-0000-4000-8000-000000000001',
        ]),
      ).rejects.toThrow('RUTINA_NO_DISPONIBLE');

      await expect(
        db.query(`select * from public.registrar_mi_asistencia(null::uuid)`),
      ).rejects.toThrow('RUTINA_REQUERIDA');

      const primera = await db.query<{ id: string; fecha: string }>(
        `select id, fecha::text as fecha
         from public.registrar_mi_asistencia($1::uuid)`,
        [rutinaId],
      );
      asistenciaId = primera.rows[0]?.id ?? '';

      expect(primera.rows[0]?.fecha).toBe(fechaHoy);

      const segunda = await db.query<{ id: string }>(
        `select id from public.registrar_mi_asistencia($1::uuid)`,
        [rutinaId],
      );
      const total = await db.query<{ total: number }>(
        `select count(*)::int as total from public.asistencia where alumno_id = $1`,
        [alumnoId],
      );

      expect(segunda.rows[0]?.id).toBe(asistenciaId);
      expect(total.rows[0]?.total).toBe(1);
    } finally {
      await resetearRol(db);
    }
  });

  it('rechaza el registro sin pago vigente', async () => {
    await comoUsuario(db, sinPagoUsuarioId);

    try {
      await expect(
        db.query(`select * from public.registrar_mi_asistencia($1::uuid)`, [rutinaSinPagoId]),
      ).rejects.toThrow('SIN_PAGO_VIGENTE');
    } finally {
      await resetearRol(db);
    }
  });

  it('permite registrar aunque no queden clases restantes', async () => {
    await comoUsuario(db, ceroUsuarioId);

    try {
      const antes = await db.query<{ restantes: number }>(
        `select public.clases_restantes($1::uuid) as restantes`,
        [ceroAlumnoId],
      );
      expect(antes.rows[0]?.restantes).toBe(0);

      const registrada = await db.query<{ id: string }>(
        `select id from public.registrar_mi_asistencia($1::uuid)`,
        [rutinaCeroId],
      );
      const total = await db.query<{ total: number }>(
        `select count(*)::int as total
         from public.asistencia
         where alumno_id = $1 and anulada_en is null`,
        [ceroAlumnoId],
      );

      expect(registrada.rows[0]?.id).toBeTruthy();
      expect(total.rows[0]?.total).toBe(2);
    } finally {
      await resetearRol(db);
    }
  });

  it('solo el profe anula lógicamente y el alumno no puede reintentar ese día', async () => {
    await comoUsuario(db, alumnoUsuarioId);

    try {
      await db.query(
        `update public.asistencia set motivo_anulacion = 'Intento del alumno' where id = $1`,
        [asistenciaId],
      );
      const sinCambios = await db.query<{ motivo_anulacion: string | null }>(
        `select motivo_anulacion from public.asistencia where id = $1`,
        [asistenciaId],
      );
      expect(sinCambios.rows[0]?.motivo_anulacion).toBeNull();
    } finally {
      await resetearRol(db);
    }

    await comoUsuario(db, profeUsuarioId);

    try {
      const anulada = await db.query<{
        id: string;
        anulada_por: string;
        motivo_anulacion: string | null;
      }>(
        `update public.asistencia
         set anulada_en = now(),
             anulada_por = (select auth.uid()),
             motivo_anulacion = 'Registró por error'
         where id = $1
         returning id, anulada_por, motivo_anulacion`,
        [asistenciaId],
      );

      expect(anulada.rows[0]).toEqual({
        id: asistenciaId,
        anulada_por: profeUsuarioId,
        motivo_anulacion: 'Registró por error',
      });

      await db.query(`delete from public.asistencia where id = $1`, [asistenciaId]);
      const sigue = await db.query<{ total: number }>(
        `select count(*)::int as total from public.asistencia where id = $1`,
        [asistenciaId],
      );
      expect(sigue.rows[0]?.total).toBe(1);

      const vista = await db.query<{
        asistio_hoy: boolean;
        asistencias_periodo: number;
        clases_restantes: number;
      }>(
        `select asistio_hoy, asistencias_periodo, clases_restantes
         from public.alumno_estado
         where id = $1`,
        [alumnoId],
      );
      expect(vista.rows[0]).toEqual({
        asistio_hoy: false,
        asistencias_periodo: 0,
        clases_restantes: 8,
      });
    } finally {
      await resetearRol(db);
    }

    await comoUsuario(db, alumnoUsuarioId);

    try {
      await expect(
        db.query(`select * from public.registrar_mi_asistencia($1::uuid)`, [rutinaId]),
      ).rejects.toThrow('ASISTENCIA_ANULADA');
    } finally {
      await resetearRol(db);
    }
  });

  it('impide que el profe use la RPC del alumno y rechaza alumnos inactivos', async () => {
    await comoUsuario(db, profeUsuarioId);

    try {
      await expect(
        db.query(`select * from public.registrar_mi_asistencia($1::uuid)`, [rutinaId]),
      ).rejects.toThrow('FORBIDDEN');
    } finally {
      await resetearRol(db);
    }

    const inactivoUsuarioId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
    const inactivoAlumnoId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
    const inactivaRutinaId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';

    await db.query(
      `insert into public.usuario (id, rol, nombre) values ($1, 'alumno', 'Inactivo')`,
      [inactivoUsuarioId],
    );
    await db.query(
      `insert into public.alumno (id, usuario_id, activo) values ($1, $2, false)`,
      [inactivoAlumnoId, inactivoUsuarioId],
    );
    await db.query(
      `insert into public.rutina (id, alumno_id, activa) values ($1, $2, true)`,
      [inactivaRutinaId, inactivoAlumnoId],
    );

    await comoUsuario(db, inactivoUsuarioId);

    try {
      await expect(
        db.query(`select * from public.registrar_mi_asistencia($1::uuid)`, [inactivaRutinaId]),
      ).rejects.toThrow('FORBIDDEN');
    } finally {
      await resetearRol(db);
    }
  });
});
