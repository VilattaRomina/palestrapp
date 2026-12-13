import { apiRequest, apiRequestVoid } from './api/client';
import { ejercicioSchema, ejerciciosSchema } from './api/schemas';
import { actualizarEjercicioSchema, crearEjercicioSchema } from './rutinasSchemas';
import type {
  ActualizarEjercicioInput,
  CrearEjercicioInput,
  Ejercicio,
} from './types';

export function getEjercicios(): Promise<Ejercicio[]> {
  return apiRequest('/ejercicios', ejerciciosSchema);
}

export function crearEjercicio(input: CrearEjercicioInput): Promise<Ejercicio> {
  const parsed = crearEjercicioSchema.parse(input);
  return apiRequest('/ejercicios', ejercicioSchema, { method: 'POST', body: parsed });
}

export function actualizarEjercicio(
  id: string,
  input: ActualizarEjercicioInput,
): Promise<Ejercicio> {
  const parsed = actualizarEjercicioSchema.parse(input);
  return apiRequest(`/ejercicios/${id}`, ejercicioSchema, {
    method: 'PATCH',
    body: parsed,
  });
}

export function archivarEjercicio(id: string): Promise<Ejercicio> {
  return apiRequest(`/ejercicios/${id}/archivar`, ejercicioSchema, { method: 'PATCH' });
}

export function duplicarEjercicio(id: string): Promise<Ejercicio> {
  return apiRequest(`/ejercicios/${id}/duplicar`, ejercicioSchema, { method: 'POST' });
}

export function eliminarEjercicio(id: string): Promise<void> {
  return apiRequestVoid(`/ejercicios/${id}`, { method: 'DELETE' });
}
