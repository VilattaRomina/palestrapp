export interface Dimensiones {
  width: number;
  height: number;
}

interface OpcionesCompresion {
  maxDimension: number;
  quality: number;
}

const FULL: OpcionesCompresion = { maxDimension: 1600, quality: 0.82 };
const THUMB: OpcionesCompresion = { maxDimension: 400, quality: 0.75 };
const EJERCICIO: OpcionesCompresion = { maxDimension: 1200, quality: 0.82 };

export function escalarDimensiones(
  width: number,
  height: number,
  maxDimension: number,
): Dimensiones {
  if (width <= 0 || height <= 0) {
    throw new Error('Las dimensiones de la imagen deben ser positivas');
  }

  if (maxDimension <= 0) {
    throw new Error('La dimensión máxima debe ser positiva');
  }

  const escala = Math.min(1, maxDimension / Math.max(width, height));

  return {
    width: Math.max(1, Math.round(width * escala)),
    height: Math.max(1, Math.round(height * escala)),
  };
}

export function escalarParaContenedor(
  width: number,
  height: number,
  anchoMaximo: number,
  altoMaximo: number,
): Dimensiones {
  if (width <= 0 || height <= 0) {
    throw new Error('Las dimensiones de la imagen deben ser positivas');
  }

  if (anchoMaximo <= 0 || altoMaximo <= 0) {
    throw new Error('Las dimensiones del contenedor deben ser positivas');
  }

  const escala = Math.min(1, anchoMaximo / width, altoMaximo / height);

  return {
    width: Math.max(1, Math.round(width * escala)),
    height: Math.max(1, Math.round(height * escala)),
  };
}

export function escalarParaCubrir(
  width: number,
  height: number,
  anchoVista: number,
  altoVista: number,
): Dimensiones {
  if (width <= 0 || height <= 0) {
    throw new Error('Las dimensiones de la imagen deben ser positivas');
  }

  if (anchoVista <= 0 || altoVista <= 0) {
    throw new Error('Las dimensiones del contenedor deben ser positivas');
  }

  const escala = Math.max(anchoVista / width, altoVista / height);

  return {
    width: Math.max(anchoVista, Math.ceil(width * escala)),
    height: Math.max(altoVista, Math.ceil(height * escala)),
  };
}

async function cargarBitmap(archivo: File): Promise<ImageBitmap> {
  return createImageBitmap(archivo, { imageOrientation: 'from-image' });
}

async function dibujarWebp(bitmap: ImageBitmap, opciones: OpcionesCompresion): Promise<Blob> {
  const dimensiones = escalarDimensiones(bitmap.width, bitmap.height, opciones.maxDimension);
  const canvas = document.createElement('canvas');

  canvas.width = dimensiones.width;
  canvas.height = dimensiones.height;

  const contexto = canvas.getContext('2d');

  if (!contexto) {
    throw new Error('No se pudo procesar la imagen');
  }

  contexto.drawImage(bitmap, 0, 0, dimensiones.width, dimensiones.height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/webp', opciones.quality);
  });

  if (!blob) {
    throw new Error('No se pudo comprimir la imagen');
  }

  return blob;
}

export async function comprimirImagen(archivo: File): Promise<Blob> {
  if (!archivo.type.startsWith('image/') || archivo.type === 'image/gif') {
    throw new Error('El archivo debe ser una imagen estática');
  }

  const bitmap = await cargarBitmap(archivo);

  try {
    return await dibujarWebp(bitmap, EJERCICIO);
  } finally {
    bitmap.close();
  }
}

export async function comprimirImagenesMuro(
  archivo: File,
): Promise<{ completa: Blob; miniatura: Blob }> {
  if (!archivo.type.startsWith('image/')) {
    throw new Error('El archivo debe ser una imagen');
  }

  const bitmap = await cargarBitmap(archivo);

  try {
    const [completa, miniatura] = await Promise.all([
      dibujarWebp(bitmap, FULL),
      dibujarWebp(bitmap, THUMB),
    ]);

    return { completa, miniatura };
  } finally {
    bitmap.close();
  }
}

export function extensionDeBlob(blob: Blob): string {
  if (blob.type === 'image/png') {
    return 'png';
  }

  if (blob.type === 'image/jpeg') {
    return 'jpg';
  }

  return 'webp';
}
