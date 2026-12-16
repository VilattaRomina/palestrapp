export function formatSeries(series: number): string {
  return series === 1 ? '1 serie' : `${series} series`;
}

export function formatRepeticiones(repeticiones: number): string {
  return repeticiones === 1 ? '1 repetición' : `${repeticiones} repeticiones`;
}

export function textoConValor(texto: string | undefined): string | undefined {
  if (texto === undefined) {
    return undefined;
  }

  return texto.trim().length === 0 ? undefined : texto;
}
