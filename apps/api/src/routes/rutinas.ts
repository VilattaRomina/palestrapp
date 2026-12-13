import { Hono } from 'hono';
import { getAuth, verificarAccesoAlumno } from '../lib/acceso';
import { getUserClient } from '../lib/supabase';
import { parseJson, parseParam, parseQuery } from '../lib/validation';
import { requireRole } from '../middleware/requireRole';
import { idParamSchema } from '../schemas/comun';
import {
  actualizarRutinaActivaSchema,
  asignarRutinaSchema,
  duplicarRutinaSchema,
  guardarRutinaSchema,
  rutinasQuerySchema,
} from '../schemas/rutinas';
import {
  actualizarRutinaActiva,
  asignarRutina,
  duplicarRutina,
  getAlumnosParaAsignar,
  getRutina,
  getRutinaActivaAlumno,
  getRutinaDetalle,
  getRutinaEjercicios,
  getRutinas,
  getRutinasConAlumno,
  guardarRutina,
  eliminarRutina,
} from '../services/rutinas';
import type { ApiBindings } from '../types';

export function rutinasRoutes() {
  const app = new Hono<ApiBindings>();

  app.get('/alumnos-para-asignar', requireRole('profe'), async (c) => {
    const alumnos = await getAlumnosParaAsignar(getUserClient(c));

    return c.json(alumnos);
  });

  app.get('/con-alumno', requireRole('profe'), async (c) => {
    const rutinas = await getRutinasConAlumno(getUserClient(c));

    return c.json(rutinas);
  });

  app.get('/activa', requireRole('profe', 'alumno'), async (c) => {
    const { alumnoId } = parseQuery(c, rutinasQuerySchema);
    const client = getUserClient(c);
    await verificarAccesoAlumno(client, getAuth(c), alumnoId);

    const detalle = await getRutinaActivaAlumno(client, alumnoId);

    return c.json(detalle);
  });

  app.get('/', requireRole('profe', 'alumno'), async (c) => {
    const { alumnoId } = parseQuery(c, rutinasQuerySchema);
    const client = getUserClient(c);
    await verificarAccesoAlumno(client, getAuth(c), alumnoId);

    const rutinas = await getRutinas(client, alumnoId);

    return c.json(rutinas);
  });

  app.get('/:id/detalle', requireRole('profe', 'alumno'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const detalle = await getRutinaDetalle(getUserClient(c), id);

    return c.json(detalle);
  });

  app.get('/:id/ejercicios', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const ejercicios = await getRutinaEjercicios(getUserClient(c), id);

    return c.json(ejercicios);
  });

  app.get('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const rutina = await getRutina(getUserClient(c), id);

    return c.json(rutina);
  });

  app.post('/', requireRole('profe'), async (c) => {
    const input = await parseJson(c, guardarRutinaSchema);
    const rutina = await guardarRutina(getUserClient(c), input);

    return c.json(rutina, 201);
  });

  app.post('/:id/duplicar', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const input = await parseJson(c, duplicarRutinaSchema);
    const rutina = await duplicarRutina(getUserClient(c), id, input);

    return c.json(rutina, 201);
  });

  app.delete('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    await eliminarRutina(getUserClient(c), id);

    return c.body(null, 204);
  });

  app.patch('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const input = await parseJson(c, actualizarRutinaActivaSchema);
    const rutina = await actualizarRutinaActiva(getUserClient(c), id, input);

    return c.json(rutina);
  });

  app.post('/:id/asignar', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const input = await parseJson(c, asignarRutinaSchema);
    const rutina = await asignarRutina(getUserClient(c), input, id);

    return c.json(rutina, 201);
  });

  return app;
}
