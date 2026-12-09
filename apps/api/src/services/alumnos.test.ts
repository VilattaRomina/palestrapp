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
  enviarEmailInvitacion: false,
};

const linkEsperado =
  'https://proyecto.supabase.co/auth/v1/verify?token=abc123&type=invite&redirect_to=http://localhost:5175/crear-contrasena';

interface Opciones {
  usuarioExistente?: boolean;
  fallaAlumno?: boolean;
  fallaLink?: boolean;
}

function crearAdmin({
  usuarioExistente = false,
  fallaAlumno = false,
  fallaLink = false,
}: Opciones = {}) {
  const generateLink = vi.fn().mockResolvedValue(
    fallaLink
      ? {
          data: null,
          error: {
            code: 'email_exists',
            message: 'A user with this email address has already been registered',
          },
        }
      : {
          data: {
            properties: { action_link: linkEsperado },
            user: { id: userId },
          },
          error: null,
        },
  );
  const inviteUserByEmail = vi.fn().mockResolvedValue({
    data: { user: { id: userId } },
    error: null,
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
    auth: { admin: { generateLink, inviteUserByEmail, deleteUser } },
  } as unknown as AdminClient;

  return { admin, generateLink, inviteUserByEmail, deleteUser };
}

describe('crearAlumno', () => {
  it('crea el usuario con un link de invitación y lo devuelve', async () => {
    const { admin, generateLink, inviteUserByEmail, deleteUser } = crearAdmin();

    const resultado = await crearAlumno(admin, input, opciones);

    expect(generateLink).toHaveBeenCalledWith({
      type: 'invite',
      email: input.email,
      options: { redirectTo: 'http://localhost:5175/crear-contrasena' },
    });
    expect(inviteUserByEmail).not.toHaveBeenCalled();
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

    expect(generateLink).toHaveBeenCalledWith({
      type: 'invite',
      email: input.email,
      options: { redirectTo: 'http://localhost:5175/crear-contrasena' },
    });
  });

  it('rechaza emails ya existentes sin tocar Auth', async () => {
    const { admin, generateLink, inviteUserByEmail } = crearAdmin({ usuarioExistente: true });

    await expect(crearAlumno(admin, input, opciones)).rejects.toMatchObject({
      status: 409,
      code: 'USUARIO_YA_EXISTE',
    });
    expect(generateLink).not.toHaveBeenCalled();
    expect(inviteUserByEmail).not.toHaveBeenCalled();
  });

  it('revierte el usuario de Auth si falla el alta del alumno', async () => {
    const { admin, deleteUser } = crearAdmin({ fallaAlumno: true });

    await expect(crearAlumno(admin, input, opciones)).rejects.toBeInstanceOf(ApiError);
    expect(deleteUser).toHaveBeenCalledWith(userId);
  });

  it('devuelve un error claro si el email ya existe en Auth', async () => {
    const { admin } = crearAdmin({ fallaLink: true });

    await expect(crearAlumno(admin, input, opciones)).rejects.toMatchObject({
      status: 409,
      code: 'USUARIO_YA_EXISTE',
    });
  });

  it('con el flag activo envía la invitación por email antes de generar el link', async () => {
    const { admin, generateLink, inviteUserByEmail } = crearAdmin();

    await crearAlumno(admin, input, { ...opciones, enviarEmailInvitacion: true });

    expect(inviteUserByEmail).toHaveBeenCalledWith(input.email, {
      redirectTo: 'http://localhost:5175/crear-contrasena',
    });
    expect(inviteUserByEmail.mock.invocationCallOrder[0]).toBeLessThan(
      generateLink.mock.invocationCallOrder[0] ?? 0,
    );
  });

  it('propaga el error del envío por email cuando el flag está activo', async () => {
    const { admin, inviteUserByEmail } = crearAdmin();
    inviteUserByEmail.mockResolvedValueOnce({
      data: null,
      error: { code: 'over_email_send_rate_limit', message: 'Rate limit exceeded' },
    });

    await expect(
      crearAlumno(admin, input, { ...opciones, enviarEmailInvitacion: true }),
    ).rejects.toMatchObject({
      status: 500,
    });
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
