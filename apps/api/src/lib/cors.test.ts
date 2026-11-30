import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { apiCors } from './cors';
import { onError } from './errors';
import type { ApiBindings } from '../types';

const origen = 'https://app.example.com';

function appConCors() {
  const app = new Hono<ApiBindings>();

  app.onError(onError);
  app.use('*', ...apiCors(origen));
  app.get('/', (c) => c.text('ok'));

  return app;
}

describe('apiCors', () => {
  it('acepta el origen configurado', async () => {
    const respuesta = await appConCors().request('/', {
      headers: { Origin: origen },
    });

    expect(respuesta.status).toBe(200);
    expect(respuesta.headers.get('access-control-allow-origin')).toBe(origen);
  });

  it('rechaza otros orígenes', async () => {
    const respuesta = await appConCors().request('/', {
      headers: { Origin: 'https://otro.example.com' },
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'ORIGIN_NOT_ALLOWED' } });
  });

  it('permite preflight de los métodos de la API', async () => {
    const metodos = ['GET', 'POST', 'PATCH', 'DELETE'];

    for (const metodo of metodos) {
      const respuesta = await appConCors().request('/', {
        method: 'OPTIONS',
        headers: {
          Origin: origen,
          'Access-Control-Request-Method': metodo,
        },
      });

      expect(respuesta.headers.get('access-control-allow-methods')).toContain(metodo);
    }
  });
});
