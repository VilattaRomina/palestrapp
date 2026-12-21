import { apiRequest, apiRequestVoid } from './api/client';
import { fichaMedicionesSchema, medicionSchema } from './api/schemas';
import { actualizarMedicionSchema, crearMedicionSchema } from './medicionesSchemas';
import type {
  ActualizarMedicionInput,
  CrearMedicionInput,
  FichaMediciones,
  Medicion,
} from './types';

export function getMediciones(alumnoId: string): Promise<FichaMediciones> {
  const query = encodeURIComponent(alumnoId);
  return apiRequest(`/mediciones?alumnoId=${query}`, fichaMedicionesSchema);
}

export function crearMedicion(input: CrearMedicionInput): Promise<Medicion> {
  const parsed = crearMedicionSchema.parse(input);
  return apiRequest('/mediciones', medicionSchema, { method: 'POST', body: parsed });
}

export function actualizarMedicion(
  id: string,
  input: ActualizarMedicionInput,
): Promise<Medicion> {
  const parsed = actualizarMedicionSchema.parse(input);
  return apiRequest(`/mediciones/${id}`, medicionSchema, { method: 'PATCH', body: parsed });
}

export function eliminarMedicion(id: string): Promise<void> {
  return apiRequestVoid(`/mediciones/${id}`, { method: 'DELETE' });
}
