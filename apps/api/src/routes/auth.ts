import { Hono } from 'hono';
import { ApiError } from '../lib/errors';
import { parseJson } from '../lib/validation';
import type { AdminClient } from '../lib/supabase';
import { crearProfeSchema } from '../schemas/auth';
import { crearProfeInicial, hayProfe } from '../services/auth';
import type { ApiBindings, Env } from '../types';

function claveRateLimit(c: { req: { header: (name: string) => string | undefined } }): string {
  const forwarded = c.req.header('X-Forwarded-For')?.split(',')[0]?.trim();
  const ip = c.req.header('CF-Connecting-IP') ?? forwarded ?? 'desconocida';

  return `auth:${ip}`;
}

export function authRoutes(admin: AdminClient, env: Env) {
  const app = new Hono<ApiBindings>();

  app.use('/profe', async (c, next) => {
    if (env.AUTH_RATE_LIMITER) {
      const resultado = await env.AUTH_RATE_LIMITER.limit({ key: claveRateLimit(c) });

      if (!resultado.success) {
        throw new ApiError(
          429,
          'TOO_MANY_REQUESTS',
          'Demasiados intentos. Probá de nuevo en un minuto',
        );
      }
    }

    await next();
  });

  app.get('/setup', async (c) => {
    return c.json({ hayProfe: await hayProfe(admin) });
  });

  app.post('/profe', async (c) => {
    const input = await parseJson(c, crearProfeSchema);
    const usuario = await crearProfeInicial(admin, input);

    return c.json(usuario, 201);
  });

  return app;
}
