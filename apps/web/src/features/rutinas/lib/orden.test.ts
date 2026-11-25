import { describe, expect, it } from 'vitest';
import { moverAbajo, moverArriba, reordenar } from './orden';

const items = ['a', 'b', 'c'];

describe('orden de rutina', () => {
  it('mueve un ítem hacia arriba sin mutar el original', () => {
    expect(moverArriba(items, 1)).toEqual(['b', 'a', 'c']);
    expect(items).toEqual(['a', 'b', 'c']);
  });

  it('mueve un ítem hacia abajo', () => {
    expect(moverAbajo(items, 1)).toEqual(['a', 'c', 'b']);
  });

  it('no cambia el orden en los límites', () => {
    expect(moverArriba(items, 0)).toEqual(items);
    expect(moverAbajo(items, 2)).toEqual(items);
  });

  it('reordena entre posiciones arbitrarias', () => {
    expect(reordenar(items, 0, 2)).toEqual(['b', 'c', 'a']);
  });
});
