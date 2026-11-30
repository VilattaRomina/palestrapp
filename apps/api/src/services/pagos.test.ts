import type { PagoRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from '../lib/supabase';
import { actualizarPago, eliminarPago, getPagos, registrarPago } from './pagos';

const alumnoId = 'b5f84d0c-1f6b-4b8c-9b74-6a2c2e4f9a11';
const pagoId = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

const pago: PagoRow = {
  id: pagoId,
  alumno_id: alumnoId,
  periodo: '2026-11',
  monto: 45000,
  fecha: '2026-11-01',
  estado: 'pagado',
  created_at: '2026-11-01T10:00:00.000Z',
  updated_at: '2026-11-01T10:00:00.000Z',
};

describe('getPagos', () => {
  it('filtra por alumno y mapea el DTO', async () => {
    const eq = vi.fn(() => ({ order: vi.fn(() => ({ order: vi.fn().mockResolvedValue({ data: [pago], error: null }) })) }));
    const from = vi.fn(() => ({ select: () => ({ eq }) }));
    const client = { from } as unknown as UserClient;

    const resultado = await getPagos(client, alumnoId);

    expect(eq).toHaveBeenCalledWith('alumno_id', alumnoId);
    expect(resultado[0]).toMatchObject({ alumnoId, estado: 'pagado' });
  });
});

describe('registrarPago', () => {
  it('inserta el pago con el estado resuelto y devuelve el DTO', async () => {
    const insert = vi.fn(() => ({
      select: () => ({ single: vi.fn().mockResolvedValue({ data: pago, error: null }) }),
    }));
    const from = vi.fn(() => ({ insert }));
    const client = { from } as unknown as UserClient;

    const resultado = await registrarPago(client, {
      alumnoId,
      periodo: '2026-11',
      monto: 45000,
      fecha: '2026-11-01',
      estado: 'pagado',
    });

    expect(insert).toHaveBeenCalledWith({
      alumno_id: alumnoId,
      periodo: '2026-11',
      monto: 45000,
      fecha: '2026-11-01',
      estado: 'pagado',
    });
    expect(resultado.id).toBe(pagoId);
  });
});

describe('actualizarPago', () => {
  it('devuelve PAGO_NO_ENCONTRADO si la fila no existe', async () => {
    const update = vi.fn(() => ({
      eq: () => ({
        select: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
    }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    await expect(
      actualizarPago(client, pagoId, {
        periodo: '2026-11',
        monto: 45000,
        fecha: '2026-11-01',
        estado: 'pagado',
      }),
    ).rejects.toMatchObject({ status: 404, code: 'PAGO_NO_ENCONTRADO' });
  });
});

describe('eliminarPago', () => {
  it('hace el borrado físico y devuelve void', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: { id: pagoId }, error: null });
    const eq = vi.fn(() => ({ select: () => ({ maybeSingle }) }));
    const from = vi.fn(() => ({ delete: () => ({ eq }) }));
    const client = { from } as unknown as UserClient;

    await expect(eliminarPago(client, pagoId)).resolves.toBeUndefined();
    expect(eq).toHaveBeenCalledWith('id', pagoId);
  });
});
