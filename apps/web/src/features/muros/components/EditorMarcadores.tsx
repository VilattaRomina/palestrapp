import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Image as KonvaImage, Layer, Stage, Transformer } from 'react-konva';
import type { Group as KonvaGroup } from 'konva/lib/Group';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { Transformer as KonvaTransformer } from 'konva/lib/shapes/Transformer';
import { Button } from '@/components/ui/button';
import { escalarParaCubrir } from '@/lib/images';
import type { MarcadorInput } from '@/services/types';
import { useImagen } from '../hooks/useImagen';
import { useMedidasElemento } from '../hooks/useMedidasElemento';
import { useColoresMarcador } from '../lib/konvaTheme';
import { limitarMarcador, normalizar } from '../lib/marcadores';
import {
  desplazarVista,
  distanciaEntrePuntos,
  puntoMedio,
  puedePanearVista,
  VISTA_INICIAL,
  vistaInicial,
  ZOOM_MAX,
  ZOOM_MIN,
  ZOOM_PASO,
  zoomEnPunto,
  type Punto,
  type VistaZoom,
} from '../lib/zoom';
import { MarcadorShape } from './MarcadorShape';

const UMBRAL_PANEO = 12;

interface EditorMarcadoresProps {
  imagenUrl: string;
  marcadores: MarcadorInput[];
  borrador: MarcadorInput | null;
  seleccionado: number | null;
  marcadoresVisibles: boolean;
  onTocarVacio: (x: number, y: number) => void;
  onTocarMarcador: (indice: number) => void;
  onInteraccionMarcador: (indice: number) => void;
  onCambiar: (indice: number, marcador: MarcadorInput) => void;
}

export function EditorMarcadores({
  imagenUrl,
  marcadores,
  borrador,
  seleccionado,
  marcadoresVisibles,
  onTocarVacio,
  onTocarMarcador,
  onInteraccionMarcador,
  onCambiar,
}: EditorMarcadoresProps) {
  const imagen = useImagen(imagenUrl);
  const { ref, ancho: anchoVista, alto: altoVista } = useMedidasElemento<HTMLDivElement>();
  const colores = useColoresMarcador();
  const transformerRef = useRef<KonvaTransformer | null>(null);
  const nodosRef = useRef(new Map<number, KonvaGroup>());
  const registradoresRef = useRef(new Map<number, (nodo: KonvaGroup | null) => void>());
  const [vista, setVista] = useState<VistaZoom>(VISTA_INICIAL);
  const pinchRef = useRef<{
    distancia: number;
    vista: VistaZoom;
  } | null>(null);
  const paneoRef = useRef<{
    inicio: Punto;
    vista: VistaZoom;
    movido: boolean;
  } | null>(null);
  const ignorarTapHastaRef = useRef(0);

  const dimensiones =
    imagen && anchoVista > 0 && altoVista > 0
      ? escalarParaCubrir(imagen.naturalWidth, imagen.naturalHeight, anchoVista, altoVista)
      : null;

  const anchoLienzo = dimensiones?.width ?? 0;
  const altoLienzo = dimensiones?.height ?? 0;
  const vistaBase =
    anchoLienzo > 0 && altoLienzo > 0
      ? vistaInicial(anchoLienzo, altoLienzo, anchoVista, altoVista)
      : VISTA_INICIAL;
  const puedeRestablecer =
    vista.escala > ZOOM_MIN ||
    Math.abs(vista.x - vistaBase.x) > 0.5 ||
    Math.abs(vista.y - vistaBase.y) > 0.5;

  useEffect(() => {
    pinchRef.current = null;
    paneoRef.current = null;
    setVista(
      anchoLienzo > 0 && altoLienzo > 0
        ? vistaInicial(anchoLienzo, altoLienzo, anchoVista, altoVista)
        : VISTA_INICIAL,
    );
  }, [imagenUrl, anchoVista, altoVista, anchoLienzo, altoLienzo]);

  useEffect(() => {
    const transformer = transformerRef.current;

    if (!transformer) {
      return;
    }

    const nodo =
      seleccionado !== null && marcadoresVisibles
        ? nodosRef.current.get(seleccionado)
        : undefined;
    transformer.nodes(nodo ? [nodo] : []);
    transformer.getLayer()?.batchDraw();
  }, [seleccionado, borrador, marcadores, anchoLienzo, altoLienzo, marcadoresVisibles]);

  function registrar(indice: number) {
    const existente = registradoresRef.current.get(indice);

    if (existente) {
      return existente;
    }

    const registrador = (nodo: KonvaGroup | null) => {
      if (nodo) {
        nodosRef.current.set(indice, nodo);
      } else {
        nodosRef.current.delete(indice);
      }
    };

    registradoresRef.current.set(indice, registrador);

    return registrador;
  }

  function puedePanear(vistaActual: VistaZoom): boolean {
    if (!dimensiones) {
      return false;
    }

    return puedePanearVista(
      vistaActual,
      dimensiones.width,
      dimensiones.height,
      anchoVista,
      altoVista,
    );
  }

  function arrastrar(indice: number, x: number, y: number) {
    const actual = marcadores[indice];

    if (!actual || !dimensiones) {
      return;
    }

    onCambiar(
      indice,
      limitarMarcador({
        ...actual,
        x: normalizar(x, dimensiones.width),
        y: normalizar(y, dimensiones.height),
      }),
    );
  }

  function tocarEscenario(event: KonvaEventObject<Event>) {
    if (Date.now() < ignorarTapHastaRef.current) {
      return;
    }

    if (event.target !== event.target.getStage()) {
      return;
    }

    const posicion = event.target.getStage()?.getRelativePointerPosition();

    if (!posicion || !dimensiones) {
      return;
    }

    onTocarVacio(
      normalizar(posicion.x, dimensiones.width),
      normalizar(posicion.y, dimensiones.height),
    );
  }

  function transformar(indice: number, x: number, y: number, rx: number, ry: number) {
    const actual = marcadores[indice];

    if (!actual || !dimensiones) {
      return;
    }

    onCambiar(
      indice,
      limitarMarcador({
        ...actual,
        x: normalizar(x, dimensiones.width),
        y: normalizar(y, dimensiones.height),
        rx: normalizar(rx, dimensiones.width),
        ry: normalizar(ry, dimensiones.height),
      }),
    );
  }

  function aplicarZoom(escala: number) {
    if (!dimensiones) {
      return;
    }

    setVista((actual) =>
      zoomEnPunto(
        actual,
        escala,
        { x: anchoVista / 2, y: altoVista / 2 },
        dimensiones.width,
        dimensiones.height,
        anchoVista,
        altoVista,
      ),
    );
  }

  function restablecerZoom() {
    if (dimensiones) {
      setVista(vistaInicial(dimensiones.width, dimensiones.height, anchoVista, altoVista));
    } else {
      setVista(VISTA_INICIAL);
    }

    pinchRef.current = null;
    paneoRef.current = null;
  }

  function iniciarToque(event: KonvaEventObject<TouchEvent>) {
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
      ignorarTapHastaRef.current = Date.now() + 500;
      event.evt.preventDefault();
      return;
    }

    const [inicio] = pointers;

    if (inicio && stage && event.target === stage && puedePanear(vista)) {
      paneoRef.current = { inicio, vista, movido: false };
    }
  }

  function moverToque(event: KonvaEventObject<TouchEvent>) {
    const stage = event.target.getStage();

    if (!dimensiones || !stage) {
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
          dimensiones.width,
          dimensiones.height,
          anchoVista,
          altoVista,
        ),
      );
      ignorarTapHastaRef.current = Date.now() + 500;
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
        dimensiones.width,
        dimensiones.height,
        anchoVista,
        altoVista,
      ),
    );
    ignorarTapHastaRef.current = Date.now() + 300;
    event.evt.preventDefault();
  }

  function terminarToque(event: KonvaEventObject<TouchEvent>) {
    if (event.evt.cancelable) {
      event.evt.preventDefault();
    }

    if (event.evt.touches.length < 2) {
      pinchRef.current = null;
    }

    if (event.evt.touches.length === 0) {
      paneoRef.current = null;
    }
  }

  function iniciarRaton(event: KonvaEventObject<MouseEvent>) {
    const stage = event.target.getStage();
    const inicio = stage?.getPointerPosition();

    if (!inicio || event.target !== stage || !puedePanear(vista)) {
      return;
    }

    paneoRef.current = { inicio, vista, movido: false };
  }

  function moverRaton(event: KonvaEventObject<MouseEvent>) {
    const stage = event.target.getStage();
    const actual = stage?.getPointerPosition();
    const paneo = paneoRef.current;

    if (!dimensiones || !actual || !paneo) {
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
        dimensiones.width,
        dimensiones.height,
        anchoVista,
        altoVista,
      ),
    );
    ignorarTapHastaRef.current = Date.now() + 300;
  }

  function terminarRaton() {
    paneoRef.current = null;
  }

  function rueda(event: KonvaEventObject<WheelEvent>) {
    if (!dimensiones) {
      return;
    }

    event.evt.preventDefault();

    const stage = event.target.getStage();
    const posicion = stage?.getPointerPosition();
    const foco: Punto = posicion ?? {
      x: anchoVista / 2,
      y: altoVista / 2,
    };
    const paso = event.evt.deltaY > 0 ? -ZOOM_PASO : ZOOM_PASO;

    setVista((actual) =>
      zoomEnPunto(
        actual,
        actual.escala + paso,
        foco,
        dimensiones.width,
        dimensiones.height,
        anchoVista,
        altoVista,
      ),
    );
    ignorarTapHastaRef.current = Date.now() + 300;
  }

  return (
    <div
      ref={ref}
      className="absolute inset-0 touch-none select-none overflow-hidden bg-background"
      style={{ touchAction: 'none' }}
    >
      {imagen && dimensiones && anchoVista > 0 && altoVista > 0 ? (
        <>
          <Stage
            width={anchoVista}
            height={altoVista}
            x={vista.x}
            y={vista.y}
            scaleX={vista.escala}
            scaleY={vista.escala}
            listening={marcadoresVisibles}
            onClick={tocarEscenario}
            onTap={tocarEscenario}
            onTouchStart={iniciarToque}
            onTouchMove={moverToque}
            onTouchEnd={terminarToque}
            onTouchCancel={terminarToque}
            onMouseDown={iniciarRaton}
            onMouseMove={moverRaton}
            onMouseUp={terminarRaton}
            onMouseLeave={terminarRaton}
            onWheel={rueda}
          >
            <Layer>
              <KonvaImage
                image={imagen}
                width={dimensiones.width}
                height={dimensiones.height}
                listening={false}
              />
              {marcadoresVisibles
                ? marcadores.map((marcador, indice) => (
                    <MarcadorShape
                      key={indice}
                      tipo={marcador.tipo}
                      x={marcador.x * dimensiones.width}
                      y={marcador.y * dimensiones.height}
                      rx={marcador.rx * dimensiones.width}
                      ry={marcador.ry * dimensiones.height}
                      colores={colores}
                      draggable
                      seleccionado={seleccionado === indice}
                      registrarNodo={registrar(indice)}
                      onSeleccionar={() => {
                        if (Date.now() < ignorarTapHastaRef.current) {
                          return;
                        }

                        onTocarMarcador(indice);
                      }}
                      onArrastrarInicio={() => {
                        ignorarTapHastaRef.current = Date.now() + 300;
                        onInteraccionMarcador(indice);
                      }}
                      onArrastrar={(x, y) => {
                        arrastrar(indice, x, y);
                      }}
                      onTransformar={(x, y, rx, ry) => {
                        transformar(indice, x, y, rx, ry);
                      }}
                    />
                  ))
                : null}
              {marcadoresVisibles && borrador ? (
                <MarcadorShape
                  tipo={borrador.tipo}
                  x={borrador.x * dimensiones.width}
                  y={borrador.y * dimensiones.height}
                  rx={borrador.rx * dimensiones.width}
                  ry={borrador.ry * dimensiones.height}
                  colores={colores}
                  provisional
                  seleccionado
                />
              ) : null}
              {marcadoresVisibles && seleccionado !== null ? (
                <Transformer
                  ref={transformerRef}
                  rotateEnabled={false}
                  flipEnabled={false}
                  keepRatio={false}
                  anchorSize={colores.tiradorTamano}
                  anchorCornerRadius={2}
                  anchorFill={colores.fondo}
                  anchorStroke={colores.contorno}
                  borderStroke={colores.contorno}
                  borderDash={[4, 4]}
                  opacity={colores.tiradorOpacidad}
                  onTransformStart={() => {
                    if (seleccionado !== null) {
                      ignorarTapHastaRef.current = Date.now() + 300;
                      onInteraccionMarcador(seleccionado);
                    }
                  }}
                  boundBoxFunc={(viejo, nuevo) =>
                    nuevo.width < 16 || nuevo.height < 16 ? viejo : nuevo
                  }
                />
              ) : null}
            </Layer>
          </Stage>

          <div
            className="absolute right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-1 rounded-card border border-border bg-background p-1"
            role="group"
            aria-label="Controles de zoom"
          >
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Alejar"
              onClick={() => aplicarZoom(vista.escala - ZOOM_PASO)}
              disabled={vista.escala <= ZOOM_MIN}
            >
              <ZoomOut className="size-5" aria-hidden="true" />
            </Button>
            <span
              className="min-w-11 py-1 text-center text-caption tabular-nums text-muted-foreground"
              aria-live="polite"
            >
              {Math.round(vista.escala * 100)}%
            </span>
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Acercar"
              onClick={() => aplicarZoom(vista.escala + ZOOM_PASO)}
              disabled={vista.escala >= ZOOM_MAX}
            >
              <ZoomIn className="size-5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Restablecer zoom"
              onClick={restablecerZoom}
              disabled={!puedeRestablecer}
            >
              <RotateCcw className="size-5" aria-hidden="true" />
            </Button>
          </div>
        </>
      ) : (
        <div className="flex h-full items-center justify-center bg-surface text-body text-muted-foreground">
          Cargando imagen…
        </div>
      )}
    </div>
  );
}
