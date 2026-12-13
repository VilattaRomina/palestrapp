import type {
  AlumnoEstadoRow,
  EjercicioRow,
  RutinaEjercicioRow,
  RutinaRow,
} from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from '../lib/supabase';
import {
  actualizarRutinaActiva,
  asignarRutina,
  duplicarRutina,
  eliminarRutina,
  getAlumnosParaAsignar,
  getRutina,
  getRutinaEjercicios,
  getRutinas,
  guardarRutina,
} from './rutinas';

const alumnoId = 'b5f84d0c-1f6b-4b8c-9b74-6a2c2e4f9a11';
const rutinaId = 'c1a9e2f4-5b6d-4a8e-9f0b-2d3c4e5f6a70';
const grupoId = 'd2b8f1a3-4c5e-4f6a-8b9c-0d1e2f3a4b5c';
const ejercicioId = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

const rutina: RutinaRow = {
  id: rutinaId,
  alumno_id: alumnoId,
  nombre: 'Fuerza',
  etiqueta: null,
  activa: true,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

const alumnoEstado: AlumnoEstadoRow = {
  id: alumnoId,
  usuario_id: '7d2f8b3a-0c4e-4e51-9d2a-6f1b8c3e4a55',
  nombre: 'Ana',
  apellido: 'Pérez',
  email: 'ana@example.com',
  plan: 'Mensual',
  clases_por_periodo: 8,
  fecha_alta: '2026-11-23',
  activo: true,
  clases_restantes: 4,
  periodo_vigente: '2026-11',
  estado_periodo_vigente: 'pagado',
  al_dia: true,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

const ejercicio: EjercicioRow = {
  id: ejercicioId,
  nombre: 'Dominadas',
  categoria: 'fuerza',
  medida: 'repeticiones',
  es_base: true,
  activo: true,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

const item: RutinaEjercicioRow = {
  id: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
  rutina_id: rutinaId,
  grupo_id: grupoId,
  ejercicio_id: ejercicioId,
  nombre_libre: null,
  orden: 0,
  series: 3,
  repeticiones: 8,
  duracion_segundos: null,
  descanso_segundos: null,
  notas: null,
  created_at: '2026-11-23T10:00:00.000Z',
  updated_at: '2026-11-23T10:00:00.000Z',
};

function clienteConRpc(resultado: unknown) {
  const rpc = vi.fn().mockResolvedValue(resultado);
  const client = { rpc } as unknown as UserClient;

  return { client, rpc };
}

describe('getAlumnosParaAsignar', () => {
  it('filtra alumnos activos y devuelve sus datos', async () => {
    const order = vi.fn().mockResolvedValue({ data: [alumnoEstado], error: null });
    const eq = vi.fn(() => ({ order }));
    const from = vi.fn(() => ({ select: () => ({ eq }) }));
    const client = { from } as unknown as UserClient;

    const resultado = await getAlumnosParaAsignar(client);

    expect(eq).toHaveBeenCalledWith('activo', true);
    expect(resultado).toEqual([
      {
        id: alumnoId,
        nombre: 'Ana',
        apellido: 'Pérez',
        email: 'ana@example.com',
      },
    ]);
  });
});

describe('getRutinas', () => {
  it('cuenta los ejercicios de cada rutina', async () => {
    const segundaRutina: RutinaRow = {
      ...rutina,
      id: 'e5a7c9b1-2d4f-4e6a-8c0b-1f3e5d7a9b2c',
      nombre: 'Muro',
      etiqueta: 'muro',
    };
    const inIds = vi.fn().mockResolvedValue({
      data: [
        { rutina_id: rutinaId },
        { rutina_id: rutinaId },
        { rutina_id: segundaRutina.id },
      ],
      error: null,
    });
    const selectItems = vi.fn(() => ({ in: inIds }));
    const order = vi.fn().mockResolvedValue({ data: [rutina, segundaRutina], error: null });
    const eq = vi.fn(() => ({ order }));
    const selectRutinas = vi.fn(() => ({ eq }));
    const from = vi.fn((tabla: string) =>
      tabla === 'rutina' ? { select: selectRutinas } : { select: selectItems },
    );
    const client = { from } as unknown as UserClient;

    const resultado = await getRutinas(client, alumnoId);

    expect(eq).toHaveBeenCalledWith('alumno_id', alumnoId);
    expect(inIds).toHaveBeenCalledWith('rutina_id', [rutina.id, segundaRutina.id]);
    expect(resultado).toEqual([
      expect.objectContaining({ id: rutinaId, nombre: 'Fuerza', ejerciciosCount: 2 }),
      expect.objectContaining({
        id: segundaRutina.id,
        nombre: 'Muro',
        etiqueta: 'muro',
        ejerciciosCount: 1,
      }),
    ]);
  });
});

describe('getRutina', () => {
  it('devuelve RUTINA_NO_ENCONTRADO si la fila no existe', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    const eq = vi.fn(() => ({ maybeSingle }));
    const from = vi.fn(() => ({ select: () => ({ eq }) }));
    const client = { from } as unknown as UserClient;

    await expect(getRutina(client, rutinaId)).rejects.toMatchObject({
      status: 404,
      code: 'RUTINA_NO_ENCONTRADA',
    });
  });
});

describe('getRutinaEjercicios', () => {
  it('junta los items con los nombres del catálogo', async () => {
    const from = vi.fn((tabla: string) => {
      if (tabla === 'rutina_ejercicio') {
        return {
          select: () => ({
            eq: () => ({
              order: vi.fn().mockResolvedValue({ data: [item], error: null }),
            }),
          }),
        };
      }

      return {
        select: () => ({
          in: vi.fn().mockResolvedValue({ data: [ejercicio], error: null }),
        }),
      };
    });
    const client = { from } as unknown as UserClient;

    const resultado = await getRutinaEjercicios(client, rutinaId);

    expect(resultado).toHaveLength(1);
    expect(resultado[0]).toMatchObject({
      grupoId,
      ejercicioId,
      ejercicioNombre: 'Dominadas',
      repeticiones: 8,
    });
    expect(resultado[0]).not.toHaveProperty('nombreLibre');
  });

  it('devuelve el nombre libre sin consultar el catálogo', async () => {
    const libre: RutinaEjercicioRow = {
      ...item,
      ejercicio_id: null,
      nombre_libre: 'Escalada con mochila',
    };
    const selectCatalogo = vi.fn();
    const from = vi.fn((tabla: string) => {
      if (tabla === 'rutina_ejercicio') {
        return {
          select: () => ({
            eq: () => ({
              order: vi.fn().mockResolvedValue({ data: [libre], error: null }),
            }),
          }),
        };
      }

      return { select: selectCatalogo };
    });
    const client = { from } as unknown as UserClient;

    const resultado = await getRutinaEjercicios(client, rutinaId);

    expect(resultado[0]).toMatchObject({
      ejercicioId: null,
      nombreLibre: 'Escalada con mochila',
      ejercicioNombre: 'Escalada con mochila',
    });
    expect(selectCatalogo).not.toHaveBeenCalled();
  });
});

describe('guardarRutina', () => {
  const input = {
    alumnoId,
    nombre: 'Fuerza',
    grupos: [
      {
        titulo: 'Fuerza',
        nota: 'Bloque principal',
        ejercicios: [{ ejercicioId, series: 3, repeticiones: 8 }],
      },
    ],
  };

  it('llama a la RPC con los grupos normalizados', async () => {
    const { client, rpc } = clienteConRpc({ data: rutina, error: null });

    const resultado = await guardarRutina(client, input);

    expect(rpc).toHaveBeenCalledWith('guardar_rutina', {
      p_rutina_id: null,
      p_alumno_id: alumnoId,
      p_nombre: 'Fuerza',
      p_etiqueta: null,
      p_grupos: [
        {
          titulo: 'Fuerza',
          nota: 'Bloque principal',
          ejercicios: [
            {
              ejercicioId,
              nombreLibre: null,
              guardarEnBiblioteca: false,
              categoria: null,
              medida: null,
              series: 3,
              repeticiones: 8,
              duracionSegundos: null,
              descansoSegundos: null,
              notas: null,
            },
          ],
        },
      ],
    });
    expect(resultado.activa).toBe(true);
  });

  it('envía la etiqueta cuando tiene', async () => {
    const { client, rpc } = clienteConRpc({ data: rutina, error: null });

    await guardarRutina(client, { ...input, etiqueta: 'fuerza' });

    expect(rpc).toHaveBeenCalledWith(
      'guardar_rutina',
      expect.objectContaining({ p_etiqueta: 'fuerza' }),
    );
  });

  it('envía el nombre libre cuando no hay ejercicio del catálogo', async () => {
    const { client, rpc } = clienteConRpc({ data: rutina, error: null });

    await guardarRutina(client, {
      alumnoId,
      nombre: 'Libre',
      grupos: [
        {
          titulo: 'Extra',
          ejercicios: [
            {
              nombreLibre: 'Escalada con mochila',
              series: 2,
              duracionSegundos: 60,
            },
          ],
        },
      ],
    });

    expect(rpc).toHaveBeenCalledWith(
      'guardar_rutina',
      expect.objectContaining({
        p_grupos: [
          {
            titulo: 'Extra',
            nota: null,
            ejercicios: [
              expect.objectContaining({
                ejercicioId: null,
                nombreLibre: 'Escalada con mochila',
                guardarEnBiblioteca: false,
                duracionSegundos: 60,
              }),
            ],
          },
        ],
      }),
    );
  });

  it('envía categoría y medida cuando el libre se guarda en la biblioteca', async () => {
    const { client, rpc } = clienteConRpc({ data: rutina, error: null });

    await guardarRutina(client, {
      alumnoId,
      nombre: 'Libre',
      grupos: [
        {
          titulo: 'Extra',
          ejercicios: [
            {
              nombreLibre: 'Escalada con mochila',
              guardarEnBiblioteca: true,
              categoria: 'escalada',
              medida: 'tiempo',
              series: 2,
              duracionSegundos: 60,
            },
          ],
        },
      ],
    });

    expect(rpc).toHaveBeenCalledWith(
      'guardar_rutina',
      expect.objectContaining({
        p_grupos: [
          expect.objectContaining({
            ejercicios: [
              expect.objectContaining({
                nombreLibre: 'Escalada con mochila',
                guardarEnBiblioteca: true,
                categoria: 'escalada',
                medida: 'tiempo',
              }),
            ],
          }),
        ],
      }),
    );
  });

  it.each([
    ['FORBIDDEN', 403],
    ['RUTINA_INVALIDA', 400],
    ['RUTINA_NO_ENCONTRADA', 404],
    ['GRUPO_REQUERIDO', 400],
    ['EJERCICIOS_REQUERIDOS', 400],
  ] as const)('traduce el error %s a %i', async (code, status) => {
    const { client } = clienteConRpc({ data: null, error: { message: code } });

    await expect(guardarRutina(client, input)).rejects.toMatchObject({ status, code });
  });
});

describe('duplicarRutina', () => {
  it('llama a la RPC de duplicado con el alumno destino', async () => {
    const { client, rpc } = clienteConRpc({ data: rutina, error: null });

    await duplicarRutina(client, rutinaId, { alumnoId });

    expect(rpc).toHaveBeenCalledWith('duplicar_rutina', {
      p_rutina_id: rutinaId,
      p_alumno_id: alumnoId,
    });
  });

  it('traduce FORBIDDEN a 403', async () => {
    const { client } = clienteConRpc({ data: null, error: { message: 'FORBIDDEN' } });

    await expect(duplicarRutina(client, rutinaId, { alumnoId })).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });
  });
});

describe('eliminarRutina', () => {
  function clienteDelete(resultado: { data: { id: string } | null; error: { message: string } | null }) {
    const maybeSingle = vi.fn().mockResolvedValue(resultado);
    const eq = vi.fn(() => ({ select: () => ({ maybeSingle }) }));
    const del = vi.fn(() => ({ eq }));
    const from = vi.fn(() => ({ delete: del }));
    const client = { from } as unknown as UserClient;

    return { client, from, eq };
  }

  it('elimina la rutina y confirma el id afectado', async () => {
    const { client, from, eq } = clienteDelete({ data: { id: rutinaId }, error: null });

    await expect(eliminarRutina(client, rutinaId)).resolves.toBeUndefined();

    expect(from).toHaveBeenCalledWith('rutina');
    expect(eq).toHaveBeenCalledWith('id', rutinaId);
  });

  it('devuelve 404 si la rutina no existe', async () => {
    const { client } = clienteDelete({ data: null, error: null });

    await expect(eliminarRutina(client, rutinaId)).rejects.toMatchObject({
      status: 404,
      code: 'RUTINA_NO_ENCONTRADA',
    });
  });
});

describe('asignarRutina', () => {
  it('llama a la RPC de asignación con ambos ids', async () => {
    const { client, rpc } = clienteConRpc({ data: rutina, error: null });

    await asignarRutina(client, { alumnoId }, rutinaId);

    expect(rpc).toHaveBeenCalledWith('asignar_rutina', {
      p_rutina_id: rutinaId,
      p_alumno_id: alumnoId,
    });
  });

  it('traduce FORBIDDEN a 403', async () => {
    const { client } = clienteConRpc({ data: null, error: { message: 'FORBIDDEN' } });

    await expect(asignarRutina(client, { alumnoId }, rutinaId)).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });
  });
});

describe('actualizarRutinaActiva', () => {
  function clienteUpdate(
    resultado: { data: RutinaRow | null; error: { message: string } | null },
  ) {
    const maybeSingle = vi.fn().mockResolvedValue(resultado);
    const select = vi.fn(() => ({ maybeSingle }));
    const eq = vi.fn(() => ({ select }));
    const update = vi.fn(() => ({ eq }));
    const from = vi.fn(() => ({ update }));
    const client = { from } as unknown as UserClient;

    return { client, update, eq };
  }

  it('actualiza el flag activa y devuelve la rutina', async () => {
    const inactiva: RutinaRow = { ...rutina, activa: false };
    const { client, update, eq } = clienteUpdate({ data: inactiva, error: null });

    const resultado = await actualizarRutinaActiva(client, rutinaId, { activa: false });

    expect(update).toHaveBeenCalledWith({ activa: false });
    expect(eq).toHaveBeenCalledWith('id', rutinaId);
    expect(resultado).toMatchObject({ id: rutinaId, activa: false });
  });

  it('devuelve 404 si la rutina no existe', async () => {
    const { client } = clienteUpdate({ data: null, error: null });

    await expect(
      actualizarRutinaActiva(client, rutinaId, { activa: true }),
    ).rejects.toMatchObject({ status: 404, code: 'RUTINA_NO_ENCONTRADA' });
  });
});
