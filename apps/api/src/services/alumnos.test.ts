import type { AlumnoRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../lib/errors';
import type { AdminClient } from '../lib/supabase';
import { crearAlumno } from './alumnos';

const userId = '7d2f8b3a-0c4e-4e51-9d2a-6f1b8c3e4a55';

const alumno: AlumnoRow = {
  id: 'c1a9e2f4-5b6d-4a8e-9f0b-2d3c4e5f6a70',
  usuario_id: userId,
  plan: 'Mensual',
  clases_por_periodo: 8,
  fecha_alta: '2026-11-23',
  activo: true,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

const input = {
  nombre: 'Ana',
  email: 'ana@example.com',
  password: 'password123',
  plan: 'Mensual',
  clasesPorPeriodo: 8,
  fechaAlta: '2026-11-23',
};

interface Opciones {
  usuarioExistente?: boolean;
  fallaAlumno?: boolean;
}

function crearAdmin({ usuarioExistente = false, fallaAlumno = false }: Opciones = {}) {
  const createUser = vi.fn().mockResolvedValue({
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
    auth: { admin: { createUser, deleteUser } },
  } as unknown as AdminClient;

  return { admin, createUser, deleteUser };
}

describe('crearAlumno', () => {
  it('crea usuario en Auth y alumno asociado', async () => {
    const { admin, createUser, deleteUser } = crearAdmin();

    const resultado = await crearAlumno(admin, input);

    expect(createUser).toHaveBeenCalledWith({
      email: input.email,
      password: input.password,
      email_confirm: true,
    });
    expect(resultado.usuarioId).toBe(userId);
    expect(resultado.clasesPorPeriodo).toBe(8);
    expect(deleteUser).not.toHaveBeenCalled();
  });

  it('rechaza emails ya existentes sin crear usuario en Auth', async () => {
    const { admin, createUser } = crearAdmin({ usuarioExistente: true });

    await expect(crearAlumno(admin, input)).rejects.toMatchObject({
      status: 409,
      code: 'USUARIO_YA_EXISTE',
    });
    expect(createUser).not.toHaveBeenCalled();
  });

  it('revierte el usuario de Auth si falla el alta del alumno', async () => {
    const { admin, deleteUser } = crearAdmin({ fallaAlumno: true });

    await expect(crearAlumno(admin, input)).rejects.toBeInstanceOf(ApiError);
    expect(deleteUser).toHaveBeenCalledWith(userId);
  });
});
