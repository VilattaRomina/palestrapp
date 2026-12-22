export const MEDICION_DECIMALES_MAX = 2;

export const MEDICION_RANGOS = {
  pesoKg: { min: 20, max: 250 },
  fuerzaKg: { min: 0, max: 300 },
  porcentaje: { min: 0, max: 500 },
} as const;
