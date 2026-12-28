import type { BoulderMarcadorRow, BoulderRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from '../lib/supabase';
import {
  eliminarBoulder,
  getBoulder,
  getBouldersDisponibles,
  getBoulders,
  getBouldersListado,
  guardarBoulder,
  setBoulderVisible,
} from './boulders';

const boulderId = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
const fotoId = 'b5f84d0c-1f6b-4b8c-9b74-6a2c2e4f9a11';
const muroId = 'd2b0f3a5-6c7e-4b9f-8a1c-3e4d5f6a7b81';
const marcadorId = 'c1a9e2f4-5b6d-4a8e-9f0b-2d3c4e5f6a70';

const boulder: BoulderRow = {
  id: boulderId,
  muro_foto_id: fotoId,
  nombre: 'Travesía',
  grado: '6a',
  activo: true,
  visible: true,
  fecha_vencimiento: null,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

const marcador: BoulderMarcadorRow = {
  id: marcadorId,
  boulder_id: boulderId,
  tipo: 'mano',
  x: 0.5,
  y: 0.5,
  rx: 0.1,
  ry: 0.1,
  secuencia: null,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

describe('getBoulders', () => {
  it('junta cada boulder con sus marcadores', async () => {
    const from = vi.fn((tabla: string) => {
      if (tabla === 'boulder') {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                order: vi.fn().mockResolvedValue({ data: [boulder], error: null }),
              }),
            }),
          }),
        };
      }

      return {
        select: () => ({
          in: () => ({
            order: vi.fn().mockResolvedValue({ data: [marcador], error: null }),
          }),
        }),
      };
    });
    const client = { from } as unknown as UserClient;

    const resultado = await getBoulders(client, fotoId);

    expect(resultado).toHaveLength(1);
    expect(resultado[0]).toMatchObject({ id: boulderId, grado: '6a' });
    expect(resultado[0]?.marcadores).toHaveLength(1);
  });
});

describe('getBouldersDisponibles', () => {
  it('filtra activos, visibles y no vencidos en una sola consulta ordenada por fecha desc', async () => {
    const order = vi.fn().mockResolvedValue({ data: [boulder], error: null });
    const or = vi.fn(() => ({ order }));
    const eqVisible = vi.fn(() => ({ or }));
    const eqActivo = vi.fn(() => ({ eq: eqVisible }));
    const select = vi.fn(() => ({ eq: eqActivo }));
    const from = vi.fn(() => ({ select }));
    const client = { from } as unknown as UserClient;

    const resultado = await getBouldersDisponibles(client);

    expect(from).toHaveBeenCalledTimes(1);
    expect(from).toHaveBeenCalledWith('boulder');
    expect(select).toHaveBeenCalledWith('*');
    expect(eqActivo).toHaveBeenCalledWith('activo', true);
    expect(eqVisible).toHaveBeenCalledWith('visible', true);
    expect(or).toHaveBeenCalledWith(expect.stringContaining('fecha_vencimiento.is.null'));
    expect(or).toHaveBeenCalledWith(expect.stringContaining('fecha_vencimiento.gte.'));
    expect(order).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(resultado).toHaveLength(1);
    expect(resultado[0]).toMatchObject({ id: boulderId, grado: '6a' });
  });

  it('lanza INTERNAL_ERROR si la consulta falla', async () => {
    const order = vi.fn().mockResolvedValue({ data: null, error: { message: 'boom' } });
    const or = vi.fn(() => ({ order }));
    const eqVisible = vi.fn(() => ({ or }));
    const eqActivo = vi.fn(() => ({ eq: eqVisible }));
    const select = vi.fn(() => ({ eq: eqActivo }));
    const from = vi.fn(() => ({ select }));
    const client = { from } as unknown as UserClient;

    await expect(getBouldersDisponibles(client)).rejects.toMatchObject({
      status: 500,
      code: 'INTERNAL_ERROR',
    });
  });
});

describe('getBouldersListado', () => {
  it('devuelve boulders con muro, foto y marcadores en una sola consulta', async () => {
    const row = {
      ...boulder,
      muro_foto: {
        id: fotoId,
        muro_id: muroId,
        orden: 2,
        path: 'muros/foto.webp',
        thumb_path: 'muros/foto-thumb.jpg',
        muro: { id: muroId, nombre: 'Muro principal' },
      },
      boulder_marcador: [marcador],
    };
    const returns = vi.fn().mockResolvedValue({ data: [row], error: null });
    const from = vi.fn(() => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            order: () => ({ returns }),
          }),
        }),
      }),
    }));
    const client = { from } as unknown as UserClient;

    const resultado = await getBouldersListado(client);

    expect(resultado).toHaveLength(1);
    expect(resultado[0]).toMatchObject({
      id: boulderId,
      muroId,
      muroNombre: 'Muro principal',
      fotoOrden: 2,
      thumbPath: 'muros/foto-thumb.jpg',
    });
    expect(resultado[0]?.marcadores).toHaveLength(1);
  });

  it('descarta filas sin foto o muro', async () => {
    const row = { ...boulder, muro_foto: null, boulder_marcador: [] };
    const from = vi.fn(() => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            order: () => ({ returns: vi.fn().mockResolvedValue({ data: [row], error: null }) }),
          }),
        }),
      }),
    }));
    const client = { from } as unknown as UserClient;

    await expect(getBouldersListado(client)).resolves.toEqual([]);
  });
});

describe('getBoulder', () => {
  const row = {
    ...boulder,
    muro_foto: {
      id: fotoId,
      muro_id: muroId,
      orden: 1,
      path: 'muros/foto.webp',
      thumb_path: 'muros/foto-thumb.webp',
      muro: { id: muroId, nombre: 'Muro principal' },
    },
    boulder_marcador: [marcador],
  };

  it('devuelve el boulder con foto, muro y marcadores', async () => {
    const returns = vi.fn().mockResolvedValue({ data: [row], error: null });
    const from = vi.fn(() => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            limit: () => ({ returns }),
          }),
        }),
      }),
    }));
    const client = { from } as unknown as UserClient;

    const resultado = await getBoulder(client, boulderId);

    expect(resultado).toMatchObject({
      id: boulderId,
      muroId,
      muroNombre: 'Muro principal',
      path: 'muros/foto.webp',
    });
    expect(resultado.marcadores).toHaveLength(1);
  });

  it('devuelve BOULDER_NO_ENCONTRADO si no existe', async () => {
    const returns = vi.fn().mockResolvedValue({ data: [], error: null });
    const from = vi.fn(() => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            limit: () => ({ returns }),
          }),
        }),
      }),
    }));
    const client = { from } as unknown as UserClient;

    await expect(getBoulder(client, boulderId)).rejects.toMatchObject({
      status: 404,
      code: 'BOULDER_NO_ENCONTRADO',
    });
  });
});

describe('guardarBoulder', () => {
  const input = {
    muroFotoId: fotoId,
    nombre: 'Travesía',
    grado: '6a' as const,
    marcadores: [{ tipo: 'mano' as const, x: 0.5, y: 0.5, rx: 0.1, ry: 0.1 }],
  };

  it('llama a la RPC con los marcadores normalizados', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: boulder, error: null });
    const client = { rpc } as unknown as UserClient;

    const resultado = await guardarBoulder(client, input);

    expect(rpc).toHaveBeenCalledWith('guardar_boulder', {
      p_boulder_id: null,
      p_muro_foto_id: fotoId,
      p_nombre: 'Travesía',
      p_grado: '6a',
      p_marcadores: [{ tipo: 'mano', x: 0.5, y: 0.5, rx: 0.1, ry: 0.1 }],
      p_fecha_vencimiento: null,
    });
    expect(resultado.id).toBe(boulderId);
  });

  it('envía la secuencia del marcador cuando existe', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: boulder, error: null });
    const client = { rpc } as unknown as UserClient;

    await guardarBoulder(client, {
      ...input,
      marcadores: [{ ...input.marcadores[0]!, secuencia: 2 }],
    });

    expect(rpc).toHaveBeenCalledWith('guardar_boulder', {
      p_boulder_id: null,
      p_muro_foto_id: fotoId,
      p_nombre: 'Travesía',
      p_grado: '6a',
      p_marcadores: [{ tipo: 'mano', x: 0.5, y: 0.5, rx: 0.1, ry: 0.1, secuencia: 2 }],
      p_fecha_vencimiento: null,
    });
  });

  it('devuelve la secuencia del marcador en el DTO', async () => {
    const from = vi.fn((tabla: string) => {
      if (tabla === 'boulder') {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                order: vi.fn().mockResolvedValue({ data: [boulder], error: null }),
              }),
            }),
          }),
        };
      }

      return {
        select: () => ({
          in: () => ({
            order: vi
              .fn()
              .mockResolvedValue({ data: [{ ...marcador, secuencia: 3 }], error: null }),
          }),
        }),
      };
    });
    const client = { from } as unknown as UserClient;

    const resultado = await getBoulders(client, fotoId);

    expect(resultado[0]?.marcadores[0]?.secuencia).toBe(3);
  });

  it('pasa la fecha de vencimiento cuando existe', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: boulder, error: null });
    const client = { rpc } as unknown as UserClient;

    await guardarBoulder(client, { ...input, fechaVencimiento: '2026-12-31' });

    expect(rpc).toHaveBeenCalledWith(
      'guardar_boulder',
      expect.objectContaining({ p_fecha_vencimiento: '2026-12-31' }),
    );
  });

  it('pasa el id cuando actualiza', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: boulder, error: null });
    const client = { rpc } as unknown as UserClient;

    await guardarBoulder(client, input, boulderId);

    expect(rpc).toHaveBeenCalledWith(
      'guardar_boulder',
      expect.objectContaining({ p_boulder_id: boulderId }),
    );
  });

  it.each([
    ['FORBIDDEN', 403],
    ['MURO_NO_ENCONTRADO', 404],
    ['BOULDER_NO_ENCONTRADO', 404],
    ['BOULDER_INVALIDO', 400],
    ['NOMBRE_REQUERIDO', 400],
  ] as const)('traduce el error %s a %i', async (code, status) => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: { message: code } });
    const client = { rpc } as unknown as UserClient;

    await expect(guardarBoulder(client, input)).rejects.toMatchObject({ status, code });
  });
});

describe('setBoulderVisible', () => {
  it('actualiza la visibilidad y devuelve el boulder', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({
      data: { ...boulder, visible: false },
      error: null,
    });
    const update = vi.fn(() => ({
      eq: () => ({ select: () => ({ maybeSingle }) }),
    }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    const resultado = await setBoulderVisible(client, boulderId, false);

    expect(update).toHaveBeenCalledWith({ visible: false });
    expect(resultado.visible).toBe(false);
  });

  it('devuelve BOULDER_NO_ENCONTRADO si la fila no existe', async () => {
    const update = vi.fn(() => ({
      eq: () => ({
        select: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
    }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    await expect(setBoulderVisible(client, boulderId, true)).rejects.toMatchObject({
      status: 404,
      code: 'BOULDER_NO_ENCONTRADO',
    });
  });
});

describe('eliminarBoulder', () => {
  it('hace la baja lógica sin borrar la fila', async () => {
    const update = vi.fn(() => ({
      eq: () => ({
        select: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: { id: boulderId }, error: null }),
        }),
      }),
    }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    await eliminarBoulder(client, boulderId);

    expect(update).toHaveBeenCalledWith({ activo: false });
  });

  it('devuelve BOULDER_NO_ENCONTRADO si la fila no existe', async () => {
    const update = vi.fn(() => ({
      eq: () => ({
        select: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
    }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    await expect(eliminarBoulder(client, boulderId)).rejects.toMatchObject({
      status: 404,
      code: 'BOULDER_NO_ENCONTRADO',
    });
  });
});
