import { Hono } from 'hono';
import { parseJson } from '../lib/validation';
import type { AdminClient } from '../lib/supabase';
import { requireRole } from '../middleware/requireRole';
import { crearAlumnoSchema } from '../schemas/alumnos';
import { crearAlumno } from '../services/alumnos';
import type { ApiBindings } from '../types';

export function alumnosRoutes(admin: AdminClient) {
  const app = new Hono<ApiBindings>();

  app.post('/', requireRole('profe'), async (c) => {
    const input = await parseJson(c, crearAlumnoSchema);
    const alumno = await crearAlumno(admin, input);

    return c.json(alumno, 201);
  });

  return app;
}
