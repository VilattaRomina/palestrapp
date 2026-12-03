import type { z } from 'zod';
import { apiRequest, apiRequestVoid } from './api/client';
import {
  boulderSchema,
  bouldersConMarcadoresSchema,
} from './api/schemas';
import { guardarBoulderSchema, visibilidadBoulderSchema } from './muroSchemas';
import type { Boulder, BoulderConMarcadores, GuardarBoulderInput } from './types';

type BoulderResponse = z.infer<typeof boulderSchema>;

function toBoulder(dto: BoulderResponse): Boulder {
  return {
    id: dto.id,
    muroFotoId: dto.muroFotoId,
    nombre: dto.nombre,
    grado: dto.grado,
    activo: dto.activo,
    visible: dto.visible,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

export async function getBoulders(muroFotoId: string): Promise<BoulderConMarcadores[]> {
  const query = encodeURIComponent(muroFotoId);
  const boulders = await apiRequest(
    `/boulders?muroFotoId=${query}`,
    bouldersConMarcadoresSchema,
  );

  return boulders.map((boulder) => ({
    ...toBoulder(boulder),
    marcadores: boulder.marcadores,
  }));
}

export async function guardarBoulder(input: GuardarBoulderInput): Promise<Boulder> {
  const parsed = guardarBoulderSchema.parse(input);
  const body = {
    muroFotoId: parsed.muroFotoId,
    nombre: parsed.nombre,
    grado: parsed.grado,
    marcadores: parsed.marcadores,
  };

  const boulder = parsed.id
    ? await apiRequest(`/boulders/${parsed.id}`, boulderSchema, {
        method: 'PATCH',
        body,
      })
    : await apiRequest('/boulders', boulderSchema, { method: 'POST', body });

  return toBoulder(boulder);
}

export async function setBoulderVisible(id: string, visible: boolean): Promise<Boulder> {
  const body = visibilidadBoulderSchema.parse({ visible });
  const boulder = await apiRequest(`/boulders/${id}/visibilidad`, boulderSchema, {
    method: 'PATCH',
    body,
  });

  return toBoulder(boulder);
}

export function eliminarBoulder(id: string): Promise<void> {
  return apiRequestVoid(`/boulders/${id}`, { method: 'DELETE' });
}
