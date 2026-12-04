import { describe, expect, it } from 'vitest';
import { pluralizar } from './plural';

describe('pluralizar', () => {
  it('usa el singular para uno', () => {
    expect(pluralizar(1, 'boulder', 'boulders')).toBe('1 boulder');
  });

  it('usa el plural para cero y varios', () => {
    expect(pluralizar(0, 'boulder', 'boulders')).toBe('0 boulders');
    expect(pluralizar(2, 'boulder', 'boulders')).toBe('2 boulders');
  });

  it('pluraliza agregando s cuando no se indica el plural', () => {
    expect(pluralizar(1, 'muro')).toBe('1 muro');
    expect(pluralizar(3, 'muro')).toBe('3 muros');
    expect(pluralizar(2, 'visible', 'visibles')).toBe('2 visibles');
  });
});
