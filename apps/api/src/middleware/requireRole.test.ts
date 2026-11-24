import type { Rol } from '@pale/shared';
import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { onError } from '../lib/errors';
import { requireRole } from './requireRole';
import type { ApiBindings } from '../types';

function appConRol(rol: Rol) {
  const app = new Hono<ApiBindings>();

  app.onError(onError);
  app.use('*', async (c, next) => {
    c.set('auth', {
      userId: 'a2f6c1d0-9b3e-4f27-8c15-7d0e2f3a4b56',
      email: 'usuario@example.com',
      rol,
    });
    await next();
  });
  app.get('/', requireRole('profe'), (c) => c.json({ ok: true }));

  return app;
}

describe('requireRole', () => {
  it('permite el rol esperado', async () => {
    const respuesta = await appConRol('profe').request('/');

    expect(respuesta.status).toBe(200);
  });

  it('rechaza otros roles con FORBIDDEN', async () => {
    const respuesta = await appConRol('alumno').request('/');

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });
});
