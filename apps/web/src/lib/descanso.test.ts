import { describe, expect, it } from 'vitest';
import {
  formatRepeticiones,
  formatSeries,
  textoConValor,
} from './descanso';

describe('formatSeries y formatRepeticiones', () => {
  it('pluraliza series y repeticiones', () => {
    expect(formatSeries(1)).toBe('1 serie');
    expect(formatSeries(3)).toBe('3 series');
    expect(formatRepeticiones(1)).toBe('1 repetición');
    expect(formatRepeticiones(10)).toBe('10 repeticiones');
  });
});

describe('textoConValor', () => {
  it('deja pasar el texto tal cual si tiene contenido', () => {
    expect(textoConValor('1 min con banda')).toBe('1 min con banda');
    expect(textoConValor(' 45 s ')).toBe(' 45 s ');
  });

  it('devuelve undefined si falta o está vacío', () => {
    expect(textoConValor(undefined)).toBeUndefined();
    expect(textoConValor('')).toBeUndefined();
    expect(textoConValor('   ')).toBeUndefined();
  });
});
