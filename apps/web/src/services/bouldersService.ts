import type { z } from 'zod';
import { apiRequest, apiRequestVoid } from './api/client';
import {
  boulderListadoSchema,
  boulderSchema,
  bouldersConMarcadoresSchema,
  bouldersListadoSchema,
  bouldersSchema,
} from './api/schemas';
import { guardarBoulderSchema, visibilidadBoulderSchema } from './muroSchemas';
import { urlPublicaMuro } from './murosService';
import type {
  Boulder,
  BoulderConMarcadores,
  BoulderListado,
  GuardarBoulderInput,
} from './types';

type BoulderResponse = z.infer<typeof boulderSchema>;
type BoulderListadoResponse = z.infer<typeof bouldersListadoSchema>[number];

function toBoulder(dto: BoulderResponse): Boulder {
  return {
    id: dto.id,
    muroFotoId: dto.muroFotoId,
    nombre: dto.nombre,
    grado: dto.grado,
    activo: dto.activo,
    visible: dto.visible,
    ...(dto.fechaVencimiento === undefined ? {} : { fechaVencimiento: dto.fechaVencimiento }),
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

function toBoulderListado(dto: BoulderListadoResponse): BoulderListado {
  return {
    ...toBoulder(dto),
    marcadores: dto.marcadores,
    muroId: dto.muroId,
    muroNombre: dto.muroNombre,
    fotoOrden: dto.fotoOrden,
    url: urlPublicaMuro(dto.path),
    thumbUrl: urlPublicaMuro(dto.thumbPath),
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

export async function getBouldersDisponibles(): Promise<Boulder[]> {
  const boulders = await apiRequest('/boulders/disponibles', bouldersSchema);

  return boulders.map(toBoulder);
}

export async function getBouldersListado(): Promise<BoulderListado[]> {
  const boulders = await apiRequest('/boulders/listado', bouldersListadoSchema);

  return boulders.map(toBoulderListado);
}

export async function getBoulder(id: string): Promise<BoulderListado> {
  const boulder = await apiRequest(`/boulders/${id}`, boulderListadoSchema);

  return toBoulderListado(boulder);
}

export async function guardarBoulder(input: GuardarBoulderInput): Promise<Boulder> {
  const parsed = guardarBoulderSchema.parse(input);
  const body = {
    muroFotoId: parsed.muroFotoId,
    nombre: parsed.nombre,
    grado: parsed.grado,
    fechaVencimiento: parsed.fechaVencimiento ?? null,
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
