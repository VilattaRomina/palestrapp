import { useEffect, useRef, useState } from 'react';
import type { KonvaEventObject } from 'konva/lib/Node';
import {
  desplazarVista,
  distanciaEntrePuntos,
  puntoMedio,
  puedePanearVista,
  VISTA_INICIAL,
  vistaInicial,
  ZOOM_PASO,
  zoomEnPunto,
  type Punto,
  type VistaZoom,
} from '../lib/zoom';

const UMBRAL_PANEO = 6;

interface UseZoomPanOptions {
  ancho: number;
  alto: number;
  anchoContenido?: number;
  altoContenido?: number;
  habilitado: boolean;
  resetKey: string;
  permitirPaneoDesdeCualquierNodo?: boolean;
}

export function useZoomPan({
  ancho,
  alto,
  anchoContenido,
  altoContenido,
  habilitado,
  resetKey,
  permitirPaneoDesdeCualquierNodo = false,
}: UseZoomPanOptions) {
  const contenidoAncho = anchoContenido ?? ancho;
  const contenidoAlto = altoContenido ?? alto;
  const hayContenido = contenidoAncho > 0 && contenidoAlto > 0;
  const vistaBase = hayContenido
    ? vistaInicial(contenidoAncho, contenidoAlto, ancho, alto)
    : VISTA_INICIAL;
  const [vista, setVista] = useState<VistaZoom>(vistaBase);
  const [interactuando, setInteractuando] = useState(false);
  const pinchRef = useRef<{ distancia: number; vista: VistaZoom } | null>(null);
  const paneoRef = useRef<{ inicio: Punto; vista: VistaZoom; movido: boolean } | null>(null);

  useEffect(() => {
    pinchRef.current = null;
    paneoRef.current = null;
    setInteractuando(false);
    setVista(
      contenidoAncho > 0 && contenidoAlto > 0 && ancho > 0 && alto > 0
        ? vistaInicial(contenidoAncho, contenidoAlto, ancho, alto)
        : VISTA_INICIAL,
    );
  }, [resetKey, ancho, alto, contenidoAncho, contenidoAlto]);

  function puedePanear(vistaActual: VistaZoom): boolean {
    if (!hayContenido || ancho <= 0 || alto <= 0) {
      return false;
    }

    return puedePanearVista(vistaActual, contenidoAncho, contenidoAlto, ancho, alto);
  }

  function acercar() {
    if (!habilitado || !hayContenido || ancho <= 0 || alto <= 0) {
      return;
    }

    setVista((actual) =>
      zoomEnPunto(
        actual,
        actual.escala + ZOOM_PASO,
        { x: ancho / 2, y: alto / 2 },
        contenidoAncho,
        contenidoAlto,
        ancho,
        alto,
      ),
    );
  }

  function alejar() {
    if (!habilitado || !hayContenido || ancho <= 0 || alto <= 0) {
      return;
    }

    setVista((actual) =>
      zoomEnPunto(
        actual,
        actual.escala - ZOOM_PASO,
        { x: ancho / 2, y: alto / 2 },
        contenidoAncho,
        contenidoAlto,
        ancho,
        alto,
      ),
    );
  }

  function restablecer() {
    pinchRef.current = null;
    paneoRef.current = null;
    setInteractuando(false);
    setVista(vistaBase);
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
      puedePanear(vista) &&
      (permitirPaneoDesdeCualquierNodo || event.target === stage)
    ) {
      paneoRef.current = { inicio, vista, movido: false };
      setInteractuando(true);
    }
  }

  function moverToque(event: KonvaEventObject<TouchEvent>) {
    if (!habilitado || !hayContenido || ancho <= 0 || alto <= 0) {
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
          contenidoAncho,
          contenidoAlto,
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
    setVista(
      desplazarVista(
        paneo.vista,
        dx,
        dy,
        contenidoAncho,
        contenidoAlto,
        ancho,
        alto,
      ),
    );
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
      !puedePanear(vista) ||
      (!permitirPaneoDesdeCualquierNodo && event.target !== stage)
    ) {
      return;
    }

    paneoRef.current = { inicio, vista, movido: false };
    setInteractuando(true);
  }

  function moverRaton(event: KonvaEventObject<MouseEvent>) {
    if (!habilitado || !hayContenido || ancho <= 0 || alto <= 0) {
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
    setVista(
      desplazarVista(
        paneo.vista,
        dx,
        dy,
        contenidoAncho,
        contenidoAlto,
        ancho,
        alto,
      ),
    );
  }

  function terminarRaton() {
    paneoRef.current = null;
    setInteractuando(false);
  }

  function rueda(event: KonvaEventObject<WheelEvent>) {
    if (!habilitado || !hayContenido || ancho <= 0 || alto <= 0) {
      return;
    }

    event.evt.preventDefault();

    const stage = event.target.getStage();
    const posicion = stage?.getPointerPosition();
    const foco: Punto = posicion ?? { x: ancho / 2, y: alto / 2 };
    const paso = event.evt.deltaY > 0 ? -ZOOM_PASO : ZOOM_PASO;

    setVista((actual) =>
      zoomEnPunto(
        actual,
        actual.escala + paso,
        foco,
        contenidoAncho,
        contenidoAlto,
        ancho,
        alto,
      ),
    );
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
