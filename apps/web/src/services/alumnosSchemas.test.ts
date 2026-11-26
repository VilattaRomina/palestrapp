import { describe, expect, it } from 'vitest';
import { actualizarAlumnoSchema, crearAlumnoSchema } from './alumnosSchemas';

const base = {
  nombre: 'Sofía Martínez',
  email: 'sofia@example.com',
  password: 'secreta123',
  plan: 'Plan de 8 clases por mes',
  clasesPorPeriodo: 8,
  fechaAlta: '2026-11-25',
};

describe('crearAlumnoSchema', () => {
  it('acepta un alta válida', () => {
    expect(crearAlumnoSchema.safeParse(base).success).toBe(true);
  });

  it('rechaza email inválido', () => {
    expect(crearAlumnoSchema.safeParse({ ...base, email: 'no-es-email' }).success).toBe(false);
  });

  it('rechaza contraseña corta', () => {
    expect(crearAlumnoSchema.safeParse({ ...base, password: 'corta' }).success).toBe(false);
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

  it('recorta el nombre', () => {
    const resultado = crearAlumnoSchema.safeParse({ ...base, nombre: '  Sofía  ' });
    expect(resultado.success).toBe(true);
    if (resultado.success) {
      expect(resultado.data.nombre).toBe('Sofía');
    }
  });
});

describe('actualizarAlumnoSchema', () => {
  it('acepta plan, clases y fecha', () => {
    expect(
      actualizarAlumnoSchema.safeParse({
        plan: 'Mensual',
        clasesPorPeriodo: 4,
        fechaAlta: '2026-01-10',
      }).success,
    ).toBe(true);
  });

  it('no requiere nombre ni email (viven en usuario)', () => {
    expect(
      actualizarAlumnoSchema.safeParse({
        plan: 'Mensual',
        clasesPorPeriodo: 4,
        fechaAlta: '2026-01-10',
        nombre: 'Sofía',
      }).success,
    ).toBe(true);
  });

  it('rechaza clases en cero', () => {
    expect(
      actualizarAlumnoSchema.safeParse({
        plan: 'Mensual',
        clasesPorPeriodo: 0,
        fechaAlta: '2026-01-10',
      }).success,
    ).toBe(false);
  });
});
