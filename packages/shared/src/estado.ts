export type EstadoPeriodo = 'pagado' | 'pendiente' | 'sin_pago';

export interface PagoPeriodo {
  periodo: string;
  estado: 'pagado' | 'pendiente';
}

export function periodoDeFecha(fechaIso: string): string | null {
  return /^\d{4}-\d{2}-\d{2}$/.test(fechaIso) ? fechaIso.slice(0, 7) : null;
}

export function periodoActual(fecha: Date = new Date()): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');

  return `${anio}-${mes}`;
}

export function rangoFechasPeriodo(periodo: string): { min: string; max: string } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(periodo);

  if (!match) {
    return null;
  }

  const anio = Number(match[1]);
  const mes = Number(match[2]);

  if (mes < 1 || mes > 12) {
    return null;
  }

  const ultimoDia = new Date(Date.UTC(anio, mes, 0)).getUTCDate();

  return {
    min: `${periodo}-01`,
    max: `${periodo}-${String(ultimoDia).padStart(2, '0')}`,
  };
}

export function esFechaDelPeriodo(fechaIso: string, periodo: string): boolean {
  return periodoDeFecha(fechaIso) === periodo;
}

export function clasesRestantes(clasesPorPeriodo: number, asistenciasEnPeriodo: number): number {
  return Math.max(clasesPorPeriodo - asistenciasEnPeriodo, 0);
}

export function estadoPeriodo(pagos: readonly PagoPeriodo[], periodo: string): EstadoPeriodo {
  const delPeriodo = pagos.filter((pago) => pago.periodo === periodo);

  if (delPeriodo.some((pago) => pago.estado === 'pagado')) {
    return 'pagado';
  }

  return delPeriodo.length > 0 ? 'pendiente' : 'sin_pago';
}

export function alDia(pagos: readonly PagoPeriodo[], periodo: string): boolean {
  return estadoPeriodo(pagos, periodo) === 'pagado';
}
