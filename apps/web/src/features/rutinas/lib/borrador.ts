import type { Ejercicio, RutinaEjercicio, RutinaEjercicioInput } from '@/services/types';

export type Metrica = 'repeticiones' | 'duracion';

export interface BorradorItem {
  id: string;
  ejercicioId: string;
  ejercicioNombre: string;
  ejercicioActivo: boolean;
  ejercicioImagenUrl?: string;
  series: number;
  metrica: Metrica;
  repeticiones?: number;
  duracionSegundos?: number;
  descansoSegundos?: number;
  notas?: string;
}

export function crearBorrador(ejercicio: Ejercicio): BorradorItem {
  return {
    id: crypto.randomUUID(),
    ejercicioId: ejercicio.id,
    ejercicioNombre: ejercicio.nombre,
    ejercicioActivo: ejercicio.activo,
    ...(ejercicio.imagenUrl === undefined ? {} : { ejercicioImagenUrl: ejercicio.imagenUrl }),
    series: 3,
    metrica: 'repeticiones',
    repeticiones: 10,
  };
}

export function desdeRutinaEjercicio(item: RutinaEjercicio): BorradorItem {
  return {
    id: item.id,
    ejercicioId: item.ejercicioId,
    ejercicioNombre: item.ejercicioNombre,
    ejercicioActivo: item.ejercicioActivo,
    ...(item.ejercicioImagenUrl === undefined
      ? {}
      : { ejercicioImagenUrl: item.ejercicioImagenUrl }),
    series: item.series,
    metrica: item.duracionSegundos !== undefined ? 'duracion' : 'repeticiones',
    ...(item.repeticiones === undefined ? {} : { repeticiones: item.repeticiones }),
    ...(item.duracionSegundos === undefined
      ? {}
      : { duracionSegundos: item.duracionSegundos }),
    ...(item.descansoSegundos === undefined
      ? {}
      : { descansoSegundos: item.descansoSegundos }),
    ...(item.notas === undefined ? {} : { notas: item.notas }),
  };
}

export function firmaRutina(
  nombre: string,
  alumnoId: string,
  items: BorradorItem[],
): string {
  return JSON.stringify([
    nombre,
    alumnoId,
    items.map((item) => [
      item.ejercicioId,
      item.series,
      item.metrica,
      item.repeticiones ?? null,
      item.duracionSegundos ?? null,
      item.descansoSegundos ?? null,
      item.notas ?? '',
    ]),
  ]);
}

export function aInput(item: BorradorItem): RutinaEjercicioInput {
  const base = {
    ejercicioId: item.ejercicioId,
    series: item.series,
    ...(item.descansoSegundos === undefined
      ? {}
      : { descansoSegundos: item.descansoSegundos }),
    ...(item.notas && item.notas.trim().length > 0 ? { notas: item.notas.trim() } : {}),
  };

  return item.metrica === 'repeticiones'
    ? { ...base, repeticiones: item.repeticiones ?? 0 }
    : { ...base, duracionSegundos: item.duracionSegundos ?? 0 };
}
