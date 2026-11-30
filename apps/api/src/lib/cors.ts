import type { MiddlewareHandler } from 'hono';
import { cors } from 'hono/cors';
import type { ApiBindings } from '../types';
import { ApiError } from './errors';

export function apiCors(allowedOrigin: string): MiddlewareHandler<ApiBindings>[] {
  return [
    async (c, next) => {
      const origin = c.req.header('Origin');

      if (origin && origin !== allowedOrigin) {
        throw new ApiError(403, 'ORIGIN_NOT_ALLOWED', 'Origen no permitido');
      }

      await next();
    },
    cors({
      origin: (origin) => (origin === allowedOrigin ? origin : null),
      allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowHeaders: ['Authorization', 'Content-Type'],
      maxAge: 600,
    }),
  ];
}
