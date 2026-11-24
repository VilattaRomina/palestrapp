import { apiRequest } from './api/client';
import { alumnoSchema } from './api/schemas';
import { notImplemented } from './notImplemented';
import type { ActualizarAlumnoInput, Alumno, CrearAlumnoInput } from './types';

export function getAlumnos(): Promise<Alumno[]> {
  return notImplemented('alumnosService', 'getAlumnos');
}

export function getAlumno(id: string): Promise<Alumno | null> {
  return notImplemented('alumnosService', 'getAlumno', id);
}

export function crearAlumno(input: CrearAlumnoInput): Promise<Alumno> {
  return apiRequest('/alumnos', alumnoSchema, { method: 'POST', body: input });
}

export function actualizarAlumno(id: string, input: ActualizarAlumnoInput): Promise<Alumno> {
  return notImplemented('alumnosService', 'actualizarAlumno', id, input);
}

export function darDeBajaAlumno(id: string): Promise<void> {
  return notImplemented('alumnosService', 'darDeBajaAlumno', id);
}
