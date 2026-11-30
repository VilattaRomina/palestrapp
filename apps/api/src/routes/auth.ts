import { Hono } from 'hono';
import { parseJson } from '../lib/validation';
import type { AdminClient } from '../lib/supabase';
import { crearProfeSchema } from '../schemas/auth';
import { crearProfeInicial, hayProfe } from '../services/auth';
import type { ApiBindings } from '../types';

export function authRoutes(admin: AdminClient) {
  const app = new Hono<ApiBindings>();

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
