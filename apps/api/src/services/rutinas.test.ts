import type {
  AlumnoEstadoRow,
  EjercicioRow,
  RutinaEjercicioRow,
  RutinaRow,
} from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from '../lib/supabase';
import {
  asignarRutina,
  duplicarRutina,
  eliminarRutina,
  getAlumnosParaAsignar,
  getRutina,
  getRutinaEjercicios,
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
  it('filtra alumnos activos y devuelve sus datos y rutina activa', async () => {
    const alumnoEq = vi.fn(() => ({
      order: vi.fn().mockResolvedValue({ data: [alumnoEstado], error: null }),
    }));
    const rutinaEq = vi.fn().mockResolvedValue({
      data: [{ id: rutinaId, alumno_id: alumnoId, nombre: 'Fuerza' }],
      error: null,
    });
    const from = vi.fn((tabla: string) => {
      if (tabla === 'alumno_estado') {
        return { select: () => ({ eq: alumnoEq }) };
      }

      return { select: () => ({ eq: rutinaEq }) };
    });
    const client = { from } as unknown as UserClient;

    const resultado = await getAlumnosParaAsignar(client);

    expect(alumnoEq).toHaveBeenCalledWith('activo', true);
    expect(rutinaEq).toHaveBeenCalledWith('activa', true);
    expect(resultado).toEqual([
      {
        id: alumnoId,
        nombre: 'Ana',
        apellido: 'Pérez',
        email: 'ana@example.com',
        rutinaActivaId: rutinaId,
        rutinaActivaNombre: 'Fuerza',
      },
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
      p_reemplazar_activa: false,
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
    ['RUTINA_ACTIVA_EXISTENTE', 409],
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
      p_reemplazar_activa: false,
    });
  });

  it('envía la confirmación de reemplazo cuando se pide', async () => {
    const { client, rpc } = clienteConRpc({ data: rutina, error: null });

    await duplicarRutina(client, rutinaId, { alumnoId, reemplazarActiva: true });

    expect(rpc).toHaveBeenCalledWith('duplicar_rutina', {
      p_rutina_id: rutinaId,
      p_alumno_id: alumnoId,
      p_reemplazar_activa: true,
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
      p_reemplazar_activa: false,
    });
  });

  it('traduce el conflicto de rutina activa a 409', async () => {
    const { client } = clienteConRpc({
      data: null,
      error: { message: 'RUTINA_ACTIVA_EXISTENTE' },
    });

    await expect(asignarRutina(client, { alumnoId }, rutinaId)).rejects.toMatchObject({
      status: 409,
      code: 'RUTINA_ACTIVA_EXISTENTE',
    });
  });
});
