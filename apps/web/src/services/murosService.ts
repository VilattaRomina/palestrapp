import { z } from 'zod';
import { comprimirImagenesMuro, extensionDeBlob } from '@/lib/images';
import { apiRequest, apiRequestVoid } from './api/client';
import { ApiRequestError } from './api/errors';
import {
  muroFotoSchema,
  muroFotosGaleriaSchema,
  muroFotosSchema,
  muroSchema as muroResponseSchema,
  murosResumenSchema,
  murosSchema,
} from './api/schemas';
import type { muroFotoGaleriaSchema } from './api/schemas';
import { actualizarMuroSchema, crearMuroSchema } from './muroSchemas';
import { supabase } from './supabase';
import type {
  GuardarMuroInput,
  Muro,
  MuroFoto,
  MuroFotoGaleria,
  MuroResumen,
} from './types';

const BUCKET = 'muros';

type MuroResponse = z.infer<typeof muroResponseSchema>;
type MuroFotoResponse = z.infer<typeof muroFotoSchema>;
type MuroFotoGaleriaResponse = z.infer<typeof muroFotoGaleriaSchema>;

export function urlPublicaMuro(path: string): string {
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

function esNoEncontrado(error: unknown): boolean {
  return error instanceof ApiRequestError && error.status === 404;
}

function toMuro(dto: MuroResponse): Muro {
  return {
    id: dto.id,
    nombre: dto.nombre,
    ...(dto.descripcion === undefined ? {} : { descripcion: dto.descripcion }),
    activo: dto.activo,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

function toMuroFoto(dto: MuroFotoResponse): MuroFoto {
  return {
    id: dto.id,
    muroId: dto.muroId,
    path: dto.path,
    thumbPath: dto.thumbPath,
    orden: dto.orden,
    url: urlPublicaMuro(dto.path),
    thumbUrl: urlPublicaMuro(dto.thumbPath),
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

function toMuroFotoGaleria(dto: MuroFotoGaleriaResponse): MuroFotoGaleria {
  return {
    ...toMuroFoto(dto),
    muroNombre: dto.muroNombre,
  };
}

export async function getMuros(): Promise<Muro[]> {
  const muros = await apiRequest('/muros', murosSchema);

  return muros.map(toMuro);
}

export async function getMurosResumen(): Promise<MuroResumen[]> {
  const muros = await apiRequest('/muros/resumen', murosResumenSchema);

  return muros.map((muro) => ({
    ...toMuro(muro),
    ...(muro.thumbPath === undefined ? {} : { thumbUrl: urlPublicaMuro(muro.thumbPath) }),
    totalBoulders: muro.totalBoulders,
  }));
}

export async function getMuro(id: string): Promise<Muro | null> {
  try {
    const muro = await apiRequest(`/muros/${id}`, muroResponseSchema);

    return toMuro(muro);
  } catch (error) {
    if (esNoEncontrado(error)) {
      return null;
    }

    throw error;
  }
}

export async function guardarMuro(input: GuardarMuroInput): Promise<Muro> {
  const parsed = input.id ? actualizarMuroSchema.parse(input) : crearMuroSchema.parse(input);
  const body = {
    nombre: parsed.nombre,
    ...(parsed.descripcion === undefined ? {} : { descripcion: parsed.descripcion }),
  };

  const muro = input.id
    ? await apiRequest(`/muros/${input.id}`, muroResponseSchema, {
        method: 'PATCH',
        body,
      })
    : await apiRequest('/muros', muroResponseSchema, { method: 'POST', body });

  return toMuro(muro);
}

export function darDeBajaMuro(id: string): Promise<void> {
  return apiRequestVoid(`/muros/${id}`, { method: 'DELETE' });
}

export async function getFotos(muroId: string): Promise<MuroFoto[]> {
  const fotos = await apiRequest(`/muros/${muroId}/fotos`, muroFotosSchema);

  return fotos.map(toMuroFoto);
}

export async function getFotosGaleria(): Promise<MuroFotoGaleria[]> {
  const fotos = await apiRequest('/muros/fotos', muroFotosGaleriaSchema);

  return fotos.map(toMuroFotoGaleria);
}

export async function subirFoto(muroId: string, archivo: File): Promise<MuroFoto> {
  const { completa, miniatura } = await comprimirImagenesMuro(archivo);
  const identificador = crypto.randomUUID();
  const extension = extensionDeBlob(completa);
  const path = `${muroId}/${identificador}.${extension}`;
  const thumbPath = `${muroId}/${identificador}-thumb.${extension}`;

  const { error: errorCompleta } = await supabase.storage
    .from(BUCKET)
    .upload(path, completa, { contentType: completa.type, upsert: false });

  if (errorCompleta) {
    throw new Error('No se pudo subir la foto');
  }

  const { error: errorMiniatura } = await supabase.storage
    .from(BUCKET)
    .upload(thumbPath, miniatura, { contentType: miniatura.type, upsert: false });

  if (errorMiniatura) {
    await supabase.storage.from(BUCKET).remove([path]);
    throw new Error('No se pudo subir la miniatura');
  }

  try {
    const foto = await apiRequest(`/muros/${muroId}/fotos`, muroFotoSchema, {
      method: 'POST',
      body: { path, thumbPath },
    });

    return toMuroFoto(foto);
  } catch (error) {
    await supabase.storage.from(BUCKET).remove([path, thumbPath]);
    throw error;
  }
}

export function eliminarFoto(id: string): Promise<void> {
  const fotoId = z.uuid().parse(id);

  return apiRequestVoid(`/muros/fotos/${fotoId}`, { method: 'DELETE' });
}
