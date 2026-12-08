import type { MuroFotoGaleria } from '@/services/types';

export interface GrupoFotosMuro {
  muroId: string;
  muroNombre: string;
  fotos: MuroFotoGaleria[];
}

export function agruparFotosPorMuro(
  fotos: readonly MuroFotoGaleria[],
): GrupoFotosMuro[] {
  const grupos = new Map<string, GrupoFotosMuro>();

  for (const foto of fotos) {
    const grupo = grupos.get(foto.muroId) ?? {
      muroId: foto.muroId,
      muroNombre: foto.muroNombre,
      fotos: [],
    };

    grupo.fotos.push(foto);
    grupos.set(foto.muroId, grupo);
  }

  return [...grupos.values()]
    .map((grupo) => ({
      ...grupo,
      fotos: [...grupo.fotos].sort((a, b) => a.orden - b.orden),
    }))
    .sort((a, b) => a.muroNombre.localeCompare(b.muroNombre));
}

export function fotoUnica(
  fotos: readonly MuroFotoGaleria[],
): MuroFotoGaleria | null {
  return fotos.length === 1 ? (fotos[0] ?? null) : null;
}

export function buscarFoto(
  fotos: readonly MuroFotoGaleria[],
  fotoId: string,
): MuroFotoGaleria | null {
  return fotos.find((foto) => foto.id === fotoId) ?? null;
}

export type MuroDestino =
  | { tipo: 'existente'; muroId: string }
  | { tipo: 'nuevo'; nombre: string };

export function resolverMuroDestino(input: {
  esNuevo: boolean;
  muroId: string;
  muroNuevoNombre: string;
}): MuroDestino | null {
  if (input.esNuevo) {
    const nombre = input.muroNuevoNombre.trim();

    return nombre.length > 0 ? { tipo: 'nuevo', nombre } : null;
  }

  const muroId = input.muroId.trim();

  return muroId.length > 0 ? { tipo: 'existente', muroId } : null;
}
