import { apiRequest, apiRequestVoid } from './api/client';
import { ApiRequestError } from './api/errors';
import {
  alumnoEstadoSchema,
  alumnosEstadoSchema,
  crearAlumnoResponseSchema,
  regenerarInvitacionResponseSchema,
} from './api/schemas';
import { actualizarAlumnoSchema, crearAlumnoSchema } from './alumnosSchemas';
import type {
  ActualizarAlumnoInput,
  AlumnoEstado,
  AlumnoInvitacion,
  CrearAlumnoInput,
  RegenerarInvitacion,
} from './types';

function esNoEncontrado(error: unknown): boolean {
  return error instanceof ApiRequestError && error.status === 404;
}

export function getAlumnos(): Promise<AlumnoEstado[]> {
  return apiRequest('/alumnos', alumnosEstadoSchema);
}

export async function getAlumno(id: string): Promise<AlumnoEstado | null> {
  try {
    return await apiRequest(`/alumnos/${id}`, alumnoEstadoSchema);
  } catch (error) {
    if (esNoEncontrado(error)) {
      return null;
    }

    throw error;
  }
}

export async function getAlumnoEstadoPorUsuario(
  usuarioId: string,
): Promise<AlumnoEstado | null> {
  const query = encodeURIComponent(usuarioId);

  try {
    return await apiRequest(`/alumnos/estado?usuarioId=${query}`, alumnoEstadoSchema);
  } catch (error) {
    if (esNoEncontrado(error)) {
      return null;
    }

    throw error;
  }
}

export function crearAlumno(input: CrearAlumnoInput): Promise<AlumnoInvitacion> {
  const parsed = crearAlumnoSchema.parse(input);
  return apiRequest('/alumnos', crearAlumnoResponseSchema, { method: 'POST', body: parsed });
}

export function actualizarAlumno(
  id: string,
  input: ActualizarAlumnoInput,
): Promise<AlumnoEstado> {
  const parsed = actualizarAlumnoSchema.parse(input);
  return apiRequest(`/alumnos/${id}`, alumnoEstadoSchema, {
    method: 'PATCH',
    body: parsed,
  });
}

export function regenerarInvitacion(id: string): Promise<RegenerarInvitacion> {
  return apiRequest(`/alumnos/${id}/invitacion`, regenerarInvitacionResponseSchema, {
    method: 'POST',
  });
}

export function darDeBajaAlumno(id: string): Promise<void> {
  return apiRequestVoid(`/alumnos/${id}`, { method: 'DELETE' });
}
