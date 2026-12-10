import {
  formatDescanso,
  formatRepeticiones,
  formatSeries,
  formatTiempo,
} from '@/lib/descanso';

interface ResumenEjercicioInput {
  series: number;
  repeticiones?: number;
  duracionSegundos?: number;
  descansoSegundos?: number;
}

export function resumenEjercicio(item: ResumenEjercicioInput): string {
  const metrica =
    item.repeticiones !== undefined
      ? formatRepeticiones(item.repeticiones)
      : item.duracionSegundos !== undefined
        ? formatTiempo(item.duracionSegundos)
        : 'sin métrica';
  const descanso =
    item.descansoSegundos === undefined
      ? ' · sin descanso indicado'
      : ` · descanso ${formatDescanso(item.descansoSegundos)}`;

  return `${formatSeries(item.series)} · ${metrica}${descanso}`;
}
