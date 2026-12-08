import { describe, expect, it } from 'vitest';
import type { MuroFotoGaleria } from '@/services/types';
import {
  agruparFotosPorMuro,
  buscarFoto,
  fotoUnica,
  resolverMuroDestino,
} from './selectorFoto';

function foto(
  id: string,
  muroId: string,
  muroNombre: string,
  orden: number,
): MuroFotoGaleria {
  return {
    id,
    muroId,
    muroNombre,
    path: `${muroId}/${id}.webp`,
    thumbPath: `${muroId}/${id}-thumb.webp`,
    orden,
    url: `https://example.com/${id}.webp`,
    thumbUrl: `https://example.com/${id}-thumb.webp`,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  };
}

const fotos = [
  foto('foto-b2', 'muro-b', 'Zeta', 2),
  foto('foto-a1', 'muro-a', 'Alfa', 1),
  foto('foto-b1', 'muro-b', 'Zeta', 1),
];

describe('agruparFotosPorMuro', () => {
  it('agrupa por muro, ordena los grupos por nombre y las fotos por orden', () => {
    const grupos = agruparFotosPorMuro(fotos);

    expect(grupos.map((grupo) => grupo.muroNombre)).toEqual(['Zeta', 'Alfa'].sort());
    const zeta = grupos.find((grupo) => grupo.muroNombre === 'Zeta');
    expect(zeta?.fotos.map((foto) => foto.id)).toEqual(['foto-b1', 'foto-b2']);
  });

  it('devuelve una lista vacía sin fotos', () => {
    expect(agruparFotosPorMuro([])).toEqual([]);
  });
});

describe('buscarFoto', () => {
  it('encuentra una foto de la galería por id', () => {
    expect(buscarFoto(fotos, 'foto-a1')?.muroId).toBe('muro-a');
  });

  it('devuelve null si la foto no existe', () => {
    expect(buscarFoto(fotos, 'foto-x')).toBeNull();
  });
});

describe('fotoUnica', () => {
  it('devuelve la foto cuando hay una sola en toda la app', () => {
    const unica = foto('unica', 'muro-a', 'Alfa', 1);
    expect(fotoUnica([unica])).toBe(unica);
  });

  it('no preselecciona cuando hay varias o ninguna', () => {
    expect(fotoUnica(fotos)).toBeNull();
    expect(fotoUnica([])).toBeNull();
  });
});

describe('resolverMuroDestino', () => {
  it('resuelve un muro existente', () => {
    expect(
      resolverMuroDestino({
        esNuevo: false,
        muroId: 'muro-a',
        muroNuevoNombre: '',
      }),
    ).toEqual({ tipo: 'existente', muroId: 'muro-a' });
  });

  it('crea un muro nuevo con el nombre recortado', () => {
    expect(
      resolverMuroDestino({
        esNuevo: true,
        muroId: '',
        muroNuevoNombre: '  Muro nuevo  ',
      }),
    ).toEqual({ tipo: 'nuevo', nombre: 'Muro nuevo' });
  });

  it('rechaza muros nuevos sin nombre', () => {
    expect(
      resolverMuroDestino({
        esNuevo: true,
        muroId: 'muro-a',
        muroNuevoNombre: '   ',
      }),
    ).toBeNull();
  });
});
