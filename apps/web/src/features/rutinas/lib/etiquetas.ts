import { ETIQUETAS_RUTINA, type EtiquetaRutina } from '@pale/shared';

const ETIQUETAS_RUTINA_LABEL: Record<EtiquetaRutina, string> = {
  general: 'General',
  calentamiento: 'Calentamiento',
  fuerza: 'Fuerza',
  muro: 'Muro',
  dedos: 'Dedos',
  otra: 'Otra',
};

export interface OpcionEtiquetaRutina {
  value: EtiquetaRutina;
  label: string;
}

export const OPCIONES_ETIQUETA_RUTINA: OpcionEtiquetaRutina[] = ETIQUETAS_RUTINA.map(
  (value) => ({ value, label: ETIQUETAS_RUTINA_LABEL[value] }),
);

export function etiquetaRutina(etiqueta: EtiquetaRutina): string {
  return ETIQUETAS_RUTINA_LABEL[etiqueta];
}

export function esEtiquetaRutina(value: string): value is EtiquetaRutina {
  return (ETIQUETAS_RUTINA as readonly string[]).includes(value);
}
