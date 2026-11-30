import { Hono } from 'hono';
import { getAuth, verificarAccesoAlumno } from '../lib/acceso';
import { getUserClient, type AdminClient } from '../lib/supabase';
import { parseJson, parseParam, parseQuery } from '../lib/validation';
import { requireRole } from '../middleware/requireRole';
import {
  asistenciasQuerySchema,
  registrarAsistenciaSchema,
} from '../schemas/asistencias';
import { idParamSchema } from '../schemas/comun';
import {
  eliminarAsistencia,
  getAsistencias,
  registrarAsistencia,
} from '../services/asistencias';
import type { ApiBindings } from '../types';

export function asistenciasRoutes(admin: AdminClient) {
  const app = new Hono<ApiBindings>();

  app.post('/', requireRole('profe'), async (c) => {
    const input = await parseJson(c, registrarAsistenciaSchema);
    const asistencia = await registrarAsistencia(admin, input);

    return c.json(asistencia, 201);
  });

  app.get('/', requireRole('profe', 'alumno'), async (c) => {
    const { alumnoId } = parseQuery(c, asistenciasQuerySchema);
    const client = getUserClient(c);
    await verificarAccesoAlumno(client, getAuth(c), alumnoId);

    const asistencias = await getAsistencias(client, alumnoId);

    return c.json(asistencias);
  });

  app.delete('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    await eliminarAsistencia(getUserClient(c), id);

    return c.body(null, 204);
  });

  return app;
}
