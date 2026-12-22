import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Image as KonvaImage, Layer, Stage } from 'react-konva';
import { Button } from '@/components/ui/button';
import { escalarParaContenedor } from '@/lib/images';
import { useImagen } from '../hooks/useImagen';
import { useMedidasElemento } from '../hooks/useMedidasElemento';
import { useZoomPan } from '../hooks/useZoomPan';
import { useColoresMarcador } from '../lib/konvaTheme';
import { VISTA_INICIAL, vistaInicial, ZOOM_MAX, ZOOM_MIN } from '../lib/zoom';
import type { MarcadorVisible } from './BoulderCanvas';
import { MarcadorShape } from './MarcadorShape';

interface VisorBoulderProps {
  imagenUrl: string;
  marcadores: readonly MarcadorVisible[];
}

export function VisorBoulder({ imagenUrl, marcadores }: VisorBoulderProps) {
  const { ref, ancho, alto } = useMedidasElemento<HTMLDivElement>();
  const imagen = useImagen(imagenUrl);
  const colores = useColoresMarcador();

  const dimensiones =
    imagen && ancho > 0 && alto > 0
      ? escalarParaContenedor(imagen.naturalWidth, imagen.naturalHeight, ancho, alto)
      : null;

  const { vista, acercar, alejar, restablecer, handlers } = useZoomPan({
    ancho,
    alto,
    anchoContenido: dimensiones?.width ?? 0,
    altoContenido: dimensiones?.height ?? 0,
    habilitado: true,
    resetKey: imagenUrl,
    permitirPaneoDesdeCualquierNodo: true,
  });

  const vistaBase = dimensiones
    ? vistaInicial(dimensiones.width, dimensiones.height, ancho, alto)
    : VISTA_INICIAL;
  const puedeRestablecer =
    vista.escala > ZOOM_MIN ||
    Math.abs(vista.x - vistaBase.x) > 0.5 ||
    Math.abs(vista.y - vistaBase.y) > 0.5;

  return (
    <div className="absolute inset-0 overflow-hidden bg-background">
      <div
        ref={ref}
        className="absolute inset-0 touch-none select-none overflow-hidden"
        style={{ touchAction: 'none' }}
      >
        {imagen && dimensiones && ancho > 0 && alto > 0 ? (
          <Stage
            width={ancho}
            height={alto}
            x={vista.x}
            y={vista.y}
            scaleX={vista.escala}
            scaleY={vista.escala}
            {...handlers}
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
                  colores={colores}
                />
              ))}
            </Layer>
          </Stage>
        ) : (
          <div className="flex h-full items-center justify-center bg-surface text-body text-muted-foreground">
            Cargando imagen…
          </div>
        )}
      </div>

      {imagen && dimensiones && ancho > 0 && alto > 0 ? (
        <div
          className="absolute right-3 top-1/2 z-10 flex -translate-y-1/2 flex-col items-center gap-1 rounded-card border border-border bg-background p-1"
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
            disabled={!puedeRestablecer}
          >
            <RotateCcw className="size-5" aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
