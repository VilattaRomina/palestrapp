import {
  debeRecargarPorPreloadError,
  limpiarGuardaPreloadError,
  type AlmacenSesion,
} from './lib/preloadError';

function obtenerAlmacenSesion(): AlmacenSesion | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function limpiarGuardaPreloadErrorEnNavegador(): void {
  const almacen = obtenerAlmacenSesion();

  if (almacen) {
    limpiarGuardaPreloadError(almacen);
  }
}

export function registrarGuardaPreloadError(): () => void {
  const alFallarPreload = (evento: Event) => {
    const almacen = obtenerAlmacenSesion();

    if (!almacen || !debeRecargarPorPreloadError(almacen, Date.now())) {
      return;
    }

    evento.preventDefault();
    window.location.reload();
  };

  window.addEventListener('vite:preloadError', alFallarPreload);

  return () => window.removeEventListener('vite:preloadError', alFallarPreload);
}
