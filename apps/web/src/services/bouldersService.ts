import { notImplemented } from './notImplemented';
import type { Boulder, GuardarBoulderInput, Marcador, MarcadorInput } from './types';

export function getBoulders(muroFotoId: string): Promise<Boulder[]> {
  return notImplemented('bouldersService', 'getBoulders', muroFotoId);
}

export function guardarBoulder(input: GuardarBoulderInput): Promise<Boulder> {
  return notImplemented('bouldersService', 'guardarBoulder', input);
}

export function eliminarBoulder(id: string): Promise<void> {
  return notImplemented('bouldersService', 'eliminarBoulder', id);
}

export function guardarMarcadores(
  boulderId: string,
  marcadores: MarcadorInput[],
): Promise<Marcador[]> {
  return notImplemented('bouldersService', 'guardarMarcadores', boulderId, marcadores);
}
