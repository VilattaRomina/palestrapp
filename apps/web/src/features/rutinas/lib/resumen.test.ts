import { describe, expect, it } from 'vitest';
import { resumenEjercicio } from './resumen';

describe('resumenEjercicio', () => {
  it('resume repeticiones y descanso', () => {
    expect(resumenEjercicio({ series: 3, repeticiones: 8, descansoSegundos: 90 })).toBe(
      '3 series · 8 repeticiones · descanso 1 min 30 s',
    );
  });

  it('resume duración', () => {
    expect(resumenEjercicio({ series: 4, duracionSegundos: 40, descansoSegundos: 45 })).toBe(
      '4 series · 40 segundos · descanso 45 s',
    );
  });

  it('usa singular para una serie', () => {
    expect(resumenEjercicio({ series: 1, repeticiones: 5 })).toBe(
      '1 serie · 5 repeticiones · sin descanso indicado',
    );
  });

  it('muestra el descanso sin descanso cuando falta', () => {
    expect(
      resumenEjercicio({ series: 2, duracionSegundos: 120, descansoSegundos: 120 }),
    ).toBe('2 series · 2 min · descanso 2 min');
  });
});
