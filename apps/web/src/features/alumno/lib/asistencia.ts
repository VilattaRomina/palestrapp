import { ApiRequestError } from '@/services/api/errors';

export const MENSAJE_ERROR_CONEXION_ASISTENCIA =
  'No se pudo registrar la asistencia. Revisá tu conexión e intentá de nuevo.';

export function mensajeErrorAsistencia(error: unknown): string {
  if (error instanceof ApiRequestError) {
    return error.code === 'NETWORK_ERROR'
      ? MENSAJE_ERROR_CONEXION_ASISTENCIA
      : error.message;
  }

  return 'No se pudo registrar la asistencia. Intentá de nuevo.';
}
