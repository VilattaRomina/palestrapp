import { describe, expect, it } from 'vitest';
import { resumenEjercicio } from './resumen';

describe('resumenEjercicio', () => {
  it('resume repeticiones y descanso', () => {
    expect(resumenEjercicio({ series: 3, repeticiones: 8, descansoSegundos: 90 })).toBe(
      '3 series · 8 reps · descanso 90 s',
    );
  });

  it('resume duración', () => {
    expect(resumenEjercicio({ series: 4, duracionSegundos: 40, descansoSegundos: 45 })).toBe(
      '4 series · 40 s · descanso 45 s',
    );
  });

  it('usa singular para una serie', () => {
    expect(resumenEjercicio({ series: 1, repeticiones: 5 })).toBe('1 serie · 5 reps');
  });
});
