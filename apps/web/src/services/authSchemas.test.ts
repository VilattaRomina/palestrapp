import { describe, expect, it } from 'vitest';
import { loginSchema } from './authSchemas';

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
