import type { EjercicioRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from '../lib/supabase';
import {
  actualizarEjercicio,
  archivarEjercicio,
  crearEjercicio,
  getEjercicios,
} from './ejercicios';

const id = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

const ejercicio: EjercicioRow = {
  id,
  nombre: 'Dominadas',
  activo: true,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

describe('getEjercicios', () => {
  it('ordena por activos y nombre y mapea el DTO', async () => {
    const order = vi.fn(() => ({ order: vi.fn().mockResolvedValue({ data: [ejercicio], error: null }) }));
    const from = vi.fn(() => ({ select: () => ({ order }) }));
    const client = { from } as unknown as UserClient;

    const resultado = await getEjercicios(client);

    expect(order).toHaveBeenCalledWith('activo', { ascending: false });
    expect(resultado[0]).toMatchObject({ nombre: 'Dominadas', activo: true });
  });
});

describe('crearEjercicio', () => {
  it('inserta el nombre y devuelve el DTO', async () => {
    const insert = vi.fn(() => ({
      select: () => ({ single: vi.fn().mockResolvedValue({ data: ejercicio, error: null }) }),
    }));
    const from = vi.fn(() => ({ insert }));
    const client = { from } as unknown as UserClient;

    const resultado = await crearEjercicio(client, { nombre: 'Dominadas' });

    expect(insert).toHaveBeenCalledWith({ nombre: 'Dominadas' });
    expect(resultado.id).toBe(id);
  });
});

describe('actualizarEjercicio', () => {
  it('devuelve EJERCICIO_NO_ENCONTRADO si la fila no existe', async () => {
    const update = vi.fn(() => ({
      eq: () => ({
        select: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
    }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    await expect(actualizarEjercicio(client, id, { nombre: 'Dominadas' })).rejects.toMatchObject({
      status: 404,
      code: 'EJERCICIO_NO_ENCONTRADO',
    });
  });
});

describe('archivarEjercicio', () => {
  it('hace la baja lógica sin borrar la fila', async () => {
    const actualizado = { ...ejercicio, activo: false };
    const update = vi.fn(() => ({
      eq: () => ({
        select: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: actualizado, error: null }),
        }),
      }),
    }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    const resultado = await archivarEjercicio(client, id);

    expect(update).toHaveBeenCalledWith({ activo: false });
    expect(resultado.activo).toBe(false);
  });
});
