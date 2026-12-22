import type { Medicion } from '@/services/types';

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

export function formatearDecimal(valor: number): string {
  return String(valor).replace('.', ',');
}

export const CAMPOS_MEDICION = [
  {
    campo: 'pesoKg',
    etiqueta: 'Peso',
    etiquetaFormulario: 'Peso (kg, opcional)',
    unidad: 'kg',
    placeholder: 'Entre 20 y 250',
  },
  {
    campo: 'fuerzaMaxDerechaKg',
    etiqueta: 'Fuerza máxima derecha',
    etiquetaFormulario: 'Fuerza máxima derecha (kg, opcional)',
    unidad: 'kg',
    placeholder: 'Entre 0 y 300',
  },
  {
    campo: 'fuerzaMaxIzquierdaKg',
    etiqueta: 'Fuerza máxima izquierda',
    etiquetaFormulario: 'Fuerza máxima izquierda (kg, opcional)',
    unidad: 'kg',
    placeholder: 'Entre 0 y 300',
  },
  {
    campo: 'relacionFuerzaPesoDerechaPct',
    etiqueta: 'Relación fuerza-peso derecha',
    etiquetaFormulario: 'Relación fuerza-peso derecha (%, opcional)',
    unidad: '%',
    placeholder: 'Entre 0 y 500',
  },
  {
    campo: 'relacionFuerzaPesoIzquierdaPct',
    etiqueta: 'Relación fuerza-peso izquierda',
    etiquetaFormulario: 'Relación fuerza-peso izquierda (%, opcional)',
    unidad: '%',
    placeholder: 'Entre 0 y 500',
  },
  {
    campo: 'simetriaPct',
    etiqueta: 'Simetría',
    etiquetaFormulario: 'Simetría (%, opcional)',
    unidad: '%',
    placeholder: 'Entre 0 y 500',
  },
] as const;

export type CampoMedicion = (typeof CAMPOS_MEDICION)[number]['campo'];

export interface ValorCargado {
  campo: CampoMedicion;
  etiqueta: string;
  texto: string;
}

export function valoresCargados(medicion: Medicion): ValorCargado[] {
  const valores: ValorCargado[] = [];

  for (const def of CAMPOS_MEDICION) {
    const valor = medicion[def.campo];

    if (valor === undefined) {
      continue;
    }

    valores.push({
      campo: def.campo,
      etiqueta: def.etiqueta,
      texto: `${formatearDecimal(valor)}${def.unidad ? ` ${def.unidad}` : ''}`,
    });
  }

  return valores;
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

export function ultimoRegistro(mediciones: Medicion[]): Medicion | undefined {
  return ordenarRecientesPrimero(mediciones)[0];
}

export type SerieGraficoId = 'derecha' | 'izquierda';

export interface PuntoGrafico {
  medicion: Medicion;
  fecha: string;
  valor: number;
}

export interface SerieGrafico {
  id: SerieGraficoId;
  nombre: string;
  puntos: PuntoGrafico[];
}

function puntosDeSerie(
  mediciones: Medicion[],
  campo: 'relacionFuerzaPesoDerechaPct' | 'relacionFuerzaPesoIzquierdaPct',
): PuntoGrafico[] {
  const puntos: PuntoGrafico[] = [];

  for (const medicion of mediciones) {
    const valor = medicion[campo];

    if (valor === undefined) {
      continue;
    }

    puntos.push({ medicion, fecha: medicion.fecha, valor });
  }

  return puntos;
}

export function construirSeriesGrafico(
  mediciones: Medicion[],
): SerieGrafico[] {
  const cronologicas = [...mediciones].sort(compararCronologico);

  return [
    {
      id: 'derecha',
      nombre: 'Mano derecha',
      puntos: puntosDeSerie(cronologicas, 'relacionFuerzaPesoDerechaPct'),
    },
    {
      id: 'izquierda',
      nombre: 'Mano izquierda',
      puntos: puntosDeSerie(cronologicas, 'relacionFuerzaPesoIzquierdaPct'),
    },
  ];
}
