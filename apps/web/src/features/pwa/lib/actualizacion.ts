export const TITULO_AVISO_ACTUALIZACION = 'Hay una versión nueva';

export function detalleAvisoActualizacion(hayCambiosSinGuardar: boolean): string {
  if (hayCambiosSinGuardar) {
    return 'Tenés cambios sin guardar; se van a perder si actualizás ahora.';
  }

  return 'Actualizá para usar la última versión.';
}

export function debeMostrarAvisoActualizacion(
  hayActualizacion: boolean,
  descartadoEnSesion: boolean,
): boolean {
  return hayActualizacion && !descartadoEnSesion;
}
