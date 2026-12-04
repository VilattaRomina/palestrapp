export const MAX_IMAGEN_BYTES = 5 * 1024 * 1024;
export const MAX_GIF_BYTES = 8 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 15 * 1024 * 1024;

const TIPOS_IMAGEN = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const TIPOS_VIDEO = new Set(['video/mp4', 'video/webm']);

const EXTENSIONES_VIDEO = new Set(['mp4', 'webm', 'mov', 'm4v']);

interface ArchivoMedia {
  type: string;
  size: number;
  name: string;
}

export function esVideoUrl(url: string): boolean {
  let pathname: string;

  try {
    pathname = new URL(url, 'https://local.invalid').pathname;
  } catch {
    pathname = url;
  }

  const extension = pathname.split('.').pop()?.toLowerCase() ?? '';

  return EXTENSIONES_VIDEO.has(extension);
}

export function extensionMedia(tipo: string, nombre: string): string {
  switch (tipo) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'image/gif':
      return 'gif';
    case 'video/mp4':
      return 'mp4';
    case 'video/webm':
      return 'webm';
    default: {
      const extension = nombre.split('.').pop()?.toLowerCase();
      return extension && /^[a-z0-9]+$/.test(extension) ? extension : 'bin';
    }
  }
}

export function validarMedia(archivo: ArchivoMedia): string | null {
  if (archivo.type === 'image/gif') {
    return archivo.size > MAX_GIF_BYTES ? 'El GIF supera los 8 MB.' : null;
  }

  if (TIPOS_IMAGEN.has(archivo.type)) {
    return archivo.size > MAX_IMAGEN_BYTES ? 'La imagen supera los 5 MB.' : null;
  }

  if (TIPOS_VIDEO.has(archivo.type)) {
    return archivo.size > MAX_VIDEO_BYTES ? 'El video supera los 15 MB.' : null;
  }

  return 'Formato no soportado. Usá JPG, PNG, WebP, GIF, MP4 o WebM.';
}
