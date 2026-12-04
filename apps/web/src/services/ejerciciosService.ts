import { comprimirImagen } from '@/lib/images';
import { extensionMedia, validarMedia } from '@/lib/media';
import { apiRequest } from './api/client';
import { ejercicioSchema, ejerciciosSchema } from './api/schemas';
import { actualizarEjercicioSchema, crearEjercicioSchema } from './rutinasSchemas';
import { supabase } from './supabase';
import type { ActualizarEjercicioInput, CrearEjercicioInput, Ejercicio } from './types';

const BUCKET_MEDIA = 'ejercicios';

export function getEjercicios(): Promise<Ejercicio[]> {
  return apiRequest('/ejercicios', ejerciciosSchema);
}

export function crearEjercicio(input: CrearEjercicioInput): Promise<Ejercicio> {
  const parsed = crearEjercicioSchema.parse(input);
  return apiRequest('/ejercicios', ejercicioSchema, { method: 'POST', body: parsed });
}

export function actualizarEjercicio(
  id: string,
  input: ActualizarEjercicioInput,
): Promise<Ejercicio> {
  const parsed = actualizarEjercicioSchema.parse(input);
  return apiRequest(`/ejercicios/${id}`, ejercicioSchema, {
    method: 'PATCH',
    body: parsed,
  });
}

export function archivarEjercicio(id: string): Promise<Ejercicio> {
  return apiRequest(`/ejercicios/${id}/archivar`, ejercicioSchema, { method: 'PATCH' });
}

export function duplicarEjercicio(id: string): Promise<Ejercicio> {
  return apiRequest(`/ejercicios/${id}/duplicar`, ejercicioSchema, { method: 'POST' });
}

export async function subirMediaEjercicio(archivo: File): Promise<string> {
  const errorValidacion = validarMedia(archivo);

  if (errorValidacion) {
    throw new Error(errorValidacion);
  }

  let cuerpo: Blob = archivo;
  let extension = extensionMedia(archivo.type, archivo.name);

  if (archivo.type.startsWith('image/') && archivo.type !== 'image/gif') {
    cuerpo = await comprimirImagen(archivo);
    extension = 'webp';
  }

  const path = `${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage
    .from(BUCKET_MEDIA)
    .upload(path, cuerpo, { contentType: cuerpo.type, upsert: false });

  if (error) {
    throw new Error('No se pudo subir la imagen o video del ejercicio');
  }

  return supabase.storage.from(BUCKET_MEDIA).getPublicUrl(path).data.publicUrl;
}
