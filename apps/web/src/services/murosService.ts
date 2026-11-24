import { notImplemented } from './notImplemented';
import type { CrearMuroInput, Muro, MuroFoto } from './types';

export function getMuros(): Promise<Muro[]> {
  return notImplemented('murosService', 'getMuros');
}

export function guardarMuro(input: CrearMuroInput): Promise<Muro> {
  return notImplemented('murosService', 'guardarMuro', input);
}

export function subirFoto(muroId: string, archivo: File): Promise<MuroFoto> {
  return notImplemented('murosService', 'subirFoto', muroId, archivo);
}

export function getFotos(muroId: string): Promise<MuroFoto[]> {
  return notImplemented('murosService', 'getFotos', muroId);
}
