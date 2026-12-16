import { formatRepeticiones, formatSeries, textoConValor } from '@/lib/descanso';

interface EjercicioResumen {
  series: number;
  repeticiones?: number | undefined;
  duracion?: string | undefined;
  descanso?: string | undefined;
}

export function resumenEjercicioAlumno(item: EjercicioResumen): string {
  const duracion = textoConValor(item.duracion);
  const metrica =
    duracion !== undefined
      ? duracion
      : item.repeticiones !== undefined
        ? formatRepeticiones(item.repeticiones)
        : 'sin métrica';
  const descanso = textoConValor(item.descanso) ?? 'Sin descanso indicado';

  return `${formatSeries(item.series)} · ${metrica} · ${descanso}`;
}

export function capitalizarInicial(texto: string): string {
  if (texto.length === 0) {
    return texto;
  }

  return `${texto.charAt(0).toUpperCase()}${texto.slice(1)}`;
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
