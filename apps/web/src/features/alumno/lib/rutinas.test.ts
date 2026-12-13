import { describe, expect, it } from 'vitest';
import type { RutinaResumen } from '@/services/types';
import { vistaRutinas } from './rutinas';

function rutina(id: string, nombre: string): RutinaResumen {
  return {
    id,
    alumnoId: 'a1',
    nombre,
    etiqueta: null,
    activa: true,
    ejerciciosCount: 3,
    createdAt: '2026-12-13T10:00:00.000Z',
    updatedAt: '2026-12-13T10:00:00.000Z',
  };
}

describe('vistaRutinas', () => {
  it('devuelve vacío cuando no hay rutinas activas', () => {
    expect(vistaRutinas([])).toEqual({ tipo: 'vacio' });
  });

  it('abre directo el detalle cuando hay una sola rutina', () => {
    const unica = rutina('r1', 'Fuerza');

    expect(vistaRutinas([unica])).toEqual({ tipo: 'unica', rutina: unica });
  });

  it('lista las tarjetas cuando hay varias rutinas', () => {
    const una = rutina('r1', 'Fuerza');
    const otra = rutina('r2', 'Muro');

    expect(vistaRutinas([una, otra])).toEqual({ tipo: 'lista', rutinas: [una, otra] });
  });
});
