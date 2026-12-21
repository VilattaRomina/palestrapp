import { describe, expect, it } from 'vitest';
import type { Medicion, TipoMedicion } from '@/services/types';
import {
  aInputMedicion,
  aValoresFormulario,
  crearMedicionFormSchema,
  fechaHoyIso,
  valoresIniciales,
  valoresVacios,
} from './formulario';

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

const tipoTexto: TipoMedicion = {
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

const tipos = [tipoFuerza, tipoGrado, tipoTexto];
const schema = crearMedicionFormSchema(tipos);

function valores(parcial: Partial<ReturnType<typeof valoresIniciales>>) {
  return {
    ...valoresVacios('2026-12-21', tipoFuerza.codigo),
    valorNumerico: '45,5',
    ...parcial,
  };
}

describe('crearMedicionFormSchema', () => {
  it('acepta una medición numérica válida con opcionales', () => {
    const resultado = schema.safeParse(
      valores({
        mano: 'derecha',
        bordeMm: '20',
        pesoCorporalKg: '72,5',
        nota: 'Buena sesión',
      }),
    );

    expect(resultado.success).toBe(true);
  });

  it('valida la fecha entre 2000-01-01 y hoy', () => {
    expect(schema.safeParse(valores({ fecha: '1999-12-31' })).success).toBe(false);
    expect(schema.safeParse(valores({ fecha: '2999-01-01' })).success).toBe(false);
    expect(schema.safeParse(valores({ fecha: '21-12-2026' })).success).toBe(false);
    expect(schema.safeParse(valores({ fecha: '2024-06-15' })).success).toBe(true);
  });

  it('valida el tipo y el valor numérico', () => {
    expect(schema.safeParse(valores({ tipo: '' })).success).toBe(false);
    expect(schema.safeParse(valores({ tipo: 'inexistente' })).success).toBe(false);
    expect(schema.safeParse(valores({ valorNumerico: '' })).success).toBe(false);
    expect(schema.safeParse(valores({ valorNumerico: '0' })).success).toBe(false);
    expect(schema.safeParse(valores({ valorNumerico: '301' })).success).toBe(false);
    expect(schema.safeParse(valores({ valorNumerico: '0,1' })).success).toBe(true);
  });

  it('valida rango de borde y peso corporal cuando el tipo los permite', () => {
    expect(schema.safeParse(valores({ bordeMm: '0' })).success).toBe(false);
    expect(schema.safeParse(valores({ bordeMm: '101' })).success).toBe(false);
    expect(schema.safeParse(valores({ bordeMm: '1,5' })).success).toBe(false);
    expect(schema.safeParse(valores({ bordeMm: '100' })).success).toBe(true);
    expect(schema.safeParse(valores({ pesoCorporalKg: '19,9' })).success).toBe(false);
    expect(schema.safeParse(valores({ pesoCorporalKg: '301' })).success).toBe(false);
    expect(schema.safeParse(valores({ pesoCorporalKg: '80' })).success).toBe(true);
  });

  it('ignora opcionales ocultos al cambiar de tipo', () => {
    const resultado = schema.safeParse(
      valores({
        tipo: tipoGrado.codigo,
        valorGrado: '7a',
        bordeMm: 'invalido',
        pesoCorporalKg: 'invalido',
        mano: 'invalido',
      }),
    );

    expect(resultado.success).toBe(true);
  });

  it('valida grado y texto', () => {
    expect(
      schema.safeParse(valores({ tipo: tipoGrado.codigo, valorGrado: '' })).success,
    ).toBe(false);
    expect(
      schema.safeParse(valores({ tipo: tipoGrado.codigo, valorGrado: '8a+' })).success,
    ).toBe(false);
    expect(
      schema.safeParse(valores({ tipo: tipoGrado.codigo, valorGrado: '7b+' })).success,
    ).toBe(true);
    expect(
      schema.safeParse(valores({ tipo: tipoTexto.codigo, valorTexto: '   ' })).success,
    ).toBe(false);
    expect(
      schema.safeParse(valores({ tipo: tipoTexto.codigo, valorTexto: 'Bien' })).success,
    ).toBe(true);
    expect(
      schema.safeParse(
        valores({ tipo: tipoTexto.codigo, valorTexto: 'a'.repeat(501) }),
      ).success,
    ).toBe(false);
  });

  it('limita la nota a 500 caracteres', () => {
    expect(schema.safeParse(valores({ nota: 'a'.repeat(500) })).success).toBe(true);
    expect(schema.safeParse(valores({ nota: 'a'.repeat(501) })).success).toBe(false);
  });
});

describe('aInputMedicion', () => {
  it('convierte la fuerza con sus opcionales y descarta los campos no permitidos', () => {
    const input = aInputMedicion(
      valores({
        tipo: tipoFuerza.codigo,
        valorNumerico: '45,5',
        mano: 'ambas',
        bordeMm: '20',
        pesoCorporalKg: '72,5',
        nota: '  Buena sesión  ',
      }),
      tipoFuerza,
    );

    expect(input).toEqual({
      fecha: '2026-12-21',
      tipo: tipoFuerza.codigo,
      valorNumerico: 45.5,
      mano: 'ambas',
      bordeMm: 20,
      pesoCorporalKg: 72.5,
      nota: 'Buena sesión',
    });
  });

  it('omite opcionales vacíos y valores de otro formato', () => {
    const input = aInputMedicion(
      valores({
        tipo: tipoGrado.codigo,
        valorGrado: '7a',
        valorNumerico: '999',
        valorTexto: 'no corresponde',
        mano: 'derecha',
        bordeMm: '50',
        pesoCorporalKg: '90',
        nota: '   ',
      }),
      tipoGrado,
    );

    expect(input).toEqual({
      fecha: '2026-12-21',
      tipo: tipoGrado.codigo,
      valorGrado: '7a',
    });
  });

  it('convierte texto libre', () => {
    const input = aInputMedicion(
      valores({ tipo: tipoTexto.codigo, valorTexto: '  Mejoré el movimiento  ' }),
      tipoTexto,
    );

    expect(input).toEqual({
      fecha: '2026-12-21',
      tipo: tipoTexto.codigo,
      valorTexto: 'Mejoré el movimiento',
    });
  });
});

describe('valores de formulario', () => {
  it('usa la fecha de hoy y el tipo indicado', () => {
    const inicial = valoresIniciales(tipoFuerza);

    expect(inicial.fecha).toBe(fechaHoyIso());
    expect(inicial.tipo).toBe(tipoFuerza.codigo);
    expect(inicial.valorNumerico).toBe('');
  });

  it('convierte una medición existente a valores del formulario', () => {
    const medicion: Medicion = {
      id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
      alumnoId: '11111111-1111-4111-8111-111111111111',
      fecha: '2026-12-21',
      tipo: tipoFuerza.codigo,
      valorNumerico: 45.5,
      unidad: 'kg',
      mano: 'izquierda',
      bordeMm: 20,
      pesoCorporalKg: 72.5,
      nota: 'Buena',
      createdAt: '2026-12-21T10:00:00.000Z',
      updatedAt: '2026-12-21T10:00:00.000Z',
    };

    expect(aValoresFormulario(medicion)).toEqual({
      fecha: '2026-12-21',
      tipo: tipoFuerza.codigo,
      valorNumerico: '45.5',
      valorGrado: '',
      valorTexto: '',
      mano: 'izquierda',
      bordeMm: '20',
      pesoCorporalKg: '72.5',
      nota: 'Buena',
    });
  });
});
