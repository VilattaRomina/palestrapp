import { describe, expect, it } from 'vitest';
import { crearEjercicioSchema, guardarRutinaSchema } from './rutinasSchemas';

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

describe('crearEjercicioSchema', () => {
  it('acepta un nombre sin categoría ni medida', () => {
    const resultado = crearEjercicioSchema.parse({ nombre: 'Dominadas' });

    expect(resultado).toEqual({ nombre: 'Dominadas' });
  });

  it('acepta una categoría y medida válidas', () => {
    const resultado = crearEjercicioSchema.safeParse({
      nombre: 'Plancha frontal',
      categoria: 'core',
      medida: 'tiempo',
    });

    expect(resultado.success).toBe(true);
  });

  it('rechaza una categoría o medida inválida', () => {
    expect(
      crearEjercicioSchema.safeParse({ nombre: 'Plancha', categoria: 'otra' }).success,
    ).toBe(false);
    expect(crearEjercicioSchema.safeParse({ nombre: 'Plancha', medida: 'series' }).success).toBe(
      false,
    );
  });

  it('acepta una imagen de referencia con URL válida y rechaza una inválida', () => {
    expect(
      crearEjercicioSchema.safeParse({
        nombre: 'Pullups',
        imagenUrl:
          'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/Pullups/0.jpg',
      }).success,
    ).toBe(true);
    expect(
      crearEjercicioSchema.safeParse({ nombre: 'Pullups', imagenUrl: 'no-es-url' }).success,
    ).toBe(false);
  });
});
