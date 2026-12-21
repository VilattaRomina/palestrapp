import { describe, expect, it } from 'vitest';
import type { Medicion, TipoMedicion } from '@/services/types';
import {
  agruparPorFecha,
  construirSerie,
  detallesMedicion,
  formatearFechaHistorial,
  formatearFuerzaRelativa,
  formatearValorMedicion,
  fuerzaRelativaDeMedicion,
  pesoCorporalDeReferencia,
  resumenPorTipo,
  seriesDisponibles,
} from './ficha';

const tipoFuerza: TipoMedicion = {
  codigo: 'tindeq_fuerza_maxima',
  nombre: 'Tindeq fuerza máxima',
  formato: 'numero',
  unidad: 'kg',
  minValor: 0.1,
  maxValor: 300,
  permiteMano: true,
  permiteBorde: true,
  permitePesoCorporal: true,
  criterioResumen: 'mayor',
  calculaFuerzaRelativa: true,
  orden: 10,
  activo: true,
};

const tipoPeso: TipoMedicion = {
  codigo: 'peso_corporal',
  nombre: 'Peso corporal',
  formato: 'numero',
  unidad: 'kg',
  minValor: 20,
  maxValor: 300,
  permiteMano: false,
  permiteBorde: false,
  permitePesoCorporal: false,
  criterioResumen: 'ultima',
  calculaFuerzaRelativa: false,
  orden: 30,
  activo: true,
};

const tipoGrado: TipoMedicion = {
  codigo: 'grado_maximo_boulder',
  nombre: 'Grado máximo en boulder',
  formato: 'grado',
  permiteMano: false,
  permiteBorde: false,
  permitePesoCorporal: false,
  criterioResumen: 'mayor',
  calculaFuerzaRelativa: false,
  orden: 60,
  activo: true,
};

const tipoNota: TipoMedicion = {
  codigo: 'nota_libre',
  nombre: 'Nota libre',
  formato: 'texto',
  permiteMano: false,
  permiteBorde: false,
  permitePesoCorporal: false,
  criterioResumen: 'ultima',
  calculaFuerzaRelativa: false,
  orden: 70,
  activo: true,
};

function medicion(parcial: Partial<Medicion> & Pick<Medicion, 'id' | 'tipo'>): Medicion {
  return {
    alumnoId: '11111111-1111-4111-8111-111111111111',
    fecha: '2026-12-10',
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-10T10:00:00.000Z',
    ...parcial,
  };
}

describe('agruparPorFecha', () => {
  it('agrupa por fecha descendente y respeta el orden reciente dentro del día', () => {
    const mediciones = [
      medicion({ id: '1', tipo: 'peso_corporal', fecha: '2026-12-01', valorNumerico: 70, createdAt: '2026-12-01T10:00:00.000Z' }),
      medicion({ id: '2', tipo: 'nota_libre', fecha: '2026-12-03', valorTexto: 'Bien', createdAt: '2026-12-03T09:00:00.000Z' }),
      medicion({ id: '3', tipo: 'peso_corporal', fecha: '2026-12-03', valorNumerico: 71, createdAt: '2026-12-03T11:00:00.000Z' }),
      medicion({ id: '4', tipo: 'peso_corporal', fecha: '2026-12-03', valorNumerico: 72, createdAt: '2026-12-03T10:00:00.000Z' }),
    ];

    const grupos = agruparPorFecha(mediciones);

    expect(grupos.map((grupo) => grupo.fecha)).toEqual(['2026-12-03', '2026-12-01']);
    expect(grupos[0]?.mediciones.map((item) => item.id)).toEqual(['3', '4', '2']);
    expect(mediciones.map((item) => item.id)).toEqual(['1', '2', '3', '4']);
  });
});

describe('peso corporal y fuerza relativa', () => {
  it('usa el peso corporal de la propia medición primero', () => {
    const fuerza = medicion({ id: 'f', tipo: tipoFuerza.codigo, valorNumerico: 42, pesoCorporalKg: 70 });
    const peso = medicion({ id: 'p', tipo: 'peso_corporal', valorNumerico: 80 });

    expect(pesoCorporalDeReferencia(fuerza, [fuerza, peso])).toBe(70);
    expect(fuerzaRelativaDeMedicion(fuerza, [fuerza, peso], tipoFuerza)).toBe(0.6);
  });

  it('si falta, toma la medición de peso corporal más reciente de la misma fecha', () => {
    const fuerza = medicion({
      id: 'f',
      tipo: tipoFuerza.codigo,
      fecha: '2026-12-10',
      valorNumerico: 45,
      createdAt: '2026-12-10T12:00:00.000Z',
    });
    const pesoViejo = medicion({
      id: 'p1',
      tipo: 'peso_corporal',
      fecha: '2026-12-10',
      valorNumerico: 80,
      createdAt: '2026-12-10T09:00:00.000Z',
    });
    const pesoNuevo = medicion({
      id: 'p2',
      tipo: 'peso_corporal',
      fecha: '2026-12-10',
      valorNumerico: 90,
      createdAt: '2026-12-10T11:00:00.000Z',
    });
    const pesoOtroDia = medicion({
      id: 'p3',
      tipo: 'peso_corporal',
      fecha: '2026-12-11',
      valorNumerico: 100,
      createdAt: '2026-12-11T09:00:00.000Z',
    });

    expect(
      pesoCorporalDeReferencia(fuerza, [fuerza, pesoViejo, pesoNuevo, pesoOtroDia]),
    ).toBe(90);
    expect(
      fuerzaRelativaDeMedicion(fuerza, [fuerza, pesoViejo, pesoNuevo, pesoOtroDia], tipoFuerza),
    ).toBe(0.5);
  });

  it('no calcula fuerza relativa si el tipo no la usa o no hay peso', () => {
    const fuerza = medicion({ id: 'f', tipo: tipoFuerza.codigo, valorNumerico: 45 });

    expect(fuerzaRelativaDeMedicion(fuerza, [fuerza], tipoPeso)).toBeUndefined();
    expect(fuerzaRelativaDeMedicion(fuerza, [fuerza], tipoFuerza)).toBeUndefined();
  });

  it('formatea la fuerza relativa con dos decimales', () => {
    expect(formatearFuerzaRelativa(1.42)).toBe('1.42×');
    expect(formatearFuerzaRelativa(0.6)).toBe('0.60×');
  });
});

describe('resumenPorTipo', () => {
  it('muestra la última y la mejor marca con fecha para fuerza y grado', () => {
    const mediciones = [
      medicion({ id: 'f1', tipo: tipoFuerza.codigo, fecha: '2026-12-01', valorNumerico: 40, createdAt: '2026-12-01T10:00:00.000Z' }),
      medicion({ id: 'f2', tipo: tipoFuerza.codigo, fecha: '2026-12-10', valorNumerico: 55, createdAt: '2026-12-10T10:00:00.000Z' }),
      medicion({ id: 'f3', tipo: tipoFuerza.codigo, fecha: '2026-12-15', valorNumerico: 48, pesoCorporalKg: 80, createdAt: '2026-12-15T10:00:00.000Z' }),
      medicion({ id: 'g1', tipo: tipoGrado.codigo, fecha: '2026-12-02', valorGrado: '6b', createdAt: '2026-12-02T10:00:00.000Z' }),
      medicion({ id: 'g2', tipo: tipoGrado.codigo, fecha: '2026-12-12', valorGrado: '7b+', createdAt: '2026-12-12T10:00:00.000Z' }),
      medicion({ id: 'g3', tipo: tipoGrado.codigo, fecha: '2026-12-14', valorGrado: '7a', createdAt: '2026-12-14T10:00:00.000Z' }),
    ];

    const resumen = resumenPorTipo([tipoNota, tipoGrado, tipoFuerza], mediciones);

    expect(resumen.map((item) => item.tipo.codigo)).toEqual([
      tipoFuerza.codigo,
      tipoGrado.codigo,
    ]);
    expect(resumen[0]?.ultima.id).toBe('f3');
    expect(resumen[0]?.mejor?.id).toBe('f2');
    expect(resumen[0]?.fuerzaRelativa).toBe(0.6);
    expect(resumen[1]?.ultima.id).toBe('g3');
    expect(resumen[1]?.mejor?.id).toBe('g2');
  });

  it('para criterio última no calcula mejor marca', () => {
    const mediciones = [
      medicion({ id: 'p1', tipo: 'peso_corporal', fecha: '2026-12-01', valorNumerico: 80 }),
      medicion({ id: 'p2', tipo: 'peso_corporal', fecha: '2026-12-10', valorNumerico: 75 }),
      medicion({ id: 'n1', tipo: 'nota_libre', fecha: '2026-12-11', valorTexto: 'Primera' }),
      medicion({ id: 'n2', tipo: 'nota_libre', fecha: '2026-12-12', valorTexto: 'Segunda' }),
    ];

    const resumen = resumenPorTipo([tipoPeso, tipoNota], mediciones);

    expect(resumen).toHaveLength(2);
    expect(resumen[0]?.ultima.id).toBe('p2');
    expect(resumen[0]?.mejor).toBeUndefined();
    expect(resumen[1]?.tipo.codigo).toBe(tipoNota.codigo);
    expect(resumen[1]?.ultima.id).toBe('n2');
  });
});

describe('formato de valores y fechas', () => {
  it('formatea fecha de historial con día de semana', () => {
    expect(formatearFechaHistorial('2026-12-21')).toBe('Lun 21/12/2026');
    expect(formatearFechaHistorial('no-es-fecha')).toBe('no-es-fecha');
  });

  it('formatea el valor según el formato del tipo', () => {
    expect(
      formatearValorMedicion(
        medicion({ id: 'f', tipo: tipoFuerza.codigo, valorNumerico: 45.5, unidad: 'kg' }),
        tipoFuerza,
      ),
    ).toBe('45,5 kg');
    expect(
      formatearValorMedicion(
        medicion({ id: 'g', tipo: tipoGrado.codigo, valorGrado: '7b+' }),
        tipoGrado,
      ),
    ).toBe('7b+');
    expect(
      formatearValorMedicion(
        medicion({ id: 'n', tipo: tipoNota.codigo, valorTexto: 'Buena sesión' }),
        tipoNota,
      ),
    ).toBe('Buena sesión');
  });

  it('arma los detalles opcionales', () => {
    expect(
      detallesMedicion(
        medicion({
          id: 'f',
          tipo: tipoFuerza.codigo,
          valorNumerico: 45,
          mano: 'izquierda',
          bordeMm: 20,
          pesoCorporalKg: 72.5,
        }),
      ),
    ).toEqual(['Mano: Izquierda', 'Borde: 20 mm', 'Peso corporal: 72,5 kg']);
    expect(detallesMedicion(medicion({ id: 'g', tipo: tipoGrado.codigo, valorGrado: '7a' }))).toEqual([]);
  });
});

describe('series para el gráfico', () => {
  it('construye puntos cronológicos para número y grado, sin texto', () => {
    const mediciones = [
      medicion({ id: 'f2', tipo: tipoFuerza.codigo, fecha: '2026-12-10', valorNumerico: 45, unidad: 'kg' }),
      medicion({ id: 'f1', tipo: tipoFuerza.codigo, fecha: '2026-12-01', valorNumerico: 40, unidad: 'kg' }),
      medicion({ id: 'g1', tipo: tipoGrado.codigo, fecha: '2026-12-05', valorGrado: '6c' }),
      medicion({ id: 'g2', tipo: tipoGrado.codigo, fecha: '2026-12-09', valorGrado: '7a' }),
      medicion({ id: 'n1', tipo: tipoNota.codigo, fecha: '2026-12-09', valorTexto: 'Nota' }),
    ];

    const series = seriesDisponibles([tipoNota, tipoGrado, tipoFuerza], mediciones);

    expect(series.map((serie) => serie.tipo.codigo)).toEqual([
      tipoFuerza.codigo,
      tipoGrado.codigo,
    ]);
    expect(series[0]?.puntos.map((punto) => [punto.medicion.id, punto.valor, punto.etiqueta])).toEqual([
      ['f1', 40, '40 kg'],
      ['f2', 45, '45 kg'],
    ]);
    expect(series[1]?.puntos.map((punto) => [punto.medicion.id, punto.valor, punto.etiqueta])).toEqual([
      ['g1', 8, '6c'],
      ['g2', 10, '7a'],
    ]);
    expect(construirSerie(tipoNota, mediciones)).toEqual([]);
  });
});
