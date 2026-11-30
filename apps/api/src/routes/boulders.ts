import { Hono } from 'hono';
import { getUserClient } from '../lib/supabase';
import { parseJson, parseParam, parseQuery } from '../lib/validation';
import { requireRole } from '../middleware/requireRole';
import { idParamSchema } from '../schemas/comun';
import { bouldersQuerySchema, guardarBoulderSchema } from '../schemas/boulders';
import { eliminarBoulder, getBoulders, guardarBoulder } from '../services/boulders';
import type { ApiBindings } from '../types';

export function bouldersRoutes() {
  const app = new Hono<ApiBindings>();

  app.get('/', requireRole('profe', 'alumno'), async (c) => {
    const { muroFotoId } = parseQuery(c, bouldersQuerySchema);
    const boulders = await getBoulders(getUserClient(c), muroFotoId);

    return c.json(boulders);
  });

  app.post('/', requireRole('profe'), async (c) => {
    const input = await parseJson(c, guardarBoulderSchema);
    const boulder = await guardarBoulder(getUserClient(c), input);

    return c.json(boulder, 201);
  });

  app.patch('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const input = await parseJson(c, guardarBoulderSchema);
    const boulder = await guardarBoulder(getUserClient(c), input, id);

    return c.json(boulder);
  });

  app.delete('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    await eliminarBoulder(getUserClient(c), id);

    return c.body(null, 204);
  });

  return app;
}
