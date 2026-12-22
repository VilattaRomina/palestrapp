import { describe, expect, it } from 'vitest';
import type { Medicion } from '@/services/types';
import {
  aInputMedicion,
  aValoresFormulario,
  fechaHoyIso,
  medicionFormSchema,
  valoresIniciales,
  valoresVacios,
} from './formulario';

const FECHA = '2026-12-21';

function valores(parcial: Partial<ReturnType<typeof valoresVacios>>) {
  return {
    ...valoresVacios(FECHA),
    ...parcial,
  };
}

describe('medicionFormSchema', () => {
  it('usa la fecha de hoy por defecto y acepta campos vacíos', () => {
    const inicial = valoresIniciales();

    expect(inicial.fecha).toBe(fechaHoyIso());
    expect(inicial.pesoKg).toBe('');
    expect(medicionFormSchema.safeParse(inicial).success).toBe(true);
    expect(
      medicionFormSchema.safeParse({ ...inicial, fecha: '2026-12-21' }).success,
    ).toBe(true);
  });

  it('exige una fecha válida entre 2000-01-01 y hoy', () => {
    expect(medicionFormSchema.safeParse(valores({ fecha: '' })).success).toBe(false);
    expect(
      medicionFormSchema.safeParse(valores({ fecha: '21-12-2026' })).success,
    ).toBe(false);
    expect(
      medicionFormSchema.safeParse(valores({ fecha: '1999-12-31' })).success,
    ).toBe(false);
    expect(
      medicionFormSchema.safeParse(valores({ fecha: '2999-01-01' })).success,
    ).toBe(false);
    expect(
      medicionFormSchema.safeParse(valores({ fecha: '2024-06-15' })).success,
    ).toBe(true);
  });

  it('acepta coma o punto y hasta dos decimales', () => {
    expect(
      medicionFormSchema.safeParse(
        valores({
          pesoKg: '72,5',
          fuerzaMaxDerechaKg: '45.25',
          fuerzaMaxIzquierdaKg: '0',
          relacionFuerzaPesoDerechaPct: '62,75',
          relacionFuerzaPesoIzquierdaPct: '61.50',
          simetriaPct: '500',
        }),
      ).success,
    ).toBe(true);
  });

  it('rechaza más de dos decimales y valores no numéricos', () => {
    expect(
      medicionFormSchema.safeParse(valores({ pesoKg: '72,555' })).success,
    ).toBe(false);
    expect(
      medicionFormSchema.safeParse(valores({ pesoKg: 'abc' })).success,
    ).toBe(false);
    expect(
      medicionFormSchema.safeParse(valores({ pesoKg: '72,5,1' })).success,
    ).toBe(false);
    expect(
      medicionFormSchema.safeParse(valores({ pesoKg: '72 kg' })).success,
    ).toBe(false);
  });

  it('valida rangos amplios por campo y sin cálculos cruzados', () => {
    expect(medicionFormSchema.safeParse(valores({ pesoKg: '19,99' })).success).toBe(false);
    expect(medicionFormSchema.safeParse(valores({ pesoKg: '250,01' })).success).toBe(false);
    expect(medicionFormSchema.safeParse(valores({ pesoKg: '20' })).success).toBe(true);
    expect(medicionFormSchema.safeParse(valores({ pesoKg: '250' })).success).toBe(true);

    expect(
      medicionFormSchema.safeParse(valores({ fuerzaMaxDerechaKg: '300,01' })).success,
    ).toBe(false);
    expect(
      medicionFormSchema.safeParse(valores({ fuerzaMaxIzquierdaKg: '300,01' })).success,
    ).toBe(false);
    expect(
      medicionFormSchema.safeParse(valores({ fuerzaMaxDerechaKg: '0' })).success,
    ).toBe(true);
    expect(
      medicionFormSchema.safeParse(valores({ fuerzaMaxIzquierdaKg: '300' })).success,
    ).toBe(true);

    expect(
      medicionFormSchema.safeParse(valores({ relacionFuerzaPesoDerechaPct: '500,01' }))
        .success,
    ).toBe(false);
    expect(
      medicionFormSchema.safeParse(valores({ relacionFuerzaPesoIzquierdaPct: '500,01' }))
        .success,
    ).toBe(false);
    expect(medicionFormSchema.safeParse(valores({ simetriaPct: '500,01' })).success).toBe(
      false,
    );

    // No valida que la relación coincida con fuerza/peso ni que la simetría se derive.
    expect(
      medicionFormSchema.safeParse(
        valores({
          pesoKg: '70',
          fuerzaMaxDerechaKg: '40',
          relacionFuerzaPesoDerechaPct: '99',
          simetriaPct: '1',
        }),
      ).success,
    ).toBe(true);
  });

  it('devuelve el mensaje de error en el campo correspondiente', () => {
    const resultado = medicionFormSchema.safeParse(valores({ pesoKg: '300' }));

    expect(resultado.success).toBe(false);
    if (!resultado.success) {
      expect(resultado.error.issues[0]?.path).toEqual(['pesoKg']);
      expect(resultado.error.issues[0]?.message).toBe(
        'Ingresá un peso entre 20 y 250 kg',
      );
    }
  });
});

describe('aInputMedicion', () => {
  it('convierte coma y punto a números exactos y omite vacíos', () => {
    const input = aInputMedicion(
      valores({
        pesoKg: '72,5',
        fuerzaMaxDerechaKg: '45.50',
        relacionFuerzaPesoDerechaPct: '62,75',
        simetriaPct: '97.24',
      }),
    );

    expect(input).toEqual({
      fecha: FECHA,
      pesoKg: 72.5,
      fuerzaMaxDerechaKg: 45.5,
      relacionFuerzaPesoDerechaPct: 62.75,
      simetriaPct: 97.24,
    });
  });

  it('guarda solo la fecha si no hay valores', () => {
    expect(aInputMedicion(valores({}))).toEqual({ fecha: FECHA });
  });
});

describe('aValoresFormulario', () => {
  it('precarga los valores guardados con coma y deja vacíos los ausentes', () => {
    const medicion: Medicion = {
      id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
      alumnoId: '11111111-1111-4111-8111-111111111111',
      fecha: FECHA,
      pesoKg: 72.5,
      fuerzaMaxIzquierdaKg: 44.25,
      simetriaPct: 97.24,
      createdAt: '2026-12-21T10:00:00.000Z',
      updatedAt: '2026-12-21T10:00:00.000Z',
    };

    expect(aValoresFormulario(medicion)).toEqual({
      fecha: FECHA,
      pesoKg: '72,5',
      fuerzaMaxDerechaKg: '',
      fuerzaMaxIzquierdaKg: '44,25',
      relacionFuerzaPesoDerechaPct: '',
      relacionFuerzaPesoIzquierdaPct: '',
      simetriaPct: '97,24',
    });
  });

  it('hace ida y vuelta sin cambiar los valores', () => {
    const medicion: Medicion = {
      id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
      alumnoId: '11111111-1111-4111-8111-111111111111',
      fecha: FECHA,
      pesoKg: 72.5,
      fuerzaMaxDerechaKg: 45.5,
      relacionFuerzaPesoIzquierdaPct: 61.03,
      createdAt: '2026-12-21T10:00:00.000Z',
      updatedAt: '2026-12-21T10:00:00.000Z',
    };

    expect(aInputMedicion(aValoresFormulario(medicion))).toEqual({
      fecha: FECHA,
      pesoKg: 72.5,
      fuerzaMaxDerechaKg: 45.5,
      relacionFuerzaPesoIzquierdaPct: 61.03,
    });
  });
});
