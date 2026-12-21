import type { AuthError } from '@supabase/supabase-js';
import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { ZodError } from 'zod';

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'TOO_MANY_REQUESTS'
  | 'ORIGIN_NOT_ALLOWED'
  | 'NOT_FOUND'
  | 'INTERNAL_ERROR'
  | 'AUTH_USER_ERROR'
  | 'USUARIO_YA_EXISTE'
  | 'PROFE_YA_EXISTE'
  | 'PASSWORD_DEBIL'
  | 'ALUMNO_NO_ENCONTRADO'
  | 'ALUMNO_INVALIDO'
  | 'SIN_PAGO_VIGENTE'
  | 'RUTINA_NO_DISPONIBLE'
  | 'RUTINA_REQUERIDA'
  | 'ASISTENCIA_ANULADA'
  | 'ASISTENCIA_YA_ANULADA'
  | 'PAGO_NO_ENCONTRADO'
  | 'ASISTENCIA_NO_ENCONTRADO'
  | 'EJERCICIO_NO_ENCONTRADO'
  | 'EJERCICIO_BASE_FIJO'
  | 'EJERCICIO_EN_USO'
  | 'RUTINA_NO_ENCONTRADA'
  | 'RUTINA_INVALIDA'
  | 'NOMBRE_REQUERIDO'
  | 'MURO_NO_ENCONTRADO'
  | 'FOTO_NO_ENCONTRADA'
  | 'FOTO_INVALIDA'
  | 'BOULDER_NO_ENCONTRADO'
  | 'BOULDER_INVALIDO'
  | 'MEDICION_NO_ENCONTRADA'
  | 'MEDICION_TIPO_INVALIDO'
  | 'MEDICION_TIPO_INACTIVO'
  | 'MEDICION_INVALIDA';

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

export function apiErrorDeAuth(authError: AuthError): ApiError {
  switch (authError.code) {
    case 'email_exists':
      return new ApiError(
        409,
        'USUARIO_YA_EXISTE',
        'Ya existe una cuenta con ese email. Si es tuya, borrá esa cuenta desde el panel de Supabase y volvé a intentar',
      );
    case 'weak_password':
      return new ApiError(400, 'PASSWORD_DEBIL', 'La contraseña es muy común. Elegí otra');
    default:
      return new ApiError(500, 'AUTH_USER_ERROR', 'No se pudo crear el usuario en Auth');
  }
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
