import { compareGrados, esGradoValido, GRADOS } from '@pale/shared';
import type { ManoMedicion } from '@pale/shared';
import type { Medicion, TipoMedicion } from '@/services/types';

export const TIPO_PESO_CORPORAL = 'peso_corporal';

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'] as const;

function parseFecha(iso: string): { anio: number; mes: number; dia: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);

  if (!match) {
    return null;
  }

  return {
    anio: Number(match[1]),
    mes: Number(match[2]),
    dia: Number(match[3]),
  };
}

function dosDigitos(valor: number): string {
  return String(valor).padStart(2, '0');
}

export function formatearFecha(iso: string): string {
  const fecha = parseFecha(iso);

  if (!fecha) {
    return iso;
  }

  return `${dosDigitos(fecha.dia)}/${dosDigitos(fecha.mes)}/${fecha.anio}`;
}

export function formatearFechaCorta(iso: string): string {
  const fecha = parseFecha(iso);

  if (!fecha) {
    return iso;
  }

  return `${dosDigitos(fecha.dia)}/${dosDigitos(fecha.mes)}`;
}

export function formatearFechaHistorial(iso: string): string {
  const fecha = parseFecha(iso);

  if (!fecha) {
    return iso;
  }

  const date = new Date(Date.UTC(fecha.anio, fecha.mes - 1, fecha.dia));
  const dia = DIAS[date.getUTCDay()] ?? '';

  return `${dia} ${formatearFecha(iso)}`.trim();
}

export function formatearNumero(valor: number): string {
  const redondeado = Math.round(valor * 100) / 100;
  return String(redondeado).replace('.', ',');
}

export function formatearFuerzaRelativa(ratio: number): string {
  return `${ratio.toFixed(2)}×`;
}

const ETIQUETAS_MANO: Record<ManoMedicion, string> = {
  ambas: 'Ambas',
  izquierda: 'Izquierda',
  derecha: 'Derecha',
};

export function etiquetaMano(mano: ManoMedicion): string {
  return ETIQUETAS_MANO[mano];
}

export function formatearValorMedicion(
  medicion: Medicion,
  tipo?: TipoMedicion,
): string {
  if (
    tipo?.formato === 'grado' ||
    (tipo === undefined && medicion.valorGrado !== undefined)
  ) {
    return medicion.valorGrado ?? '';
  }

  if (
    tipo?.formato === 'texto' ||
    (tipo === undefined && medicion.valorTexto !== undefined)
  ) {
    return medicion.valorTexto ?? '';
  }

  if (medicion.valorNumerico !== undefined) {
    const unidad = medicion.unidad ?? tipo?.unidad;
    return `${formatearNumero(medicion.valorNumerico)}${unidad ? ` ${unidad}` : ''}`;
  }

  return '';
}

export function detallesMedicion(medicion: Medicion): string[] {
  const detalles: string[] = [];

  if (medicion.mano !== undefined) {
    detalles.push(`Mano: ${etiquetaMano(medicion.mano)}`);
  }

  if (medicion.bordeMm !== undefined) {
    detalles.push(`Borde: ${medicion.bordeMm} mm`);
  }

  if (medicion.pesoCorporalKg !== undefined) {
    detalles.push(`Peso corporal: ${formatearNumero(medicion.pesoCorporalKg)} kg`);
  }

  return detalles;
}

function compararRecientesPrimero(a: Medicion, b: Medicion): number {
  if (a.fecha !== b.fecha) {
    return a.fecha < b.fecha ? 1 : -1;
  }

  if (a.createdAt !== b.createdAt) {
    return a.createdAt < b.createdAt ? 1 : -1;
  }

  return 0;
}

function compararCronologico(a: Medicion, b: Medicion): number {
  return -compararRecientesPrimero(a, b);
}

export function ordenarRecientesPrimero(mediciones: Medicion[]): Medicion[] {
  return [...mediciones].sort(compararRecientesPrimero);
}

export interface GrupoFecha {
  fecha: string;
  mediciones: Medicion[];
}

export function agruparPorFecha(mediciones: Medicion[]): GrupoFecha[] {
  const ordenadas = ordenarRecientesPrimero(mediciones);
  const grupos: GrupoFecha[] = [];

  for (const medicion of ordenadas) {
    const ultimo = grupos[grupos.length - 1];

    if (ultimo && ultimo.fecha === medicion.fecha) {
      ultimo.mediciones.push(medicion);
    } else {
      grupos.push({ fecha: medicion.fecha, mediciones: [medicion] });
    }
  }

  return grupos;
}

export function pesoCorporalDeReferencia(
  medicion: Medicion,
  mediciones: Medicion[],
): number | undefined {
  if (medicion.pesoCorporalKg !== undefined && medicion.pesoCorporalKg > 0) {
    return medicion.pesoCorporalKg;
  }

  const candidatas = ordenarRecientesPrimero(mediciones).filter(
    (candidata) =>
      candidata.tipo === TIPO_PESO_CORPORAL &&
      candidata.fecha === medicion.fecha &&
      candidata.valorNumerico !== undefined &&
      candidata.valorNumerico > 0,
  );

  return candidatas[0]?.valorNumerico;
}

export function fuerzaRelativaDeMedicion(
  medicion: Medicion,
  mediciones: Medicion[],
  tipo?: TipoMedicion,
): number | undefined {
  if (!tipo?.calculaFuerzaRelativa) {
    return undefined;
  }

  if (medicion.valorNumerico === undefined || medicion.valorNumerico <= 0) {
    return undefined;
  }

  const peso = pesoCorporalDeReferencia(medicion, mediciones);

  if (peso === undefined) {
    return undefined;
  }

  return medicion.valorNumerico / peso;
}

export interface ResumenMedicionTipo {
  tipo: TipoMedicion;
  ultima: Medicion;
  mejor?: Medicion;
  fuerzaRelativa?: number;
}

function mejorNumerica(delTipo: Medicion[]): Medicion | undefined {
  let mejor: Medicion | undefined;

  for (const medicion of delTipo) {
    if (medicion.valorNumerico === undefined) {
      continue;
    }

    if (
      mejor === undefined ||
      mejor.valorNumerico === undefined ||
      medicion.valorNumerico > mejor.valorNumerico
    ) {
      mejor = medicion;
    }
  }

  return mejor;
}

function mejorGrado(delTipo: Medicion[]): Medicion | undefined {
  let mejor: Medicion | undefined;

  for (const medicion of delTipo) {
    if (!medicion.valorGrado || !esGradoValido(medicion.valorGrado)) {
      continue;
    }

    if (
      mejor === undefined ||
      !mejor.valorGrado ||
      !esGradoValido(mejor.valorGrado) ||
      compareGrados(medicion.valorGrado, mejor.valorGrado) > 0
    ) {
      mejor = medicion;
    }
  }

  return mejor;
}

export function resumenPorTipo(
  tipos: TipoMedicion[],
  mediciones: Medicion[],
): ResumenMedicionTipo[] {
  const ordenados = [...tipos].sort(
    (a, b) => a.orden - b.orden || a.codigo.localeCompare(b.codigo),
  );
  const resumenes: ResumenMedicionTipo[] = [];

  for (const tipo of ordenados) {
    const delTipo = ordenarRecientesPrimero(
      mediciones.filter((medicion) => medicion.tipo === tipo.codigo),
    );
    const ultima = delTipo[0];

    if (!ultima) {
      continue;
    }

    let mejor: Medicion | undefined;

    if (tipo.criterioResumen === 'mayor') {
      if (tipo.formato === 'numero') {
        mejor = mejorNumerica(delTipo);
      } else if (tipo.formato === 'grado') {
        mejor = mejorGrado(delTipo);
      }
    }

    const fuerzaRelativa = fuerzaRelativaDeMedicion(ultima, mediciones, tipo);

    resumenes.push({
      tipo,
      ultima,
      ...(mejor ? { mejor } : {}),
      ...(fuerzaRelativa !== undefined ? { fuerzaRelativa } : {}),
    });
  }

  return resumenes;
}

export interface PuntoSerie {
  medicion: Medicion;
  valor: number;
  etiqueta: string;
}

export interface SerieTipo {
  tipo: TipoMedicion;
  puntos: PuntoSerie[];
}

export function construirSerie(
  tipo: TipoMedicion,
  mediciones: Medicion[],
): PuntoSerie[] {
  if (tipo.formato !== 'numero' && tipo.formato !== 'grado') {
    return [];
  }

  const puntos: PuntoSerie[] = [];

  for (const medicion of mediciones.filter((item) => item.tipo === tipo.codigo)) {
    if (tipo.formato === 'numero') {
      if (medicion.valorNumerico === undefined) {
        continue;
      }

      puntos.push({
        medicion,
        valor: medicion.valorNumerico,
        etiqueta: formatearValorMedicion(medicion, tipo),
      });
      continue;
    }

    if (!medicion.valorGrado || !esGradoValido(medicion.valorGrado)) {
      continue;
    }

    const valor = GRADOS.findIndex((grado) => grado === medicion.valorGrado);

    if (valor < 0) {
      continue;
    }

    puntos.push({ medicion, valor, etiqueta: medicion.valorGrado });
  }

  puntos.sort((a, b) => compararCronologico(a.medicion, b.medicion));

  return puntos;
}

export function seriesDisponibles(
  tipos: TipoMedicion[],
  mediciones: Medicion[],
): SerieTipo[] {
  const ordenados = [...tipos].sort(
    (a, b) => a.orden - b.orden || a.codigo.localeCompare(b.codigo),
  );
  const series: SerieTipo[] = [];

  for (const tipo of ordenados) {
    const puntos = construirSerie(tipo, mediciones);

    if (puntos.length > 0) {
      series.push({ tipo, puntos });
    }
  }

  return series;
}
