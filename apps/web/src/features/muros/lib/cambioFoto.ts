export type DecisionCambioFoto = 'conservar' | 'empezar-de-cero';

export type EstadoCambioFoto = 'sin-cambios' | 'directo' | 'preguntar';

export function evaluarCambioFoto(input: {
  fotoActualId: string;
  nuevaFotoId: string;
  totalMarcadores: number;
}): EstadoCambioFoto {
  if (input.fotoActualId === input.nuevaFotoId) {
    return 'sin-cambios';
  }

  return input.totalMarcadores > 0 ? 'preguntar' : 'directo';
}

export function marcadoresTrasCambioFoto<T>(
  marcadores: readonly T[],
  decision: DecisionCambioFoto,
): T[] {
  return decision === 'conservar' ? [...marcadores] : [];
}
