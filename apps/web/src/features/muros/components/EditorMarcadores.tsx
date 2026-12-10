import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Image as KonvaImage, Layer, Stage, Transformer } from 'react-konva';
import type { Group as KonvaGroup } from 'konva/lib/Group';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { Transformer as KonvaTransformer } from 'konva/lib/shapes/Transformer';
import { Button } from '@/components/ui/button';
import { escalarParaContenedor } from '@/lib/images';
import type { MarcadorInput } from '@/services/types';
import { useAnchoElemento } from '../hooks/useAnchoElemento';
import { useImagen } from '../hooks/useImagen';
import type { HerramientaMarcador } from '../lib/editorMarcadores';
import { useColoresMarcador } from '../lib/konvaTheme';
import { limitarMarcador, normalizar } from '../lib/marcadores';
import {
  desplazarVista,
  distanciaEntrePuntos,
  puntoMedio,
  VISTA_INICIAL,
  ZOOM_MAX,
  ZOOM_MIN,
  ZOOM_PASO,
  zoomEnPunto,
  type Punto,
  type VistaZoom,
} from '../lib/zoom';
import { MarcadorShape } from './MarcadorShape';

const ALTO_MAXIMO = 520;
const UMBRAL_PANEO = 6;

interface EditorMarcadoresProps {
  imagenUrl: string;
  marcadores: MarcadorInput[];
  seleccionado: number | null;
  herramienta: HerramientaMarcador;
  marcadoresVisibles: boolean;
  onTocarVacio: (x: number, y: number) => void;
  onTocarMarcador: (indice: number) => void;
  onCambiar: (indice: number, marcador: MarcadorInput) => void;
}

export function EditorMarcadores({
  imagenUrl,
  marcadores,
  seleccionado,
  herramienta,
  marcadoresVisibles,
  onTocarVacio,
  onTocarMarcador,
  onCambiar,
}: EditorMarcadoresProps) {
  const imagen = useImagen(imagenUrl);
  const { ref, ancho } = useAnchoElemento<HTMLDivElement>();
  const colores = useColoresMarcador();
  const transformerRef = useRef<KonvaTransformer | null>(null);
  const nodosRef = useRef(new Map<number, KonvaGroup>());
  const registradoresRef = useRef(new Map<number, (nodo: KonvaGroup | null) => void>());
  const [interactuando, setInteractuando] = useState(false);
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

  const esMover = herramienta === 'mover';

  const dimensiones =
    imagen && ancho > 0
      ? escalarParaContenedor(imagen.naturalWidth, imagen.naturalHeight, ancho, ALTO_MAXIMO)
      : null;

  const anchoLienzo = dimensiones?.width ?? 0;
  const altoLienzo = dimensiones?.height ?? 0;

  useEffect(() => {
    pinchRef.current = null;
    paneoRef.current = null;
    setVista(VISTA_INICIAL);
  }, [imagenUrl, anchoLienzo, altoLienzo]);

  useEffect(() => {
    const transformer = transformerRef.current;

    if (!transformer) {
      return;
    }

    const nodo =
      seleccionado !== null && esMover && marcadoresVisibles
        ? nodosRef.current.get(seleccionado)
        : undefined;
    transformer.nodes(nodo ? [nodo] : []);
    transformer.getLayer()?.batchDraw();
  }, [seleccionado, marcadores, anchoLienzo, altoLienzo, esMover, marcadoresVisibles]);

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
        { x: dimensiones.width / 2, y: dimensiones.height / 2 },
        dimensiones.width,
        dimensiones.height,
      ),
    );
  }

  function restablecerZoom() {
    setVista(VISTA_INICIAL);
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
      setInteractuando(true);
      event.evt.preventDefault();
      return;
    }

    const [inicio] = pointers;

    if (
      inicio &&
      stage &&
      vista.escala > ZOOM_MIN &&
      event.target === stage
    ) {
      paneoRef.current = { inicio, vista, movido: false };
      setInteractuando(true);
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
      ),
    );
    ignorarTapHastaRef.current = Date.now() + 300;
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
    const stage = event.target.getStage();
    const inicio = stage?.getPointerPosition();

    if (!inicio || vista.escala <= ZOOM_MIN || event.target !== stage) {
      return;
    }

    paneoRef.current = { inicio, vista, movido: false };
    setInteractuando(true);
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
      ),
    );
    ignorarTapHastaRef.current = Date.now() + 300;
  }

  function terminarRaton() {
    paneoRef.current = null;
    setInteractuando(false);
  }

  function rueda(event: KonvaEventObject<WheelEvent>) {
    if (!dimensiones) {
      return;
    }

    event.evt.preventDefault();

    const stage = event.target.getStage();
    const posicion = stage?.getPointerPosition();
    const foco: Punto = posicion ?? {
      x: dimensiones.width / 2,
      y: dimensiones.height / 2,
    };
    const paso = event.evt.deltaY > 0 ? -ZOOM_PASO : ZOOM_PASO;

    setVista((actual) =>
      zoomEnPunto(
        actual,
        actual.escala + paso,
        foco,
        dimensiones.width,
        dimensiones.height,
      ),
    );
    ignorarTapHastaRef.current = Date.now() + 300;
  }

  return (
    <div
      ref={ref}
      className="w-full"
      style={{ touchAction: interactuando || vista.escala > ZOOM_MIN ? 'none' : 'pan-y' }}
    >
      {imagen && dimensiones ? (
        <>
          <div className="overflow-hidden rounded-card border border-border bg-surface">
            <Stage
              width={dimensiones.width}
              height={dimensiones.height}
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
                        draggable={esMover}
                        seleccionado={seleccionado === indice}
                        registrarNodo={registrar(indice)}
                        onSeleccionar={() => onTocarMarcador(indice)}
                        onArrastrarInicio={() => {
                          setInteractuando(true);
                          onTocarMarcador(indice);
                        }}
                        onArrastrar={(x, y) => {
                          setInteractuando(false);
                          arrastrar(indice, x, y);
                        }}
                        onTransformar={(x, y, rx, ry) => {
                          setInteractuando(false);
                          transformar(indice, x, y, rx, ry);
                        }}
                      />
                    ))
                  : null}
                {esMover && marcadoresVisibles ? (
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
                    onTransformStart={() => setInteractuando(true)}
                    boundBoxFunc={(viejo, nuevo) =>
                      nuevo.width < 16 || nuevo.height < 16 ? viejo : nuevo
                    }
                  />
                ) : null}
              </Layer>
            </Stage>
          </div>

          <div
            className="mt-2 flex items-center justify-end gap-1"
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
              className="min-w-11 text-center text-caption tabular-nums text-muted-foreground"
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
              disabled={vista.escala <= ZOOM_MIN}
            >
              <RotateCcw className="size-5" aria-hidden="true" />
            </Button>
          </div>
        </>
      ) : (
        <div className="flex min-h-48 items-center justify-center rounded-card border border-border bg-surface text-body text-muted-foreground">
          Cargando imagen…
        </div>
      )}
    </div>
  );
}
