import { describe, expect, it } from 'vitest';
import { actualizarAlumnoSchema, crearAlumnoSchema } from './alumnosSchemas';

const base = {
  nombre: 'Sofía',
  apellido: 'Martínez',
  email: 'sofia@example.com',
  plan: 'Plan de 8 clases por mes',
  clasesPorPeriodo: 8,
  fechaAlta: '2026-11-25',
};

describe('crearAlumnoSchema', () => {
  it('acepta un alta válida sin contraseña', () => {
    expect(crearAlumnoSchema.safeParse(base).success).toBe(true);
  });

  it('no incluye contraseña en el resultado (el alta es por invitación)', () => {
    const resultado = crearAlumnoSchema.safeParse({ ...base, password: 'secreta123' });

    expect(resultado.success).toBe(true);
    if (resultado.success) {
      expect(resultado.data).not.toHaveProperty('password');
    }
  });

  it('rechaza email inválido', () => {
    expect(crearAlumnoSchema.safeParse({ ...base, email: 'no-es-email' }).success).toBe(false);
  });

  it('rechaza clases sin valor (NaN)', () => {
    const resultado = crearAlumnoSchema.safeParse({ ...base, clasesPorPeriodo: Number.NaN });
    expect(resultado.success).toBe(false);
    if (!resultado.success) {
      expect(resultado.error.issues[0]?.message).toBe('Ingresá la cantidad de clases');
    }
  });

  it('rechaza clases en cero o negativas o no enteras', () => {
    expect(crearAlumnoSchema.safeParse({ ...base, clasesPorPeriodo: 0 }).success).toBe(false);
    expect(crearAlumnoSchema.safeParse({ ...base, clasesPorPeriodo: -2 }).success).toBe(false);
    expect(crearAlumnoSchema.safeParse({ ...base, clasesPorPeriodo: 2.5 }).success).toBe(false);
  });

  it('rechaza fecha con formato inválido', () => {
    expect(crearAlumnoSchema.safeParse({ ...base, fechaAlta: '25/11/2026' }).success).toBe(false);
  });

  it('recorta nombre y apellido', () => {
    const resultado = crearAlumnoSchema.safeParse({
      ...base,
      nombre: '  Sofía  ',
      apellido: '  Martínez  ',
    });
    expect(resultado.success).toBe(true);
    if (resultado.success) {
      expect(resultado.data.nombre).toBe('Sofía');
      expect(resultado.data.apellido).toBe('Martínez');
    }
  });

  it('rechaza nombre o apellido vacíos', () => {
    expect(crearAlumnoSchema.safeParse({ ...base, nombre: '   ' }).success).toBe(false);
    expect(crearAlumnoSchema.safeParse({ ...base, apellido: '   ' }).success).toBe(false);
  });
});

describe('actualizarAlumnoSchema', () => {
  it('acepta nombre, apellido, plan, clases y fecha', () => {
    expect(
      actualizarAlumnoSchema.safeParse({
        nombre: 'Sofía',
        apellido: 'Martínez',
        plan: 'Mensual',
        clasesPorPeriodo: 4,
        fechaAlta: '2026-01-10',
      }).success,
    ).toBe(true);
  });

  it('requiere nombre y apellido', () => {
    expect(
      actualizarAlumnoSchema.safeParse({
        plan: 'Mensual',
        clasesPorPeriodo: 4,
        fechaAlta: '2026-01-10',
      }).success,
    ).toBe(false);
    expect(
      actualizarAlumnoSchema.safeParse({
        nombre: 'Sofía',
        apellido: '',
        plan: 'Mensual',
        clasesPorPeriodo: 4,
        fechaAlta: '2026-01-10',
      }).success,
    ).toBe(false);
  });

  it('rechaza clases en cero', () => {
    expect(
      actualizarAlumnoSchema.safeParse({
        nombre: 'Sofía',
        apellido: 'Martínez',
        plan: 'Mensual',
        clasesPorPeriodo: 0,
        fechaAlta: '2026-01-10',
      }).success,
    ).toBe(false);
  });
});
