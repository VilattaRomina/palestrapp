import { describe, expect, it } from 'vitest';
import {
  capitalizarInicial,
  finDePeriodo,
  proporcionClases,
  resumenEjercicioAlumno,
} from './formato';

describe('resumenEjercicioAlumno', () => {
  it('muestra series, repeticiones y descanso', () => {
    expect(
      resumenEjercicioAlumno({ series: 3, repeticiones: 8, descanso: '1 min 30 s' }),
    ).toBe('3 series · 8 repeticiones · 1 min 30 s');
  });

  it('muestra series, duración y descanso', () => {
    expect(
      resumenEjercicioAlumno({ series: 4, duracion: '40 segundos', descanso: '45 s' }),
    ).toBe('4 series · 40 segundos · 45 s');
  });

  it('indica cuando no hay descanso', () => {
    expect(resumenEjercicioAlumno({ series: 2, repeticiones: 10 })).toBe(
      '2 series · 10 repeticiones · Sin descanso indicado',
    );
  });

  it('usa singular para una serie', () => {
    expect(resumenEjercicioAlumno({ series: 1, repeticiones: 5 })).toBe(
      '1 serie · 5 repeticiones · Sin descanso indicado',
    );
  });
});

describe('capitalizarInicial', () => {
  it('capitaliza solo la primera letra', () => {
    expect(capitalizarInicial('calentamiento')).toBe('Calentamiento');
    expect(capitalizarInicial('movilidad de hombros')).toBe('Movilidad de hombros');
  });

  it('deja igual un texto vacío', () => {
    expect(capitalizarInicial('')).toBe('');
  });
});

describe('finDePeriodo', () => {
  it('devuelve el último día del mes', () => {
    expect(finDePeriodo('2026-11')).toBe('30/11');
    expect(finDePeriodo('2026-02')).toBe('28/02');
    expect(finDePeriodo('2024-02')).toBe('29/02');
  });

  it('devuelve el período original si es inválido', () => {
    expect(finDePeriodo('2026-13')).toBe('2026-13');
    expect(finDePeriodo('sin-formato')).toBe('sin-formato');
  });
});

describe('proporcionClases', () => {
  it('calcula la proporción de clases restantes', () => {
    expect(proporcionClases(6, 8)).toBe(0.75);
    expect(proporcionClases(0, 8)).toBe(0);
    expect(proporcionClases(10, 8)).toBe(1);
  });

  it('devuelve 0 si el total no es positivo', () => {
    expect(proporcionClases(3, 0)).toBe(0);
  });
});
