import { describe, expect, it } from 'vitest';
import type { ReferenciaEjercicio } from '@/services/referenciaEjerciciosService';
import {
  categoriasReferencia,
  etiquetaCategoriaReferencia,
  etiquetaNivelReferencia,
  existeEnBiblioteca,
  filtrarReferencias,
  inferirCategoriaEjercicio,
  inferirMedidaEjercicio,
  TODAS_LAS_CATEGORIAS,
} from './referencia';

function referencia(
  parcial: Partial<ReferenciaEjercicio> & Pick<ReferenciaEjercicio, 'id' | 'name'>,
): ReferenciaEjercicio {
  return {
    force: null,
    level: 'beginner',
    mechanic: null,
    equipment: null,
    primaryMuscles: [],
    secondaryMuscles: [],
    instructions: [],
    category: 'strength',
    images: [],
    ...parcial,
  };
}

const referencias = [
  referencia({
    id: 'squat',
    name: 'Bodyweight Squat',
    category: 'strength',
    equipment: 'body only',
    primaryMuscles: ['quadriceps'],
  }),
  referencia({
    id: 'hamstring',
    name: 'Hamstring Stretch',
    category: 'stretching',
    primaryMuscles: ['hamstrings'],
  }),
  referencia({
    id: 'pullup',
    name: 'Pullups',
    category: 'strength',
    equipment: 'body only',
    primaryMuscles: ['lats'],
  }),
];

describe('filtrarReferencias', () => {
  it('devuelve todo sin búsqueda ni categoría', () => {
    expect(filtrarReferencias(referencias, '', TODAS_LAS_CATEGORIAS)).toHaveLength(3);
  });

  it('filtra por nombre sin distinguir mayúsculas', () => {
    expect(filtrarReferencias(referencias, 'squat', TODAS_LAS_CATEGORIAS)).toEqual([
      referencias[0],
    ]);
  });

  it('busca también por músculo y equipamiento', () => {
    expect(filtrarReferencias(referencias, 'lats', TODAS_LAS_CATEGORIAS)).toEqual([
      referencias[2],
    ]);
    expect(filtrarReferencias(referencias, 'body', TODAS_LAS_CATEGORIAS)).toHaveLength(2);
  });

  it('combina búsqueda y categoría', () => {
    expect(filtrarReferencias(referencias, 'body', 'stretching')).toEqual([]);
  });
});

describe('categoriasReferencia', () => {
  it('devuelve las categorías presentes sin repetir y ordenadas', () => {
    expect(categoriasReferencia(referencias)).toEqual(['strength', 'stretching']);
  });
});

describe('inferencias para la biblioteca', () => {
  it('mapea stretching a movilidad y tiempo', () => {
    const estiramiento = referencia({
      id: 'stretch',
      name: 'Hamstring Stretch',
      category: 'stretching',
    });

    expect(inferirCategoriaEjercicio(estiramiento)).toBe('movilidad');
    expect(inferirMedidaEjercicio(estiramiento)).toBe('tiempo');
  });

  it('mapea cardio a calentamiento y el resto a fuerza', () => {
    expect(
      inferirCategoriaEjercicio(
        referencia({ id: 'cardio', name: 'Jogging', category: 'cardio' }),
      ),
    ).toBe('calentamiento');
    expect(
      inferirCategoriaEjercicio(
        referencia({ id: 'fuerza', name: 'Pullups', category: 'strength' }),
      ),
    ).toBe('fuerza');
    expect(
      inferirMedidaEjercicio(
        referencia({ id: 'fuerza', name: 'Pullups', category: 'strength' }),
      ),
    ).toBe('repeticiones');
  });

  it('manda abdominales a core', () => {
    expect(
      inferirCategoriaEjercicio(
        referencia({
          id: 'plank',
          name: 'Plank',
          category: 'strength',
          primaryMuscles: ['abdominals'],
        }),
      ),
    ).toBe('core');
  });
});

describe('existeEnBiblioteca', () => {
  const biblioteca = [
    { nombre: 'Dominadas', activo: true },
    { nombre: 'Sentadilla al aire', activo: false },
  ];

  it('detecta nombres activos sin distinguir mayúsculas', () => {
    expect(existeEnBiblioteca(biblioteca, 'dominadas')).toBe(true);
  });

  it('no cuenta ejercicios archivados ni nombres distintos', () => {
    expect(existeEnBiblioteca(biblioteca, 'Sentadilla al aire')).toBe(false);
    expect(existeEnBiblioteca(biblioteca, 'Pullups')).toBe(false);
  });
});

describe('etiquetas', () => {
  it('traduce categorías y niveles conocidos', () => {
    expect(etiquetaCategoriaReferencia('strength')).toBe('Fuerza');
    expect(etiquetaNivelReferencia('beginner')).toBe('Principiante');
  });

  it('deja el valor original si no hay traducción', () => {
    expect(etiquetaCategoriaReferencia('otra')).toBe('otra');
    expect(etiquetaNivelReferencia('otro')).toBe('otro');
  });
});
