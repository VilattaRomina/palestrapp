import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { apiCors, coincideOrigen } from './cors';
import { onError } from './errors';
import type { ApiBindings } from '../types';

const origen = 'https://app.example.com';
const otroOrigen = 'https://preview.app.example.com';
const origenes = [origen, otroOrigen, 'https://*.palestrapp.pages.dev'];

function appConCors() {
  const app = new Hono<ApiBindings>();

  app.onError(onError);
  app.use('*', ...apiCors(origenes));
  app.get('/', (c) => c.text('ok'));

  return app;
}

describe('coincideOrigen', () => {
  it('matchea una entrada exacta', () => {
    expect(coincideOrigen('https://app.example.com', 'https://app.example.com')).toBe(true);
    expect(coincideOrigen('https://otro.com', 'https://app.example.com')).toBe(false);
  });

  it('matchea subdominios con el patrón wildcard', () => {
    expect(
      coincideOrigen('https://29b49a9e.palestrapp.pages.dev', 'https://*.palestrapp.pages.dev'),
    ).toBe(true);
    expect(
      coincideOrigen('https://abc.def.palestrapp.pages.dev', 'https://*.palestrapp.pages.dev'),
    ).toBe(true);
  });

  it('no matchea el apex con el patrón wildcard', () => {
    expect(coincideOrigen('https://palestrapp.pages.dev', 'https://*.palestrapp.pages.dev')).toBe(false);
  });

  it('no matchea dominios ajenos con el patrón wildcard', () => {
    expect(coincideOrigen('https://evil.com', 'https://*.palestrapp.pages.dev')).toBe(false);
    expect(coincideOrigen('https://palestrapp.pages.dev.evil.com', 'https://*.palestrapp.pages.dev')).toBe(false);
  });

  it('respeta el protocolo del patrón', () => {
    expect(
      coincideOrigen(
        'http://29b49a9e.palestrapp.pages.dev',
        'https://*.palestrapp.pages.dev',
      ),
    ).toBe(false);
  });

  it('rechaza wildcards amplios sobre dominios públicos compartidos', () => {
    expect(coincideOrigen('https://29b49a9e.pages.dev', 'https://*.pages.dev')).toBe(false);
  });

  it('devuelve false con un Origin que no es una URL', () => {
    expect(coincideOrigen('no-es-url', 'https://*.palestrapp.pages.dev')).toBe(false);
  });
});

describe('apiCors', () => {
  it('acepta cualquier origen de la lista', async () => {
    for (const permitido of [origen, otroOrigen]) {
      const respuesta = await appConCors().request('/', {
        headers: { Origin: permitido },
      });

      expect(respuesta.status).toBe(200);
      expect(respuesta.headers.get('access-control-allow-origin')).toBe(permitido);
    }
  });

  it('acepta subdominios por el patrón wildcard', async () => {
    const respuesta = await appConCors().request('/', {
      headers: { Origin: 'https://29b49a9e.palestrapp.pages.dev' },
    });

    expect(respuesta.status).toBe(200);
    expect(respuesta.headers.get('access-control-allow-origin')).toBe('https://29b49a9e.palestrapp.pages.dev');
  });

  it('rechaza otros orígenes', async () => {
    const respuesta = await appConCors().request('/', {
      headers: { Origin: 'https://evil.com' },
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
