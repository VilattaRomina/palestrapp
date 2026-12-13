export const ETIQUETAS_RUTINA = [
  'general',
  'calentamiento',
  'fuerza',
  'muro',
  'dedos',
  'otra',
] as const;

export type EtiquetaRutina = (typeof ETIQUETAS_RUTINA)[number];
