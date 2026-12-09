import type { EjercicioRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from '../lib/supabase';
import { getEjercicios } from './ejercicios';

const fila: EjercicioRow = {
  id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
  nombre: 'Dominadas',
  categoria: 'fuerza',
  medida: 'repeticiones',
  created_at: '2026-12-09T10:00:00.000Z',
  updated_at: '2026-12-09T10:00:00.000Z',
};

describe('getEjercicios', () => {
  it('devuelve el catálogo ordenado por nombre sin flags de biblioteca', async () => {
    const order = vi.fn().mockResolvedValue({ data: [fila], error: null });
    const from = vi.fn(() => ({ select: () => ({ order }) }));
    const client = { from } as unknown as UserClient;

    const resultado = await getEjercicios(client);

    expect(from).toHaveBeenCalledWith('ejercicio');
    expect(order).toHaveBeenCalledWith('nombre', { ascending: true });
    expect(resultado).toEqual([
      {
        id: fila.id,
        nombre: 'Dominadas',
        categoria: 'fuerza',
        medida: 'repeticiones',
        createdAt: fila.created_at,
        updatedAt: fila.updated_at,
      },
    ]);
  });
});
