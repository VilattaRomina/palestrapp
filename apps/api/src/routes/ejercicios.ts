import { Hono } from 'hono';
import { getUserClient } from '../lib/supabase';
import { parseJson, parseParam } from '../lib/validation';
import { requireRole } from '../middleware/requireRole';
import { idParamSchema } from '../schemas/comun';
import {
  actualizarEjercicioSchema,
  crearEjercicioSchema,
} from '../schemas/ejercicios';
import {
  actualizarEjercicio,
  archivarEjercicio,
  crearEjercicio,
  duplicarEjercicio,
  eliminarEjercicio,
  getEjercicios,
} from '../services/ejercicios';
import type { ApiBindings } from '../types';

export function ejerciciosRoutes() {
  const app = new Hono<ApiBindings>();

  app.get('/', requireRole('profe'), async (c) => {
    const ejercicios = await getEjercicios(getUserClient(c));

    return c.json(ejercicios);
  });

  app.post('/', requireRole('profe'), async (c) => {
    const input = await parseJson(c, crearEjercicioSchema);
    const ejercicio = await crearEjercicio(getUserClient(c), input);

    return c.json(ejercicio, 201);
  });

  app.post('/:id/duplicar', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const ejercicio = await duplicarEjercicio(getUserClient(c), id);

    return c.json(ejercicio, 201);
  });

  app.patch('/:id/archivar', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const ejercicio = await archivarEjercicio(getUserClient(c), id);

    return c.json(ejercicio);
  });

  app.patch('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const input = await parseJson(c, actualizarEjercicioSchema);
    const ejercicio = await actualizarEjercicio(getUserClient(c), id, input);

    return c.json(ejercicio);
  });

  app.delete('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    await eliminarEjercicio(getUserClient(c), id);

    return c.body(null, 204);
  });

  return app;
}
