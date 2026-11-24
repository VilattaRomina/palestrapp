import type { Rol } from '@pale/shared';
import type { MiddlewareHandler } from 'hono';
import { ApiError } from '../lib/errors';
import type { ApiBindings } from '../types';

export function requireRole(...roles: Rol[]): MiddlewareHandler<ApiBindings> {
  return async (c, next) => {
    const auth = c.get('auth');

    if (!auth) {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Falta autenticación');
    }

    if (!roles.includes(auth.rol)) {
      throw new ApiError(403, 'FORBIDDEN', 'El rol no tiene permiso para esta operación');
    }

    await next();
  };
}
