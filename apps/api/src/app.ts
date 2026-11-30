import { Hono } from 'hono';
import { apiCors } from './lib/cors';
import { notFoundHandler, onError } from './lib/errors';
import type { AdminClient } from './lib/supabase';
import type { JwtVerifier } from './lib/jwt';
import { authenticate } from './middleware/authenticate';
import { alumnosRoutes } from './routes/alumnos';
import { asistenciasRoutes } from './routes/asistencias';
import { pagosRoutes } from './routes/pagos';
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
  app.use('*', authenticate({ verifyJwt, admin, env }));
  app.route('/alumnos', alumnosRoutes(admin));
  app.route('/pagos', pagosRoutes());
  app.route('/asistencias', asistenciasRoutes(admin));

  return app;
}
