export const GRADOS = [
  '4',
  '4+',
  '5',
  '5+',
  '6a',
  '6a+',
  '6b',
  '6b+',
  '6c',
  '6c+',
  '7a',
  '7a+',
  '7b',
  '7b+',
  '7c',
  '7c+',
  '8a',
] as const;

export type Grado = (typeof GRADOS)[number];

const indicePorGrado = new Map<string, number>(
  GRADOS.map((grado, indice) => [grado, indice]),
);

export function esGradoValido(grado: string): grado is Grado {
  return indicePorGrado.has(grado);
}

export function compareGrados(a: string, b: string): number {
  const indiceA = indicePorGrado.get(a);
  const indiceB = indicePorGrado.get(b);

  if (indiceA === undefined || indiceB === undefined) {
    throw new Error(`Grado inválido: ${indiceA === undefined ? a : b}`);
  }

  return indiceA - indiceB;
}
