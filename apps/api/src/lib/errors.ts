import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { ZodError } from 'zod';

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'ORIGIN_NOT_ALLOWED'
  | 'NOT_FOUND'
  | 'INTERNAL_ERROR'
  | 'AUTH_USER_ERROR'
  | 'USUARIO_YA_EXISTE'
  | 'ALUMNO_NO_ENCONTRADO'
  | 'SIN_PAGO_VIGENTE'
  | 'FECHA_FUERA_DEL_PERIODO'
  | 'SIN_CLASES_DISPONIBLES'
  | 'ASISTENCIA_DUPLICADA'
  | 'PAGO_NO_ENCONTRADO'
  | 'ASISTENCIA_NO_ENCONTRADO'
  | 'EJERCICIO_NO_ENCONTRADO'
  | 'RUTINA_NO_ENCONTRADA'
  | 'RUTINA_INVALIDA'
  | 'NOMBRE_REQUERIDO'
  | 'MURO_NO_ENCONTRADO'
  | 'FOTO_NO_ENCONTRADA'
  | 'FOTO_INVALIDA'
  | 'BOULDER_NO_ENCONTRADO'
  | 'BOULDER_INVALIDO';

export interface ErrorDetail {
  path: string;
  message: string;
}

export interface ErrorBody {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: ErrorDetail[];
  };
}

export class ApiError extends Error {
  constructor(
    readonly status: ContentfulStatusCode,
    readonly code: ApiErrorCode,
    message: string,
    readonly details?: ErrorDetail[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function errorBody(error: ApiError): ErrorBody {
  return {
    error: {
      code: error.code,
      message: error.message,
      ...(error.details ? { details: error.details } : {}),
    },
  };
}

export function notFoundHandler(c: Context): Response {
  const error = new ApiError(404, 'NOT_FOUND', 'Recurso no encontrado');

  return c.json(errorBody(error), error.status);
}

export function onError(error: Error, c: Context): Response {
  if (error instanceof ApiError) {
    return c.json(errorBody(error), error.status);
  }

  if (error instanceof ZodError) {
    const apiError = new ApiError(400, 'VALIDATION_ERROR', 'Datos inválidos');
    return c.json(errorBody(apiError), apiError.status);
  }

  const apiError = new ApiError(500, 'INTERNAL_ERROR', 'Error interno');
  return c.json(errorBody(apiError), apiError.status);
}
