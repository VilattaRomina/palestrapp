import type { MiddlewareHandler } from 'hono';
import { cors } from 'hono/cors';
import type { ApiBindings } from '../types';
import { ApiError } from './errors';

/**
 * Matchea un Origin contra una entrada permitida. La entrada puede ser una
 * URL exacta o un patrón `https://*.dominio`, que matchea cualquier
 * subdominio (el dominio apex no lo cubre el wildcard).
 */
export function coincideOrigen(origin: string, permitido: string): boolean {
  const patron = permitido.match(/^(https?):\/\/\*\.(.+)$/);

  if (!patron) {
    return origin === permitido;
  }

  const [, protocolo, dominio] = patron;

  if (!protocolo || !dominio) {
    return false;
  }

  const etiquetas = dominio.split('.');

  if (etiquetas.length < 3 || !etiquetas.every((etiqueta) => etiqueta.length > 0)) {
    return false;
  }

  try {
    const url = new URL(origin);

    return (
      url.protocol === `${protocolo}:` &&
      url.hostname.endsWith(`.${dominio}`) &&
      url.hostname.length > dominio.length + 1
    );
  } catch {
    return false;
  }
}

export function apiCors(allowedOrigins: string[]): MiddlewareHandler<ApiBindings>[] {
  return [
    async (c, next) => {
      const origin = c.req.header('Origin');

      if (origin && !allowedOrigins.some((permitido) => coincideOrigen(origin, permitido))) {
        throw new ApiError(403, 'ORIGIN_NOT_ALLOWED', 'Origen no permitido');
      }

      await next();
    },
    cors({
      origin: (origin) =>
        allowedOrigins.some((permitido) => coincideOrigen(origin, permitido)) ? origin : null,
      allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowHeaders: ['Authorization', 'Content-Type'],
      maxAge: 600,
    }),
  ];
}
