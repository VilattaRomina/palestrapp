export const CATEGORIAS_EJERCICIO = [
  'calentamiento',
  'escalada',
  'fuerza',
  'core',
  'movilidad',
] as const;

export type CategoriaEjercicio = (typeof CATEGORIAS_EJERCICIO)[number];

export const MEDIDAS_EJERCICIO = ['repeticiones', 'tiempo'] as const;

export type MedidaEjercicio = (typeof MEDIDAS_EJERCICIO)[number];
