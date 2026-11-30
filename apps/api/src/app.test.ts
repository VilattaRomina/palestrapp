import type { Rol } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from './app';
import type { JwtVerifier } from './lib/jwt';
import type { AdminClient } from './lib/supabase';
import type { Env } from './types';

const userId = '7d2f8b3a-0c4e-4e51-9d2a-6f1b8c3e4a55';
const otroUsuarioId = '22222222-2222-4222-8222-222222222222';
const origen = 'https://app.example.com';

const env: Env = {
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role',
  SUPABASE_ANON_KEY: 'anon-key',
  CORS_ORIGIN: origen,
};

function crearApp(rol: Rol) {
  const verifyJwt: JwtVerifier = vi.fn(() => Promise.resolve({ sub: userId }));
  const maybeSingle = vi.fn().mockResolvedValue({
    data: { rol, email: `${rol}@example.com` },
    error: null,
  });
  const eq = vi.fn(() => ({ maybeSingle }));
  const from = vi.fn(() => ({ select: () => ({ eq }) }));
  const admin = { from } as unknown as AdminClient;

  return createApp({ env, verifyJwt, admin });
}

function headers(token?: string) {
  return {
    Origin: origen,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

describe('rutas de la API', () => {
  it('rechaza una request sin token', async () => {
    const respuesta = await crearApp('profe').request('/pagos', { headers: headers() });

    expect(respuesta.status).toBe(401);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'UNAUTHENTICATED' } });
  });

  it('valida el query antes de consultar los pagos', async () => {
    const respuesta = await crearApp('profe').request('/pagos?alumnoId=invalido', {
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('impide que un alumno borre pagos', async () => {
    const respuesta = await crearApp('alumno').request('/pagos/id', {
      method: 'DELETE',
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('impide que un alumno consulte el estado de otro usuario', async () => {
    const respuesta = await crearApp('alumno').request(
      `/alumnos/estado?usuarioId=${otroUsuarioId}`,
      { headers: headers('token') },
    );

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('impide que un alumno liste ejercicios', async () => {
    const respuesta = await crearApp('alumno').request('/ejercicios', {
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('valida el cuerpo al guardar una rutina', async () => {
    const respuesta = await crearApp('profe').request('/rutinas', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ alumnoId: 'invalido', nombre: '', ejercicios: [] }),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('valida el query de rutinas por alumno', async () => {
    const respuesta = await crearApp('profe').request('/rutinas?alumnoId=invalido', {
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('impide que un alumno duplique rutinas', async () => {
    const respuesta = await crearApp('alumno').request('/rutinas/id/duplicar', {
      method: 'POST',
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('impide que un alumno cree muros', async () => {
    const respuesta = await crearApp('alumno').request('/muros', {
      method: 'POST',
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('valida el cuerpo al crear un muro', async () => {
    const respuesta = await crearApp('profe').request('/muros', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: '' }),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('impide que un alumno elimine fotos de muros', async () => {
    const respuesta = await crearApp('alumno').request('/muros/fotos/id', {
      method: 'DELETE',
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('impide que un alumno cree boulders', async () => {
    const respuesta = await crearApp('alumno').request('/boulders', {
      method: 'POST',
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('valida el cuerpo al guardar un boulder', async () => {
    const respuesta = await crearApp('profe').request('/boulders', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ muroFotoId: 'invalido', nombre: '', grado: '9z', marcadores: [] }),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('valida el query de boulders por foto', async () => {
    const respuesta = await crearApp('profe').request('/boulders?muroFotoId=invalido', {
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });
});
