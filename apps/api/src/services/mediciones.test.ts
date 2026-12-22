import type { MedicionRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from '../lib/supabase';
import {
  actualizarMedicion,
  crearMedicion,
  eliminarMedicion,
  getMediciones,
} from './mediciones';

const alumnoId = '11111111-1111-4111-8111-111111111111';
const medicionId = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
const profeId = '7d2f8b3a-0c4e-4e51-9d2a-6f1b8c3e4a55';

const filaCompleta: MedicionRow = {
  id: medicionId,
  alumno_id: alumnoId,
  fecha: '2026-12-21',
  peso_kg: 72.5,
  fuerza_max_derecha_kg: 45.5,
  fuerza_max_izquierda_kg: 44.25,
  relacion_fuerza_peso_derecha_pct: 62.76,
  relacion_fuerza_peso_izquierda_pct: 61.03,
  simetria_pct: 97.24,
  created_by: profeId,
  created_at: '2026-12-21T10:00:00.000Z',
  updated_at: '2026-12-21T10:00:00.000Z',
};

const filaParcial: MedicionRow = {
  id: '44444444-4444-4444-8444-444444444444',
  alumno_id: alumnoId,
  fecha: '2026-12-20',
  peso_kg: null,
  fuerza_max_derecha_kg: null,
  fuerza_max_izquierda_kg: 40,
  relacion_fuerza_peso_derecha_pct: null,
  relacion_fuerza_peso_izquierda_pct: null,
  simetria_pct: null,
  created_by: profeId,
  created_at: '2026-12-20T10:00:00.000Z',
  updated_at: '2026-12-20T10:00:00.000Z',
};

function clienteGet(mediciones: MedicionRow[]) {
  const order2 = vi.fn().mockResolvedValue({ data: mediciones, error: null });
  const order1 = vi.fn(() => ({ order: order2 }));
  const eq = vi.fn(() => ({ order: order1 }));
  const select = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select }));
  const client = { from } as unknown as UserClient;

  return { client, from, eq, order1, order2 };
}

function clienteInsert(
  resultado: { data: MedicionRow | null; error: { message: string } | null },
) {
  const single = vi.fn().mockResolvedValue(resultado);
  const select = vi.fn(() => ({ single }));
  const insert = vi.fn(() => ({ select }));
  const from = vi.fn(() => ({ insert }));
  const client = { from } as unknown as UserClient;

  return { client, insert };
}

function clienteUpdate(
  resultado: { data: MedicionRow | null; error: { message: string } | null },
) {
  const maybeSingle = vi.fn().mockResolvedValue(resultado);
  const select = vi.fn(() => ({ maybeSingle }));
  const eq = vi.fn(() => ({ select }));
  const update = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ update }));
  const client = { from } as unknown as UserClient;

  return { client, update, eq };
}

function clienteDelete(
  resultado: { data: { id: string } | null; error: { message: string } | null },
) {
  const maybeSingle = vi.fn().mockResolvedValue(resultado);
  const select = vi.fn(() => ({ maybeSingle }));
  const eq = vi.fn(() => ({ select }));
  const del = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ delete: del }));
  const client = { from } as unknown as UserClient;

  return { client, deleteFn: del };
}

describe('getMediciones', () => {
  it('devuelve las mediciones ordenadas y mapeadas', async () => {
    const { client, from, eq, order1, order2 } = clienteGet([
      filaCompleta,
      filaParcial,
    ]);

    const resultado = await getMediciones(client, alumnoId);

    expect(from).toHaveBeenCalledWith('medicion');
    expect(eq).toHaveBeenCalledWith('alumno_id', alumnoId);
    expect(order1).toHaveBeenCalledWith('fecha', { ascending: false });
    expect(order2).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(resultado).toEqual({
      mediciones: [
        {
          id: medicionId,
          alumnoId,
          fecha: '2026-12-21',
          pesoKg: 72.5,
          fuerzaMaxDerechaKg: 45.5,
          fuerzaMaxIzquierdaKg: 44.25,
          relacionFuerzaPesoDerechaPct: 62.76,
          relacionFuerzaPesoIzquierdaPct: 61.03,
          simetriaPct: 97.24,
          createdAt: '2026-12-21T10:00:00.000Z',
          updatedAt: '2026-12-21T10:00:00.000Z',
        },
        {
          id: filaParcial.id,
          alumnoId,
          fecha: '2026-12-20',
          fuerzaMaxIzquierdaKg: 40,
          createdAt: '2026-12-20T10:00:00.000Z',
          updatedAt: '2026-12-20T10:00:00.000Z',
        },
      ],
    });
  });

  it('propaga el error de carga', async () => {
    const order2 = vi.fn().mockResolvedValue({
      data: null,
      error: { message: 'db' },
    });
    const order1 = vi.fn(() => ({ order: order2 }));
    const eq = vi.fn(() => ({ order: order1 }));
    const select = vi.fn(() => ({ eq }));
    const from = vi.fn(() => ({ select }));
    const client = { from } as unknown as UserClient;

    await expect(getMediciones(client, alumnoId)).rejects.toMatchObject({
      status: 500,
      code: 'INTERNAL_ERROR',
    });
  });
});

describe('crearMedicion', () => {
  it('guarda los valores tal cual y completa con null los opcionales vacíos', async () => {
    const { client, insert } = clienteInsert({ data: filaCompleta, error: null });

    const resultado = await crearMedicion(
      client,
      {
        alumnoId,
        fecha: '2026-12-21',
        pesoKg: 72.5,
        fuerzaMaxDerechaKg: 45.5,
        fuerzaMaxIzquierdaKg: 44.25,
        relacionFuerzaPesoDerechaPct: 62.76,
        relacionFuerzaPesoIzquierdaPct: 61.03,
        simetriaPct: 97.24,
      },
      profeId,
    );

    expect(insert).toHaveBeenCalledWith({
      alumno_id: alumnoId,
      fecha: '2026-12-21',
      peso_kg: 72.5,
      fuerza_max_derecha_kg: 45.5,
      fuerza_max_izquierda_kg: 44.25,
      relacion_fuerza_peso_derecha_pct: 62.76,
      relacion_fuerza_peso_izquierda_pct: 61.03,
      simetria_pct: 97.24,
      created_by: profeId,
    });
    expect(resultado).toEqual({
      id: medicionId,
      alumnoId,
      fecha: '2026-12-21',
      pesoKg: 72.5,
      fuerzaMaxDerechaKg: 45.5,
      fuerzaMaxIzquierdaKg: 44.25,
      relacionFuerzaPesoDerechaPct: 62.76,
      relacionFuerzaPesoIzquierdaPct: 61.03,
      simetriaPct: 97.24,
      createdAt: '2026-12-21T10:00:00.000Z',
      updatedAt: '2026-12-21T10:00:00.000Z',
    });
  });

  it('permite registrar solo la fecha', async () => {
    const { client, insert } = clienteInsert({ data: filaParcial, error: null });

    await crearMedicion(
      client,
      { alumnoId, fecha: '2026-12-20' },
      profeId,
    );

    expect(insert).toHaveBeenCalledWith({
      alumno_id: alumnoId,
      fecha: '2026-12-20',
      peso_kg: null,
      fuerza_max_derecha_kg: null,
      fuerza_max_izquierda_kg: null,
      relacion_fuerza_peso_derecha_pct: null,
      relacion_fuerza_peso_izquierda_pct: null,
      simetria_pct: null,
      created_by: profeId,
    });
  });

  it('propaga el error de escritura', async () => {
    const { client } = clienteInsert({
      data: null,
      error: { message: 'db' },
    });

    await expect(
      crearMedicion(client, { alumnoId, fecha: '2026-12-21' }, profeId),
    ).rejects.toMatchObject({ status: 500, code: 'INTERNAL_ERROR' });
  });
});

describe('actualizarMedicion', () => {
  it('actualiza todos los campos y permite vaciar los opcionales', async () => {
    const { client, update, eq } = clienteUpdate({
      data: filaParcial,
      error: null,
    });

    const resultado = await actualizarMedicion(client, filaParcial.id, {
      fecha: '2026-12-20',
      fuerzaMaxIzquierdaKg: 40,
    });

    expect(update).toHaveBeenCalledWith({
      fecha: '2026-12-20',
      peso_kg: null,
      fuerza_max_derecha_kg: null,
      fuerza_max_izquierda_kg: 40,
      relacion_fuerza_peso_derecha_pct: null,
      relacion_fuerza_peso_izquierda_pct: null,
      simetria_pct: null,
    });
    expect(eq).toHaveBeenCalledWith('id', filaParcial.id);
    expect(resultado.fuerzaMaxIzquierdaKg).toBe(40);
  });

  it('devuelve 404 si la medición no existe', async () => {
    const { client } = clienteUpdate({ data: null, error: null });

    await expect(
      actualizarMedicion(client, medicionId, { fecha: '2026-12-20' }),
    ).rejects.toMatchObject({
      status: 404,
      code: 'MEDICION_NO_ENCONTRADA',
    });
  });

  it('propaga el error de escritura', async () => {
    const { client } = clienteUpdate({
      data: null,
      error: { message: 'db' },
    });

    await expect(
      actualizarMedicion(client, medicionId, { fecha: '2026-12-20' }),
    ).rejects.toMatchObject({ status: 500, code: 'INTERNAL_ERROR' });
  });
});

describe('eliminarMedicion', () => {
  it('elimina la medición por id', async () => {
    const { client, deleteFn } = clienteDelete({
      data: { id: medicionId },
      error: null,
    });

    await eliminarMedicion(client, medicionId);

    expect(deleteFn).toHaveBeenCalled();
  });

  it('devuelve 404 si la medición no existe', async () => {
    const { client } = clienteDelete({ data: null, error: null });

    await expect(eliminarMedicion(client, medicionId)).rejects.toMatchObject({
      status: 404,
      code: 'MEDICION_NO_ENCONTRADA',
    });
  });

  it('propaga el error de escritura', async () => {
    const { client } = clienteDelete({
      data: null,
      error: { message: 'db' },
    });

    await expect(eliminarMedicion(client, medicionId)).rejects.toMatchObject({
      status: 500,
      code: 'INTERNAL_ERROR',
    });
  });
});
