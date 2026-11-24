import { Hono } from 'hono';
import { parseJson } from '../lib/validation';
import type { AdminClient } from '../lib/supabase';
import { requireRole } from '../middleware/requireRole';
import { registrarAsistenciaSchema } from '../schemas/asistencias';
import { registrarAsistencia } from '../services/asistencias';
import type { ApiBindings } from '../types';

export function asistenciasRoutes(admin: AdminClient) {
  const app = new Hono<ApiBindings>();

  app.post('/', requireRole('profe'), async (c) => {
    const input = await parseJson(c, registrarAsistenciaSchema);
    const asistencia = await registrarAsistencia(admin, input);

    return c.json(asistencia, 201);
  });

  return app;
}
