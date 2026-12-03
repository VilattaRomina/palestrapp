import type { MarcadorInput, TipoMarcador } from '@/services/types';

export const TIPOS_MARCADOR: { tipo: TipoMarcador; etiqueta: string }[] = [
  { tipo: 'salida', etiqueta: 'Salida' },
  { tipo: 'mano', etiqueta: 'Mano' },
  { tipo: 'pie', etiqueta: 'Pie' },
  { tipo: 'final', etiqueta: 'Final' },
];

export const RADIO_X_DEFECTO = 0.06;
export const RADIO_Y_DEFECTO = 0.045;
export const RADIO_MINIMO = 0.01;
export const RADIO_MAXIMO = 0.5;

function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.min(maximo, Math.max(minimo, valor));
}

export function limitarMarcador(marcador: MarcadorInput): MarcadorInput {
  const rx = limitar(marcador.rx, RADIO_MINIMO, RADIO_MAXIMO);
  const ry = limitar(marcador.ry, RADIO_MINIMO, RADIO_MAXIMO);

  return {
    ...marcador,
    rx,
    ry,
    x: limitar(marcador.x, rx, 1 - rx),
    y: limitar(marcador.y, ry, 1 - ry),
  };
}

export function crearMarcador(tipo: TipoMarcador, x = 0.5, y = 0.5): MarcadorInput {
  return limitarMarcador({
    tipo,
    x,
    y,
    rx: RADIO_X_DEFECTO,
    ry: RADIO_Y_DEFECTO,
  });
}

export function normalizar(valor: number, total: number): number {
  if (total <= 0) {
    return 0;
  }

  return limitar(valor / total, 0, 1);
}
