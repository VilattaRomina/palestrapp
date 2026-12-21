export const FORMATOS_MEDICION = ['numero', 'grado', 'texto'] as const;

export type FormatoMedicion = (typeof FORMATOS_MEDICION)[number];

export const MANOS_MEDICION = ['ambas', 'izquierda', 'derecha'] as const;

export type ManoMedicion = (typeof MANOS_MEDICION)[number];

export const CRITERIOS_RESUMEN_MEDICION = ['mayor', 'ultima'] as const;

export type CriterioResumenMedicion = (typeof CRITERIOS_RESUMEN_MEDICION)[number];
