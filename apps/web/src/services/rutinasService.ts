import { apiRequest, apiRequestVoid } from './api/client';
import { ApiRequestError } from './api/errors';
import {
  alumnosOpcionSchema,
  rutinaDetalleSchema,
  rutinaSchema,
  rutinasEjerciciosSchema,
  rutinasConAlumnoSchema,
  rutinasResumenSchema,
} from './api/schemas';
import { guardarRutinaSchema } from './rutinasSchemas';
import type {
  AlumnoOpcion,
  GuardarRutinaInput,
  Rutina,
  RutinaConAlumno,
  RutinaDetalle,
  RutinaEjercicio,
  RutinaResumen,
} from './types';

function esNoEncontrado(error: unknown): boolean {
  return error instanceof ApiRequestError && error.status === 404;
}

export function getAlumnosParaAsignar(): Promise<AlumnoOpcion[]> {
  return apiRequest('/rutinas/alumnos-para-asignar', alumnosOpcionSchema);
}

export function getRutinas(alumnoId: string): Promise<RutinaResumen[]> {
  const query = encodeURIComponent(alumnoId);
  return apiRequest(`/rutinas?alumnoId=${query}`, rutinasResumenSchema);
}

export function getRutinasConAlumno(): Promise<RutinaConAlumno[]> {
  return apiRequest('/rutinas/con-alumno', rutinasConAlumnoSchema);
}

export async function getRutina(id: string): Promise<Rutina | null> {
  try {
    return await apiRequest(`/rutinas/${id}`, rutinaSchema);
  } catch (error) {
    if (esNoEncontrado(error)) {
      return null;
    }

    throw error;
  }
}

export function getRutinaEjercicios(rutinaId: string): Promise<RutinaEjercicio[]> {
  return apiRequest(`/rutinas/${rutinaId}/ejercicios`, rutinasEjerciciosSchema);
}

export async function getRutinaActivaAlumno(
  alumnoId: string,
): Promise<RutinaDetalle | null> {
  const query = encodeURIComponent(alumnoId);

  try {
    return await apiRequest(`/rutinas/activa?alumnoId=${query}`, rutinaDetalleSchema);
  } catch (error) {
    if (esNoEncontrado(error)) {
      return null;
    }

    throw error;
  }
}

export function getRutinaDetalle(id: string): Promise<RutinaDetalle> {
  return apiRequest(`/rutinas/${id}/detalle`, rutinaDetalleSchema);
}

export function guardarRutina(input: GuardarRutinaInput): Promise<Rutina> {
  const parsed = guardarRutinaSchema.parse(input);
  return apiRequest('/rutinas', rutinaSchema, { method: 'POST', body: parsed });
}

export function duplicarRutina(
  id: string,
  input: { alumnoId: string },
): Promise<Rutina> {
  return apiRequest(`/rutinas/${id}/duplicar`, rutinaSchema, {
    method: 'POST',
    body: input,
  });
}

export function eliminarRutina(id: string): Promise<void> {
  return apiRequestVoid(`/rutinas/${id}`, { method: 'DELETE' });
}

export function actualizarRutinaActiva(id: string, activa: boolean): Promise<Rutina> {
  return apiRequest(`/rutinas/${id}`, rutinaSchema, {
    method: 'PATCH',
    body: { activa },
  });
}

export function asignarRutina(
  alumnoId: string,
  rutinaId: string,
): Promise<Rutina> {
  return apiRequest(`/rutinas/${rutinaId}/asignar`, rutinaSchema, {
    method: 'POST',
    body: { alumnoId },
  });
}
