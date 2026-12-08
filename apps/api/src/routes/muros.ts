import { Hono } from 'hono';
import { getUserClient } from '../lib/supabase';
import { parseJson, parseParam } from '../lib/validation';
import { requireRole } from '../middleware/requireRole';
import { idParamSchema } from '../schemas/comun';
import { actualizarMuroSchema, crearFotoSchema, crearMuroSchema } from '../schemas/muros';
import {
  actualizarMuro,
  crearFoto,
  crearMuro,
  darDeBajaMuro,
  eliminarFoto,
  getFotos,
  getFotosGaleria,
  getMuro,
  getMuros,
  getMurosResumen,
} from '../services/muros';
import type { ApiBindings } from '../types';

export function murosRoutes() {
  const app = new Hono<ApiBindings>();

  app.get('/', requireRole('profe', 'alumno'), async (c) => {
    const muros = await getMuros(getUserClient(c));

    return c.json(muros);
  });

  app.get('/resumen', requireRole('profe', 'alumno'), async (c) => {
    const muros = await getMurosResumen(getUserClient(c));

    return c.json(muros);
  });

  app.get('/fotos', requireRole('profe', 'alumno'), async (c) => {
    const fotos = await getFotosGaleria(getUserClient(c));

    return c.json(fotos);
  });

  app.delete('/fotos/:fotoId', requireRole('profe'), async (c) => {
    const fotoId = parseParam(c, 'fotoId', idParamSchema);
    await eliminarFoto(getUserClient(c), fotoId);

    return c.body(null, 204);
  });

  app.get('/:id', requireRole('profe', 'alumno'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const muro = await getMuro(getUserClient(c), id);

    return c.json(muro);
  });

  app.post('/', requireRole('profe'), async (c) => {
    const input = await parseJson(c, crearMuroSchema);
    const muro = await crearMuro(getUserClient(c), input);

    return c.json(muro, 201);
  });

  app.patch('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const input = await parseJson(c, actualizarMuroSchema);
    const muro = await actualizarMuro(getUserClient(c), id, input);

    return c.json(muro);
  });

  app.delete('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    await darDeBajaMuro(getUserClient(c), id);

    return c.body(null, 204);
  });

  app.get('/:id/fotos', requireRole('profe', 'alumno'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const fotos = await getFotos(getUserClient(c), id);

    return c.json(fotos);
  });

  app.post('/:id/fotos', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const input = await parseJson(c, crearFotoSchema);
    const foto = await crearFoto(getUserClient(c), id, input);

    return c.json(foto, 201);
  });

  return app;
}
