import { ApiRequestError } from '@/services/api/errors';

export function mensajeError(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado';
}

export function esRutinaActivaExistente(error: unknown): boolean {
  return (
    error instanceof ApiRequestError && error.code === 'RUTINA_ACTIVA_EXISTENTE'
  );
}
