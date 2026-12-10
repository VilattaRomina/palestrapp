export const DESCANSO_MIN_MINUTOS = 0;
export const DESCANSO_MAX_MINUTOS = 15;
export const DESCANSO_PASO_MINUTOS = 0.5;

export type ResultadoDescanso =
  | { ok: true; segundos: number | undefined }
  | { ok: false; error: string };

export function minutosASegundos(minutos: number): number {
  return Math.round(minutos * 60);
}

export function segundosAMinutos(segundos: number): number {
  return segundos / 60;
}

function formatMinutosYSegundos(totalSegundos: number): string {
  const minutos = Math.floor(totalSegundos / 60);
  const segundos = totalSegundos % 60;

  if (segundos === 0) {
    return `${minutos} min`;
  }

  return `${minutos} min ${segundos} s`;
}

export function formatSeries(series: number): string {
  return series === 1 ? '1 serie' : `${series} series`;
}

export function formatRepeticiones(repeticiones: number): string {
  return repeticiones === 1 ? '1 repetición' : `${repeticiones} repeticiones`;
}

/**
 * Duración de un ejercicio por tiempo. Bajo 60 se lee en segundos y, si
 * supera el minuto, se descompone en minutos y segundos.
 */
export function formatTiempo(segundos: number): string {
  const total = Math.max(0, Math.round(segundos));

  if (total <= 60) {
    return total === 1 ? '1 segundo' : `${total} segundos`;
  }

  return formatMinutosYSegundos(total);
}

/**
 * Descanso entre series. Usa la forma compacta (`45 s`, `1 min 30 s`, `2 min`)
 * y distingue el caso en que el profe no cargó descanso.
 */
export function formatDescanso(segundos: number | undefined): string {
  if (segundos === undefined) {
    return 'Sin descanso indicado';
  }

  const total = Math.max(0, Math.round(segundos));

  if (total < 60) {
    return `${total} s`;
  }

  return formatMinutosYSegundos(total);
}

/** Texto para editar el descanso en minutos, con coma decimal. */
export function formatMinutos(segundos: number | undefined): string {
  if (segundos === undefined) {
    return '';
  }

  const minutos = Math.round(segundosAMinutos(segundos) * 100) / 100;
  const texto = minutos
    .toFixed(2)
    .replace(/0+$/, '')
    .replace(/\.$/, '');

  return texto.replace('.', ',');
}

/**
 * Parsea el descanso escrito en minutos. Acepta coma o punto como separador,
 * vacío como "sin descanso" y rechaza valores fuera del rango permitido.
 */
export function parseDescansoMinutos(texto: string): ResultadoDescanso {
  const limpio = texto.trim();

  if (limpio.length === 0) {
    return { ok: true, segundos: undefined };
  }

  if (!/^\d+(?:[.,]\d*)?$/.test(limpio)) {
    return { ok: false, error: 'Ingresá un número válido' };
  }

  const minutos = Number(limpio.replace(',', '.'));

  if (minutos < DESCANSO_MIN_MINUTOS || minutos > DESCANSO_MAX_MINUTOS) {
    return {
      ok: false,
      error: `El descanso debe estar entre ${DESCANSO_MIN_MINUTOS} y ${DESCANSO_MAX_MINUTOS} minutos`,
    };
  }

  return { ok: true, segundos: minutosASegundos(minutos) };
}
