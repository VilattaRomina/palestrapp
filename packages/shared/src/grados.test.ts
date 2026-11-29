import { describe, expect, it } from 'vitest';
import { GRADOS, compareGrados, esGradoValido } from './grados';

describe('compareGrados', () => {
  it('ordena según la escala francesa y no alfabéticamente', () => {
    const desordenados = ['7a', '5+', '6b', '4+', '8a', '6a+', '4'];
    const ordenados = [...desordenados].sort(compareGrados);

    expect(ordenados).toEqual(['4', '4+', '5+', '6a+', '6b', '7a', '8a']);
  });

  it('considera iguales a los grados idénticos', () => {
    expect(compareGrados('6b+', '6b+')).toBe(0);
  });

  it('devuelve negativo si el primero es más fácil', () => {
    expect(compareGrados('5', '7c')).toBeLessThan(0);
  });

  it('devuelve positivo si el primero es más difícil', () => {
    expect(compareGrados('8a', '4')).toBeGreaterThan(0);
  });

  it('mantiene el orden canónico completo', () => {
    const copia = [...GRADOS];

    expect(copia.sort(compareGrados)).toEqual([...GRADOS]);
  });

  it('falla con grados desconocidos', () => {
    expect(() => compareGrados('9a', '4')).toThrow('Grado inválido: 9a');
  });
});

describe('esGradoValido', () => {
  it('acepta grados de la escala', () => {
    expect(esGradoValido('6c+')).toBe(true);
  });

  it('rechaza grados fuera de la escala', () => {
    expect(esGradoValido('V4')).toBe(false);
  });
});
