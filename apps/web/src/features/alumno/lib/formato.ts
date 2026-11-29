interface EjercicioResumen {
  series: number;
  repeticiones?: number | undefined;
  duracionSegundos?: number | undefined;
}

export function resumenEjercicioAlumno(item: EjercicioResumen): string {
  if (item.repeticiones !== undefined) {
    return `${item.series} × ${item.repeticiones}`;
  }

  if (item.duracionSegundos !== undefined) {
    return `${item.series} × ${item.duracionSegundos} s`;
  }

  return item.series === 1 ? '1 serie' : `${item.series} series`;
}

export function finDePeriodo(periodo: string): string {
  const [anioTexto, mesTexto] = periodo.split('-');
  const anio = Number(anioTexto);
  const mes = Number(mesTexto);

  if (!Number.isInteger(anio) || !Number.isInteger(mes) || mes < 1 || mes > 12) {
    return periodo;
  }

  const ultimoDia = new Date(Date.UTC(anio, mes, 0)).getUTCDate();

  return `${String(ultimoDia).padStart(2, '0')}/${String(mes).padStart(2, '0')}`;
}

export function proporcionClases(restantes: number, total: number): number {
  if (total <= 0) {
    return 0;
  }

  return Math.min(1, Math.max(0, restantes / total));
}
