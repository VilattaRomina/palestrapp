import type { EjercicioRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from '../lib/supabase';
import {
  actualizarEjercicio,
  archivarEjercicio,
  crearEjercicio,
  duplicarEjercicio,
  getEjercicios,
} from './ejercicios';

const id = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

const ejercicio: EjercicioRow = {
  id,
  nombre: 'Dominadas',
  activo: true,
  es_base: false,
  categoria: 'fuerza',
  medida: 'repeticiones',
  imagen_url: null,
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
  it('inserta el nombre, la categoría y la medida y devuelve el DTO', async () => {
    const insert = vi.fn(() => ({
      select: () => ({ single: vi.fn().mockResolvedValue({ data: ejercicio, error: null }) }),
    }));
    const from = vi.fn(() => ({ insert }));
    const client = { from } as unknown as UserClient;

    const resultado = await crearEjercicio(client, {
      nombre: 'Dominadas',
      categoria: 'fuerza',
      medida: 'repeticiones',
    });

    expect(insert).toHaveBeenCalledWith({
      nombre: 'Dominadas',
      categoria: 'fuerza',
      medida: 'repeticiones',
    });
    expect(resultado).toMatchObject({
      id,
      categoria: 'fuerza',
      medida: 'repeticiones',
      esBase: false,
    });
  });

  it('guarda la imagen de referencia cuando se indica', async () => {
    const conImagen = {
      ...ejercicio,
      imagen_url: 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/Pullups/0.jpg',
    };
    const insert = vi.fn(() => ({
      select: () => ({ single: vi.fn().mockResolvedValue({ data: conImagen, error: null }) }),
    }));
    const from = vi.fn(() => ({ insert }));
    const client = { from } as unknown as UserClient;

    const resultado = await crearEjercicio(client, {
      nombre: 'Dominadas',
      categoria: 'fuerza',
      medida: 'repeticiones',
      imagenUrl: conImagen.imagen_url,
    });

    expect(insert).toHaveBeenCalledWith({
      nombre: 'Dominadas',
      categoria: 'fuerza',
      medida: 'repeticiones',
      imagen_url: conImagen.imagen_url,
    });
    expect(resultado.imagenUrl).toBe(conImagen.imagen_url);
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

  it('actualiza la media del ejercicio cuando se indica', async () => {
    const conMedia = {
      ...ejercicio,
      imagen_url: 'https://cdn.test/ejercicios/abc.mp4',
    };
    const update = vi.fn(() => ({
      eq: () => ({
        select: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: conMedia, error: null }),
        }),
      }),
    }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    const resultado = await actualizarEjercicio(client, id, {
      nombre: 'Dominadas',
      imagenUrl: 'https://cdn.test/ejercicios/abc.mp4',
    });

    expect(update).toHaveBeenCalledWith({
      nombre: 'Dominadas',
      imagen_url: 'https://cdn.test/ejercicios/abc.mp4',
    });
    expect(resultado.imagenUrl).toBe('https://cdn.test/ejercicios/abc.mp4');
  });

  it('quita la media del ejercicio enviando null', async () => {
    const update = vi.fn(() => ({
      eq: () => ({
        select: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: ejercicio, error: null }),
        }),
      }),
    }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    await actualizarEjercicio(client, id, { nombre: 'Dominadas', imagenUrl: null });

    expect(update).toHaveBeenCalledWith({ nombre: 'Dominadas', imagen_url: null });
  });
});

describe('duplicarEjercicio', () => {
  it('crea una copia no base con el mismo nombre, categoría y medida', async () => {
    const copia = { ...ejercicio, id: 'copia', nombre: 'Dominadas (copia)' };
    const eqOrigen = vi.fn(() => ({
      maybeSingle: vi.fn().mockResolvedValue({ data: ejercicio, error: null }),
    }));
    const insert = vi.fn(() => ({
      select: () => ({ single: vi.fn().mockResolvedValue({ data: copia, error: null }) }),
    }));
    const from = vi.fn((tabla: string) => {
      if (tabla !== 'ejercicio') {
        throw new Error(`Tabla inesperada: ${tabla}`);
      }

      return { select: () => ({ eq: eqOrigen }), insert };
    });
    const client = { from } as unknown as UserClient;

    const resultado = await duplicarEjercicio(client, id);

    expect(insert).toHaveBeenCalledWith({
      nombre: 'Dominadas (copia)',
      categoria: 'fuerza',
      medida: 'repeticiones',
    });
    expect(resultado.nombre).toBe('Dominadas (copia)');
  });

  it('devuelve EJERCICIO_NO_ENCONTRADO si el origen no existe', async () => {
    const eqOrigen = vi.fn(() => ({
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    }));
    const from = vi.fn(() => ({ select: () => ({ eq: eqOrigen }) }));
    const client = { from } as unknown as UserClient;

    await expect(duplicarEjercicio(client, id)).rejects.toMatchObject({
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
