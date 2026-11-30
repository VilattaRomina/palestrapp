import { Hono } from 'hono';
import { getAuth, verificarAccesoAlumno } from '../lib/acceso';
import { getUserClient } from '../lib/supabase';
import { parseJson, parseParam, parseQuery } from '../lib/validation';
import { requireRole } from '../middleware/requireRole';
import { idParamSchema } from '../schemas/comun';
import {
  actualizarPagoSchema,
  pagosQuerySchema,
  registrarPagoSchema,
} from '../schemas/pagos';
import { actualizarPago, eliminarPago, getPagos, registrarPago } from '../services/pagos';
import type { ApiBindings } from '../types';

export function pagosRoutes() {
  const app = new Hono<ApiBindings>();

  app.get('/', requireRole('profe', 'alumno'), async (c) => {
    const { alumnoId } = parseQuery(c, pagosQuerySchema);
    const client = getUserClient(c);
    await verificarAccesoAlumno(client, getAuth(c), alumnoId);

    const pagos = await getPagos(client, alumnoId);

    return c.json(pagos);
  });

  app.post('/', requireRole('profe'), async (c) => {
    const input = await parseJson(c, registrarPagoSchema);
    const pago = await registrarPago(getUserClient(c), input);

    return c.json(pago, 201);
  });

  app.patch('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    const input = await parseJson(c, actualizarPagoSchema);
    const pago = await actualizarPago(getUserClient(c), id, input);

    return c.json(pago);
  });

  app.delete('/:id', requireRole('profe'), async (c) => {
    const id = parseParam(c, 'id', idParamSchema);
    await eliminarPago(getUserClient(c), id);

    return c.body(null, 204);
  });

  return app;
}
