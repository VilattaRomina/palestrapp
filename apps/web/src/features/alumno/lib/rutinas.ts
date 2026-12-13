import { ApiRequestError } from '@/services/api/errors';
import type { RutinaResumen } from '@/services/types';

export type VistaRutinasAlumno =
  | { tipo: 'vacio' }
  | { tipo: 'unica'; rutina: RutinaResumen }
  | { tipo: 'lista'; rutinas: RutinaResumen[] };

export function vistaRutinas(rutinas: RutinaResumen[]): VistaRutinasAlumno {
  if (rutinas.length === 0) {
    return { tipo: 'vacio' };
  }

  const [primera] = rutinas;

  if (rutinas.length === 1 && primera) {
    return { tipo: 'unica', rutina: primera };
  }

  return { tipo: 'lista', rutinas };
}

export function esRutinaNoEncontrada(error: unknown): boolean {
  return error instanceof ApiRequestError && error.status === 404;
}
