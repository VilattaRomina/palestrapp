import { supabase } from './supabase';

const BUCKET_MUROS = 'muros';
/** Las URLs firmadas viven lo suficiente para cargar la pantalla y navegar. */
const DURACION_SEGUNDOS = 60 * 60;
const TAMANO_LOTE = 50;

export async function urlsFirmadasMuro(paths: string[]): Promise<Map<string, string>> {
  const unicos = [...new Set(paths.filter((path) => path.length > 0))];

  if (unicos.length === 0) {
    return new Map();
  }

  const urls = new Map<string, string>();

  for (let indice = 0; indice < unicos.length; indice += TAMANO_LOTE) {
    const lote = unicos.slice(indice, indice + TAMANO_LOTE);
    const { data, error } = await supabase.storage
      .from(BUCKET_MUROS)
      .createSignedUrls(lote, DURACION_SEGUNDOS);

    if (error || !data) {
      throw new Error('No se pudieron firmar las fotos');
    }

    for (const item of data) {
      if (item.path && item.signedUrl) {
        urls.set(item.path, item.signedUrl);
      }
    }
  }

  if (urls.size !== unicos.length) {
    throw new Error('No se pudieron firmar todas las fotos');
  }

  return urls;
}

export function urlFirmadaObligatoria(urls: Map<string, string>, path: string): string {
  const url = urls.get(path);

  if (!url) {
    throw new Error('Falta la URL firmada de una foto');
  }

  return url;
}
