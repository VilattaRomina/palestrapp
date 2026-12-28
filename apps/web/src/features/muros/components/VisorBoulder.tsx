import { Image as KonvaImage, Layer, Stage } from 'react-konva';
import { Cargando } from '@/components/Cargando';
import { escalarParaContenedor } from '@/lib/images';
import { useImagen } from '../hooks/useImagen';
import { useMedidasElemento } from '../hooks/useMedidasElemento';
import { useZoomPan } from '../hooks/useZoomPan';
import { useColoresMarcador } from '../lib/konvaTheme';
import { VISTA_INICIAL, vistaInicial, ZOOM_MIN } from '../lib/zoom';
import type { MarcadorVisible } from './BoulderCanvas';
import { ControlesZoom } from './ControlesZoom';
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
                  secuencia={marcador.secuencia}
                  colores={colores}
                />
              ))}
            </Layer>
          </Stage>
        ) : (
          <div className="flex h-full items-center justify-center bg-surface">
            <Cargando className="py-0" etiqueta="Cargando imagen…" />
          </div>
        )}
      </div>

      {imagen && dimensiones && ancho > 0 && alto > 0 ? (
        <ControlesZoom
          escala={vista.escala}
          puedeRestablecer={puedeRestablecer}
          onAlejar={alejar}
          onAcercar={acercar}
          onRestablecer={restablecer}
        />
      ) : null}
    </div>
  );
}
