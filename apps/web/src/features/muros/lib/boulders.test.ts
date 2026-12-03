import { describe, expect, it } from 'vitest';
import { filtrarBoulders, filtrarPorEstado, gradosDisponibles } from './boulders';

const boulders = [
  { nombre: 'Techo', grado: '6b' as const },
  { nombre: 'Placa', grado: '5' as const },
  { nombre: 'Regleta', grado: '6b' as const },
  { nombre: 'Compresión', grado: '6a' as const },
];

describe('gradosDisponibles', () => {
  it('devuelve los grados presentes en orden canónico y sin repetir', () => {
    expect(gradosDisponibles(boulders)).toEqual(['5', '6a', '6b']);
  });

  it('devuelve una lista vacía si no hay boulders', () => {
    expect(gradosDisponibles([])).toEqual([]);
  });
});

describe('filtrarBoulders', () => {
  it('ordena por grado y luego por nombre', () => {
    expect(filtrarBoulders(boulders, 'todos').map((boulder) => boulder.nombre)).toEqual([
      'Placa',
      'Compresión',
      'Regleta',
      'Techo',
    ]);
  });

  it('filtra por un grado puntual', () => {
    expect(filtrarBoulders(boulders, '6b').map((boulder) => boulder.nombre)).toEqual([
      'Regleta',
      'Techo',
    ]);
  });
});

describe('filtrarPorEstado', () => {
  const conVisibilidad = [
    { nombre: 'Visible', visible: true },
    { nombre: 'Oculto', visible: false },
    { nombre: 'Otro visible', visible: true },
  ];

  it('devuelve todo con estado todos', () => {
    expect(filtrarPorEstado(conVisibilidad, 'todos')).toHaveLength(3);
  });

  it('filtra visibles y ocultos', () => {
    expect(filtrarPorEstado(conVisibilidad, 'visible').map((boulder) => boulder.nombre)).toEqual([
      'Visible',
      'Otro visible',
    ]);
    expect(filtrarPorEstado(conVisibilidad, 'oculto').map((boulder) => boulder.nombre)).toEqual([
      'Oculto',
    ]);
  });
});
