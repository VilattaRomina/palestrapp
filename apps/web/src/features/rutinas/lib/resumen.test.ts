import { describe, expect, it } from 'vitest';
import { resumenEjercicio } from './resumen';

describe('resumenEjercicio', () => {
  it('resume repeticiones y descanso', () => {
    expect(resumenEjercicio({ series: 3, repeticiones: 8, descanso: '1 min 30 s' })).toBe(
      '3 series · 8 repeticiones · descanso 1 min 30 s',
    );
  });

  it('muestra la duración tal cual la escribió el profe', () => {
    expect(
      resumenEjercicio({ series: 4, duracion: '40 segundos', descanso: '45 s' }),
    ).toBe('4 series · 40 segundos · descanso 45 s');
  });

  it('usa singular para una serie', () => {
    expect(resumenEjercicio({ series: 1, repeticiones: 5 })).toBe(
      '1 serie · 5 repeticiones · sin descanso indicado',
    );
  });

  it('indica cuando no hay descanso', () => {
    expect(resumenEjercicio({ series: 2, duracion: '2 min', descanso: '  ' })).toBe(
      '2 series · 2 min · sin descanso indicado',
    );
  });
});
