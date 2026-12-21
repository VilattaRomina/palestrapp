import { apiRequest } from './api/client';
import { asistenciaSchema, asistenciasSchema } from './api/schemas';
import { anularAsistenciaSchema, registrarMiAsistenciaSchema } from './asistenciaSchemas';
import type {
  AnularAsistenciaInput,
  Asistencia,
  RegistrarMiAsistenciaInput,
} from './types';

export function getAsistencias(alumnoId: string): Promise<Asistencia[]> {
  const query = encodeURIComponent(alumnoId);
  return apiRequest(`/asistencias?alumnoId=${query}`, asistenciasSchema);
}

export function registrarMiAsistencia(
  input: RegistrarMiAsistenciaInput = {},
): Promise<Asistencia> {
  const parsed = registrarMiAsistenciaSchema.parse(input);
  return apiRequest('/asistencias/mia', asistenciaSchema, { method: 'POST', body: parsed });
}

export function anularAsistencia(
  id: string,
  input: AnularAsistenciaInput = {},
): Promise<Asistencia> {
  const parsed = anularAsistenciaSchema.parse(input);
  return apiRequest(`/asistencias/${encodeURIComponent(id)}/anular`, asistenciaSchema, {
    method: 'POST',
    body: parsed,
  });
}
