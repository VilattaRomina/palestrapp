import { apiRequest, apiRequestVoid } from './api/client';
import { asistenciaSchema, asistenciasSchema } from './api/schemas';
import { registrarAsistenciaFormSchema } from './asistenciaSchemas';
import type { Asistencia, RegistrarAsistenciaInput } from './types';

export function getAsistencias(alumnoId: string): Promise<Asistencia[]> {
  const query = encodeURIComponent(alumnoId);
  return apiRequest(`/asistencias?alumnoId=${query}`, asistenciasSchema);
}

export function registrarAsistencia(input: RegistrarAsistenciaInput): Promise<Asistencia> {
  registrarAsistenciaFormSchema.parse({ fecha: input.fecha });
  return apiRequest('/asistencias', asistenciaSchema, { method: 'POST', body: input });
}

export function eliminarAsistencia(id: string): Promise<void> {
  return apiRequestVoid(`/asistencias/${id}`, { method: 'DELETE' });
}
