import { describe, expect, it } from 'vitest';
import {
  alDia,
  clasesRestantes,
  estadoPeriodo,
  esFechaDelPeriodo,
  periodoActual,
  periodoDeFecha,
  rangoFechasPeriodo,
} from './estado';

describe('periodoDeFecha', () => {
  it('extrae el período de una fecha ISO', () => {
    expect(periodoDeFecha('2026-11-29')).toBe('2026-11');
  });

  it('rechaza fechas que no son ISO', () => {
    expect(periodoDeFecha('29/11/2026')).toBeNull();
  });
});

describe('periodoActual', () => {
  it('usa el año y el mes de la fecha dada', () => {
    expect(periodoActual(new Date(2026, 0, 15))).toBe('2026-01');
    expect(periodoActual(new Date(2026, 10, 15))).toBe('2026-11');
  });
});

describe('rangoFechasPeriodo', () => {
  it('devuelve el primer y último día del período', () => {
    expect(rangoFechasPeriodo('2026-02')).toEqual({ min: '2026-02-01', max: '2026-02-28' });
    expect(rangoFechasPeriodo('2028-02')).toEqual({ min: '2028-02-01', max: '2028-02-29' });
  });

  it('devuelve null para períodos inválidos', () => {
    expect(rangoFechasPeriodo('2026-13')).toBeNull();
    expect(rangoFechasPeriodo('noviembre')).toBeNull();
  });
});

describe('esFechaDelPeriodo', () => {
  it('acepta solo fechas del período indicado', () => {
    expect(esFechaDelPeriodo('2026-11-01', '2026-11')).toBe(true);
    expect(esFechaDelPeriodo('2026-11-30', '2026-11')).toBe(true);
    expect(esFechaDelPeriodo('2026-12-01', '2026-11')).toBe(false);
    expect(esFechaDelPeriodo('2026-10-31', '2026-11')).toBe(false);
  });
});

describe('clasesRestantes', () => {
  it('descuenta las asistencias del período', () => {
    expect(clasesRestantes(12, 4)).toBe(8);
  });

  it('nunca devuelve un número negativo', () => {
    expect(clasesRestantes(4, 7)).toBe(0);
  });
});

describe('estadoPeriodo', () => {
  const pagos = [
    { periodo: '2026-10', estado: 'pagado' as const },
    { periodo: '2026-11', estado: 'pendiente' as const },
  ];

  it('considera pagado si hay un pago pagado del período', () => {
    expect(estadoPeriodo([...pagos, { periodo: '2026-11', estado: 'pagado' }], '2026-11')).toBe(
      'pagado',
    );
  });

  it('considera pendiente si hay pagos pero ninguno pagado', () => {
    expect(estadoPeriodo(pagos, '2026-11')).toBe('pendiente');
  });

  it('considera sin pago si no hay pagos del período', () => {
    expect(estadoPeriodo(pagos, '2026-12')).toBe('sin_pago');
  });

  it('alDia es verdadero solo cuando está pagado', () => {
    expect(alDia(pagos, '2026-10')).toBe(true);
    expect(alDia(pagos, '2026-11')).toBe(false);
  });
});
