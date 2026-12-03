import { describe, expect, it } from 'vitest';
import { parseEnv } from './env';

const base = {
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role',
  SUPABASE_ANON_KEY: 'anon-key',
  FRONTEND_URL: 'https://app.example.com',
  INVITACION_ENVIA_EMAIL: 'false' as const,
};

describe('parseEnv', () => {
  it('acepta un solo origen exacto', () => {
    const env = parseEnv({ ...base, CORS_ORIGIN: 'https://app.example.com' });

    expect(env.CORS_ORIGIN).toEqual(['https://app.example.com']);
  });

  it('separa una lista por comas y recorta espacios', () => {
    const env = parseEnv({
      ...base,
      CORS_ORIGIN: ' https://app.example.com , https://preview.example.com ',
    });

    expect(env.CORS_ORIGIN).toEqual(['https://app.example.com', 'https://preview.example.com']);
  });

  it('acepta un patrón de subdominio', () => {
    const env = parseEnv({ ...base, CORS_ORIGIN: 'https://*.example.pages.dev' });

    expect(env.CORS_ORIGIN).toEqual(['https://*.example.pages.dev']);
  });

  it('acepta orígenes http (desarrollo local)', () => {
    const env = parseEnv({ ...base, CORS_ORIGIN: 'http://localhost:5175' });

    expect(env.CORS_ORIGIN).toEqual(['http://localhost:5175']);
  });

  it('rechaza CORS_ORIGIN vacío', () => {
    expect(() => parseEnv({ ...base, CORS_ORIGIN: '' })).toThrow();
    expect(() => parseEnv({ ...base, CORS_ORIGIN: '  ,  ' })).toThrow();
  });

  it('rechaza una entrada que no es un origen', () => {
    expect(() => parseEnv({ ...base, CORS_ORIGIN: 'https://app.example.com/path' })).toThrow();
    expect(() => parseEnv({ ...base, CORS_ORIGIN: 'no-es-un-url' })).toThrow();
    expect(() => parseEnv({ ...base, CORS_ORIGIN: 'https://*.' })).toThrow();
  });

  it('rechaza una lista con al menos una entrada inválida', () => {
    expect(() =>
      parseEnv({ ...base, CORS_ORIGIN: 'https://app.example.com, banana' }),
    ).toThrow();
  });

  it('usa INVITACION_ENVIA_EMAIL por defecto en false', () => {
    const env = parseEnv({ ...base, CORS_ORIGIN: 'https://app.example.com' });

    expect(env.INVITACION_ENVIA_EMAIL).toBe('false');
  });
});
