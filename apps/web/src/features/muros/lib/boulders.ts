import { GRADOS, compareGrados, type Grado } from '@pale/shared';

interface BoulderConGrado {
  grado: Grado;
  nombre: string;
}

interface BoulderConVisibilidad {
  visible: boolean;
}

export type EstadoBoulder = 'todos' | 'visible' | 'oculto';

export function gradosDisponibles<T extends { grado: Grado }>(boulders: readonly T[]): Grado[] {
  const presentes = new Set(boulders.map((boulder) => boulder.grado));
  return GRADOS.filter((grado) => presentes.has(grado));
}

export function filtrarBoulders<T extends BoulderConGrado>(
  boulders: readonly T[],
  grado: Grado | 'todos',
): T[] {
  const filtrados =
    grado === 'todos' ? boulders : boulders.filter((boulder) => boulder.grado === grado);

  return [...filtrados].sort(
    (a, b) => compareGrados(a.grado, b.grado) || a.nombre.localeCompare(b.nombre),
  );
}

export function filtrarPorGrado<T extends { grado: Grado }>(
  boulders: readonly T[],
  grado: Grado | 'todos',
): T[] {
  return grado === 'todos' ? [...boulders] : boulders.filter((boulder) => boulder.grado === grado);
}

export function filtrarPorEstado<T extends BoulderConVisibilidad>(
  boulders: readonly T[],
  estado: EstadoBoulder,
): T[] {
  if (estado === 'todos') {
    return [...boulders];
  }

  const esperado = estado === 'visible';

  return boulders.filter((boulder) => boulder.visible === esperado);
}
