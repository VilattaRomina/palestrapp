import { describe, expect, it } from 'vitest';
import type { Ejercicio } from '@/services/types';
import { agruparPorCategoria, coincideBusqueda, normalizarTexto } from './categorias';

function ejercicio(nombre: string, categoria: Ejercicio['categoria']): Ejercicio {
  return {
    id: nombre,
    nombre,
    categoria,
    medida: 'repeticiones',
    esBase: false,
    activo: true,
    rutinasCount: 0,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  };
}

const catalogo = [
  ejercicio('Plancha frontal', 'core'),
  ejercicio('Dominadas', 'fuerza'),
  ejercicio('Traversing', 'escalada'),
  ejercicio('Movilidad de cadera', 'calentamiento'),
  ejercicio('Traversing en diedro', 'escalada'),
];

describe('agruparPorCategoria', () => {
  it('agrupa en el orden canónico de las categorías', () => {
    const grupos = agruparPorCategoria(catalogo);

    expect(grupos.map((grupo) => grupo.categoria)).toEqual([
      'calentamiento',
      'escalada',
      'fuerza',
      'core',
    ]);
    expect(grupos[1]?.etiqueta).toBe('Escalada en muro');
    expect(grupos[1]?.ejercicios.map((item) => item.nombre)).toEqual([
      'Traversing',
      'Traversing en diedro',
    ]);
  });

  it('omite las categorías vacías', () => {
    const grupos = agruparPorCategoria([ejercicio('Dominadas', 'fuerza')]);

    expect(grupos).toHaveLength(1);
    expect(grupos[0]?.categoria).toBe('fuerza');
  });

  it('devuelve una lista vacía sin ejercicios', () => {
    expect(agruparPorCategoria([])).toEqual([]);
  });
});

describe('coincideBusqueda', () => {
  it('ignora mayúsculas y acentos', () => {
    expect(coincideBusqueda('Elevación de piernas colgado', 'elevacion')).toBe(true);
    expect(coincideBusqueda('Dominadas', 'DOMIN')).toBe(true);
  });

  it('no coincide con un término ausente', () => {
    expect(coincideBusqueda('Dominadas', 'plancha')).toBe(false);
  });

  it('acepta cualquier nombre con la búsqueda vacía', () => {
    expect(coincideBusqueda('Dominadas', '   ')).toBe(true);
  });
});

describe('normalizarTexto', () => {
  it('quita diacríticos y pasa a minúsculas', () => {
    expect(normalizarTexto('Movilidad Torácica')).toBe('movilidad toracica');
  });
});
