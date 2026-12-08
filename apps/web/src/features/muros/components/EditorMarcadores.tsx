import { useEffect, useRef, useState } from 'react';
import { Image as KonvaImage, Layer, Stage, Transformer } from 'react-konva';
import type { Group as KonvaGroup } from 'konva/lib/Group';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { Transformer as KonvaTransformer } from 'konva/lib/shapes/Transformer';
import { escalarParaContenedor } from '@/lib/images';
import type { MarcadorInput } from '@/services/types';
import { useAnchoElemento } from '../hooks/useAnchoElemento';
import { useImagen } from '../hooks/useImagen';
import type { HerramientaMarcador } from '../lib/editorMarcadores';
import { useColoresMarcador } from '../lib/konvaTheme';
import { limitarMarcador, normalizar } from '../lib/marcadores';
import { MarcadorShape } from './MarcadorShape';

const ALTO_MAXIMO = 520;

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

  const esMover = herramienta === 'mover';

  const dimensiones =
    imagen && ancho > 0
      ? escalarParaContenedor(imagen.naturalWidth, imagen.naturalHeight, ancho, ALTO_MAXIMO)
      : null;

  const anchoLienzo = dimensiones?.width ?? 0;
  const altoLienzo = dimensiones?.height ?? 0;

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
    if (event.target !== event.target.getStage()) {
      return;
    }

    const posicion = event.target.getStage()?.getPointerPosition();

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

  return (
    <div
      ref={ref}
      className="w-full"
      style={{ touchAction: interactuando ? 'none' : 'auto' }}
    >
      {imagen && dimensiones ? (
        <div className="overflow-hidden rounded-card border border-border bg-surface">
          <Stage
            width={dimensiones.width}
            height={dimensiones.height}
            listening={marcadoresVisibles}
            onClick={tocarEscenario}
            onTap={tocarEscenario}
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
      ) : (
        <div className="flex min-h-48 items-center justify-center rounded-card border border-border bg-surface text-body text-muted-foreground">
          Cargando imagen…
        </div>
      )}
    </div>
  );
}
