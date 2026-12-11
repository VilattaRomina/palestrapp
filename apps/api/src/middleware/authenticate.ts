import type { MiddlewareHandler } from 'hono';
import { ApiError } from '../lib/errors';
import { createUserClient, type AdminClient } from '../lib/supabase';
import type { JwtVerifier } from '../lib/jwt';
import type { ApiBindings, AuthContext, Env } from '../types';

interface Dependencies {
  verifyJwt: JwtVerifier;
  admin: AdminClient;
  env: Env;
}

export function authenticate({ verifyJwt, admin, env }: Dependencies): MiddlewareHandler<ApiBindings> {
  return async (c, next) => {
    const authorization = c.req.header('Authorization');
    const token = authorization?.match(/^Bearer (.+)$/)?.[1];

    if (!token) {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Falta el token de acceso');
    }

    const claims = await verifyJwt(token);

    const { data, error } = await admin
      .from('usuario')
      .select('rol, email')
      .eq('id', claims.sub)
      .maybeSingle();

    if (error) {
      throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cargar el usuario');
    }

    if (!data || (data.rol !== 'profe' && data.rol !== 'alumno')) {
      throw new ApiError(403, 'FORBIDDEN', 'El usuario no tiene un rol válido');
    }

    if (data.rol === 'alumno') {
      const { data: alumno, error: alumnoError } = await admin
        .from('alumno')
        .select('activo')
        .eq('usuario_id', claims.sub)
        .maybeSingle();

      if (alumnoError) {
        throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo verificar el acceso del alumno');
      }

      if (!alumno?.activo) {
        throw new ApiError(403, 'FORBIDDEN', 'El alumno no está activo');
      }
    }

    const auth: AuthContext = {
      userId: claims.sub,
      email: data.email,
      rol: data.rol,
    };

    c.set('auth', auth);
    c.set('user', createUserClient(env, token));
    await next();
  };
}
