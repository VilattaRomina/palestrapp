import { describe, expect, it } from 'vitest';
import { evaluarCambioFoto, marcadoresTrasCambioFoto } from './cambioFoto';

describe('evaluarCambioFoto', () => {
  it('no hace nada si se elige la misma foto', () => {
    expect(
      evaluarCambioFoto({
        fotoActualId: 'foto-1',
        nuevaFotoId: 'foto-1',
        totalMarcadores: 3,
      }),
    ).toBe('sin-cambios');
  });

  it('cambia directo si el boulder no tiene marcadores', () => {
    expect(
      evaluarCambioFoto({
        fotoActualId: 'foto-1',
        nuevaFotoId: 'foto-2',
        totalMarcadores: 0,
      }),
    ).toBe('directo');
  });

  it('pregunta antes de cambiar si hay marcadores', () => {
    expect(
      evaluarCambioFoto({
        fotoActualId: 'foto-1',
        nuevaFotoId: 'foto-2',
        totalMarcadores: 2,
      }),
    ).toBe('preguntar');
  });
});

describe('marcadoresTrasCambioFoto', () => {
  const marcadores = [{ tipo: 'mano' }, { tipo: 'pie' }];

  it('conserva los marcadores para reubicarlos', () => {
    expect(marcadoresTrasCambioFoto(marcadores, 'conservar')).toEqual(marcadores);
  });

  it('vacía los marcadores al empezar de cero', () => {
    expect(marcadoresTrasCambioFoto(marcadores, 'empezar-de-cero')).toEqual([]);
  });
});
