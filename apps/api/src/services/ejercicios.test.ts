import type { EjercicioRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from '../lib/supabase';
import {
  actualizarEjercicio,
  archivarEjercicio,
  crearEjercicio,
  duplicarEjercicio,
  eliminarEjercicio,
  getEjercicios,
} from './ejercicios';

const ejercicioId = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

const fila: EjercicioRow = {
  id: ejercicioId,
  nombre: 'Dominadas',
  categoria: 'fuerza',
  medida: 'repeticiones',
  es_base: true,
  activo: true,
  created_at: '2026-12-09T10:00:00.000Z',
  updated_at: '2026-12-09T10:00:00.000Z',
};

const propio: EjercicioRow = {
  ...fila,
  nombre: 'Dominadas con banda',
  es_base: false,
};

function clienteListado(usos: { ejercicio_id: string | null; rutina_id: string }[]) {
  const order3 = vi.fn().mockResolvedValue({ data: [fila], error: null });
  const order2 = vi.fn(() => ({ order: order3 }));
  const order1 = vi.fn(() => ({ order: order2 }));
  const selectEjercicio = vi.fn(() => ({ order: order1 }));
  const selectUsos = vi.fn().mockResolvedValue({ data: usos, error: null });
  const from = vi.fn((tabla: string) =>
    tabla === 'ejercicio'
      ? { select: selectEjercicio }
      : { select: selectUsos },
  );
  const client = { from } as unknown as UserClient;

  return { client, from, order1, order3 };
}

function clienteCrear(resultado: { data: EjercicioRow | null; error: { message: string } | null }) {
  const single = vi.fn().mockResolvedValue(resultado);
  const insert = vi.fn(() => ({ select: () => ({ single }) }));
  const from = vi.fn(() => ({ insert }));
  const client = { from } as unknown as UserClient;

  return { client, insert };
}

function clienteActualizar(
  actual: { id: string; es_base: boolean } | null,
  resultado: { data: EjercicioRow | null; error: { message: string } | null },
) {
  const actualMaybeSingle = vi.fn().mockResolvedValue({ data: actual, error: null });
  const updateMaybeSingle = vi.fn().mockResolvedValue(resultado);
  const update = vi.fn(() => ({
    eq: () => ({ select: () => ({ maybeSingle: updateMaybeSingle }) }),
  }));
  const select = vi
    .fn()
    .mockImplementation(() => ({ eq: () => ({ maybeSingle: actualMaybeSingle }) }));
  const from = vi.fn(() => ({ select, update }));
  const client = { from } as unknown as UserClient;

  return { client, update };
}

describe('getEjercicios', () => {
  it('devuelve el catálogo con flags y cantidad de rutinas que lo usan', async () => {
    const { client, from, order1, order3 } = clienteListado([
      { ejercicio_id: ejercicioId, rutina_id: 'rutina-1' },
      { ejercicio_id: ejercicioId, rutina_id: 'rutina-1' },
      { ejercicio_id: ejercicioId, rutina_id: 'rutina-2' },
      { ejercicio_id: null, rutina_id: 'rutina-3' },
    ]);

    const resultado = await getEjercicios(client);

    expect(from).toHaveBeenCalledWith('ejercicio');
    expect(from).toHaveBeenCalledWith('rutina_ejercicio');
    expect(order1).toHaveBeenCalledWith('es_base', { ascending: false });
    expect(order3).toHaveBeenCalledWith('nombre', { ascending: true });
    expect(resultado).toEqual([
      {
        id: fila.id,
        nombre: 'Dominadas',
        categoria: 'fuerza',
        medida: 'repeticiones',
        esBase: true,
        activo: true,
        rutinasCount: 2,
        createdAt: fila.created_at,
        updatedAt: fila.updated_at,
      },
    ]);
  });
});

describe('crearEjercicio', () => {
  it('crea un ejercicio propio activo', async () => {
    const { client, insert } = clienteCrear({ data: propio, error: null });

    const resultado = await crearEjercicio(client, {
      nombre: 'Dominadas con banda',
      categoria: 'fuerza',
      medida: 'repeticiones',
    });

    expect(insert).toHaveBeenCalledWith({
      nombre: 'Dominadas con banda',
      categoria: 'fuerza',
      medida: 'repeticiones',
      es_base: false,
      activo: true,
    });
    expect(resultado.esBase).toBe(false);
    expect(resultado.activo).toBe(true);
  });
});

describe('actualizarEjercicio', () => {
  it('actualiza un ejercicio propio', async () => {
    const { client, update } = clienteActualizar(
      { id: ejercicioId, es_base: false },
      { data: propio, error: null },
    );

    const resultado = await actualizarEjercicio(client, ejercicioId, {
      nombre: 'Dominadas con banda',
      categoria: 'fuerza',
      medida: 'repeticiones',
    });

    expect(update).toHaveBeenCalledWith({
      nombre: 'Dominadas con banda',
      categoria: 'fuerza',
      medida: 'repeticiones',
    });
    expect(resultado.nombre).toBe('Dominadas con banda');
  });

  it('rechaza editar un ejercicio base', async () => {
    const { client } = clienteActualizar(
      { id: ejercicioId, es_base: true },
      { data: fila, error: null },
    );

    await expect(
      actualizarEjercicio(client, ejercicioId, {
        nombre: 'Otra cosa',
        categoria: 'fuerza',
        medida: 'repeticiones',
      }),
    ).rejects.toMatchObject({ status: 403, code: 'EJERCICIO_BASE_FIJO' });
  });
});

describe('archivarEjercicio', () => {
  it('rechaza archivar un ejercicio base', async () => {
    const { client } = clienteActualizar(
      { id: ejercicioId, es_base: true },
      { data: fila, error: null },
    );

    await expect(archivarEjercicio(client, ejercicioId)).rejects.toMatchObject({
      status: 403,
      code: 'EJERCICIO_BASE_FIJO',
    });
  });
});

describe('duplicarEjercicio', () => {
  it('duplica un ejercicio base como propio', async () => {
    const origenMaybeSingle = vi.fn().mockResolvedValue({ data: fila, error: null });
    const single = vi.fn().mockResolvedValue({
      data: { ...propio, nombre: 'Dominadas (copia)' },
      error: null,
    });
    const insert = vi.fn(() => ({ select: () => ({ single }) }));
    const select = vi.fn(() => ({
      eq: () => ({ maybeSingle: origenMaybeSingle }),
    }));
    const from = vi.fn(() => ({ select, insert }));
    const client = { from } as unknown as UserClient;

    const resultado = await duplicarEjercicio(client, ejercicioId);

    expect(insert).toHaveBeenCalledWith({
      nombre: 'Dominadas (copia)',
      categoria: 'fuerza',
      medida: 'repeticiones',
      es_base: false,
      activo: true,
    });
    expect(resultado.esBase).toBe(false);
  });
});

describe('eliminarEjercicio', () => {
  function clienteEliminar(
    actual: { id: string; es_base: boolean } | null,
    usos: { rutina_id: string }[],
  ) {
    const actualMaybeSingle = vi.fn().mockResolvedValue({ data: actual, error: null });
    const usosEq = vi.fn().mockResolvedValue({ data: usos, error: null });
    const deleteMaybeSingle = vi.fn().mockResolvedValue({
      data: { id: ejercicioId },
      error: null,
    });
    const del = vi.fn(() => ({
      eq: () => ({ select: () => ({ maybeSingle: deleteMaybeSingle }) }),
    }));
    const from = vi.fn((tabla: string) =>
      tabla === 'ejercicio'
        ? {
            select: () => ({ eq: () => ({ maybeSingle: actualMaybeSingle }) }),
            delete: del,
          }
        : { select: () => ({ eq: usosEq }) },
    );
    const client = { from } as unknown as UserClient;

    return { client, del };
  }

  it('elimina un ejercicio propio sin uso', async () => {
    const { client, del } = clienteEliminar(
      { id: ejercicioId, es_base: false },
      [],
    );

    await expect(eliminarEjercicio(client, ejercicioId)).resolves.toBeUndefined();
    expect(del).toHaveBeenCalled();
  });

  it('devuelve 409 con la cantidad si el ejercicio está en uso', async () => {
    const { client, del } = clienteEliminar(
      { id: ejercicioId, es_base: false },
      [{ rutina_id: 'rutina-1' }, { rutina_id: 'rutina-2' }],
    );

    await expect(eliminarEjercicio(client, ejercicioId)).rejects.toMatchObject({
      status: 409,
      code: 'EJERCICIO_EN_USO',
      message: 'El ejercicio se usa en 2 rutinas. Archivalo para dejar de usarlo en nuevas rutinas.',
    });
    expect(del).not.toHaveBeenCalled();
  });

  it('rechaza eliminar un ejercicio base', async () => {
    const { client } = clienteEliminar({ id: ejercicioId, es_base: true }, []);

    await expect(eliminarEjercicio(client, ejercicioId)).rejects.toMatchObject({
      status: 403,
      code: 'EJERCICIO_BASE_FIJO',
    });
  });
});
