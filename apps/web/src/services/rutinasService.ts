import { notImplemented } from './notImplemented';
import type { CrearRutinaInput, Rutina, RutinaEjercicio } from './types';

export function getRutinas(alumnoId: string): Promise<Rutina[]> {
  return notImplemented('rutinasService', 'getRutinas', alumnoId);
}

export function getRutinaEjercicios(rutinaId: string): Promise<RutinaEjercicio[]> {
  return notImplemented('rutinasService', 'getRutinaEjercicios', rutinaId);
}

export function guardarRutina(input: CrearRutinaInput): Promise<Rutina> {
  return notImplemented('rutinasService', 'guardarRutina', input);
}

export function duplicarRutina(id: string): Promise<Rutina> {
  return notImplemented('rutinasService', 'duplicarRutina', id);
}

export function asignarRutina(alumnoId: string, rutinaId: string): Promise<void> {
  return notImplemented('rutinasService', 'asignarRutina', alumnoId, rutinaId);
}
