import { describe, expect, it } from 'vitest';
import { guardarRutinaSchema, rutinaGrupoInputSchema } from './rutinasSchemas';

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
});

describe('rutinaGrupoInputSchema', () => {
  it('permite grupos sin ejercicios durante la edición', () => {
    expect(rutinaGrupoInputSchema.safeParse({ titulo: 'Core', ejercicios: [] }).success).toBe(
      true,
    );
  });
});
