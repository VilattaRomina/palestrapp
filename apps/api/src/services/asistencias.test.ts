import type { AsistenciaRow } from '@pale/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../lib/errors';
import type { UserClient } from '../lib/supabase';
import { anularAsistencia, getAsistencias, registrarMiAsistencia } from './asistencias';

const alumnoId = 'b5f84d0c-1f6b-4b8c-9b74-6a2c2e4f9a11';
const profeId = '7d2f8b3a-0c4e-4e51-9d2a-6f1b8c3e4a55';
const rutinaId = 'c1a9e2f4-5b6d-4a8e-9f0b-2d3c4e5f6a70';

const asistencia: AsistenciaRow = {
  id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
  alumno_id: alumnoId,
  fecha: '2026-11-23',
  anulada_en: null,
  anulada_por: null,
  motivo_anulacion: null,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

const asistenciaAnulada: AsistenciaRow = {
  ...asistencia,
  anulada_en: '2026-11-23T12:00:00.000Z',
  anulada_por: profeId,
  motivo_anulacion: 'Registró por error',
  updated_at: '2026-11-23T12:00:00.000Z',
};

function clienteConRpc(resultado: unknown) {
  const rpc = vi.fn().mockResolvedValue(resultado);

  return {
    client: { rpc } as unknown as UserClient,
    rpc,
  };
}

function clienteAnular(opciones: { update?: unknown; actual?: unknown } = {}) {
  const maybeSingleUpdate = vi
    .fn()
    .mockResolvedValue(opciones.update ?? { data: null, error: null });
  const selectUpdate = vi.fn(() => ({ maybeSingle: maybeSingleUpdate }));
  const is = vi.fn(() => ({ select: selectUpdate }));
  const eqUpdate = vi.fn(() => ({ is }));
  const update = vi.fn(() => ({ eq: eqUpdate }));

  const maybeSingleActual = vi
    .fn()
    .mockResolvedValue(opciones.actual ?? { data: null, error: null });
  const eqActual = vi.fn(() => ({ maybeSingle: maybeSingleActual }));
  const selectActual = vi.fn(() => ({ eq: eqActual }));

  const from = vi.fn(() => ({ update, select: selectActual }));

  return {
    client: { from } as unknown as UserClient,
    update,
    eqUpdate,
    is,
  };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('registrarMiAsistencia', () => {
  it('llama a la RPC con la rutina elegida y devuelve el DTO', async () => {
    const { client, rpc } = clienteConRpc({ data: asistencia, error: null });

    const resultado = await registrarMiAsistencia(client, { rutinaId });

    expect(rpc).toHaveBeenCalledWith('registrar_mi_asistencia', {
      p_rutina_id: rutinaId,
    });
    expect(resultado).toEqual({
      id: asistencia.id,
      alumnoId: asistencia.alumno_id,
      fecha: asistencia.fecha,
      createdAt: asistencia.created_at,
      updatedAt: asistencia.updated_at,
    });
  });

  it('manda null si el alumno no tiene rutinas activas', async () => {
    const { client, rpc } = clienteConRpc({ data: asistencia, error: null });

    await registrarMiAsistencia(client, {});

    expect(rpc).toHaveBeenCalledWith('registrar_mi_asistencia', { p_rutina_id: null });
  });

  it.each([
    ['SIN_PAGO_VIGENTE', 409],
    ['RUTINA_NO_DISPONIBLE', 409],
    ['RUTINA_REQUERIDA', 409],
    ['ASISTENCIA_ANULADA', 409],
    ['FORBIDDEN', 403],
  ] as const)('traduce el error %s', async (code, status) => {
    const { client } = clienteConRpc({ data: null, error: { message: code } });

    await expect(registrarMiAsistencia(client, {})).rejects.toMatchObject({
      status,
      code,
    });
  });

  it('oculta errores inesperados de la base', async () => {
    const { client } = clienteConRpc({
      data: null,
      error: { message: 'permission denied for table asistencia' },
    });

    await expect(registrarMiAsistencia(client, {})).rejects.toMatchObject({
      status: 500,
      code: 'INTERNAL_ERROR',
    });
  });

  it('falla si la RPC no devuelve datos', async () => {
    const { client } = clienteConRpc({ data: null, error: null });

    await expect(registrarMiAsistencia(client, {})).rejects.toBeInstanceOf(ApiError);
  });
});

describe('getAsistencias', () => {
  it('filtra por alumno, ordena y mapea los campos de anulación', async () => {
    const segundoOrder = vi.fn().mockResolvedValue({
      data: [asistenciaAnulada, asistencia],
      error: null,
    });
    const firstOrder = vi.fn(() => ({ order: segundoOrder }));
    const eq = vi.fn(() => ({ order: firstOrder }));
    const from = vi.fn(() => ({ select: () => ({ eq }) }));
    const client = { from } as unknown as UserClient;

    const resultado = await getAsistencias(client, alumnoId);

    expect(eq).toHaveBeenCalledWith('alumno_id', alumnoId);
    expect(resultado).toHaveLength(2);
    expect(resultado[0]).toMatchObject({
      id: asistenciaAnulada.id,
      anuladaEn: asistenciaAnulada.anulada_en,
      anuladaPor: profeId,
      motivoAnulacion: asistenciaAnulada.motivo_anulacion,
    });
    expect(resultado[1]).not.toHaveProperty('anuladaEn');
  });
});

describe('anularAsistencia', () => {
  it('actualiza la asistencia de forma lógica y guarda el motivo', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-23T12:00:00.000Z'));
    const anulada = {
      ...asistencia,
      anulada_en: '2026-11-23T12:00:00.000Z',
      anulada_por: profeId,
      motivo_anulacion: 'Registró por error',
    };
    const { client, update, eqUpdate, is } = clienteAnular({
      update: { data: anulada, error: null },
    });

    const resultado = await anularAsistencia(
      client,
      asistencia.id,
      { motivo: 'Registró por error' },
      profeId,
    );

    expect(update).toHaveBeenCalledWith({
      anulada_en: '2026-11-23T12:00:00.000Z',
      anulada_por: profeId,
      motivo_anulacion: 'Registró por error',
    });
    expect(eqUpdate).toHaveBeenCalledWith('id', asistencia.id);
    expect(is).toHaveBeenCalledWith('anulada_en', null);
    expect(resultado).toMatchObject({
      id: asistencia.id,
      anuladaEn: '2026-11-23T12:00:00.000Z',
      anuladaPor: profeId,
      motivoAnulacion: 'Registró por error',
    });
  });

  it('guarda motivo null cuando el profe no lo indica', async () => {
    const anulada = {
      ...asistencia,
      anulada_en: '2026-11-23T12:00:00.000Z',
      anulada_por: profeId,
    };
    const { client, update } = clienteAnular({ update: { data: anulada, error: null } });

    const resultado = await anularAsistencia(client, asistencia.id, {}, profeId);

    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ motivo_anulacion: null }),
    );
    expect(resultado).not.toHaveProperty('motivoAnulacion');
  });

  it('devuelve ASISTENCIA_NO_ENCONTRADO si la fila no existe', async () => {
    const { client } = clienteAnular();

    await expect(
      anularAsistencia(client, asistencia.id, {}, profeId),
    ).rejects.toMatchObject({
      status: 404,
      code: 'ASISTENCIA_NO_ENCONTRADO',
    });
  });

  it('devuelve ASISTENCIA_YA_ANULADA si ya estaba anulada', async () => {
    const { client } = clienteAnular({ actual: { data: asistenciaAnulada, error: null } });

    await expect(
      anularAsistencia(client, asistencia.id, {}, profeId),
    ).rejects.toMatchObject({
      status: 409,
      code: 'ASISTENCIA_YA_ANULADA',
    });
  });

  it('oculta otros errores de la base', async () => {
    const { client } = clienteAnular({
      update: { data: null, error: { message: 'permission denied' } },
    });

    await expect(
      anularAsistencia(client, asistencia.id, {}, profeId),
    ).rejects.toMatchObject({
      status: 500,
      code: 'INTERNAL_ERROR',
    });
  });
});
