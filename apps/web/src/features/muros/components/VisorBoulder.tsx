import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Image as KonvaImage, Layer, Stage } from 'react-konva';
import { Button } from '@/components/ui/button';
import { escalarParaContenedor } from '@/lib/images';
import { useImagen } from '../hooks/useImagen';
import { useMedidasElemento } from '../hooks/useMedidasElemento';
import { useZoomPan } from '../hooks/useZoomPan';
import { useColoresMarcador } from '../lib/konvaTheme';
import { ZOOM_MAX, ZOOM_MIN } from '../lib/zoom';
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
    habilitado: true,
    resetKey: imagenUrl,
    permitirPaneoDesdeCualquierNodo: true,
  });

  const offsetX = dimensiones ? (ancho - dimensiones.width) / 2 : 0;
  const offsetY = dimensiones ? (alto - dimensiones.height) / 2 : 0;

  return (
    <div className="absolute inset-0 flex bg-background">
      <div
        ref={ref}
        className="relative min-h-0 min-w-0 flex-1 touch-none select-none overflow-hidden"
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
                x={offsetX}
                y={offsetY}
                width={dimensiones.width}
                height={dimensiones.height}
                listening={false}
              />
              {marcadores.map((marcador, indice) => (
                <MarcadorShape
                  key={indice}
                  tipo={marcador.tipo}
                  x={offsetX + marcador.x * dimensiones.width}
                  y={offsetY + marcador.y * dimensiones.height}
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

      <div
        className="flex w-16 shrink-0 flex-col items-center justify-center gap-1 p-1"
        role="group"
        aria-label="Controles de zoom"
      >
        {imagen && dimensiones && ancho > 0 && alto > 0 ? (
          <>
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
              disabled={vista.escala <= ZOOM_MIN}
            >
              <RotateCcw className="size-5" aria-hidden="true" />
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}
