import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from './supabase';
import type { AuthContext } from '../types';
import { verificarAccesoAlumno, verificarAccesoUsuario } from './acceso';

const alumnoId = 'b5f84d0c-1f6b-4b8c-9b74-6a2c2e4f9a11';
const userId = '7d2f8b3a-0c4e-4e51-9d2a-6f1b8c3e4a55';

const profe: AuthContext = {
  userId: '11111111-1111-4111-8111-111111111111',
  email: 'profe@example.com',
  rol: 'profe',
};

const alumno: AuthContext = {
  userId,
  email: 'ana@example.com',
  rol: 'alumno',
};

function clienteConAlumno(data: { id: string } | null) {
  const eq = vi.fn(() => ({
    eq: () => ({ maybeSingle: vi.fn().mockResolvedValue({ data, error: null }) }),
  }));
  const from = vi.fn(() => ({ select: () => ({ eq }) }));
  const client = { from } as unknown as UserClient;

  return { client, eq };
}

describe('verificarAccesoUsuario', () => {
  it('permite al profe consultar cualquier usuario', () => {
    expect(() => verificarAccesoUsuario(profe, userId)).not.toThrow();
  });

  it('rechaza a un alumno que consulta otro usuario', () => {
    expect(() =>
      verificarAccesoUsuario(alumno, '22222222-2222-4222-8222-222222222222'),
    ).toThrow('No tenés permiso para ver este estado');
  });
});

describe('verificarAccesoAlumno', () => {
  it('no consulta la tabla cuando el rol es profe', async () => {
    const { client, eq } = clienteConAlumno(null);

    await expect(verificarAccesoAlumno(client, profe, alumnoId)).resolves.toBeUndefined();
    expect(eq).not.toHaveBeenCalled();
  });

  it('permite al alumno consultar su propio registro', async () => {
    const { client } = clienteConAlumno({ id: alumnoId });

    await expect(verificarAccesoAlumno(client, alumno, alumnoId)).resolves.toBeUndefined();
  });

  it('rechaza a un alumno que consulta otro registro', async () => {
    const { client } = clienteConAlumno(null);

    await expect(verificarAccesoAlumno(client, alumno, alumnoId)).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });
  });
});
