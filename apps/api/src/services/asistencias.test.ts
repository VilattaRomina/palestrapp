import type { AsistenciaRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../lib/errors';
import type { AdminClient } from '../lib/supabase';
import { registrarAsistencia } from './asistencias';

const asistencia: AsistenciaRow = {
  id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
  alumno_id: 'b5f84d0c-1f6b-4b8c-9b74-6a2c2e4f9a11',
  fecha: '2026-11-23',
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

function adminConRpc(resultado: unknown): { admin: AdminClient; rpc: ReturnType<typeof vi.fn> } {
  const rpc = vi.fn().mockResolvedValue(resultado);

  return {
    admin: { rpc } as unknown as AdminClient,
    rpc,
  };
}

describe('registrarAsistencia', () => {
  it('llama a la función SQL y devuelve el DTO', async () => {
    const { admin, rpc } = adminConRpc({ data: asistencia, error: null });

    const resultado = await registrarAsistencia(admin, {
      alumnoId: asistencia.alumno_id,
      fecha: asistencia.fecha,
    });

    expect(rpc).toHaveBeenCalledWith('registrar_asistencia', {
      p_alumno_id: asistencia.alumno_id,
      p_fecha: asistencia.fecha,
    });
    expect(resultado).toEqual({
      id: asistencia.id,
      alumnoId: asistencia.alumno_id,
      fecha: asistencia.fecha,
      createdAt: asistencia.created_at,
      updatedAt: asistencia.updated_at,
    });
  });

  it('traduce el error de clases agotadas', async () => {
    const { admin } = adminConRpc({
      data: null,
      error: { message: 'SIN_CLASES_DISPONIBLES' },
    });

    await expect(
      registrarAsistencia(admin, {
        alumnoId: asistencia.alumno_id,
        fecha: asistencia.fecha,
      }),
    ).rejects.toMatchObject({
      status: 409,
      code: 'SIN_CLASES_DISPONIBLES',
    });
  });

  it('traduce el error de asistencia duplicada', async () => {
    const { admin } = adminConRpc({
      data: null,
      error: { message: 'ASISTENCIA_DUPLICADA' },
    });

    await expect(
      registrarAsistencia(admin, {
        alumnoId: asistencia.alumno_id,
        fecha: asistencia.fecha,
      }),
    ).rejects.toMatchObject({
      status: 409,
      code: 'ASISTENCIA_DUPLICADA',
    });
  });

  it('oculta errores inesperados de la base', async () => {
    const { admin } = adminConRpc({
      data: null,
      error: { message: 'permission denied for table alumno' },
    });

    await expect(
      registrarAsistencia(admin, {
        alumnoId: asistencia.alumno_id,
        fecha: asistencia.fecha,
      }),
    ).rejects.toBeInstanceOf(ApiError);
  });
});
