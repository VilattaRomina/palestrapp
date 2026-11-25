import { describe, expect, it } from 'vitest';
import { guardarRutinaSchema } from './rutinasSchemas';

const alumnoId = '00000000-0000-4000-8000-000000000001';
const ejercicioId = '00000000-0000-4000-8000-000000000002';

const rutina = {
  alumnoId,
  nombre: 'Plan semanal',
  ejercicios: [{ ejercicioId, series: 3, repeticiones: 8 }],
};

describe('guardarRutinaSchema', () => {
  it('acepta repeticiones o duración por separado', () => {
    expect(guardarRutinaSchema.safeParse(rutina).success).toBe(true);
    expect(
      guardarRutinaSchema.safeParse({
        ...rutina,
        ejercicios: [{ ejercicioId, series: 3, duracionSegundos: 40 }],
      }).success,
    ).toBe(true);
  });

  it('rechaza un ítem con repeticiones y duración a la vez', () => {
    const resultado = guardarRutinaSchema.safeParse({
      ...rutina,
      ejercicios: [{ ejercicioId, series: 3, repeticiones: 8, duracionSegundos: 40 }],
    });

    expect(resultado.success).toBe(false);
  });

  it('rechaza un ítem sin métrica', () => {
    const resultado = guardarRutinaSchema.safeParse({
      ...rutina,
      ejercicios: [{ ejercicioId, series: 3 }],
    });

    expect(resultado.success).toBe(false);
  });

  it('exige al menos un ejercicio', () => {
    const resultado = guardarRutinaSchema.safeParse({ ...rutina, ejercicios: [] });

    expect(resultado.success).toBe(false);
  });
});
