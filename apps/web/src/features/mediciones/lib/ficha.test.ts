import { describe, expect, it } from 'vitest';
import type { Medicion } from '@/services/types';
import {
  construirSeriesGrafico,
  formatearDecimal,
  formatearFecha,
  formatearFechaHistorial,
  ordenarRecientesPrimero,
  ultimoRegistro,
  valoresCargados,
} from './ficha';

function medicion(parcial: Partial<Medicion> & Pick<Medicion, 'id'>): Medicion {
  return {
    alumnoId: '11111111-1111-4111-8111-111111111111',
    fecha: '2026-12-21',
    createdAt: '2026-12-21T10:00:00.000Z',
    updatedAt: '2026-12-21T10:00:00.000Z',
    ...parcial,
  };
}

describe('formato de ficha técnica', () => {
  it('formatea números con coma sin redondear', () => {
    expect(formatearDecimal(72.5)).toBe('72,5');
    expect(formatearDecimal(33.33)).toBe('33,33');
    expect(formatearDecimal(70)).toBe('70');
    expect(formatearDecimal(0.01)).toBe('0,01');
  });

  it('formatea fechas legibles', () => {
    expect(formatearFecha('2026-12-21')).toBe('21/12/2026');
    expect(formatearFechaHistorial('2026-12-21')).toBe('Lun 21/12/2026');
  });

  it('muestra solo los valores cargados, con unidad y sin derivar otros', () => {
    const registro = medicion({
      id: '1',
      pesoKg: 72.5,
      fuerzaMaxDerechaKg: 45.5,
      relacionFuerzaPesoDerechaPct: 62.75,
      simetriaPct: 97.24,
    });

    expect(valoresCargados(registro)).toEqual([
      { campo: 'pesoKg', etiqueta: 'Peso', texto: '72,5 kg' },
      {
        campo: 'fuerzaMaxDerechaKg',
        etiqueta: 'Fuerza máxima derecha',
        texto: '45,5 kg',
      },
      {
        campo: 'relacionFuerzaPesoDerechaPct',
        etiqueta: 'Relación fuerza-peso derecha',
        texto: '62,75 %',
      },
      { campo: 'simetriaPct', etiqueta: 'Simetría', texto: '97,24 %' },
    ]);
  });

  it('devuelve lista vacía si el registro solo tiene fecha', () => {
    expect(valoresCargados(medicion({ id: '1' }))).toEqual([]);
  });
});

describe('orden y último registro', () => {
  it('ordena por fecha descendente y luego por creación', () => {
    const mediciones = [
      medicion({ id: 'vieja', fecha: '2026-12-20', createdAt: '2026-12-20T10:00:00.000Z' }),
      medicion({ id: 'misma-1', fecha: '2026-12-21', createdAt: '2026-12-21T10:00:00.000Z' }),
      medicion({ id: 'misma-2', fecha: '2026-12-21', createdAt: '2026-12-21T11:00:00.000Z' }),
    ];

    expect(ordenarRecientesPrimero(mediciones).map((item) => item.id)).toEqual([
      'misma-2',
      'misma-1',
      'vieja',
    ]);
    expect(ultimoRegistro(mediciones)?.id).toBe('misma-2');
    expect(mediciones.map((item) => item.id)).toEqual(['vieja', 'misma-1', 'misma-2']);
  });
});

describe('construirSeriesGrafico', () => {
  it('omite registros sin relación pero no corta la serie', () => {
    const mediciones = [
      medicion({
        id: '3',
        fecha: '2026-12-23',
        relacionFuerzaPesoDerechaPct: 70,
        relacionFuerzaPesoIzquierdaPct: 68,
      }),
      medicion({
        id: '1',
        fecha: '2026-12-21',
        relacionFuerzaPesoDerechaPct: 60,
        relacionFuerzaPesoIzquierdaPct: 58,
      }),
      medicion({
        id: '2',
        fecha: '2026-12-22',
        pesoKg: 71,
      }),
    ];

    const series = construirSeriesGrafico(mediciones);

    expect(series).toHaveLength(2);
    expect(series[0]?.nombre).toBe('Mano derecha');
    expect(series[0]?.puntos.map((punto) => [punto.fecha, punto.valor])).toEqual([
      ['2026-12-21', 60],
      ['2026-12-23', 70],
    ]);
    expect(series[1]?.nombre).toBe('Mano izquierda');
    expect(series[1]?.puntos.map((punto) => [punto.fecha, punto.valor])).toEqual([
      ['2026-12-21', 58],
      ['2026-12-23', 68],
    ]);
  });

  it('trata cada serie de forma independiente y con datos parciales', () => {
    const mediciones = [
      medicion({
        id: 'a',
        fecha: '2026-12-21',
        relacionFuerzaPesoDerechaPct: 62.75,
      }),
      medicion({
        id: 'b',
        fecha: '2026-12-22',
        relacionFuerzaPesoIzquierdaPct: 59.5,
      }),
      medicion({
        id: 'c',
        fecha: '2026-12-23',
        relacionFuerzaPesoDerechaPct: 65,
      }),
    ];

    const series = construirSeriesGrafico(mediciones);

    expect(series[0]?.puntos.map((punto) => punto.valor)).toEqual([62.75, 65]);
    expect(series[1]?.puntos.map((punto) => punto.valor)).toEqual([59.5]);
  });

  it('no calcula relaciones: usa exactamente el valor cargado', () => {
    const mediciones = [
      medicion({
        id: 'a',
        fecha: '2026-12-21',
        pesoKg: 70,
        fuerzaMaxDerechaKg: 42,
        relacionFuerzaPesoDerechaPct: 55.5,
      }),
      medicion({
        id: 'b',
        fecha: '2026-12-22',
        pesoKg: 70,
        fuerzaMaxDerechaKg: 49,
        relacionFuerzaPesoDerechaPct: 61,
      }),
    ];

    const series = construirSeriesGrafico(mediciones);

    expect(series[0]?.puntos.map((punto) => punto.valor)).toEqual([55.5, 61]);
  });

  it('devuelve series vacías si no hay relaciones cargadas', () => {
    const series = construirSeriesGrafico([
      medicion({ id: '1', pesoKg: 70 }),
      medicion({ id: '2', fecha: '2026-12-22', pesoKg: 71 }),
    ]);

    expect(series[0]?.puntos).toEqual([]);
    expect(series[1]?.puntos).toEqual([]);
  });
});
