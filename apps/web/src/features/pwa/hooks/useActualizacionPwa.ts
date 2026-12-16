import { useCallback, useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import {
  debeMostrarAvisoActualizacion,
  detalleAvisoActualizacion,
  TITULO_AVISO_ACTUALIZACION,
} from '../lib/actualizacion';
import { limpiarGuardaPreloadErrorEnNavegador } from '../preloadError';
import { useHayCambiosSinGuardar } from '@/lib/cambiosSinGuardar';

const INTERVALO_BUSQUEDA_MS = 30 * 60 * 1000;

export function useActualizacionPwa() {
  const [descartado, setDescartado] = useState(false);
  const [actualizando, setActualizando] = useState(false);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const hayCambiosSinGuardar = useHayCambiosSinGuardar();

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW: (_swUrl, registration) => {
      registrationRef.current = registration ?? null;
    },
  });

  useEffect(() => {
    const buscarActualizacion = () => {
      const registration = registrationRef.current;
      void registration?.update().catch(() => undefined);
    };

    const alCambiarVisibilidad = () => {
      if (document.visibilityState === 'visible') {
        buscarActualizacion();
      }
    };

    document.addEventListener('visibilitychange', alCambiarVisibilidad);
    const intervalo = window.setInterval(buscarActualizacion, INTERVALO_BUSQUEDA_MS);

    return () => {
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);
      window.clearInterval(intervalo);
    };
  }, []);

  const descartar = useCallback(() => {
    setDescartado(true);
  }, []);

  const actualizar = useCallback(async () => {
    if (actualizando) {
      return;
    }

    setActualizando(true);

    try {
      limpiarGuardaPreloadErrorEnNavegador();
      await updateServiceWorker(true);
    } catch {
      setActualizando(false);
    }
  }, [actualizando, updateServiceWorker]);

  return {
    visible: debeMostrarAvisoActualizacion(needRefresh, descartado),
    titulo: TITULO_AVISO_ACTUALIZACION,
    detalle: detalleAvisoActualizacion(hayCambiosSinGuardar),
    hayCambiosSinGuardar,
    actualizando,
    descartar,
    actualizar,
  };
}
