import { Hono } from 'hono';
import { apiCors } from './lib/cors';
import { notFoundHandler, onError } from './lib/errors';
import type { AdminClient } from './lib/supabase';
import type { JwtVerifier } from './lib/jwt';
import { authenticate } from './middleware/authenticate';
import { alumnosRoutes } from './routes/alumnos';
import { asistenciasRoutes } from './routes/asistencias';
import { authRoutes } from './routes/auth';
import { bouldersRoutes } from './routes/boulders';
import { ejerciciosRoutes } from './routes/ejercicios';
import { medicionesRoutes } from './routes/mediciones';
import { murosRoutes } from './routes/muros';
import { pagosRoutes } from './routes/pagos';
import { rutinasRoutes } from './routes/rutinas';
import type { ApiBindings, Env } from './types';

export interface ApiDependencies {
  env: Env;
  verifyJwt: JwtVerifier;
  admin: AdminClient;
}

export function createApp({ env, verifyJwt, admin }: ApiDependencies) {
  const app = new Hono<ApiBindings>();

  app.onError(onError);
  app.notFound(notFoundHandler);
  app.use('*', ...apiCors(env.CORS_ORIGIN));
  app.route('/auth', authRoutes(admin, env));
  app.use('*', authenticate({ verifyJwt, admin, env }));
  app.route('/alumnos', alumnosRoutes(admin, env));
  app.route('/pagos', pagosRoutes());
  app.route('/asistencias', asistenciasRoutes());
  app.route('/ejercicios', ejerciciosRoutes());
  app.route('/mediciones', medicionesRoutes());
  app.route('/rutinas', rutinasRoutes());
  app.route('/muros', murosRoutes());
  app.route('/boulders', bouldersRoutes());

  return app;
}
