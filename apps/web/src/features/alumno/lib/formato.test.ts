import { describe, expect, it } from 'vitest';
import { finDePeriodo, proporcionClases, resumenEjercicioAlumno } from './formato';

describe('resumenEjercicioAlumno', () => {
  it('muestra series por repeticiones', () => {
    expect(resumenEjercicioAlumno({ series: 3, repeticiones: 8 })).toBe('3 × 8');
  });

  it('muestra series por duración', () => {
    expect(resumenEjercicioAlumno({ series: 4, duracionSegundos: 40 })).toBe('4 × 40 s');
  });

  it('muestra solo las series cuando no hay métrica', () => {
    expect(resumenEjercicioAlumno({ series: 2 })).toBe('2 series');
    expect(resumenEjercicioAlumno({ series: 1 })).toBe('1 serie');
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
