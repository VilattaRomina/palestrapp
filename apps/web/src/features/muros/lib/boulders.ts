import { GRADOS, compareGrados, type Grado } from '@pale/shared';
import { hoyIso } from '@/lib/fecha';

interface BoulderConGrado {
  grado: Grado;
  nombre: string;
}

interface BoulderConVisibilidad {
  visible: boolean;
  fechaVencimiento?: string | undefined;
}

interface BoulderConMuro {
  muroId: string;
  muroNombre: string;
}

export type EstadoBoulder = 'todos' | 'visible' | 'oculto' | 'vencido';
export type EstadoBoulderPuntual = Exclude<EstadoBoulder, 'todos'>;

export function gradosDisponibles<T extends { grado: Grado }>(boulders: readonly T[]): Grado[] {
  const presentes = new Set(boulders.map((boulder) => boulder.grado));
  return GRADOS.filter((grado) => presentes.has(grado));
}

export function murosDisponibles<T extends BoulderConMuro>(
  boulders: readonly T[],
): { id: string; nombre: string }[] {
  const porId = new Map<string, string>();

  for (const boulder of boulders) {
    porId.set(boulder.muroId, boulder.muroNombre);
  }

  return [...porId.entries()]
    .map(([id, nombre]) => ({ id, nombre }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
}

export function estadoBoulder(
  boulder: BoulderConVisibilidad,
  hoy: string = hoyIso(),
): EstadoBoulderPuntual {
  if (boulder.fechaVencimiento !== undefined && boulder.fechaVencimiento < hoy) {
    return 'vencido';
  }

  return boulder.visible ? 'visible' : 'oculto';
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
  hoy: string = hoyIso(),
): T[] {
  if (estado === 'todos') {
    return [...boulders];
  }

  return boulders.filter((boulder) => estadoBoulder(boulder, hoy) === estado);
}

export interface FiltrosListado {
  muroId: string;
  grado: Grado | 'todos';
  estado: EstadoBoulder;
}

interface BoulderListadoFiltrable extends BoulderConGrado, BoulderConVisibilidad, BoulderConMuro {}

export function filtrarBouldersListado<T extends BoulderListadoFiltrable>(
  boulders: readonly T[],
  filtros: FiltrosListado,
  hoy: string = hoyIso(),
): T[] {
  return boulders.filter((boulder) => {
    if (filtros.muroId !== 'todos' && boulder.muroId !== filtros.muroId) {
      return false;
    }

    if (filtros.grado !== 'todos' && boulder.grado !== filtros.grado) {
      return false;
    }

    if (filtros.estado !== 'todos' && estadoBoulder(boulder, hoy) !== filtros.estado) {
      return false;
    }

    return true;
  });
}
