import { Hono } from 'hono';
import { getAuth, verificarAccesoAlumno } from '../lib/acceso';
import { getUserClient } from '../lib/supabase';
import { parseJson, parseParam, parseQuery } from '../lib/validation';
import { requireRole } from '../middleware/requireRole';
import {
  anularAsistenciaSchema,
  asistenciasQuerySchema,
  registrarMiAsistenciaSchema,
} from '../schemas/asistencias';
import { idParamSchema } from '../schemas/comun';
import {
  anularAsistencia,
  getAsistencias,
  registrarMiAsistencia,
} from '../services/asistencias';
import type { ApiBindings } from '../types';

export function asistenciasRoutes() {
  const app = new Hono<ApiBindings>();

  app.post('/mia', requireRole('alumno'), async (c) => {
    const input = await parseJson(c, registrarMiAsistenciaSchema);
    const asistencia = await registrarMiAsistencia(getUserClient(c), input);

    return c.json(asistencia, 201);
  });

  app.get('/', requireRole('profe', 'alumno'), async (c) => {
    const { alumnoId } = parseQuery(c, asistenciasQuerySchema);
    const client = getUserClient(c);
    await verificarAccesoAlumno(client, getAuth(c), alumnoId);

    const asistencias = await getAsistencias(client, alumnoId);

    return c.json(asistencias);
  });

  app.post('/:id/anular', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const input = await parseJson(c, anularAsistenciaSchema);
    const auth = getAuth(c);
    const asistencia = await anularAsistencia(getUserClient(c), id, input, auth.userId);

    return c.json(asistencia);
  });

  return app;
}
