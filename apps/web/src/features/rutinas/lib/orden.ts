export function reordenar<T>(items: readonly T[], desde: number, hasta: number): T[] {
  if (
    desde === hasta ||
    desde < 0 ||
    hasta < 0 ||
    desde >= items.length ||
    hasta >= items.length
  ) {
    return [...items];
  }

  const copia = [...items];
  const [item] = copia.splice(desde, 1);

  if (item === undefined) {
    return [...items];
  }

  copia.splice(hasta, 0, item);

  return copia;
}

export function moverArriba<T>(items: readonly T[], index: number): T[] {
  return reordenar(items, index, index - 1);
}

export function moverAbajo<T>(items: readonly T[], index: number): T[] {
  return reordenar(items, index, index + 1);
}
