import { describe, expect, it } from 'vitest';
import {
  estadoBoulder,
  filtrarBoulders,
  filtrarBouldersListado,
  filtrarPorEstado,
  filtrarPorGrado,
  gradosDisponibles,
  murosDisponibles,
} from './boulders';

const HOY = '2026-12-04';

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

describe('murosDisponibles', () => {
  it('devuelve muros únicos ordenados por nombre', () => {
    expect(
      murosDisponibles([
        { muroId: 'b', muroNombre: 'Zeta' },
        { muroId: 'a', muroNombre: 'Alfa' },
        { muroId: 'b', muroNombre: 'Zeta' },
      ]),
    ).toEqual([
      { id: 'a', nombre: 'Alfa' },
      { id: 'b', nombre: 'Zeta' },
    ]);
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

describe('filtrarPorGrado', () => {
  const recientes = [
    { nombre: 'Uno', grado: '6a' as const },
    { nombre: 'Dos', grado: '5' as const },
    { nombre: 'Tres', grado: '6a' as const },
  ];

  it('filtra por grado preservando el orden recibido (más recientes primero)', () => {
    expect(filtrarPorGrado(recientes, '6a').map((boulder) => boulder.nombre)).toEqual([
      'Uno',
      'Tres',
    ]);
  });

  it('con todos devuelve una copia en el mismo orden', () => {
    const resultado = filtrarPorGrado(recientes, 'todos');

    expect(resultado.map((boulder) => boulder.nombre)).toEqual(['Uno', 'Dos', 'Tres']);
    expect(resultado).not.toBe(recientes);
  });
});

describe('estadoBoulder', () => {
  it('marca vencido cuando la fecha es anterior a hoy', () => {
    expect(estadoBoulder({ visible: true, fechaVencimiento: '2026-12-03' }, HOY)).toBe('vencido');
  });

  it('no marca vencido cuando la fecha es hoy', () => {
    expect(estadoBoulder({ visible: true, fechaVencimiento: HOY }, HOY)).toBe('visible');
  });

  it('da prioridad a vencido sobre oculto', () => {
    expect(estadoBoulder({ visible: false, fechaVencimiento: '2026-12-03' }, HOY)).toBe('vencido');
  });

  it('distingue visible de oculto cuando no hay vencimiento', () => {
    expect(estadoBoulder({ visible: true }, HOY)).toBe('visible');
    expect(estadoBoulder({ visible: false }, HOY)).toBe('oculto');
  });
});

describe('filtrarPorEstado', () => {
  const conVisibilidad = [
    { nombre: 'Visible', visible: true },
    { nombre: 'Oculto', visible: false },
    { nombre: 'Vencido', visible: true, fechaVencimiento: '2026-12-01' },
  ];

  it('devuelve todo con estado todos', () => {
    expect(filtrarPorEstado(conVisibilidad, 'todos', HOY)).toHaveLength(3);
  });

  it('filtra visibles, ocultos y vencidos', () => {
    expect(
      filtrarPorEstado(conVisibilidad, 'visible', HOY).map((boulder) => boulder.nombre),
    ).toEqual(['Visible']);
    expect(
      filtrarPorEstado(conVisibilidad, 'oculto', HOY).map((boulder) => boulder.nombre),
    ).toEqual(['Oculto']);
    expect(
      filtrarPorEstado(conVisibilidad, 'vencido', HOY).map((boulder) => boulder.nombre),
    ).toEqual(['Vencido']);
  });
});

describe('filtrarBouldersListado', () => {
  const listado = [
    {
      nombre: 'A',
      muroId: 'muro-1',
      muroNombre: 'Muro 1',
      grado: '6a' as const,
      visible: true,
    },
    {
      nombre: 'B',
      muroId: 'muro-1',
      muroNombre: 'Muro 1',
      grado: '6b' as const,
      visible: false,
    },
    {
      nombre: 'C',
      muroId: 'muro-2',
      muroNombre: 'Muro 2',
      grado: '6a' as const,
      visible: true,
      fechaVencimiento: '2026-12-01',
    },
  ];

  it('combina muro, grado y estado', () => {
    expect(
      filtrarBouldersListado(
        listado,
        { muroId: 'muro-1', grado: '6b', estado: 'oculto' },
        HOY,
      ).map((boulder) => boulder.nombre),
    ).toEqual(['B']);
  });

  it('permite todos en cualquier filtro', () => {
    expect(
      filtrarBouldersListado(
        listado,
        { muroId: 'todos', grado: 'todos', estado: 'vencido' },
        HOY,
      ).map((boulder) => boulder.nombre),
    ).toEqual(['C']);
  });
});
