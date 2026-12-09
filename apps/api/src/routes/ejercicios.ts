import { Hono } from 'hono';
import { getUserClient } from '../lib/supabase';
import { requireRole } from '../middleware/requireRole';
import { getEjercicios } from '../services/ejercicios';
import type { ApiBindings } from '../types';

export function ejerciciosRoutes() {
  const app = new Hono<ApiBindings>();

  app.get('/', requireRole('profe'), async (c) => {
    const ejercicios = await getEjercicios(getUserClient(c));

    return c.json(ejercicios);
  });

  return app;
}
