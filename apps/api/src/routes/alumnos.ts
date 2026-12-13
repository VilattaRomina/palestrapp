import { Hono } from 'hono';
import { getAuth, verificarAccesoUsuario } from '../lib/acceso';
import { getUserClient, type AdminClient } from '../lib/supabase';
import { parseJson, parseParam, parseQuery } from '../lib/validation';
import { requireRole } from '../middleware/requireRole';
import {
  actualizarAlumnoSchema,
  crearAlumnoSchema,
  estadoAlumnoQuerySchema,
} from '../schemas/alumnos';
import { idParamSchema } from '../schemas/comun';
import {
  actualizarAlumno,
  crearAlumno,
  darDeBajaAlumno,
  getAlumno,
  getAlumnoEstadoPorUsuario,
  getAlumnos,
  opcionesDesdeEnv,
  regenerarInvitacion,
} from '../services/alumnos';
import type { ApiBindings, Env } from '../types';

export function alumnosRoutes(admin: AdminClient, env: Env) {
  const app = new Hono<ApiBindings>();

  app.post('/', requireRole('profe'), async (c) => {
    const input = await parseJson(c, crearAlumnoSchema);
    const resultado = await crearAlumno(admin, input, opcionesDesdeEnv(env));

    return c.json(resultado, 201);
  });

  app.get('/', requireRole('profe'), async (c) => {
    const alumnos = await getAlumnos(getUserClient(c));

    return c.json(alumnos);
  });

  app.get('/estado', requireRole('profe', 'alumno'), async (c) => {
    const { usuarioId } = parseQuery(c, estadoAlumnoQuerySchema);
    verificarAccesoUsuario(getAuth(c), usuarioId);

    const estado = await getAlumnoEstadoPorUsuario(getUserClient(c), usuarioId);

    return c.json(estado);
  });

  app.post('/:id/invitacion', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const resultado = await regenerarInvitacion(admin, id, opcionesDesdeEnv(env));

    return c.json(resultado);
  });

  app.get('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const alumno = await getAlumno(getUserClient(c), id);

    return c.json(alumno);
  });

  app.patch('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const input = await parseJson(c, actualizarAlumnoSchema);
    const alumno = await actualizarAlumno(getUserClient(c), id, input);

    return c.json(alumno);
  });

  app.delete('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    await darDeBajaAlumno(getUserClient(c), id);

    return c.body(null, 204);
  });

  return app;
}
