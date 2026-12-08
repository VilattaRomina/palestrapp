import type { MuroFotoRow, MuroRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from '../lib/supabase';
import {
  actualizarMuro,
  crearFoto,
  crearMuro,
  darDeBajaMuro,
  eliminarFoto,
  getFotos,
  getFotosGaleria,
  getMuro,
  getMuros,
  getMurosResumen,
} from './muros';

const muroId = 'b5f84d0c-1f6b-4b8c-9b74-6a2c2e4f9a11';
const fotoId = 'c1a9e2f4-5b6d-4a8e-9f0b-2d3c4e5f6a70';

const muro: MuroRow = {
  id: muroId,
  nombre: 'Muro principal',
  descripcion: 'Sector de entrada',
  activo: true,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

const foto: MuroFotoRow = {
  id: fotoId,
  muro_id: muroId,
  path: `${muroId}/foto.webp`,
  thumb_path: `${muroId}/foto-thumb.webp`,
  orden: 0,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

describe('getMuros', () => {
  it('filtra activos y ordena por nombre', async () => {
    const order = vi.fn().mockResolvedValue({ data: [muro], error: null });
    const eq = vi.fn(() => ({ order }));
    const from = vi.fn(() => ({ select: () => ({ eq }) }));
    const client = { from } as unknown as UserClient;

    const resultado = await getMuros(client);

    expect(eq).toHaveBeenCalledWith('activo', true);
    expect(resultado[0]).toMatchObject({ id: muroId, nombre: 'Muro principal' });
  });
});

describe('getMurosResumen', () => {
  it('suma boulders y toma la primera foto como portada', async () => {
    const from = vi.fn((tabla: string) => {
      if (tabla === 'muro') {
        return {
          select: () => ({
            eq: () => ({
              order: vi.fn().mockResolvedValue({ data: [muro], error: null }),
            }),
          }),
        };
      }

      if (tabla === 'muro_foto') {
        return {
          select: () => ({
            in: () => ({
              order: vi.fn().mockResolvedValue({ data: [foto], error: null }),
            }),
          }),
        };
      }

      return {
        select: () => ({
          eq: () => ({
            in: vi.fn().mockResolvedValue({
              data: [{ muro_foto_id: fotoId }],
              error: null,
            }),
          }),
        }),
      };
    });
    const client = { from } as unknown as UserClient;

    const resultado = await getMurosResumen(client);

    expect(resultado).toHaveLength(1);
    expect(resultado[0]).toMatchObject({
      id: muroId,
      thumbPath: foto.thumb_path,
      totalBoulders: 1,
    });
  });
});

describe('getMuro', () => {
  it('devuelve MURO_NO_ENCONTRADO si la fila no existe', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    const eq = vi.fn(() => ({ maybeSingle }));
    const from = vi.fn(() => ({ select: () => ({ eq }) }));
    const client = { from } as unknown as UserClient;

    await expect(getMuro(client, muroId)).rejects.toMatchObject({
      status: 404,
      code: 'MURO_NO_ENCONTRADO',
    });
  });
});

describe('crearMuro', () => {
  it('inserta nombre y descripción y devuelve el DTO', async () => {
    const single = vi.fn().mockResolvedValue({ data: muro, error: null });
    const insert = vi.fn(() => ({ select: () => ({ single }) }));
    const from = vi.fn(() => ({ insert }));
    const client = { from } as unknown as UserClient;

    const resultado = await crearMuro(client, {
      nombre: 'Muro principal',
      descripcion: 'Sector de entrada',
    });

    expect(insert).toHaveBeenCalledWith({
      nombre: 'Muro principal',
      descripcion: 'Sector de entrada',
    });
    expect(resultado.id).toBe(muroId);
  });
});

describe('actualizarMuro', () => {
  it('devuelve MURO_NO_ENCONTRADO si la fila no existe', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    const eq = vi.fn(() => ({ select: () => ({ maybeSingle }) }));
    const update = vi.fn(() => ({ eq }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    await expect(
      actualizarMuro(client, muroId, { nombre: 'Otro' }),
    ).rejects.toMatchObject({ status: 404, code: 'MURO_NO_ENCONTRADO' });
  });
});

describe('darDeBajaMuro', () => {
  it('devuelve MURO_NO_ENCONTRADO si la fila no existe', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    const eq = vi.fn(() => ({ select: () => ({ maybeSingle }) }));
    const update = vi.fn(() => ({ eq }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    await expect(darDeBajaMuro(client, muroId)).rejects.toMatchObject({
      status: 404,
      code: 'MURO_NO_ENCONTRADO',
    });
  });
});

describe('getFotos', () => {
  it('ordena por orden y mapea el DTO', async () => {
    const order = vi.fn().mockResolvedValue({ data: [foto], error: null });
    const eq = vi.fn(() => ({ order }));
    const from = vi.fn(() => ({ select: () => ({ eq }) }));
    const client = { from } as unknown as UserClient;

    const resultado = await getFotos(client, muroId);

    expect(eq).toHaveBeenCalledWith('muro_id', muroId);
    expect(resultado[0]).toMatchObject({ id: fotoId, path: foto.path });
  });
});

describe('getFotosGaleria', () => {
  it('devuelve las fotos activas con el nombre del muro', async () => {
    const row = {
      ...foto,
      muro: { id: muroId, nombre: 'Muro principal', activo: true },
    };
    const returns = vi.fn().mockResolvedValue({ data: [row], error: null });
    const from = vi.fn(() => ({
      select: () => ({
        eq: () => ({
          order: () => ({ order: () => ({ returns }) }),
        }),
      }),
    }));
    const client = { from } as unknown as UserClient;

    const resultado = await getFotosGaleria(client);

    expect(resultado).toHaveLength(1);
    expect(resultado[0]).toMatchObject({
      id: fotoId,
      muroId,
      muroNombre: 'Muro principal',
    });
  });
});

describe('crearFoto', () => {
  it('rechaza rutas que no pertenecen al muro', async () => {
    const client = {} as UserClient;

    await expect(
      crearFoto(client, muroId, { path: 'otro/foto.webp', thumbPath: 'otro/foto-thumb.webp' }),
    ).rejects.toMatchObject({ status: 400, code: 'FOTO_INVALIDA' });
  });

  it('calcula el orden siguiente e inserta la fila', async () => {
    const insert = vi.fn(() => ({
      select: () => ({
        single: vi.fn().mockResolvedValue({ data: { ...foto, orden: 3 }, error: null }),
      }),
    }));
    let llamada = 0;
    const from = vi.fn(() => {
      llamada += 1;

      if (llamada === 1) {
        return {
          select: () => ({
            eq: () => ({
              order: () => ({
                limit: () => ({
                  maybeSingle: vi.fn().mockResolvedValue({ data: { orden: 2 }, error: null }),
                }),
              }),
            }),
          }),
        };
      }

      return { insert };
    });
    const client = { from } as unknown as UserClient;

    const resultado = await crearFoto(client, muroId, {
      path: `${muroId}/foto.webp`,
      thumbPath: `${muroId}/foto-thumb.webp`,
    });

    expect(insert).toHaveBeenCalledWith({
      muro_id: muroId,
      path: `${muroId}/foto.webp`,
      thumb_path: `${muroId}/foto-thumb.webp`,
      orden: 3,
    });
    expect(resultado.orden).toBe(3);
  });
});

describe('eliminarFoto', () => {
  it('devuelve FOTO_NO_ENCONTRADA si la fila no existe', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    const eq = vi.fn(() => ({ maybeSingle }));
    const from = vi.fn(() => ({ select: () => ({ eq }) }));
    const client = { from } as unknown as UserClient;

    await expect(eliminarFoto(client, fotoId)).rejects.toMatchObject({
      status: 404,
      code: 'FOTO_NO_ENCONTRADA',
    });
  });

  it('borra los objetos de Storage y la fila', async () => {
    const remove = vi.fn().mockResolvedValue({ error: null });
    const storage = { from: vi.fn(() => ({ remove })) };
    let llamada = 0;
    const from = vi.fn(() => {
      llamada += 1;

      if (llamada === 1) {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: vi.fn().mockResolvedValue({ data: foto, error: null }),
            }),
          }),
        };
      }

      return {
        delete: () => ({
          eq: () => ({
            select: () => ({
              maybeSingle: vi.fn().mockResolvedValue({ data: { id: fotoId }, error: null }),
            }),
          }),
        }),
      };
    });
    const client = { from, storage } as unknown as UserClient;

    await eliminarFoto(client, fotoId);

    expect(remove).toHaveBeenCalledWith([foto.path, foto.thumb_path]);
  });
});
