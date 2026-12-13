import { describe, expect, it } from 'vitest';
import {
  crearEjercicioSchema,
  guardarRutinaSchema,
  rutinaGrupoInputSchema,
} from './rutinasSchemas';

const alumnoId = '00000000-0000-4000-8000-000000000001';
const ejercicioId = '00000000-0000-4000-8000-000000000002';

const rutina = {
  alumnoId,
  nombre: 'Plan semanal',
  grupos: [
    {
      titulo: 'Fuerza',
      ejercicios: [{ ejercicioId, series: 3, repeticiones: 8 }],
    },
  ],
};

describe('guardarRutinaSchema', () => {
  it('acepta repeticiones o duración por separado', () => {
    expect(guardarRutinaSchema.safeParse(rutina).success).toBe(true);
    expect(
      guardarRutinaSchema.safeParse({
        ...rutina,
        grupos: [
          {
            titulo: 'Fuerza',
            ejercicios: [{ ejercicioId, series: 3, duracionSegundos: 40 }],
          },
        ],
      }).success,
    ).toBe(true);
  });

  it('rechaza un ítem con repeticiones y duración a la vez', () => {
    const resultado = guardarRutinaSchema.safeParse({
      ...rutina,
      grupos: [
        {
          titulo: 'Fuerza',
          ejercicios: [{ ejercicioId, series: 3, repeticiones: 8, duracionSegundos: 40 }],
        },
      ],
    });

    expect(resultado.success).toBe(false);
  });

  it('rechaza un ítem sin métrica', () => {
    const resultado = guardarRutinaSchema.safeParse({
      ...rutina,
      grupos: [{ titulo: 'Fuerza', ejercicios: [{ ejercicioId, series: 3 }] }],
    });

    expect(resultado.success).toBe(false);
  });

  it('rechaza un ítem con ejercicio de catálogo y nombre libre a la vez', () => {
    const resultado = guardarRutinaSchema.safeParse({
      ...rutina,
      grupos: [
        {
          titulo: 'Fuerza',
          ejercicios: [
            {
              ejercicioId,
              nombreLibre: 'Dominadas',
              series: 3,
              repeticiones: 8,
            },
          ],
        },
      ],
    });

    expect(resultado.success).toBe(false);
  });

  it('rechaza un ítem sin origen', () => {
    const resultado = guardarRutinaSchema.safeParse({
      ...rutina,
      grupos: [{ titulo: 'Fuerza', ejercicios: [{ series: 3, repeticiones: 8 }] }],
    });

    expect(resultado.success).toBe(false);
  });

  it('acepta un ejercicio libre', () => {
    const resultado = guardarRutinaSchema.safeParse({
      ...rutina,
      grupos: [
        {
          titulo: 'Extra',
          ejercicios: [{ nombreLibre: 'Escalada con mochila', series: 2, repeticiones: 5 }],
        },
      ],
    });

    expect(resultado.success).toBe(true);
  });

  it('exige al menos un grupo', () => {
    expect(guardarRutinaSchema.safeParse({ ...rutina, grupos: [] }).success).toBe(false);
  });

  it('exige al menos un ejercicio entre todos los grupos', () => {
    expect(
      guardarRutinaSchema.safeParse({
        ...rutina,
        grupos: [
          { titulo: 'Calentamiento', ejercicios: [] },
          { titulo: 'Fuerza', ejercicios: [] },
        ],
      }).success,
    ).toBe(false);
  });

  it('rechaza un grupo sin título', () => {
    expect(
      guardarRutinaSchema.safeParse({
        ...rutina,
        grupos: [
          {
            titulo: '   ',
            ejercicios: [{ ejercicioId, series: 3, repeticiones: 8 }],
          },
        ],
      }).success,
    ).toBe(false);
  });

  it('acepta la etiqueta opcional y rechaza una desconocida', () => {
    expect(guardarRutinaSchema.safeParse({ ...rutina, etiqueta: 'fuerza' }).success).toBe(
      true,
    );
    expect(guardarRutinaSchema.safeParse({ ...rutina, etiqueta: null }).success).toBe(true);
    expect(
      guardarRutinaSchema.safeParse({ ...rutina, etiqueta: 'colgantes' }).success,
    ).toBe(false);
  });
});

describe('rutinaGrupoInputSchema', () => {
  it('permite grupos sin ejercicios durante la edición', () => {
    expect(rutinaGrupoInputSchema.safeParse({ titulo: 'Core', ejercicios: [] }).success).toBe(
      true,
    );
  });
});

describe('crearEjercicioSchema', () => {
  it('acepta un ejercicio con categoría y medida válidas', () => {
    expect(
      crearEjercicioSchema.safeParse({
        nombre: '  Dominadas con banda  ',
        categoria: 'fuerza',
        medida: 'repeticiones',
      }).success,
    ).toBe(true);
  });

  it('rechaza nombre vacío, categoría o medida inválidas', () => {
    expect(
      crearEjercicioSchema.safeParse({ nombre: '   ', categoria: 'fuerza', medida: 'repeticiones' })
        .success,
    ).toBe(false);
    expect(
      crearEjercicioSchema.safeParse({ nombre: 'Prueba', categoria: 'otra', medida: 'repeticiones' })
        .success,
    ).toBe(false);
    expect(
      crearEjercicioSchema.safeParse({ nombre: 'Prueba', categoria: 'fuerza', medida: 'ninguna' })
        .success,
    ).toBe(false);
  });
});

describe('guardarEnBiblioteca en rutinaEjercicioInputSchema', () => {
  const base = { series: 2, repeticiones: 5 };

  it('exige categoría y medida cuando el libre se guarda en la biblioteca', () => {
    expect(
      guardarRutinaSchema.safeParse({
        ...rutina,
        grupos: [
          {
            titulo: 'Extra',
            ejercicios: [
              {
                nombreLibre: 'Escalada con mochila',
                guardarEnBiblioteca: true,
                ...base,
              },
            ],
          },
        ],
      }).success,
    ).toBe(false);
  });

  it('acepta el libre con guardarEnBiblioteca y sus metadatos', () => {
    expect(
      guardarRutinaSchema.safeParse({
        ...rutina,
        grupos: [
          {
            titulo: 'Extra',
            ejercicios: [
              {
                nombreLibre: 'Escalada con mochila',
                guardarEnBiblioteca: true,
                categoria: 'escalada',
                medida: 'tiempo',
                ...base,
              },
            ],
          },
        ],
      }).success,
    ).toBe(true);
  });

  it('acepta el libre sin guardarEnBiblioteca y sin metadatos', () => {
    expect(
      guardarRutinaSchema.safeParse({
        ...rutina,
        grupos: [
          {
            titulo: 'Extra',
            ejercicios: [{ nombreLibre: 'Solo libre', ...base }],
          },
        ],
      }).success,
    ).toBe(true);
  });
});
