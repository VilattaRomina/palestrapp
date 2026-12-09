import { apiRequest } from './api/client';
import { ejerciciosSchema } from './api/schemas';
import type { Ejercicio } from './types';

export function getEjercicios(): Promise<Ejercicio[]> {
  return apiRequest('/ejercicios', ejerciciosSchema);
}
