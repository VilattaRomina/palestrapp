import { formatRepeticiones, formatSeries, textoConValor } from '@/lib/descanso';

interface ResumenEjercicioInput {
  series: number;
  repeticiones?: number;
  duracion?: string;
  descanso?: string;
}

export function resumenEjercicio(item: ResumenEjercicioInput): string {
  const metrica =
    item.repeticiones !== undefined
      ? formatRepeticiones(item.repeticiones)
      : textoConValor(item.duracion) ?? 'sin métrica';
  const descanso = textoConValor(item.descanso);
  const textoDescanso =
    descanso === undefined ? ' · sin descanso indicado' : ` · descanso ${descanso}`;

  return `${formatSeries(item.series)} · ${metrica}${textoDescanso}`;
}
