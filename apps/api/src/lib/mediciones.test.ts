import type { MedicionTipoRow } from '@pale/shared';
import { describe, expect, it } from 'vitest';
import { validarMedicionContraTipo } from './mediciones';

const tipoNumerico: MedicionTipoRow = {
  codigo: 'tindeq_fuerza_maxima',
  nombre: 'Tindeq fuerza máxima',
  formato: 'numero',
  unidad: 'kg',
  min_valor: 0.1,
  max_valor: 300,
  permite_mano: true,
  permite_borde: true,
  permite_peso_corporal: true,
  criterio_resumen: 'mayor',
  calcula_fuerza_relativa: true,
  orden: 10,
  activo: true,
  created_at: '2026-12-21T10:00:00.000Z',
  updated_at: '2026-12-21T10:00:00.000Z',
};

const tipoGrado: MedicionTipoRow = {
  ...tipoNumerico,
  codigo: 'grado_maximo_boulder',
  nombre: 'Grado máximo en boulder',
  formato: 'grado',
  unidad: null,
  min_valor: null,
  max_valor: null,
  permite_mano: false,
  permite_borde: false,
  permite_peso_corporal: false,
  criterio_resumen: 'mayor',
  calcula_fuerza_relativa: false,
  orden: 60,
};

const tipoTexto: MedicionTipoRow = {
  ...tipoGrado,
  codigo: 'nota_libre',
  nombre: 'Nota libre',
  formato: 'texto',
  criterio_resumen: 'ultima',
  orden: 70,
};

const base = { fecha: '2026-12-21', tipo: tipoNumerico.codigo };

describe('validarMedicionContraTipo', () => {
  it('acepta un número dentro del rango y completa la unidad del catálogo', () => {
    const resultado = validarMedicionContraTipo(tipoNumerico, {
      ...base,
      valorNumerico: 45.5,
      mano: 'derecha',
      bordeMm: 20,
      pesoCorporalKg: 72.5,
      nota: 'Buena sesión',
    });

    expect(resultado).toEqual({
      valor_numerico: 45.5,
      valor_grado: null,
      valor_texto: null,
      unidad: 'kg',
      mano: 'derecha',
      borde_mm: 20,
      peso_corporal_kg: 72.5,
      nota: 'Buena sesión',
    });
  });

  it('acepta los extremos del rango', () => {
    expect(
      validarMedicionContraTipo(tipoNumerico, { ...base, valorNumerico: 0.1 })
        .valor_numerico,
    ).toBe(0.1);
    expect(
      validarMedicionContraTipo(tipoNumerico, { ...base, valorNumerico: 300 })
        .valor_numerico,
    ).toBe(300);
  });

  it('rechaza un número fuera de rango', () => {
    expect(() =>
      validarMedicionContraTipo(tipoNumerico, { ...base, valorNumerico: 0 }),
    ).toThrowError(/entre 0.1 y 300 kg/);
    expect(() =>
      validarMedicionContraTipo(tipoNumerico, { ...base, valorNumerico: 301 }),
    ).toThrowError(/entre 0.1 y 300 kg/);
  });

  it('rechaza un tipo numérico sin valor o con valor de otro formato', () => {
    expect(() => validarMedicionContraTipo(tipoNumerico, base)).toThrowError(
      /valor numérico/,
    );
    expect(() =>
      validarMedicionContraTipo(tipoNumerico, { ...base, valorGrado: '7a' }),
    ).toThrowError(/valor numérico/);
  });

  it('rechaza campos opcionales que el tipo no permite', () => {
    expect(() =>
      validarMedicionContraTipo(tipoGrado, { ...base, tipo: tipoGrado.codigo, valorGrado: '7a', mano: 'ambas' }),
    ).toThrowError(/mano/);
    expect(() =>
      validarMedicionContraTipo(tipoGrado, {
        ...base,
        tipo: tipoGrado.codigo,
        valorGrado: '7a',
        bordeMm: 10,
      }),
    ).toThrowError(/borde/);
    expect(() =>
      validarMedicionContraTipo(tipoGrado, {
        ...base,
        tipo: tipoGrado.codigo,
        valorGrado: '7a',
        pesoCorporalKg: 70,
      }),
    ).toThrowError(/peso corporal/);
  });

  it('acepta un grado válido de la escala francesa', () => {
    const resultado = validarMedicionContraTipo(tipoGrado, {
      ...base,
      tipo: tipoGrado.codigo,
      valorGrado: '7b+',
      nota: 'Proyecto',
    });

    expect(resultado).toEqual({
      valor_numerico: null,
      valor_grado: '7b+',
      valor_texto: null,
      unidad: null,
      mano: null,
      borde_mm: null,
      peso_corporal_kg: null,
      nota: 'Proyecto',
    });
  });

  it('rechaza un grado fuera de la escala', () => {
    expect(() =>
      validarMedicionContraTipo(tipoGrado, {
        ...base,
        tipo: tipoGrado.codigo,
        valorGrado: '8a+',
      }),
    ).toThrowError(/grado válido/);
  });

  it('acepta texto y rechaza valores numéricos o de grado', () => {
    expect(
      validarMedicionContraTipo(tipoTexto, {
        ...base,
        tipo: tipoTexto.codigo,
        valorTexto: 'Mejoré la técnica',
      }).valor_texto,
    ).toBe('Mejoré la técnica');

    expect(() =>
      validarMedicionContraTipo(tipoTexto, {
        ...base,
        tipo: tipoTexto.codigo,
        valorGrado: '7a',
      }),
    ).toThrowError(/texto/);
    expect(() =>
      validarMedicionContraTipo(tipoTexto, { ...base, tipo: tipoTexto.codigo }),
    ).toThrowError(/texto/);
  });
});
