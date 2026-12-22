import { describe, expect, it } from 'vitest';
import type { BorradorEjercicio, BorradorGrupo } from './borrador';
import {
  contarEjercicios,
  duplicarEjercicio,
  duplicarGrupo,
  eliminarGrupo,
  mover,
  moverEjercicio,
  moverEjercicioAGrupo,
  quitarEjercicio,
} from './grupos';

function item(id: string): BorradorEjercicio {
  return {
    id,
    ejercicioId: null,
    nombreLibre: id,
    ejercicioNombre: id,
    series: 3,
    metrica: 'repeticiones',
    repeticiones: 8,
  };
}

function grupo(id: string, ids: string[]): BorradorGrupo {
  return { id, titulo: id, ejercicios: ids.map(item) };
}

describe('mover', () => {
  it('mueve un elemento y deja el resto en orden', () => {
    expect(mover(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
  });

  it('no cambia si el índice está fuera de rango', () => {
    expect(mover(['a', 'b'], 0, 5)).toEqual(['a', 'b']);
  });
});

describe('moverEjercicio', () => {
  it('reordena solo dentro del grupo indicado', () => {
    const grupos = [grupo('g1', ['a', 'b']), grupo('g2', ['c'])];

    expect(moverEjercicio(grupos, 'g1', 0, 1)[0]?.ejercicios.map((e) => e.id)).toEqual([
      'b',
      'a',
    ]);
    expect(moverEjercicio(grupos, 'g1', 0, 1)[1]).toEqual(grupos[1]);
  });
});

describe('moverEjercicioAGrupo', () => {
  it('quita del origen y agrega al final del destino', () => {
    const grupos = [grupo('g1', ['a', 'b']), grupo('g2', ['c'])];
    const resultado = moverEjercicioAGrupo(grupos, 'a', 'g2');

    expect(resultado[0]?.ejercicios.map((e) => e.id)).toEqual(['b']);
    expect(resultado[1]?.ejercicios.map((e) => e.id)).toEqual(['c', 'a']);
  });

  it('no hace nada si el grupo destino es el mismo', () => {
    const grupos = [grupo('g1', ['a'])];
    expect(moverEjercicioAGrupo(grupos, 'a', 'g1')).toBe(grupos);
  });
});

describe('quitarEjercicio', () => {
  it('elimina el ítem del grupo', () => {
    const grupos = [grupo('g1', ['a', 'b'])];

    expect(quitarEjercicio(grupos, 'g1', 'a')[0]?.ejercicios.map((e) => e.id)).toEqual(['b']);
  });
});

describe('eliminarGrupo', () => {
  it('elimina el grupo indicado', () => {
    const grupos = [grupo('g1', ['a']), grupo('g2', [])];

    expect(eliminarGrupo(grupos, 'g1').map((g) => g.id)).toEqual(['g2']);
  });
});

describe('duplicarGrupo', () => {
  it('copia el grupo y sus ejercicios con ids nuevos', () => {
    const original = grupo('g1', ['a', 'b']);
    const copia = duplicarGrupo(original);

    expect(copia.id).not.toBe(original.id);
    expect(copia.titulo).toBe('g1 (copia)');
    expect(copia.ejercicios.map((e) => e.ejercicioNombre)).toEqual(['a', 'b']);
    expect(copia.ejercicios.every((e) => !original.ejercicios.some((o) => o.id === e.id))).toBe(
      true,
    );
  });
});

describe('duplicarEjercicio', () => {
  it('copia el ejercicio justo después del original con un id nuevo', () => {
    const original = grupo('g1', ['a', 'b']);
    const resultado = duplicarEjercicio([original], 'a');

    expect(resultado.grupos[0]?.ejercicios.map((e) => e.id)).toEqual([
      'a',
      resultado.copiaId,
      'b',
    ]);
    expect(resultado.copiaId).not.toBe('a');
    expect(resultado.grupos[0]?.ejercicios[1]).toMatchObject({
      ejercicioNombre: 'a',
      series: 3,
      repeticiones: 8,
    });
  });

  it('no cambia nada si el ejercicio no existe', () => {
    const original = grupo('g1', ['a']);
    const resultado = duplicarEjercicio([original], 'no-existe');

    expect(resultado.copiaId).toBeNull();
    expect(resultado.grupos).toEqual([original]);
  });
});

describe('contarEjercicios', () => {
  it('suma los ejercicios de todos los grupos', () => {
    expect(contarEjercicios([grupo('g1', ['a', 'b']), grupo('g2', ['c'])])).toBe(3);
    expect(contarEjercicios([])).toBe(0);
  });
});
