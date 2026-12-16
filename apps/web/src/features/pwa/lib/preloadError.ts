export const CLAVE_RECARGA_PRELOAD = 'pale:recarga-preload-error';

export interface AlmacenSesion {
  getItem(clave: string): string | null;
  setItem(clave: string, valor: string): void;
  removeItem(clave: string): void;
}

export function debeRecargarPorPreloadError(
  almacen: AlmacenSesion,
  ahora: number,
): boolean {
  if (almacen.getItem(CLAVE_RECARGA_PRELOAD) !== null) {
    return false;
  }

  almacen.setItem(CLAVE_RECARGA_PRELOAD, String(ahora));
  return true;
}

export function limpiarGuardaPreloadError(almacen: AlmacenSesion): void {
  almacen.removeItem(CLAVE_RECARGA_PRELOAD);
}
