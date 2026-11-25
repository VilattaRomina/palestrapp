interface ResumenEjercicioInput {
  series: number;
  repeticiones?: number;
  duracionSegundos?: number;
  descansoSegundos?: number;
}

export function resumenEjercicio(item: ResumenEjercicioInput): string {
  const series = item.series === 1 ? '1 serie' : `${item.series} series`;
  const metrica =
    item.repeticiones !== undefined
      ? `${item.repeticiones} reps`
      : item.duracionSegundos !== undefined
        ? `${item.duracionSegundos} s`
        : 'sin métrica';
  const descanso =
    item.descansoSegundos !== undefined ? ` · descanso ${item.descansoSegundos} s` : '';

  return `${series} · ${metrica}${descanso}`;
}
