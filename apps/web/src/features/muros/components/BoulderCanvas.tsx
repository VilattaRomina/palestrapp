import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Image as KonvaImage, Layer, Stage } from 'react-konva';
import { Button } from '@/components/ui/button';
import { Cargando } from '@/components/Cargando';
import { escalarParaContenedor } from '@/lib/images';
import { cn } from '@/lib/utils';
import type { TipoMarcador } from '@/services/types';
import { useAnchoElemento } from '../hooks/useAnchoElemento';
import { useEnPantalla } from '../hooks/useEnPantalla';
import { useImagen } from '../hooks/useImagen';
import { useZoomPan } from '../hooks/useZoomPan';
import { useColoresMarcador } from '../lib/konvaTheme';
import { ZOOM_MAX, ZOOM_MIN } from '../lib/zoom';
import { MarcadorShape } from './MarcadorShape';

const ALTO_MAXIMO_POR_DEFECTO = 720;

export interface MarcadorVisible {
  tipo: TipoMarcador;
  x: number;
  y: number;
  rx: number;
  ry: number;
  secuencia?: number | undefined;
}

interface BoulderCanvasProps {
  imagenUrl: string;
  marcadores: readonly MarcadorVisible[];
  altoMaximo?: number;
  diferido?: boolean;
  zoom?: boolean;
  mostrarSecuencia?: boolean;
}

export function BoulderCanvas({
  imagenUrl,
  marcadores,
  altoMaximo = ALTO_MAXIMO_POR_DEFECTO,
  diferido = false,
  zoom = false,
  mostrarSecuencia = false,
}: BoulderCanvasProps) {
  const { ref, ancho } = useAnchoElemento<HTMLDivElement>();
  const enPantalla = useEnPantalla(ref, diferido);
  const imagen = useImagen(enPantalla ? imagenUrl : undefined);
  const colores = useColoresMarcador();

  const dimensiones =
    imagen && ancho > 0
      ? escalarParaContenedor(imagen.naturalWidth, imagen.naturalHeight, ancho, altoMaximo)
      : null;

  const { vista, interactuando, acercar, alejar, restablecer, handlers } = useZoomPan({
    ancho: dimensiones?.width ?? 0,
    alto: dimensiones?.height ?? 0,
    habilitado: zoom,
    resetKey: imagenUrl,
    permitirPaneoDesdeCualquierNodo: true,
  });

  const touchAction =
    zoom && (interactuando || vista.escala > ZOOM_MIN) ? 'none' : 'pan-y';

  return (
    <div
      ref={ref}
      className="w-full"
      style={zoom ? { touchAction } : undefined}
    >
      {imagen && dimensiones ? (
        <>
          <div className="overflow-hidden rounded-card border border-border bg-surface">
            <Stage
              width={dimensiones.width}
              height={dimensiones.height}
              x={zoom ? vista.x : 0}
              y={zoom ? vista.y : 0}
              scaleX={zoom ? vista.escala : 1}
              scaleY={zoom ? vista.escala : 1}
              listening={zoom}
              {...(zoom ? handlers : {})}
            >
              <Layer>
                <KonvaImage
                  image={imagen}
                  width={dimensiones.width}
                  height={dimensiones.height}
                  listening={false}
                />
                {marcadores.map((marcador, indice) => (
                  <MarcadorShape
                    key={indice}
                    tipo={marcador.tipo}
                    x={marcador.x * dimensiones.width}
                    y={marcador.y * dimensiones.height}
                    rx={marcador.rx * dimensiones.width}
                    ry={marcador.ry * dimensiones.height}
                    secuencia={mostrarSecuencia ? marcador.secuencia : undefined}
                    colores={colores}
                  />
                ))}
              </Layer>
            </Stage>
          </div>

          {zoom ? (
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
                onClick={alejar}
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
                onClick={acercar}
                disabled={vista.escala >= ZOOM_MAX}
              >
                <ZoomIn className="size-5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="outline"
                aria-label="Restablecer zoom"
                onClick={restablecer}
                disabled={vista.escala <= ZOOM_MIN}
              >
                <RotateCcw className="size-5" aria-hidden="true" />
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <div
          className={cn(
            'flex items-center justify-center rounded-card border border-border bg-surface text-body text-muted-foreground',
            !diferido && 'min-h-48',
          )}
          style={diferido ? { height: altoMaximo } : undefined}
        >
          {!diferido || enPantalla ? (
            <Cargando className="py-0" etiqueta="Cargando imagen…" />
          ) : null}
        </div>
      )}
    </div>
  );
}
