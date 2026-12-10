import { useEffect, useRef, useState } from 'react';
import type { KonvaEventObject } from 'konva/lib/Node';
import {
  desplazarVista,
  distanciaEntrePuntos,
  puntoMedio,
  VISTA_INICIAL,
  ZOOM_PASO,
  zoomEnPunto,
  type Punto,
  type VistaZoom,
} from '../lib/zoom';

const UMBRAL_PANEO = 6;

interface UseZoomPanOptions {
  ancho: number;
  alto: number;
  habilitado: boolean;
  resetKey: string;
  permitirPaneoDesdeCualquierNodo?: boolean;
}

export function useZoomPan({
  ancho,
  alto,
  habilitado,
  resetKey,
  permitirPaneoDesdeCualquierNodo = false,
}: UseZoomPanOptions) {
  const [vista, setVista] = useState<VistaZoom>(VISTA_INICIAL);
  const [interactuando, setInteractuando] = useState(false);
  const pinchRef = useRef<{ distancia: number; vista: VistaZoom } | null>(null);
  const paneoRef = useRef<{ inicio: Punto; vista: VistaZoom; movido: boolean } | null>(null);

  useEffect(() => {
    pinchRef.current = null;
    paneoRef.current = null;
    setInteractuando(false);
    setVista(VISTA_INICIAL);
  }, [resetKey, ancho, alto]);

  function acercar() {
    if (!habilitado || ancho <= 0 || alto <= 0) {
      return;
    }

    setVista((actual) =>
      zoomEnPunto(
        actual,
        actual.escala + ZOOM_PASO,
        { x: ancho / 2, y: alto / 2 },
        ancho,
        alto,
      ),
    );
  }

  function alejar() {
    if (!habilitado || ancho <= 0 || alto <= 0) {
      return;
    }

    setVista((actual) =>
      zoomEnPunto(
        actual,
        actual.escala - ZOOM_PASO,
        { x: ancho / 2, y: alto / 2 },
        ancho,
        alto,
      ),
    );
  }

  function restablecer() {
    pinchRef.current = null;
    paneoRef.current = null;
    setInteractuando(false);
    setVista(VISTA_INICIAL);
  }

  function iniciarToque(event: KonvaEventObject<TouchEvent>) {
    if (!habilitado) {
      return;
    }

    const stage = event.target.getStage();
    const pointers = stage?.getPointersPositions() ?? [];

    if (pointers.length >= 2) {
      const [primero, segundo] = pointers;

      if (!primero || !segundo) {
        return;
      }

      paneoRef.current = null;
      pinchRef.current = {
        distancia: Math.max(1, distanciaEntrePuntos(primero, segundo)),
        vista,
      };
      setInteractuando(true);
      event.evt.preventDefault();
      return;
    }

    const [inicio] = pointers;

    if (
      inicio &&
      stage &&
      vista.escala > VISTA_INICIAL.escala &&
      (permitirPaneoDesdeCualquierNodo || event.target === stage)
    ) {
      paneoRef.current = { inicio, vista, movido: false };
      setInteractuando(true);
    }
  }

  function moverToque(event: KonvaEventObject<TouchEvent>) {
    if (!habilitado || ancho <= 0 || alto <= 0) {
      return;
    }

    const stage = event.target.getStage();

    if (!stage) {
      return;
    }

    const pointers = stage.getPointersPositions();
    const pinch = pinchRef.current;

    if (pinch) {
      if (pointers.length < 2) {
        return;
      }

      const [primero, segundo] = pointers;

      if (!primero || !segundo) {
        return;
      }

      const distancia = distanciaEntrePuntos(primero, segundo);
      const escala = pinch.vista.escala * (distancia / pinch.distancia);

      setVista(
        zoomEnPunto(
          pinch.vista,
          escala,
          puntoMedio(primero, segundo),
          ancho,
          alto,
        ),
      );
      event.evt.preventDefault();
      return;
    }

    const paneo = paneoRef.current;
    const [actual] = pointers;

    if (!paneo || !actual) {
      return;
    }

    const dx = actual.x - paneo.inicio.x;
    const dy = actual.y - paneo.inicio.y;

    if (!paneo.movido && Math.hypot(dx, dy) < UMBRAL_PANEO) {
      return;
    }

    paneo.movido = true;
    setVista(desplazarVista(paneo.vista, dx, dy, ancho, alto));
    event.evt.preventDefault();
  }

  function terminarToque(event: KonvaEventObject<TouchEvent>) {
    if (event.evt.touches.length < 2) {
      pinchRef.current = null;
    }

    if (event.evt.touches.length === 0) {
      paneoRef.current = null;
      setInteractuando(false);
    }
  }

  function iniciarRaton(event: KonvaEventObject<MouseEvent>) {
    if (!habilitado) {
      return;
    }

    const stage = event.target.getStage();
    const inicio = stage?.getPointerPosition();

    if (
      !inicio ||
      vista.escala <= VISTA_INICIAL.escala ||
      (!permitirPaneoDesdeCualquierNodo && event.target !== stage)
    ) {
      return;
    }

    paneoRef.current = { inicio, vista, movido: false };
    setInteractuando(true);
  }

  function moverRaton(event: KonvaEventObject<MouseEvent>) {
    if (!habilitado || ancho <= 0 || alto <= 0) {
      return;
    }

    const stage = event.target.getStage();
    const actual = stage?.getPointerPosition();
    const paneo = paneoRef.current;

    if (!actual || !paneo) {
      return;
    }

    const dx = actual.x - paneo.inicio.x;
    const dy = actual.y - paneo.inicio.y;

    if (!paneo.movido && Math.hypot(dx, dy) < UMBRAL_PANEO) {
      return;
    }

    paneo.movido = true;
    setVista(desplazarVista(paneo.vista, dx, dy, ancho, alto));
  }

  function terminarRaton() {
    paneoRef.current = null;
    setInteractuando(false);
  }

  function rueda(event: KonvaEventObject<WheelEvent>) {
    if (!habilitado || ancho <= 0 || alto <= 0) {
      return;
    }

    event.evt.preventDefault();

    const stage = event.target.getStage();
    const posicion = stage?.getPointerPosition();
    const foco: Punto = posicion ?? { x: ancho / 2, y: alto / 2 };
    const paso = event.evt.deltaY > 0 ? -ZOOM_PASO : ZOOM_PASO;

    setVista((actual) => zoomEnPunto(actual, actual.escala + paso, foco, ancho, alto));
  }

  return {
    vista,
    interactuando,
    acercar,
    alejar,
    restablecer,
    handlers: {
      onTouchStart: iniciarToque,
      onTouchMove: moverToque,
      onTouchEnd: terminarToque,
      onTouchCancel: terminarToque,
      onMouseDown: iniciarRaton,
      onMouseMove: moverRaton,
      onMouseUp: terminarRaton,
      onMouseLeave: terminarRaton,
      onWheel: rueda,
    },
  };
}
