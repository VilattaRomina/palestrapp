import { Hono } from 'hono';
import { getAuth, verificarAccesoAlumno } from '../lib/acceso';
import { getUserClient } from '../lib/supabase';
import { parseJson, parseParam, parseQuery } from '../lib/validation';
import { requireRole } from '../middleware/requireRole';
import { idParamSchema } from '../schemas/comun';
import {
  actualizarMedicionSchema,
  crearMedicionSchema,
  medicionesQuerySchema,
} from '../schemas/mediciones';
import {
  actualizarMedicion,
  crearMedicion,
  eliminarMedicion,
  getMediciones,
} from '../services/mediciones';
import type { ApiBindings } from '../types';

export function medicionesRoutes() {
  const app = new Hono<ApiBindings>();

  app.get('/', requireRole('profe', 'alumno'), async (c) => {
    const { alumnoId } = parseQuery(c, medicionesQuerySchema);
    const client = getUserClient(c);
    await verificarAccesoAlumno(client, getAuth(c), alumnoId);

    const ficha = await getMediciones(client, alumnoId);

    return c.json(ficha);
  });

  app.post('/', requireRole('profe'), async (c) => {
    const input = await parseJson(c, crearMedicionSchema);
    const medicion = await crearMedicion(
      getUserClient(c),
      input,
      getAuth(c).userId,
    );

    return c.json(medicion, 201);
  });

  app.patch('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const input = await parseJson(c, actualizarMedicionSchema);
    const medicion = await actualizarMedicion(getUserClient(c), id, input);

    return c.json(medicion);
  });

  app.delete('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    await eliminarMedicion(getUserClient(c), id);

    return c.body(null, 204);
  });

  return app;
}
