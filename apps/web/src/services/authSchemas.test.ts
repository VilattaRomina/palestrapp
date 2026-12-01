import { describe, expect, it } from 'vitest';
import {
  crearProfeSchema,
  loginSchema,
  olvideContrasenaSchema,
  restablecerSchema,
} from './authSchemas';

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

  it('no exige longitud mínima (para no bloquear cuentas existentes)', () => {
    const result = loginSchema.safeParse({
      email: 'alumno@example.com',
      password: 'corta',
    });

    expect(result.success).toBe(true);
  });
});

describe('crearProfeSchema', () => {
  const valido = {
    nombre: 'Profe',
    email: 'profe@example.com',
    password: 'secreto-12345',
    confirmacion: 'secreto-12345',
  };

  it('acepta datos válidos', () => {
    expect(crearProfeSchema.safeParse(valido).success).toBe(true);
  });

  it('rechaza contraseñas que no coinciden', () => {
    const result = crearProfeSchema.safeParse({ ...valido, confirmacion: 'otra-1234567' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['confirmacion']);
  });

  it('rechaza una contraseña de menos de 12 caracteres', () => {
    const resultado = crearProfeSchema.safeParse({
      ...valido,
      password: 'corta123456',
      confirmacion: 'corta123456',
    });

    expect(resultado.success).toBe(false);
    expect(resultado.error?.issues[0]?.message).toBe('Mínimo 12 caracteres');
  });

  it('rechaza un nombre vacío', () => {
    expect(crearProfeSchema.safeParse({ ...valido, nombre: '   ' }).success).toBe(false);
  });
});

describe('olvideContrasenaSchema', () => {
  it('acepta un email válido', () => {
    expect(olvideContrasenaSchema.safeParse({ email: 'alumno@example.com' }).success).toBe(true);
  });

  it('rechaza un email inválido', () => {
    expect(olvideContrasenaSchema.safeParse({ email: 'no-es-un-email' }).success).toBe(false);
  });
});

describe('restablecerSchema', () => {
  const valido = { password: 'nuevaclave12', confirmacion: 'nuevaclave12' };

  it('acepta contraseñas válidas e iguales', () => {
    expect(restablecerSchema.safeParse(valido).success).toBe(true);
  });

  it('rechaza contraseñas distintas', () => {
    const result = restablecerSchema.safeParse({ ...valido, confirmacion: 'otra-1234567' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['confirmacion']);
  });

  it('rechaza una contraseña de 11 caracteres', () => {
    const resultado = restablecerSchema.safeParse({
      password: 'nuevaclave1',
      confirmacion: 'nuevaclave1',
    });

    expect(resultado.success).toBe(false);
    expect(resultado.error?.issues[0]?.message).toBe('Mínimo 12 caracteres');
  });

  it('acepta exactamente 12 caracteres', () => {
    expect(restablecerSchema.safeParse({ password: 'abcdef123456', confirmacion: 'abcdef123456' }).success).toBe(true);
  });
});
