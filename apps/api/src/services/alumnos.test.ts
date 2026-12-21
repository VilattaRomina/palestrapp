import type { AlumnoEstadoRow, AlumnoRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../lib/errors';
import type { AdminClient, UserClient } from '../lib/supabase';
import { crearAlumnoSchema } from '../schemas/alumnos';
import {
  actualizarAlumno,
  crearAlumno,
  darDeBajaAlumno,
  getAlumno,
  getAlumnos,
  regenerarInvitacion,
} from './alumnos';

const userId = '7d2f8b3a-0c4e-4e51-9d2a-6f1b8c3e4a55';
const alumnoId = 'c1a9e2f4-5b6d-4a8e-9f0b-2d3c4e5f6a70';

const alumno: AlumnoRow = {
  id: alumnoId,
  usuario_id: userId,
  plan: 'Mensual',
  clases_por_periodo: 8,
  fecha_alta: '2026-11-23',
  activo: true,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

const alumnoEstado: AlumnoEstadoRow = {
  ...alumno,
  nombre: 'Ana',
  apellido: 'Pérez',
  email: 'ana@example.com',
  clases_restantes: 4,
  periodo_vigente: '2026-11',
  estado_periodo_vigente: 'pagado',
  al_dia: true,
  asistio_hoy: false,
  asistencias_periodo: 2,
};

const input = {
  nombre: 'Ana',
  apellido: 'Pérez',
  email: 'ana@example.com',
  plan: 'Mensual',
  clasesPorPeriodo: 8,
  fechaAlta: '2026-11-23',
};

const opciones = {
  frontendUrl: 'http://localhost:5175',
};

const linkEsperado =
  'http://localhost:5175/crear-contrasena?token_hash=abc123&type=invite';

const linkRecuperacionEsperado =
  'http://localhost:5175/restablecer-contrasena?token_hash=recovery123&type=recovery';

interface Opciones {
  usuarioExistente?: boolean;
  fallaAlumno?: boolean;
  cuentaConfirmada?: boolean;
}

function crearAdmin({
  usuarioExistente = false,
  fallaAlumno = false,
  cuentaConfirmada = false,
}: Opciones = {}) {
  const generateLink = vi.fn(({ type }: { type: string }) => {
    if (type === 'recovery') {
      return Promise.resolve({
        data: {
          properties: { hashed_token: 'recovery123', action_link: 'https://no-se-usa' },
          user: { id: userId },
        },
        error: null,
      });
    }

    if (cuentaConfirmada) {
      return Promise.resolve({
        data: null,
        error: {
          code: 'email_exists',
          message: 'A user with this email address has already been registered',
        },
      });
    }

    return Promise.resolve({
      data: {
        properties: { hashed_token: 'abc123', action_link: 'https://no-se-usa' },
        user: { id: userId },
      },
      error: null,
    });
  });
  const deleteUser = vi.fn().mockResolvedValue({ error: null });

  const from = vi.fn((tabla: string) => {
    if (tabla === 'usuario') {
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: vi.fn().mockResolvedValue({
              data: usuarioExistente ? { id: 'otro-id' } : null,
              error: null,
            }),
          }),
        }),
        insert: vi.fn().mockResolvedValue({ error: null }),
      };
    }

    if (tabla === 'alumno_estado') {
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: vi.fn().mockResolvedValue({ data: { email: input.email }, error: null }),
          }),
        }),
      };
    }

    return {
      insert: () => ({
        select: () => ({
          single: vi.fn().mockResolvedValue(
            fallaAlumno
              ? { data: null, error: new Error('fallo al insertar') }
              : { data: alumno, error: null },
          ),
        }),
      }),
    };
  });

  const admin = {
    from,
    auth: { admin: { generateLink, deleteUser } },
  } as unknown as AdminClient;

  return { admin, generateLink, deleteUser };
}

describe('crearAlumno', () => {
  it('crea el usuario con un link propio que incluye el token hash', async () => {
    const { admin, generateLink, deleteUser } = crearAdmin();

    const resultado = await crearAlumno(admin, input, opciones);

    expect(generateLink).toHaveBeenCalledWith({ type: 'invite', email: input.email });
    expect(resultado.linkInvitacion).toBe(linkEsperado);
    expect(resultado.alumno).toMatchObject({
      id: alumnoId,
      usuarioId: userId,
      plan: 'Mensual',
      clasesPorPeriodo: 8,
    });
    expect(deleteUser).not.toHaveBeenCalled();
  });

  it('ignora cualquier contraseña enviada en el cuerpo', async () => {
    const { admin, generateLink } = crearAdmin();

    const parseado = crearAlumnoSchema.parse({ ...input, password: 'secreto123' });
    expect(parseado).not.toHaveProperty('password');

    await crearAlumno(admin, parseado, opciones);

    expect(generateLink).toHaveBeenCalledWith({ type: 'invite', email: input.email });
  });

  it('rechaza emails ya existentes sin tocar Auth', async () => {
    const { admin, generateLink } = crearAdmin({ usuarioExistente: true });

    await expect(crearAlumno(admin, input, opciones)).rejects.toMatchObject({
      status: 409,
      code: 'USUARIO_YA_EXISTE',
    });
    expect(generateLink).not.toHaveBeenCalled();
  });

  it('revierte el usuario de Auth si falla el alta del alumno', async () => {
    const { admin, deleteUser } = crearAdmin({ fallaAlumno: true });

    await expect(crearAlumno(admin, input, opciones)).rejects.toBeInstanceOf(ApiError);
    expect(deleteUser).toHaveBeenCalledWith(userId);
  });

  it('usa un link de recuperación si la cuenta ya está confirmada', async () => {
    const { admin } = crearAdmin({ cuentaConfirmada: true });

    const resultado = await crearAlumno(admin, input, opciones);

    expect(resultado.linkInvitacion).toBe(linkRecuperacionEsperado);
  });
});

describe('regenerarInvitacion', () => {
  it('genera un link nuevo para un alumno existente', async () => {
    const { admin } = crearAdmin();

    const resultado = await regenerarInvitacion(admin, alumnoId, opciones);

    expect(resultado.linkInvitacion).toBe(linkEsperado);
  });

  it('hace fallback a recuperación si la cuenta ya está confirmada', async () => {
    const { admin } = crearAdmin({ cuentaConfirmada: true });

    const resultado = await regenerarInvitacion(admin, alumnoId, opciones);

    expect(resultado.linkInvitacion).toBe(linkRecuperacionEsperado);
  });

  it('devuelve ALUMNO_NO_ENCONTRADO si no existe', async () => {
    const { admin } = crearAdmin();
    const from = vi.fn(() => ({
      select: () => ({
        eq: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
    }));
    const adminSinAlumno = { ...admin, from } as unknown as AdminClient;

    await expect(
      regenerarInvitacion(adminSinAlumno, alumnoId, opciones),
    ).rejects.toMatchObject({ status: 404, code: 'ALUMNO_NO_ENCONTRADO' });
  });
});

describe('getAlumnos', () => {
  it('filtra los alumnos activos y mapea el estado derivado', async () => {
    const eq = vi.fn(() => ({ order: vi.fn().mockResolvedValue({ data: [alumnoEstado], error: null }) }));
    const from = vi.fn(() => ({ select: () => ({ eq }) }));
    const client = { from } as unknown as UserClient;

    const resultado = await getAlumnos(client);

    expect(eq).toHaveBeenCalledWith('activo', true);
    expect(resultado).toHaveLength(1);
    expect(resultado[0]).toMatchObject({
      nombre: 'Ana',
      clasesRestantes: 4,
      estadoPeriodoVigente: 'pagado',
      alDia: true,
      asistioHoy: false,
      asistenciasPeriodo: 2,
    });
  });
});

describe('getAlumno', () => {
  it('devuelve ALUMNO_NO_ENCONTRADO cuando no hay fila', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    const eq = vi.fn(() => ({ maybeSingle }));
    const from = vi.fn(() => ({ select: () => ({ eq }) }));
    const client = { from } as unknown as UserClient;

    await expect(getAlumno(client, alumnoId)).rejects.toMatchObject({
      status: 404,
      code: 'ALUMNO_NO_ENCONTRADO',
    });
  });
});

describe('actualizarAlumno', () => {
  it('actualiza nombre, apellido y datos del alumno mediante la RPC', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: alumno, error: null });
    const from = vi.fn(() => ({
      select: () => ({
        eq: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: alumnoEstado, error: null }),
        }),
      }),
    }));
    const client = { rpc, from } as unknown as UserClient;

    const resultado = await actualizarAlumno(client, alumnoId, {
      nombre: 'Ana',
      apellido: 'Pérez',
      plan: 'Mensual',
      clasesPorPeriodo: 8,
      fechaAlta: '2026-11-23',
    });

    expect(rpc).toHaveBeenCalledWith('actualizar_alumno', {
      p_alumno_id: alumnoId,
      p_nombre: 'Ana',
      p_apellido: 'Pérez',
      p_plan: 'Mensual',
      p_clases_por_periodo: 8,
      p_fecha_alta: '2026-11-23',
    });
    expect(resultado.clasesRestantes).toBe(4);
  });

  it('traduce los errores de la RPC', async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: null,
      error: { message: 'ALUMNO_NO_ENCONTRADO' },
    });
    const client = { rpc } as unknown as UserClient;

    await expect(
      actualizarAlumno(client, alumnoId, {
        nombre: 'Ana',
        apellido: 'Pérez',
        plan: 'Mensual',
        clasesPorPeriodo: 8,
        fechaAlta: '2026-11-23',
      }),
    ).rejects.toMatchObject({
      status: 404,
      code: 'ALUMNO_NO_ENCONTRADO',
    });
  });
});

describe('darDeBajaAlumno', () => {
  it('hace la baja lógica sin borrar la fila', async () => {
    const update = vi.fn(() => ({
      eq: () => ({
        select: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: { id: alumnoId }, error: null }),
        }),
      }),
    }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    await expect(darDeBajaAlumno(client, alumnoId)).resolves.toBeUndefined();
    expect(update).toHaveBeenCalledWith({ activo: false });
  });
});
