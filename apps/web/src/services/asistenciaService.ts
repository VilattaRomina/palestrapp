import { apiRequest } from './api/client';
import { asistenciaSchema } from './api/schemas';
import { notImplemented } from './notImplemented';
import type { Asistencia, RegistrarAsistenciaInput } from './types';

export function getAsistencias(alumnoId: string): Promise<Asistencia[]> {
  return notImplemented('asistenciaService', 'getAsistencias', alumnoId);
}

export function registrarAsistencia(input: RegistrarAsistenciaInput): Promise<Asistencia> {
  return apiRequest('/asistencias', asistenciaSchema, { method: 'POST', body: input });
}

export function eliminarAsistencia(id: string): Promise<void> {
  return notImplemented('asistenciaService', 'eliminarAsistencia', id);
}
