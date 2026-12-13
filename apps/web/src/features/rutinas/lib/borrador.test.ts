import { describe, expect, it } from 'vitest';
import type { RutinaDetalle, RutinaEjercicio } from '@/services/types';
import {
  aInputGrupo,
  crearBorradorLibre,
  desdeRutinaEjercicio,
  desdeRutinaDetalle,
  firmaRutina,
  type BorradorEjercicio,
  type BorradorGrupo,
} from './borrador';

const ejercicioId = '00000000-0000-4000-8000-000000000001';

const base: BorradorEjercicio = {
  id: 'temporal',
  ejercicioId,
  ejercicioNombre: 'Dominadas',
  series: 3,
  metrica: 'repeticiones',
};

const grupo: BorradorGrupo = {
  id: 'grupo-1',
  titulo: 'Fuerza',
  ejercicios: [base],
};

describe('borrador de rutina', () => {
  it('crea un libre con guardado en biblioteca activado por defecto', () => {
    expect(crearBorradorLibre('Escalada con mochila')).toMatchObject({
      ejercicioId: null,
      nombreLibre: 'Escalada con mochila',
      guardarEnBiblioteca: true,
      categoria: 'escalada',
      medida: 'repeticiones',
    });
  });

  it('convierte un grupo de repeticiones al input', () => {
    expect(
      aInputGrupo({
        ...grupo,
        nota: '  Bloque principal  ',
        ejercicios: [{ ...base, repeticiones: 8, descansoSegundos: 90, notas: '  ' }],
      }),
    ).toEqual({
      titulo: 'Fuerza',
      nota: 'Bloque principal',
      ejercicios: [
        {
          ejercicioId,
          series: 3,
          repeticiones: 8,
          descansoSegundos: 90,
        },
      ],
    });
  });

  it('convierte un ítem de duración al input', () => {
    expect(
      aInputGrupo({
        ...grupo,
        ejercicios: [
          {
            ...base,
            metrica: 'duracion',
            duracionSegundos: 40,
            notas: 'Controlar cadera',
          },
        ],
      }),
    ).toEqual({
      titulo: 'Fuerza',
      ejercicios: [
        {
          ejercicioId,
          series: 3,
          duracionSegundos: 40,
          notas: 'Controlar cadera',
        },
      ],
    });
  });

  it('envía nombre libre cuando el ítem no es del catálogo', () => {
    expect(
      aInputGrupo({
        ...grupo,
        ejercicios: [
          {
            ...base,
            ejercicioId: null,
            nombreLibre: 'Escalada con mochila',
            ejercicioNombre: 'Escalada con mochila',
            repeticiones: 6,
          },
        ],
      }),
    ).toEqual({
      titulo: 'Fuerza',
      ejercicios: [
        {
          nombreLibre: 'Escalada con mochila',
          series: 3,
          repeticiones: 6,
        },
      ],
    });
  });

  it('incluye categoría y medida cuando el libre se guarda en la biblioteca', () => {
    expect(
      aInputGrupo({
        ...grupo,
        ejercicios: [
          {
            ...base,
            ejercicioId: null,
            nombreLibre: 'Escalada con mochila',
            ejercicioNombre: 'Escalada con mochila',
            guardarEnBiblioteca: true,
            categoria: 'escalada',
            medida: 'tiempo',
            metrica: 'duracion',
            duracionSegundos: 60,
          },
        ],
      }),
    ).toEqual({
      titulo: 'Fuerza',
      ejercicios: [
        {
          nombreLibre: 'Escalada con mochila',
          guardarEnBiblioteca: true,
          categoria: 'escalada',
          medida: 'tiempo',
          series: 3,
          duracionSegundos: 60,
        },
      ],
    });
  });

  it('reconstruye el borrador desde la rutina guardada', () => {
    expect(
      desdeRutinaEjercicio({
        id: 'item-1',
        rutinaId: 'rutina-1',
        grupoId: 'grupo-1',
        ejercicioId,
        ejercicioNombre: 'Dominadas',
        orden: 0,
        series: 4,
        duracionSegundos: 30,
        descansoSegundos: 60,
        notas: 'Bajar controlado',
        createdAt: '2026-11-23T10:00:00.000Z',
        updatedAt: '2026-11-23T10:00:00.000Z',
      }),
    ).toEqual({
      id: 'item-1',
      ejercicioId,
      ejercicioNombre: 'Dominadas',
      series: 4,
      metrica: 'duracion',
      duracionSegundos: 30,
      descansoSegundos: 60,
      notas: 'Bajar controlado',
    });
  });

  it('arma un borrador agrupado desde el detalle', () => {
    const item: RutinaEjercicio = {
      id: 'item-1',
      rutinaId: 'rutina-1',
      grupoId: 'grupo-1',
      ejercicioId,
      ejercicioNombre: 'Dominadas',
      orden: 0,
      series: 3,
      repeticiones: 8,
      createdAt: '2026-11-23T10:00:00.000Z',
      updatedAt: '2026-11-23T10:00:00.000Z',
    };
    const detalle: RutinaDetalle = {
      rutina: {
        id: 'rutina-1',
        alumnoId: 'alumno-1',
        nombre: 'Plan',
        etiqueta: 'general',
        activa: true,
        createdAt: '2026-11-23T10:00:00.000Z',
        updatedAt: '2026-11-23T10:00:00.000Z',
      },
      grupos: [
        {
          id: 'grupo-1',
          rutinaId: 'rutina-1',
          titulo: 'Fuerza',
          orden: 0,
          createdAt: '2026-11-23T10:00:00.000Z',
          updatedAt: '2026-11-23T10:00:00.000Z',
        },
      ],
      ejercicios: [item],
    };

    expect(desdeRutinaDetalle(detalle)).toMatchObject({
      nombre: 'Plan',
      alumnoId: 'alumno-1',
      etiqueta: 'general',
      grupos: [{ titulo: 'Fuerza', ejercicios: [{ id: 'item-1', ejercicioId }] }],
    });
  });
});

describe('firmaRutina', () => {
  it('no cambia cuando el borrador se edita y se vuelve al estado original', () => {
    const original = firmaRutina('Plan semanal', 'alumno-1', null, [
      { ...grupo, ejercicios: [{ ...base, repeticiones: 10 }] },
    ]);

    const editado = firmaRutina('Plan semanal', 'alumno-1', null, [
      { ...grupo, ejercicios: [{ ...base, repeticiones: 12 }] },
    ]);
    const vuelto = firmaRutina('Plan semanal', 'alumno-1', null, [
      { ...grupo, ejercicios: [{ ...base, repeticiones: 10 }] },
    ]);

    expect(editado).not.toBe(original);
    expect(vuelto).toBe(original);
  });

  it('detecta cambios en el orden de los grupos y ejercicios', () => {
    const otro = { ...base, id: 'otro', ejercicioId: '00000000-0000-4000-8000-000000000002' };

    expect(firmaRutina('Plan', 'alumno-1', null, [grupo])).not.toBe(
      firmaRutina('Plan', 'alumno-1', null, [grupo, { ...grupo, id: 'g2', ejercicios: [otro] }]),
    );
    expect(
      firmaRutina('Plan', 'alumno-1', null, [
        { ...grupo, ejercicios: [base, otro] },
      ]),
    ).not.toBe(
      firmaRutina('Plan', 'alumno-1', null, [
        { ...grupo, ejercicios: [otro, base] },
      ]),
    );
  });
});
