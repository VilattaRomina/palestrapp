import { describe, expect, it } from 'vitest';
import { crearProfeSchema, loginSchema, recuperarSchema, restablecerSchema } from './authSchemas';

describe('loginSchema', () => {
  it('acepta email y contraseña válidos', () => {
    const result = loginSchema.safeParse({
      email: 'alumno@example.com',
      password: 'secreto',
    });

    expect(result.success).toBe(true);
  });

  it('rechaza un email inválido', () => {
    const result = loginSchema.safeParse({
      email: 'no-es-un-email',
      password: 'secreto',
    });

    expect(result.success).toBe(false);
  });

  it('rechaza una contraseña vacía', () => {
    const result = loginSchema.safeParse({
      email: 'alumno@example.com',
      password: '',
    });

    expect(result.success).toBe(false);
  });
});

describe('crearProfeSchema', () => {
  const valido = {
    nombre: 'Profe',
    email: 'profe@example.com',
    password: 'secreto123',
    confirmacion: 'secreto123',
  };

  it('acepta datos válidos', () => {
    expect(crearProfeSchema.safeParse(valido).success).toBe(true);
  });

  it('rechaza contraseñas que no coinciden', () => {
    const result = crearProfeSchema.safeParse({ ...valido, confirmacion: 'otra12345' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['confirmacion']);
  });

  it('rechaza una contraseña corta', () => {
    expect(crearProfeSchema.safeParse({ ...valido, password: 'corto' }).success).toBe(false);
  });

  it('rechaza un nombre vacío', () => {
    expect(crearProfeSchema.safeParse({ ...valido, nombre: '   ' }).success).toBe(false);
  });
});

describe('recuperarSchema', () => {
  it('acepta un email válido', () => {
    expect(recuperarSchema.safeParse({ email: 'alumno@example.com' }).success).toBe(true);
  });

  it('rechaza un email inválido', () => {
    expect(recuperarSchema.safeParse({ email: 'no-es-un-email' }).success).toBe(false);
  });
});

describe('restablecerSchema', () => {
  const valido = { password: 'nuevaclave1', confirmacion: 'nuevaclave1' };

  it('acepta contraseñas válidas e iguales', () => {
    expect(restablecerSchema.safeParse(valido).success).toBe(true);
  });

  it('rechaza contraseñas distintas', () => {
    const result = restablecerSchema.safeParse({ ...valido, confirmacion: 'otra12345' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['confirmacion']);
  });

  it('rechaza una contraseña corta', () => {
    expect(restablecerSchema.safeParse({ ...valido, password: 'corta' }).success).toBe(false);
  });
});
